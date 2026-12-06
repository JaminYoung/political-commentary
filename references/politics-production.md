# 时政节目怎么做：逐站产物与长片分章命令流

这份把 `SKILL.md` 的生产流程落地到每一站的具体命令与文件产物，支持**单条专题片**、**单目录 `shotsFiles` 长片**与 **20–30 分钟分章目录拼接整期节目**三种形态。

---

## 准备：建片子或建章节目录

```bash
# 港台澳标准起点（推荐：自带 shotlist.json + 通用 film.js + 过 Q1–Q7 的脚手架）
node scripts/new_film.mjs <目录> --region taiwan
node scripts/new_film.mjs <目录> --region hongkong
node scripts/new_film.mjs <目录> --region hongkong --lang zh-CN   # 港澳议题普通话版
node scripts/new_film.mjs <目录> --region macau
```

如果做 **20–30 分钟完整节目**，建议先建 `episode/ch01_hook` … `episode/ch08_verdict`（各章均为独立可运行目录），最后由 `concat_chapters.mjs` 无损拼合；也可只建一个目录，在 `shotlist.json` 里用 `"shotsFiles": ["chapters/ch01.json", ...]` 拆分维护。

**老片子升级最新渲染库与门禁**：
```bash
node scripts/new_film.mjs <老目录> --sync
```
（只更新 `lib/` 和 `assets/kit/`，不动 `shotlist.json`、`script.json` 与素材）。

---

## 站 1：事实底稿 `editorial.json`

在写口播文案前建立并核实所有 `sources` 和 `claims`（见 `politics-rules.md`），运行检查：
```bash
python3 scripts/check_editorial.py <目录>/editorial.json
```
- 退出码 `0` 干净、`2` 只有提醒（如某条 `published_at: null`）、`1` 必须修复再继续。

---

## 站 2：文案 `script.json` 与分章断句

编写 `lines`（每句带唯一 `id`、自然口语正文、`caption_segments` 断句及可选 `bite` 原声配置）。还没正式配音前，先跑估时时间线以便编写镜头 `cue`：
```bash
node scripts/timeline_stub.mjs <目录>/script.json
```

---

## 站 3：导演分镜表与素材准备

1. 按 `references/program-structure.md` 和 `references/thinking.md` 写出导演分镜表，过三关与静音测试；
2. 采集视频片段（`footage.py`）、网页截图（`snap_news.mjs`）、PDF 截页与透明抠像（`cutout.py` / `matte.py`），确保每一镜的背景池（`bgClip` / `bgWall` / `bgImg`）充足，详见 `references/background-design.md` 和 `references/sourcing.md`。

---

## 站 4：编写 `shotlist.json`（或 `chapters/*.json`）

- 只编辑 JSON 镜头表，**不要手写 `film.js`**；
- 长片使用 `shotsFiles` 时，各章节 JSON 可写成 `{"chapter": "ch02_origins", "shots": [...]}`；
- 交片前务必把脚手架里的 `assets/kit/ph/` 占位图全部替换为真实素材。

---

## 站 5：配音、字幕导出与时间线对齐

```bash
# 临时试听配音（edge-tts）+ 生成逐字 timeline.json
python3 scripts/temp_voice.py <目录>/script.json

# 若已用真人录音或火山引擎豆包生成正式 wav（voice/<id>.final.wav），重新对齐：
python3 scripts/temp_voice.py <目录>/script.json --asr

# 导出同源 SRT / VTT 字幕（与烧录硬字幕共用 caption_segments）
python3 scripts/export_captions.py <目录>
```

> 每次修改 `script.json` 必须重跑时间线，否则 `render.mjs --check` 与 `preflight.mjs` 会报 `stale_timeline` 拦住。

---

## 站 6：Q1–Q7 质量门禁 + 分页抽帧复核

```bash
# 1. 跑 Q1–Q7 质量门禁与事实引用对齐（不限镜数与时长，零纯色背景硬检查）
python3 scripts/check_editorial.py <目录>/editorial.json
node scripts/render.mjs --dir <目录> --check-policy politics --check
node scripts/preflight.mjs --dir <目录> --stage draft

# 2. 分页出抽帧总览图（超过 24 镜自动分页为 sheet_01.png, sheet_02.png...）
node scripts/render.mjs --dir <目录> --check-policy politics --sheet --sheet-size 24
# 也可局部查看指定章节或指定镜头区间：
node scripts/render.mjs --dir <目录> --check-policy politics --sheet --chapter ch03_clash
node scripts/render.mjs --dir <目录> --check-policy politics --sheet --shots 1:24

# 3. 封面渲染（1280x720 与 1920x1080）
node scripts/render.mjs --dir <目录> --page cover.html --cover --cover-h 720
node scripts/render.mjs --dir <目录> --page cover.html --cover --cover-h 1080
```

---

## 站 7：渲视频、混音与长片分章拼接

```bash
# 1. 渲染 720p（预览）或 1080p（成片）无声画面
node scripts/render.mjs --dir <目录> --check-policy politics --video --h 720

# 2. 混音至 -14 LUFS 并核查各段响度
python3 scripts/mix.py <目录> --check

# 3. 封装音画同步成片（默认 burned 硬字幕命名为 final_burned_720.mp4；sidecar 命名为 final_clean_720.mp4）
ffmpeg -y -i <目录>/out/visual_720.mp4 -i <目录>/mix_master.wav \
  -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart \
  <目录>/out/final_burned_720.mp4

# 4. 校验交片预检并填写 out/review.json
node scripts/preflight.mjs --dir <目录> --stage delivery
```

如果是 **20–30 分钟分章制作**，各章全部通过后执行整期拼接：
```bash
node scripts/concat_chapters.mjs \
  --out ./episode_out \
  ./ch01_hook ./ch02_anchor ./ch03_origins ./ch04_clash ./ch05_data ./ch06_counter ./ch07_impact ./ch08_verdict \
  --video final_burned_720.mp4 \
  --name episode_final_720
```
输出产物包括：
- `episode_out/episode_final_720.mp4`（无损拼接整期视频）
- `episode_out/episode_final_720.<lang>.srt` 与 `.vtt`（自动累加章节时长偏移后的全期同源字幕）
- `episode_out/chapters.txt`（平台章节时间戳列表）

---

## 目录结构（支持分章 JSON 或分章目录）

```text
片子或章节目录/
├─ index.html               渲染入口（通用载入全部库）
├─ film.js                  通用 shotlist.json 启动器（不需手改）
├─ shotlist.json            镜头表与全局配置（可选 shotsFiles 引用 chapters/*.json）
├─ chapters/                长片分章镜头 JSON（可选：ch01.json, ch02.json...）
├─ script.json              口播文案、caption_segments、bite 原声配置
├─ timeline.json            每句每字精确时刻
├─ editorial.json           事实与来源底稿（config / sources / claims）
├─ assets/
│  ├─ img/                  新闻截图、公报原页、现场照片、人物抠像 PNG
│  ├─ clips/                30fps 实拍视频帧序列（含 counts.json）
│  ├─ cut/                  逐帧抠像（可选）
│  └─ docs/                 原始文档材料
├─ voice/                   配音 wav
├─ lib/                     渲染底座、Q1–Q7 门禁与场景模板
└─ out/
   ├─ sheet.png / sheet_01.png...   分页抽帧图
   ├─ check.json                    镜头表与 Q1–Q7 检查结果
   ├─ review.json                   自检复核证据
   ├─ preflight.json                预检报告
   └─ final_burned_720.mp4 / cover_1280.jpg / cover_1920.png
```
