---
name: political-commentary
description: 港台澳及华语深度时政评论节目制作 skill（适配 20–30 分钟长片与专题短片）：不限分镜数量、20–30 分钟八板块节目架构、零纯色/织物背景强制规范（视频铺底 + 多图新闻截图平铺墙）、Q1–Q7 长度无关质量门禁、2.5D 镜头调度与分章拼接工作流。
---

# 深度时政评论视频制作（Political Commentary Skill）

面向港台澳及华语**20–30 分钟深度时政评论节目**（兼容 3–10 分钟专题片）的全流程制作体系：以真实影像、记者会/议会原声、新闻截图平铺墙、公文高亮为视觉骨架，通过 2.5D 镜头运动与跨镜承接叙事，彻底告别 PPT 堆字卡与纯色织物底。

## 八条铁律（动手前先看）

1. **零纯色/织物背景硬门禁（Q1）**：除极少数纯数据面板（`number` / `bars` / `chart` 等白名单场景且全片占比 ≤ 15%）可使用 `bgMode: "studio-data"` 或 `"solid-data"` 外，**所有人物、观点、对照、公文、标题镜头禁止使用纯色或织物底**。必须铺 `bgClip`（视频素材循环底）、`bgWall`（多图新闻/现场平铺墙）、`bgImg`（实景大图带推拉）或用 `enter: "blur"` / `"flat"` 承接上一镜真实素材。`--check` 未过直接退出码 1。
2. **不限制分镜数量与总时长**：废除任何固定分镜上限、模板绝对次数上限或 60 秒短片式配额。20–30 分钟完整节目通常拆分为 8 大板块、180–360 镜，由长度无关的比例与滑动窗口门禁 **Q1–Q7** 把关。
3. **先建事实底稿与导演分镜表，再填 `shotlist.json`**：每镜必须能回答「观众多懂了什么（`says`）」和「靠什么接住上一镜」，通过“三关检验”和“静音测试”；不手写 `film.js`，只编辑 `shotlist.json`（长片可用 `shotsFiles` 拆分章节 JSON）。
4. **动的是镜头与世界，不是元素演入场**：禁止元素弹跳排队、逐字打字机或无目标平推缩放。用 `2.5D` 前后层视差、快速换位（0.5–1 秒）→ 慢漂推进（~3%/秒）→ 镜头去找下一个焦点，保持画面恒动。
5. **真素材与新闻平铺墙优先**：官方实拍与原声优先；抓不到视频时，用 `bgWall`（多图平铺新闻墙）、`article`、`pol-evidence`、`desk`、`frames`、`profile` 组合。交片前清空所有 `assets/kit/ph/` 占位图。
6. **立场鲜明、事实铁证、文案去 AI 味**：`editorial.json` 必须核实来源、`published_at` 查不到留 `null`；不删对方最强反证；禁用“第一、第二、四层窗户纸”等 AI 分点套话，使用自然口语、在地热词与真人节奏。
7. **地区 `region` 与语言 `lang` 解耦**：`region` 选 `taiwan` / `hongkong` / `macau` / `general`，`lang` 选 `zh-TW` / `yue` / `zh-CN`；字幕默认烧录同源硬字幕（`captionMode: "burned"`），与 `script.json` 的 `caption_segments` 同一份断句。
8. **长片分章制作、分章配音与无损拼接**：20–30 分钟节目按章节拆目录或拆 `shotsFiles`；分页 `--sheet` 抽帧复核；用 `scripts/concat_chapters.mjs` 无损合并各章成片、偏移合并 `.srt/.vtt` 并生成 `chapters.txt`。外部 AI 复刻配音规范见 `references/volcengine-dubbing.md`。

---

## 20–30 分钟深度时政评论八板块结构速查

> 完整节拍、三种主流节目形态（深度独白拆解 / 战情多方对峙 / 听证与政策复盘）与中段防疲劳波浪设计，见 **`references/program-structure.md`**。

| 板块 | 建议时长 | 核心叙事任务 | 主力画面与调度 |
|---|---|---|---|
| **1. 冷开场钩子** | 0:00–0:20 | 用反差极值、狠话原声或全网热议破题，0.5 秒内开口 | `footage` 原声快切 / `flash` / `local-hero`（必带 `bgClip`/`bgWall`） |
| **2. 事件定锚与悬念** | 0:20–2:30 | 讲清“发生了什么、谁牵涉其中、为什么跟你有关” | `footage` + `desk` 新闻桌滑镜 + `event-timeline`（配新闻墙） |
| **3. 制度/历史溯源** | 2:30–6:30 | 交代前因、权力链条、法案或选区背景 | `map` / `flow` / `timeline` / `profile`（叠档案实景底） |
| **4. 第一轮交锋与抓包** | 6:30–11:30 | 多方公开表态对撞，放出关键原声与文件原件 | `local-clash`（左1/3→右2/3 接力）+ `footage(bite)` + `pol-evidence` |
| **5. 深水拆解与账目对照** | 11:30–17:30 | 拆预算、票数、合同、时间线缺口，逐条打脸 | `article` + `pol-slap` + `bars`/`compare`/`number`（少量数据大屏） |
| **6. 对方最强反证直面** | 17:30–21:30 | 摆出对方最硬的辩护依据并做条件式拆解，防止一边倒失信 | `stance-matrix`（配辩论视频底）+ `host:"split"` 逐条对照 |
| **7. 外溢影响与制度判断** | 21:30–26:00 | 从个案上升到体制机制、选民结构或民生代价 | `network` / `chain` / `frames` + 前后呼应回扣开场线索 |
| **8. 追责收束与观察指标** | 26:00–29:00 | 下判断、留条件、给出可验证的下一步观察点 | `verdict` / `statement(items)` + `local-hero` 落点收尾 |

---

## Q1–Q7 质量门禁速查（长度无关，适用于 1 分钟至 30 分钟+）

| 门禁 | 硬标准 | 常见踩坑与修法 |
|---|---|---|
| **Q1 零纯色背景** | 非数据面板场景 **0 违规**；无实景铺底的纯数据面板 **≤ 15%**（<8 镜小样最多 1 镜） | 严禁裸写 `tone` 织物或只靠 `bgC1`/`bgC2`；补上 `bgClip` / `bgWall` / `bgImg` 或 `enter: "blur"\|"flat"` |
| **Q2 真素材占比** | **≥ 45%**（非全屏 `host` 镜头中） | 多用 `footage`/`montage`/`frames`/`article`/`desk`/`pol-evidence`，或给非字卡解释镜铺 `bgClip`/`bgWall` |
| **Q3 纯字卡占比** | **≤ 30%** | `stance-matrix`/`verdict`/`panel`/`local-quote-card`/`pol-slap`/`statement` 留在核心结论处 |
| **Q4 节奏与密度** | 平均落点间隔 **≤ 4.0 秒**；单镜 ≤16s（原声 20s）；>7s 须 ≥1 落点；>11s 须 ≥2 落点；≥12 镜时 `local-hero`/`local-quote-card` 各 **≤ 18%** 且 `hero` 不连镜 | 长论证按语义拆成 2–4 秒短镜，或挂真实的 `at` / `steps` / `zoom`；**不设绝对次数上限** |
| **Q5 滑动窗口防重复** | **任意连续 8 镜**内同一主素材 ≤ 2 次；禁止连续 2 镜同静图且运镜未变；全片同静图 ≤ `max(3, 8%)` | 同一段长视频通过不同 `from` 秒数切段；多备现场照与报道截图轮换或拼 `bgWall` |
| **Q6 场景多样性** | 除 `host`/`footage` 外，同场景连续 **≤ 2 镜**；>40s ≥4 种、>120s ≥6 种、>300s ≥8 种 | 30 分钟长片综合使用实拍、新闻墙、公文、图表、关系网、时间线、对撞与判断 |
| **Q7 开场抓取** | 第一镜 **≤ 8 秒** | 开场第一句钩子说完立刻切入现场或下一镜 |

---

## 背景设计四级体系（替代旧版织物底，详见 `references/background-design.md`）

| 优先级 | 写法 | 适用场景 | 核心参数 |
|---|---|---|---|
| **1. 视频铺底** | `"bgClip": "<片段名>"` | 人物卡、观点对照、对撞、新闻评论全场景 | `bgDim: 0.36`, `bgBlur: 2.2`, `bgPush: [1.04, 1.14]`, `bgLoop: true`（默认自动循环防冻帧） |
| **2. 新闻/素材平铺墙** | `"bgWall": ["img1", "img2", ...]` | 缺视频片段时；多方舆论、媒体交锋、公文/事件背景 | `bgWallLayout`: `"grid"`（视差网格） / `"scroll"`（三行对向卷轴） / `"slant"`（2.5D 斜面墙）；`bgWallCols`, `bgWallSpeed` |
| **3. 实景大图底** | `"bgImg": "assets/img/xxx.jpg"` | 特定地点、建筑、集会现场照铺底 | `bgDim`, `bgBlur`, `bgSat`, `bgTint`, `bgPush`, `bgPan` |
| **4. 承接过渡底** | `"enter": "blur"` / `"flat"` | 上一镜为真素材底，下一镜切图表/数字/转述 | 上一镜虚化退成底，或倒成透视桌面立起新主角 |
| **5. 数据面板例外** | `"bgMode": "studio-data"` / `"solid-data"` | **仅限白名单纯数据场景**（`number` / `bars` / `chart` 等），全片 **≤ 15%** | `"studio-data"` 为动态演播室网格数据大屏；`"solid-data"` 为极简深色数据底 |

---

## 标准命令（单章调试 → 长片分章交付）

```bash
# 1. 建新片或新章节目录（自带 shotlist.json + 通用 film.js + 过 Q1–Q7 脚手架）
node scripts/new_film.mjs <目录> --region hongkong              # 台湾: taiwan · 澳门: macau
node scripts/new_film.mjs <目录> --region hongkong --lang zh-CN # 港澳议题普通话版

# 2. 校验事实底稿（支持 shotlist.json 及 shotsFiles 分章文件；0 干净 / 1 必须修 / 2 提醒）
python3 scripts/check_editorial.py <目录>/editorial.json

# 3. 配音 + 逐字时间线（草稿估时可先用 node scripts/timeline_stub.mjs）
python3 scripts/temp_voice.py <目录>/script.json
python3 scripts/export_captions.py <目录>

# 4. 镜头表 + Q1–Q7 质量门禁硬检（没过退出码 1，长片无镜数限制）
node scripts/render.mjs --dir <目录> --check-policy politics --check
node scripts/preflight.mjs --dir <目录> --stage draft

# 5. 分页出抽帧总览图（>24 镜自动分页 sheet_01.png...，也可用 --chapter 或 --shots 过滤）
node scripts/render.mjs --dir <目录> --check-policy politics --sheet --sheet-size 24
node scripts/render.mjs --dir <目录> --check-policy politics --sheet --chapter ch01
node scripts/render.mjs --dir <目录> --page cover.html --cover --cover-h 720
node scripts/render.mjs --dir <目录> --page cover.html --cover --cover-h 1080

# 6. 渲视频 + 混音 + 封装章节/单集成片
node scripts/render.mjs --dir <目录> --check-policy politics --video --h 720
python3 scripts/mix.py <目录> --check
ffmpeg -y -i <目录>/out/visual_720.mp4 -i <目录>/mix_master.wav -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart <目录>/out/final_burned_720.mp4

# 7. 20–30 分钟分章合并成整期节目（无损拼接 MP4 + 偏移合并 SRT/VTT + 输出 chapters.txt）
node scripts/concat_chapters.mjs --out <整期输出目录> ch01 ch02 ch03 ch04 ch05 ch06 ch07 ch08 --video final_burned_720.mp4 --name episode_720

# 8. 交片终检（核对门禁、占位图已清、音画同步、封面与 out/review.json）
node scripts/preflight.mjs --dir <目录> --stage delivery
```

> 老片子升级渲染库用 `node scripts/new_film.mjs <目录> --sync`（只更新 `lib/` 和 `assets/kit/`，不动镜头表和素材）。
> 20–30 分钟长片也可用单个目录并在 `shotlist.json` 中写 `"shotsFiles": ["chapters/ch01.json", ...]` 拆分维护。

---

## 文档导航

| 需要什么 | 看哪份 |
|---|---|
| **20–30 分钟八板块节目结构、长片节奏与分章工程** | `references/program-structure.md` |
| **零纯色背景设计、`bgClip`/`bgWall`/`bgImg` 与数据面板例外** | `references/background-design.md` |
| **时政导演思维：三关检验、静音测试与导演分镜表** | `references/thinking.md` |
| **镜头调度、2.5D 分层视差、运动模糊与 `motion_check.py`** | `references/motion.md` |
| **跨镜承接语法、接力运镜与口播形态变形** | `references/grammar.md` |
| **开场钩子菜单与长片章节微钩子** | `references/opening.md` |
| **多分镜可抄配方、无视频降级、双 AI 交接** | `references/politics-recipes.md` |
| **Q1–Q7 质量门禁 + P1–P28 时政事实立场规则** | `references/politics-rules.md` / `references/rules.md` |
| **立场、四种风格、情绪曲线、去 AI 味叙事** | `references/politics-editorial.md` |
| **真人口播五形态与抠像挂墙调度** | `references/presenter.md` |
| **配音、原声波形剪口、音效与长片混音** | `references/audio.md` / `references/volcengine-dubbing.md` |
| **台湾用词、港澳粤语、普通话配音规范** | `references/local-language.md` |
| **封面设计、粗描边花字与无角标规范** | `references/local-native-style.md` / `references/style.md` |
| **找素材、网页截图、视频/PDF 抓取与抠像** | `references/politics-sourcing.md` / `references/sourcing.md` |
| **逐站流程、踩坑录与交片自检复核卡** | `references/politics-production.md` / `references/lessons.md` / `references/review.md` / `references/self-review.md` |
| **全部 40+ 场景参数大全** | `kit/README.md` |
