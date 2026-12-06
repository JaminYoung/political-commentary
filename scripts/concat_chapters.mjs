// 长片分章拼接工具：将多个章节目录的成片无损拼接成 20–30 分钟整期节目，同步偏移合并 SRT/VTT 字幕并生成 chapters.txt
// 用法：
//   node scripts/concat_chapters.mjs --out <成片目录> <ch01目录> <ch02目录> ... [--video final_burned_720.mp4] [--name episode_720] [--reencode]
import fs from 'node:fs';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
let LOCAL = {};
try { LOCAL = JSON.parse(fs.readFileSync(path.join(HERE, 'local.json'), 'utf8')); } catch {}
const FFMPEG = process.env.FFMPEG ?? LOCAL.ffmpeg ?? 'ffmpeg';
const FFPROBE = process.env.FFPROBE ?? LOCAL.ffprobe ?? (
  LOCAL.ffmpeg ? path.join(path.dirname(LOCAL.ffmpeg), process.platform === 'win32' ? 'ffprobe.exe' : 'ffprobe') : 'ffprobe'
);

const argv = process.argv.slice(2);
const flagVal = k => { const i = argv.indexOf(k); return i >= 0 && i + 1 < argv.length ? argv[i + 1] : null; };
const has = k => argv.includes(k);

const OUT_ARG = flagVal('--out');
const VIDEO_ARG = flagVal('--video');
const NAME_ARG = flagVal('--name') ?? 'episode';
const REENCODE = has('--reencode');

const VAL_FLAGS = new Set(['--out', '--video', '--name']);
const chapters = argv.filter((a, idx) => !a.startsWith('--') && !(idx > 0 && VAL_FLAGS.has(argv[idx - 1])));

if (!OUT_ARG || !chapters.length) {
  console.error('用法：node scripts/concat_chapters.mjs --out <成片目录> <ch01目录> <ch02目录> ... [--video final_burned_720.mp4] [--name episode_720] [--reencode]');
  process.exit(1);
}

const OUT = path.resolve(OUT_ARG);
fs.mkdirSync(OUT, {recursive: true});

function probe(file) {
  const r = spawnSync(FFPROBE, [
    '-v', 'error',
    '-show_entries', 'stream=codec_type,codec_name,width,height,r_frame_rate,sample_rate,duration',
    '-show_entries', 'format=duration',
    '-of', 'json',
    file,
  ], {encoding: 'utf8'});
  if (r.error || r.status !== 0) return null;
  try { return JSON.parse(r.stdout); } catch { return null; }
}

function findChapterVideo(chDir) {
  const candidates = VIDEO_ARG
    ? [path.join(chDir, 'out', VIDEO_ARG), path.join(chDir, VIDEO_ARG)]
    : [
        'out/final_burned_1080.mp4',
        'out/final_burned_720.mp4',
        'out/final_clean_1080.mp4',
        'out/final_clean_720.mp4',
        'out/final_1080.mp4',
        'out/final_720.mp4',
      ].map(rel => path.join(chDir, rel));
  for (const c of candidates) {
    if (fs.existsSync(c)) return path.resolve(c);
  }
  return null;
}

function readChapterLabel(chDir, idx) {
  for (const rel of ['shotlist.json', 'script.json', 'editorial.json']) {
    const p = path.join(chDir, rel);
    if (!fs.existsSync(p)) continue;
    try {
      const j = JSON.parse(fs.readFileSync(p, 'utf8'));
      const cand = j.chapterTitle ?? j.chapter ?? j.title?.text ?? (typeof j.title === 'string' ? j.title : null) ?? j.shots?.[0]?.chapter;
      if (cand && typeof cand === 'string') return cand.trim();
    } catch {}
  }
  return `第 ${idx + 1} 章 (${path.basename(chDir)})`;
}

function findChapterSrt(chDir) {
  const dirs = [chDir, path.join(chDir, 'out')];
  for (const d of dirs) {
    if (!fs.existsSync(d)) continue;
    const files = fs.readdirSync(d).filter(f => /^captions\.[A-Za-z0-9_-]+\.srt$/i.test(f)).sort();
    if (files.length) {
      const m = /^captions\.([A-Za-z0-9_-]+)\.srt$/i.exec(files[0]);
      return {path: path.join(d, files[0]), lang: m ? m[1] : 'zh'};
    }
  }
  return null;
}

function parseSrtTime(s) {
  const m = /^(\d{2}):(\d{2}):(\d{2})[,.](\d{3})$/.exec(s.trim());
  if (!m) return null;
  return (+m[1]) * 3600000 + (+m[2]) * 60000 + (+m[3]) * 1000 + (+m[4]);
}

function fmtSrtTime(ms, vtt = false) {
  const clamped = Math.max(0, Math.round(ms));
  const h = Math.floor(clamped / 3600000);
  const m = Math.floor((clamped % 3600000) / 60000);
  const s = Math.floor((clamped % 60000) / 1000);
  const r = clamped % 1000;
  const sep = vtt ? '.' : ',';
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}${sep}${String(r).padStart(3, '0')}`;
}

function parseSrt(raw) {
  const norm = raw.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n').trim();
  if (!norm) return [];
  const blocks = norm.split(/\n{2,}/);
  const cues = [];
  for (const blk of blocks) {
    const lines = blk.split('\n');
    const ti = lines.findIndex(l => l.includes('-->'));
    if (ti < 0) continue;
    const parts = lines[ti].split('-->');
    if (parts.length !== 2) continue;
    const a = parseSrtTime(parts[0]), b = parseSrtTime(parts[1]);
    if (a == null || b == null) continue;
    const text = lines.slice(ti + 1).join('\n').trim();
    if (text) cues.push({startMs: a, endMs: b, text});
  }
  return cues;
}

function fmtChapterTs(sec, forceHours = false) {
  const tot = Math.max(0, Math.floor(sec));
  const h = Math.floor(tot / 3600);
  const m = Math.floor((tot % 3600) / 60);
  const s = tot % 60;
  if (h > 0 || forceHours) {
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

const items = [];
for (let i = 0; i < chapters.length; i++) {
  const chDir = path.resolve(chapters[i]);
  if (!fs.existsSync(chDir)) {
    console.error(`找不到章节目录：${chDir}`);
    process.exit(1);
  }
  const vid = findChapterVideo(chDir);
  if (!vid) {
    console.error(`章节 ${chDir} 找不到成片视频（检查 out/final_burned_720.mp4 等，或用 --video 指定文件名）`);
    process.exit(1);
  }
  const info = probe(vid);
  if (!info) {
    console.error(`ffprobe 读取失败：${vid}`);
    process.exit(1);
  }
  const vs = (info.streams ?? []).find(s => s.codec_type === 'video');
  const as = (info.streams ?? []).find(s => s.codec_type === 'audio');
  if (!vs || !as) {
    console.error(`${vid} 必须同时包含视频流和音频流（请先完成混音封装）`);
    process.exit(1);
  }
  const dur = parseFloat(info.format?.duration ?? vs.duration ?? '0');
  if (!(dur > 0)) {
    console.error(`${vid} 时长异常：${dur}`);
    process.exit(1);
  }
  items.push({
    idx: i,
    dir: chDir,
    video: vid,
    dur,
    label: readChapterLabel(chDir, i),
    sig: `${vs.codec_name}:${vs.width}x${vs.height}@${vs.r_frame_rate}|${as.codec_name}:${as.sample_rate ?? ''}`,
    srt: findChapterSrt(chDir),
  });
}

const sig0 = items[0].sig;
const mismatch = items.find(x => x.sig !== sig0);
if (mismatch && !REENCODE) {
  console.error(`章节编码参数不一致：\n  ${items[0].video} → ${sig0}\n  ${mismatch.video} → ${mismatch.sig}\n请统一各章分辨率/模式后重渲，或加 --reencode 统一转码拼接。`);
  process.exit(1);
}

const listPath = path.join(OUT, 'concat_list.txt');
const escConcat = p => p.replace(/'/g, "'\\''");
fs.writeFileSync(listPath, items.map(it => `file '${escConcat(it.video)}'`).join('\n') + '\n', 'utf8');

const outMp4 = path.join(OUT, `${NAME_ARG}.mp4`);
const ffArgs = REENCODE
  ? ['-y', '-f', 'concat', '-safe', '0', '-i', listPath, '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', outMp4]
  : ['-y', '-f', 'concat', '-safe', '0', '-i', listPath, '-c', 'copy', '-movflags', '+faststart', outMp4];

console.log(`开始拼接 ${items.length} 个章节 → ${outMp4}${REENCODE ? '（重编码模式）' : '（无损 copy 模式）'}...`);
const ff = spawnSync(FFMPEG, ffArgs, {stdio: 'inherit'});
if (ff.error || ff.status !== 0) {
  console.error('ffmpeg 拼接失败');
  process.exit(ff.status || 1);
}

const outProbe = probe(outMp4);
if (!outProbe) {
  console.error(`拼接后验证失败：ffprobe 读不了 ${outMp4}`);
  process.exit(1);
}
const outDur = parseFloat(outProbe.format?.duration ?? '0');
const sumDur = items.reduce((a, b) => a + b.dur, 0);

// 输出 chapters.txt（YouTube / B站章节时间戳）
let acc = 0;
const forceH = sumDur >= 3600;
const chapLines = [];
for (const it of items) {
  chapLines.push(`${fmtChapterTs(acc, forceH)} ${it.label}`);
  acc += it.dur;
}
const chapPath = path.join(OUT, 'chapters.txt');
fs.writeFileSync(chapPath, chapLines.join('\n') + '\n', 'utf8');

// 合并同源 SRT / VTT 字幕
const langs = [...new Set(items.map(it => it.srt?.lang).filter(Boolean))];
const subFiles = [];
if (langs.length) {
  const mergedCues = [];
  let offSec = 0;
  for (const it of items) {
    if (it.srt) {
      const cues = parseSrt(fs.readFileSync(it.srt.path, 'utf8'));
      const offMs = Math.round(offSec * 1000);
      for (const c of cues) {
        mergedCues.push({startMs: c.startMs + offMs, endMs: c.endMs + offMs, text: c.text});
      }
    }
    offSec += it.dur;
  }
  if (mergedCues.length) {
    const outLang = langs[0];
    const srtOut = path.join(OUT, `${NAME_ARG}.${outLang}.srt`);
    const vttOut = path.join(OUT, `${NAME_ARG}.${outLang}.vtt`);
    const srtBody = mergedCues.map((c, i) => `${i + 1}\n${fmtSrtTime(c.startMs, false)} --> ${fmtSrtTime(c.endMs, false)}\n${c.text}\n`).join('\n');
    const vttBody = 'WEBVTT\n\n' + mergedCues.map(c => `${fmtSrtTime(c.startMs, true)} --> ${fmtSrtTime(c.endMs, true)}\n${c.text}\n`).join('\n');
    fs.writeFileSync(srtOut, srtBody, 'utf8');
    fs.writeFileSync(vttOut, vttBody, 'utf8');
    subFiles.push(srtOut, vttOut);
  }
}

console.log(`完成：`);
console.log(`  成片：${outMp4}（实测时长 ${outDur.toFixed(2)}s，分章累加 ${sumDur.toFixed(2)}s）`);
console.log(`  章节：${chapPath}（${items.length} 章）`);
if (subFiles.length) console.log(`  字幕：${subFiles.join(', ')}`);
