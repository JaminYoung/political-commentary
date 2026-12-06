// 建新片 / 更新老片：
//   node scripts/new_film.mjs <片子目录>                               新片（上游财经/通用起点）
//   node scripts/new_film.mjs <片子目录> --region taiwan|hongkong|macau 港台澳时政起点（shotlist.json + 通用 film.js）
//   node scripts/new_film.mjs <片子目录> --region hongkong --lang zh-CN 港澳议题普通话版（普通话配音与字幕样式）
//   node scripts/new_film.mjs <片子目录> --politics                     时政虚构样例起点
//   node scripts/new_film.mjs <片子目录> --demo / --demo2               示例片（每个场景用一次）
//   node scripts/new_film.mjs <片子目录> --sync                         老片子：只更新 lib/ 和 assets/kit/（不动 shotlist/film/素材）
// 字体不拷：fonts/ 是指向字体目录的符号链接，建不了才拷。字体目录写在 scripts/local.json 的 fonts_dir（没写就用 skill 里的 fonts/）。
import fs from 'node:fs'; import path from 'node:path'; import {fileURLToPath} from 'node:url';
import {stub} from './timeline_stub.mjs';

const SK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const flagVal = k => { const i = args.indexOf(k); return i >= 0 && i + 1 < args.length ? args[i + 1] : null; };
const REGION = flagVal('--region');
const LANG_ARG = flagVal('--lang');
const skipVals = new Set([REGION, LANG_ARG].filter(Boolean));
const dst = args.find((a, idx) => !a.startsWith('--') && !(idx > 0 && ['--region', '--lang'].includes(args[idx - 1])));
const DEMO2 = args.includes('--demo2'), DEMO = DEMO2 || args.includes('--demo'), SYNC = args.includes('--sync');

const VALID_REGIONS = ['taiwan', 'hongkong', 'macau'];
const REGION_LANG = {taiwan: 'zh-TW', hongkong: 'yue', macau: 'yue'};
const LANG_VOICE = {'zh-TW': 'zh-TW-YunJheNeural', yue: 'zh-HK-WanLungNeural', 'zh-CN': 'zh-CN-YunxiNeural'};
const LANG_PREFIX = {'zh-TW': /^zh-TW-/, yue: /^zh-HK-/, 'zh-CN': /^zh-CN-/};

if (REGION && !VALID_REGIONS.includes(REGION)) {
  console.error(`--region 只能是 ${VALID_REGIONS.join(' / ')}，现在是 '${REGION}'`); process.exit(1);
}
if (LANG_ARG && !LANG_VOICE[LANG_ARG]) {
  console.error(`--lang 只能是 ${Object.keys(LANG_VOICE).join(' / ')}，现在是 '${LANG_ARG}'`); process.exit(1);
}
const LOCAL = !!REGION;
const POL = args.includes('--politics') || LOCAL;
if (!dst) {
  console.log(fs.readFileSync(fileURLToPath(import.meta.url), 'utf8').split('\n').slice(0, 8).join('\n'));
  process.exit(1);
}
const D = path.resolve(dst);
let local = {}; try { local = JSON.parse(fs.readFileSync(path.join(SK, 'scripts/local.json'), 'utf8')); } catch {}
const FONTS = path.resolve(local.fonts_dir ?? path.join(SK, 'fonts'));
const LIB = ['scripts/stage25d.js', 'scripts/film_base.js', 'scripts/moves.js', 'kit/kit.js', 'kit/scenes.js', 'kit/scenes_plus.js', 'kit/host.js', 'kit/politics.js', 'kit/regional.js', 'kit/local_native.js', 'kit/kit.css'];
const cp = (a, b) => { fs.mkdirSync(path.dirname(b), {recursive: true}); fs.copyFileSync(a, b); };

function copyLib() {
  for (const f of LIB) cp(path.join(SK, f), path.join(D, 'lib', path.basename(f)));
  for (const f of ['fabric.jpg', 'grain.png', 'worldmap.png']) cp(path.join(SK, 'kit/assets', f), path.join(D, 'assets/kit', f));
  for (const f of fs.readdirSync(path.join(SK, 'kit/assets/ph'))) cp(path.join(SK, 'kit/assets/ph', f), path.join(D, 'assets/kit/ph', f));
}
function linkFonts() {
  const to = path.join(D, 'fonts');
  if (fs.existsSync(to)) return;
  if (!fs.existsSync(FONTS)) { console.warn(`没找到字体目录 ${FONTS}：会退到系统字体，样子不对。在 scripts/local.json 里写 fonts_dir，字体清单见 README`); return; }
  try { fs.symlinkSync(FONTS, to, process.platform === 'win32' ? 'junction' : 'dir'); }
  catch { fs.mkdirSync(to); for (const f of fs.readdirSync(FONTS)) if (/\.(ttf|otf|woff2?)$/i.test(f)) fs.copyFileSync(path.join(FONTS, f), path.join(to, f)); }
}

if (SYNC) {
  if (!fs.existsSync(path.join(D, 'index.html'))) { console.error(`${D} 不是片子目录（没有 index.html）`); process.exit(1); }
  copyLib(); linkFonts();
  console.log(`已更新 ${D}/lib 和 assets/kit 到 skill 的最新版。先 --check / --stills 确认没有回归。`);
  const html = fs.readFileSync(path.join(D, 'index.html'), 'utf8');
  if (!html.includes('politics.js')) {
    console.log(`注意：${D}/index.html 没有引用 lib/politics.js，需手动加上 <script src="lib/politics.js"></script>。`);
  }
  process.exit(0);
}
if (fs.existsSync(D) && fs.readdirSync(D).length) { console.error(`目标已存在且不是空的：${D}`); process.exit(1); }
fs.mkdirSync(D, {recursive: true});

const resolvedLang = LANG_ARG ?? (REGION ? REGION_LANG[REGION] : null);
const src = LOCAL ? path.join(SK, 'starter-politics', REGION)
  : path.join(SK, DEMO2 ? 'kit/demo2' : DEMO ? 'kit/demo' : POL ? 'starter-politics' : 'starter');
cp(path.join(SK, 'starter/index.html'), path.join(D, 'index.html'));

// 字幕样式：普通话简体版用 film.zh-CN.css，港澳粤语用 film.hongkong.css，台湾用 film.taiwan.css
if (LOCAL) {
  const cssFile = resolvedLang === 'zh-CN' ? 'film.zh-CN.css'
    : (REGION === 'taiwan' ? 'film.taiwan.css' : 'film.hongkong.css');
  cp(path.join(SK, 'starter-politics', cssFile), path.join(D, 'film.css'));
} else {
  cp(path.join(SK, 'starter/film.css'), path.join(D, 'film.css'));
}

const hasShotlist = fs.existsSync(path.join(src, 'shotlist.json'));
if (hasShotlist) {
  cp(path.join(src, 'shotlist.json'), path.join(D, 'shotlist.json'));
  cp(path.join(SK, 'starter-politics/film.shotlist.js'), path.join(D, 'film.js'));
} else {
  cp(path.join(src, 'film.js'), path.join(D, 'film.js'));
}
cp(path.join(src, 'script.json'), path.join(D, 'script.json'));

if (POL) {
  cp(path.join(src, 'editorial.json'), path.join(D, 'editorial.json'));
  const docs = path.join(src, 'assets', 'docs');
  if (fs.existsSync(docs)) for (const f of fs.readdirSync(docs)) cp(path.join(docs, f), path.join(D, 'assets', 'docs', f));
}

// 同步 --region / --lang 到 script.json / shotlist.json / editorial.json
if (LOCAL) {
  const sp = path.join(D, 'script.json');
  const S = JSON.parse(fs.readFileSync(sp, 'utf8'));
  S.region = REGION;
  S.lang = resolvedLang;
  if (LANG_ARG && !LANG_PREFIX[resolvedLang].test(S.voice ?? '')) {
    S.voice = LANG_VOICE[resolvedLang];
  }
  fs.writeFileSync(sp, JSON.stringify(S, null, 2) + '\n');
  if (hasShotlist) {
    const slp = path.join(D, 'shotlist.json');
    const SL = JSON.parse(fs.readFileSync(slp, 'utf8'));
    SL.region = REGION;
    SL.lang = resolvedLang;
    fs.writeFileSync(slp, JSON.stringify(SL, null, 2) + '\n');
  }
  const ep = path.join(D, 'editorial.json');
  if (fs.existsSync(ep)) {
    const ED = JSON.parse(fs.readFileSync(ep, 'utf8'));
    ED.config = {...(ED.config ?? {}), region: REGION, lang: resolvedLang};
    fs.writeFileSync(ep, JSON.stringify(ED, null, 2) + '\n');
  }
  const want = LANG_PREFIX[resolvedLang];
  if (!want.test(S.voice ?? '')) {
    console.error(`起点脚本的 voice 是 ${S.voice}，不符合 lang=${resolvedLang}`);
    process.exit(1);
  }
  console.log(`  地区：${REGION} · 语言：${resolvedLang} · 语音：${S.voice} · 镜头表：${hasShotlist ? 'shotlist.json（默认硬字幕）' : 'film.js'}`);
}

copyLib(); linkFonts();
for (const d of ['assets/img', 'assets/clips', 'assets/cut', 'voice', 'out']) fs.mkdirSync(path.join(D, d), {recursive: true});
if (POL) fs.mkdirSync(path.join(D, 'assets', 'docs'), {recursive: true});
fs.writeFileSync(path.join(D, 'assets/clips/counts.json'), '{}');
const tl = stub(JSON.parse(fs.readFileSync(path.join(D, 'script.json'), 'utf8')));
fs.writeFileSync(path.join(D, 'timeline.json'), JSON.stringify(tl, null, 1));
const R = path.join(SK, 'scripts/render.mjs'), TS = path.join(SK, 'scripts/timeline_stub.mjs');
const polFlag = POL ? ' --check-policy politics' : '';
console.log(`建好了：${D}（估出来的时间线 ${tl.duration} 秒，还没有配音）`);
if (hasShotlist) console.log('  已采用 shotlist.json + 通用 film.js：只需填 shotlist.json（20–30 分钟长片可用 shotsFiles 分章节，或分章目录 + concat_chapters.mjs 拼接），交片前把 assets/kit/ph/ 占位图全部换成真素材。');
console.log('下一步：');
const steps = DEMO ? [] : [
  `填 editorial.json（事实与来源）和 script.json（文案 + caption_segments）`,
  `python3 "${path.join(SK, 'scripts/temp_voice.py')}" "${path.join(D, 'script.json')}"   配音并生成逐字时间线（估时可先用 timeline_stub.mjs）`,
  `填 ${hasShotlist ? 'shotlist.json' : 'film.js'}（按 references/politics-recipes.md 配镜头，把占位图换成真素材）`,
];
steps.push(
  `node "${R}" --dir "${D}"${polFlag} --check            查镜头表和 Q1–Q7 质量门禁（含零纯色背景硬检，不限分镜数）`,
  `node "${R}" --dir "${D}"${polFlag} --sheet            拼抽帧总览图（out/sheet.png，多镜自动分页），看图复核`,
  `node "${R}" --dir "${D}"${polFlag} --video --h 720    渲 720p 视频`
);
steps.forEach((s, i) => console.log(`  ${i + 1}. ${s}`));
