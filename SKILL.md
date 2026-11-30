---
name: political-commentary
description: 港台澳及华语时政评论视频制作 skill：基于 shotlist.json 渲染多素材快节奏时政视频，内置 V1–V9 画面丰富度硬配额、事实底稿校验、港台澳本地化字体/粤语/普通话配音与硬字幕。
---

# 时政评论视频制作（Political Commentary Skill）

在动画与实拍渲染引擎之上，专门面向港台澳及华语时政评论视频的工作流。

## 八条铁律（动手前先看）

1. **画面必须过 V1–V9 硬配额**：禁止整片堆字卡、禁止 15 秒静态不动、禁止同一张图用 3 次以上。`render.mjs --check-policy politics --check` 没过配额直接退出码 1，必须改完镜头表再渲染。
2. **只填 `shotlist.json`，不手写 `film.js`**：新建的 `--region` 片子自带通用 `film.js`，执行模型只需编辑 `shotlist.json`；字幕默认烧录进画面（`captionMode: "burned"`），与 `script.json` 的 `caption_segments` 共用同一份断句。
3. **地区 `region` 与语言 `lang` 解耦**：`region` 选 `taiwan` / `hongkong` / `macau` / `general`，`lang` 选 `zh-TW` / `yue` / `zh-CN`。港澳议题默认粤语，传 `--lang zh-CN` 或在 `script.json` 写 `"lang": "zh-CN"` 即可出普通话版。
4. **真素材优先，抓不到视频也不许全片字卡**：能下官方实拍/原声就用 `footage`；抓不到视频时，用 `article` 网页截图、`pol-evidence` 公文荧光笔、`desk` 多报道翻阅、`profile` 人物卡、`frames` 多图轮播 + `number`/`bars` 数据图组合（配方见 `references/politics-recipes.md`）。交片前必须清空所有 `assets/kit/ph/` 占位图。
5. **立场可以鲜明，事实与原话不能编**：每条 `fact` / `quote` / `unverified` 在 `editorial.json` 里必须有真实来源；真实政治人物的原话、日期、身份不能编造；真人口播必须用自有主持人或明确标注的数字人。
6. **零大面积纯色背景 + 持续运镜 + 转折特效**：避免大块纯色底和长时间静止镜头；人物/冲突镜用实景大图（`bgImg`）或实拍视频（`bgClip`）铺底并带推拉运镜，数据/公报镜开启新闻数据大屏（`bgMode: "studio-data"`）；人物衔接优先用 `local-hero`（`exitToLeft: true`）→ `local-clash`（`handoff: "from-left"`）左 1/3 右 2/3 接力运镜，并在关键转折点加 `fx: "storm+sweat"` 等特效（配方见 `references/politics-recipes.md`）。
7. **文案去 AI 味、贴近真人即兴口吻**：禁止“第一、第二、四层窗户纸”等 AI 分点套话；充分使用在地网络热词与自然口语，可按指定人设（如“众人皆醉唯我独醒”的中老年资深观察者）定调；无需强绑真人口播（`host: null` 同样可出高密度成片）。
8. **外部 AI 复刻配音（火山引擎 Doubao）先定画面再出词**：优先按目标语速定好 `timeline.json` 与 `visual_720.mp4`，再导出含 `@音频1` 音色、完整 BGM 描述、同步音效与精确时间戳的防风控提示词（超 100 秒或慢语速拆上下两段防豆包提速失真，回填时用保音高 `atempo` 对齐，详见 `references/volcengine-dubbing.md`）。

---

## 标准命令（从建片到交片）

```bash
# 1. 建新片（自带 shotlist.json + 通用 film.js + 符合 V1-V9 的脚手架）
node scripts/new_film.mjs <片子目录> --region hongkong              # 台湾: taiwan · 澳门: macau
node scripts/new_film.mjs <片子目录> --region hongkong --lang zh-CN # 港澳议题普通话版

# 2. 校验事实底稿（0 干净 / 1 必须修 / 2 只有提醒）
python3 scripts/check_editorial.py <片子目录>/editorial.json

# 3. 配音 + 逐字时间线（还没定稿文案时可先用 timeline_stub.mjs 估时）
python3 scripts/temp_voice.py <片子目录>/script.json
# 导出一份同源 SRT/VTT 备用（和烧录字幕用同一份 caption_segments）
python3 scripts/export_captions.py <片子目录>

# 4. 镜头表 + V1-V9 画面配额硬检（没过退出码 1，循环改 shotlist.json 到全过）
node scripts/render.mjs --dir <片子目录> --check-policy politics --check
node scripts/preflight.mjs --dir <片子目录> --stage draft

# 5. 出抽帧总览图，人工或看图模型检查构图/遮挡/错字
node scripts/render.mjs --dir <片子目录> --check-policy politics --sheet
node scripts/render.mjs --dir <片子目录> --page cover.html --cover --cover-h 720
node scripts/render.mjs --dir <片子目录> --page cover.html --cover --cover-h 1080

# 6. 渲视频 + 混音 + 封装成片（captionMode=burned 命名为 final_burned_720.mp4）
node scripts/render.mjs --dir <片子目录> --check-policy politics --video --h 720
python3 scripts/mix.py <片子目录> --check
ffmpeg -y -i <片子目录>/out/visual_720.mp4 -i <片子目录>/mix_master.wav   -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart <片子目录>/out/final_burned_720.mp4

# 7. 交片终检（核对配额、占位图已清、音画同步、封面尺寸与 out/review.json）
node scripts/preflight.mjs --dir <片子目录> --stage delivery
```

> 老片子升级渲染库用 `node scripts/new_film.mjs <片子目录> --sync`（只更新 `lib/` 和 `assets/kit/`，不动你的镜头表和素材）。
> 若明确需要外挂软字幕交付，在 `shotlist.json` 写 `"captionMode": "sidecar"`，封装成 `final_clean_720.mp4` 并附带 `captions.<lang>.srt/.vtt`。

---

## V1–V9 画面配额速查

| 项 | 硬标准 | 常见踩坑与修法 |
|---|---|---|
| **V1 真素材** | **≥ 40%** | 别全写 `statement`/`verdict`，换 `footage`/`article`/`desk`/`profile`/`pol-evidence`/`local-clash` |
| **V2 纯字卡** | **≤ 35%** | `stance-matrix`/`verdict`/`panel`/`local-quote-card`/`pol-slap`/`statement` 都是字卡，克制使用 |
| **V3 落点节奏** | **≤ 3.5 秒/落点** | 拆镜，或给场景挂真实 `at` / `steps` / `zoom`（单镜最多记 4 个落点） |
| **V4 长镜头** | 非原声 **≤ 14 秒**；>6.5s 须 ≥1 落点；>10s 须 ≥2 落点且均隔 ≤4.5s | 超过 14 秒直接拆镜；`stance-matrix`/`event-timeline`/`verdict` 只有挂了 `at` 的项才算落点 |
| **V5 素材复用** | 同图/同片段主画面 **≤ 2 镜** | 多准备不同场景照、公文截图、人物不同角度图 |
| **V6 模板上限** | `local-hero`/`pol-hero` **≤ 2**；`local-quote-card` **≤ 3** | 大头字只做钩子和收尾；有原声优先用 `footage` 播原声 |
| **V7 场景种类** | >40s **≥ 4 种**；>75s **≥ 5 种** | 实拍 + 原文截图 + 数据图 + 人物/对比 + 收尾卡自然就够 5 种 |
| **V8 连续同场景** | **≤ 2 镜** | 不要连着 3 镜用同一种模板 |
| **V9 开头时长** | 第一镜 **≤ 8 秒** | 开场第一句说完立刻切下一镜 |

---

## 场景与口播选型速查

| 画面类型 | 推荐场景 | 说明 |
|---|---|---|
| **真素材类**（计入 V1） | `footage`、`montage`、`frames`、`article`（带 `img`）、`pol-evidence`、`desk`、`profile`（带图）、`person`、`local-hero`/`pol-hero`（带图，≤2 次）、`local-clash`（双图） | 画面骨架的主力，占 40%–70% |
| **数据/关系构造**（不占 V2 字卡） | `number`、`bars`、`share`、`ranking`、`chart`、`line`、`compare`、`flow`、`network`、`discs`、`map` | 讲数字、预算、票数、关系流向时优先用它们替代纯文字 |
| **字卡类**（受 V2 ≤35% 约束） | `local-quote-card`（≤3 次）、`pol-slap`、`stance-matrix`、`event-timeline`、`verdict`、`panel`、`statement` | 只留在最需要文字定调或对比的那几镜 |
| **真人口播**（`shotlist.json` 配 `"host": true`） | 全屏 `scene:"host"`；证据镜叠加 `host:"box"`（右上角新闻小屏）、`host:"split"`（左主播右证据）、`host:"pip"`（左下圆窗）、`host:"window"`（左大图右竖窗） | 所有形态间自动平滑过渡，回全屏用 `"enter":"grow"` |

---

## `shotlist.json` 最小结构

```json
{
  "region": "hongkong",
  "lang": "yue",
  "captionMode": "burned",
  "overlays": "none",
  "host": null,
  "shots": [
    { "scene": "local-hero", "until": "@b02", "says": "钩子发问", "claimIds": ["c1"], "sourceIds": ["s1"], "...": "..." }
  ]
}
```

- `overlays`：`"none"`（港台原生无角标）或 `"full"`（配合 `badges: [{from, until, source, nature}]` 显示来源角标）。
- 完整多分镜组合模板与双 AI 分工交接表（编导找素材 vs 执行填 `shotlist.json`），直接看 **`references/politics-recipes.md`**。

---

## 事实底稿与复核（`editorial.json` + `out/review.json`）

- **`editorial.json`**：记录 `config`（`region`、`lang`、`stance`、`styles`、`emotion`、`profanity`、`content_mode`、`overlays`）、`sources`（真实 URL 或 `user-provided` 的 `local_path`）、`claims`（`fact`/`quote`/`analysis`/`unverified`/`fiction`）。`published_at` 查不到留 `null`，绝不编日期。
- **`out/review.json`**：交片前看 `--sheet` 和抽帧后填写，含 `input_hash`（与 `preflight` 一致）和 `covers`（`visual_check`、`semantic_check`、`caption_check` 均须有具体文字证据）。
- 同一类错误连续改三轮仍未过，停下来列出证据和缺口，不要盲目整片重渲。

---

## 进阶文档索引

| 需要什么 | 看哪份 |
|---|---|
| **多分镜组合配方、无视频降级、口播 5 形态、双 AI 交接** | `references/politics-recipes.md` |
| **V1–V9 配额细节 + P1–P28 时政规则全集** | `references/politics-rules.md` |
| 台湾用词、港澳粤语、普通话配音规范 | `references/local-language.md` |
| 港台原生视觉、封面、描边字幕、slam/震动 | `references/local-native-style.md` |
| 立场、四种风格、情绪与反驳方法 | `references/politics-editorial.md` |
| 找素材、网页截图（`snap_news.mjs`）、视频/PDF 抓取 | `references/politics-sourcing.md` |
| 逐站产物与口播抽帧抠像（`matte.py` / `host_timeline.py`） | `references/politics-production.md` |
| 交片人工复核卡 | `references/self-review.md` |
| 上游全部模板参数大全 | `kit/README.md` |
