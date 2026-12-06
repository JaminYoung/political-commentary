# 模板库参数大全（kit）

**一条片 = 一张结构化 `shotlist.json`（长片可用 `shotsFiles` 分章节 JSON）。** 每一镜选一个场景模板，填这一镜的 `says`、背景素材（`bgClip`/`bgWall`/`bgImg`/`enter`）和内容字段；2.5D 镜头推进、运动模糊、景深与文字字号全部由模板统一接管。

- **规则与质量门禁**：所有镜头须通过 **Q1–Q7** 门禁（不限总镜数与时长，零纯色/织物背景硬检查），详见 `references/rules.md` 与 `references/politics-rules.md`。
- **背景设计规范**：非纯数据面板场景禁止使用纯色底，详见 `references/background-design.md`。
- **示例库预览**：`kit/gallery/` 留存了底层各基础模板的结构预览图（含早期占位图），实际制作必须使用真实素材并配齐动态背景。

---

## 一、镜头通用字段与背景参数（所有场景可用）

| 字段 | 写什么 |
|---|---|
| `scene` | 场景名（下表 40+ 个场景任选） |
| `until` | 这一镜何时结束：通常写下一句开口 `'@b05'`，或念到某词 `'@b05:預算'`。最后一镜不写 `until` = 到片尾 |
| `says` | 这一镜让观众多懂了什么（一句话）。写不出来说明这一镜没想清楚 |
| `chapter` / `section` | 长片章节标识（如 `'ch03_origins'`），用于 `--sheet --chapter` 局部抽帧与分章统计 |
| `enter` | 可选进场方式：`'cut'`（默认）· `'blur'`（上一镜虚化当底）· `'flat'`（上一镜倒成桌面）· `'through'`（推过镜头）· `'whip'` / `'whip-left'`（甩入）· `'push'` / `'push-right'`（`person` 横推换人）· `'fade'`（少用）· `'grow'` / `'drop'`（`host` 回全屏） |
| `claimIds` / `sourceIds` | 时政事实关联 `editorial.json` 中的论点与来源 ID 数组 |
| `bgClip` | **视频循环底**：`assets/clips/<名>/` 帧序列；配套 `bgFrom`（起始秒）、`bgRate`（倍速）、`bgLoop`（默认 `true` 自动循环） |
| `bgWall` | **多图新闻/现场平铺墙**：图片路径数组 `['assets/img/n1.jpg', ...]`；配套 `bgWallLayout`（`'grid'` 网格 \| `'scroll'` 三行对向卷轴 \| `'slant'` 2.5D 斜面墙）、`bgWallCols`（默认 4）、`bgWallSpeed`（`scroll` 速度，默认 28 px/s） |
| `bgImg` | **实景大图底**：单张现场大图路径，默认自带缓慢推拉摇移 |
| `bgDim` / `bgBlur` / `bgSat` / `bgTint` | 背景调控：亮度（默认 0.34–0.36）、模糊（默认 1.8–2.2px）、饱和度（默认 0.92–1.1）、叠加染色层（如 `'rgba(8,16,32,0.42)'`） |
| `bgPush` / `bgPan` | 背景自主微动区间：`bgPush: [1.03, 1.12]`、`bgPan: [-24, -10, 24, 10]` |
| `bgMode` | **仅限纯数据面板白名单场景**（全片 ≤ 15%）：`'studio-data'`（演播室动态数据网格大屏）或 `'solid-data'`（极简深色数据底） |
| `host` | 可选口播小窗形态：`'box'`（右上角新闻小屏）· `'split'`（左主播右证据板）· `'window'`（左大图右竖窗）· `'pip'`（左下圆窗） |

### 时刻写法（一律挂在配音字面上，不写死秒数）
| 写法 | 含义 |
|---|---|
| `'@b05'` | 句子 `b05` 开口 |
| `'@b05:預算'` | `b05` 念到「預算」那一刻 |
| `'@b05:預算#2'` | 第二次念到「預算」 |
| `'@b05:END'` | `b05` 说完 |
| `'@b05:預算+0.3'` | 念到后偏移 0.3 秒（支持负数） |
| `'@bite_b10'` / `'@bite_b10:END'` | `b10` 后附原声插段起止 |

---

## 二、选场景速查

### 1. 时政核心特化场景（`politics.js` + `local_native.js`）
| 场景 | 适用语境 | 核心参数（记住加 `bgClip` / `bgWall` / `bgImg` / `enter:"blur"`） |
|---|---|---|
| `local-hero` / `pol-hero` | 焦点人物抠像大头 + 粗描边爆字（开场钩子、章节高潮、左退接力） | `headline` `sub` `img` `imgW` `imgH` `personX` `personY` `personH` `rim` `burst` `sticker` `shakeAt` `exitToLeft` `fx` `fxAt` |
| `local-clash` | 左右双人/双阵营同框对撞（支持接力退左占 1/3、右扩占 2/3） | `left` `{img\|clip, name, line, rim, fx, fxAt}`、`right`、`clash`、`handoff:'from-left'`、`focusAt`、`at` |
| `pol-slap` | 昔今打脸对照（当年承诺 vs 如今翻车现实）+ 砸红印章 | `pastTitle` `past` `nowTitle` `now` `stampText` `stampAt` |
| `pol-evidence` | 公文/审计/报道原文大图局部大比例推进 + 荧光笔划线 | `img` `imgW` `focusX` `focusY` `hlBox:[x,y,w,h]` `hlAt` `badge` |
| `local-quote-card` | 当事人或文件原话金句大字（重点词刷亮） | `text` `hl` `hlAt` `who` `img`（或配 `bgWall`/`bgClip`）`size` |
| `stance-matrix` | 同题 2–4 方公开立场并排（主体、观点、依据依次亮起） | `topic` `sides:[{name, short, tag, color, view, basis, at}]` `quote` `note` |
| `event-timeline` | 2–5 个绝对日期节点事件轴 + 末尾 `pending` 待观察虚线卡 | `events:[{date, title, who, note, at, pending}]` `title` |
| `verdict` | 阶段/全片收束判断 + 2–3 条支撑证据 + 反转条件 + 观察点 | `judgment` `support` `counter` `watch` `nature` `style` |
| `panel` | 2–4 行「名目 → 数值/状态」逐行亮起对照（`layout:'rows'\|'steps'`） | `title` `rows:[{label, value, tone:'bad'\|'ok'\|'warn', at}]` `layout` `note` |

### 2. 真画面、报道与实证（`scenes.js`）
| 场景 | 适用语境 | 核心参数 |
|---|---|---|
| `footage` | 全屏现场视频或新闻照慢推，支持裁标放大与角上圆盘徽章 | `img` 或 `clip` `from` `rate` `push:[1,1.08]` `focus:[x,y]` `settle` `badge` |
| `montage` | 前景钉住核心数字/标题/圆盘，底下 3 段以上实拍快切压暗退底 | `items`（≥3） `pin:{value\|title\|disc}` `step`（默认 0.42） `br` `sat` |
| `frames` | 1–3 个白边实拍画框依次甩入并列；可 `fill` 推满屏接 `footage` | `items:[{img\|clip, label, at}]` `pin` `fill:{i, at}` |
| `article` | 网页/PDF 原文整页展示 → 推近到那一句 → 荧光笔刷黄（必停 ≥1s） | `img` `hl:[[x,y,w,h]]` `zoom` `hlAt` `tilt`（或抓不到时用 `mock`） |
| `desk` | 2–5 张媒体截图摊在 3D 桌面依次滑过翻阅，`read` 抬平刷黄 | `items:[{img, at, hl}]` `all` `read:{i, at}` `tilt` |
| `headlines` | 6–12 条媒体标题平铺成墙，只亮起最反常的一句推近刷黄 | `items:[{src, title, date}]` `pick:{i, at}` `mark` |
| `popup` | 从上一镜冻住的画面里撑开一个小窗播证据或原声，到 `back` 缩回 | `img` 或 `clip` `from` `to` `back` |
| `device` | 手机或电脑界面截图装进外框推近框选重点 | `img` `kind:'phone'\|'laptop'` `hl:[x,y,w,h]` `zoom` `label` |

### 3. 人物与结构关系（`scenes.js` + `scenes_plus.js`）
| 场景 | 适用语境 | 核心参数 |
|---|---|---|
| `person` | 逐帧抠像站在巨字前，支持念词翻字 `flip`、肩旁小卡 `cards`、原片换底 `from` | `img` `words` `color` `brow` `flip` `cards` `from`（必配 `bgClip`/`bgWall`） |
| `profile` | 关键人物首次出场（抠像或照片圆盘 + 身份 + 2–3 条事实） | `name` `title` `img` 或 `photo` `facts` `tag` `color` |
| `quote` | 头像圆盘 + 一句中文原话关键词刷亮 + 出处 | `text` `who:{name, title, photo, color}` `hl` `hlAt` `orig` `source` |
| `discs` | 2–6 个政党/部门/人物照片圆盘并列，支持 `nest` 归并与 `gray` 出局 | `items:[{id, name, photo, color, tag, at}]` `steps` |
| `network` | 利益流向、人事关系网、资金循环，支持箭头流动与节点弹证 `pop` | `nodes` `links` `steps:[{at, focus, link, flow, loop, pop}]` `layout` |
| `flow` | 法案流程、行政问责链条与条件打勾/打叉 | `nodes`（`pos:[列,行]`） `links` `steps:[{mark, focus, gray}]` |
| `chain` | 3–4 环因果推进竖卡（政策 → 反应 → 代价 → 追责） | `items:[{at, title, img\|value, color, sub}]` |
| `timeline` | 光轴年代时间线（长跨度历史沿革） | `nodes:[{id, year, title, color, at}]` |
| `map` | 经纬度示意地图与跨区航线/影响圈（精确国界请于 `under` 传入标准底图） | `nodes:[{id, lon, lat, label, at}]` `links` `steps` `under` |
| `cards3d` | 从 4–9 个地区/机构卡片里拎出一张主角放大置前 | `cards` `key` `keyAt` `text:{zh, at}` |
| `board` | 自定义混合世界舞台（圆盘 + 大数 + 画框混排） | `nodes` `links` `steps` `layout` |

### 4. 数据面板白名单场景（支持 `bgClip`/`bgWall`/`enter:"flat"`，少量可用 `bgMode:"studio-data"`）
| 场景 | 适用语境 | 核心参数 |
|---|---|---|
| `number` | 决定性总数、票数或预算额（仅在累加时用 `roll`；支持 `sub` 小卡） | `value` `brow` `roll:{from, at, stop}` `sub:{label, value, at}` `color` |
| `equation` | 几项预算或人数换算（如总经费 ÷ 受惠人数） | `terms:[{value, label, at}, {op:'÷'}, ...]` `brow` |
| `change` | 前后两期同一指标的涨跌倍差 | `from:{value, label}` `to:{value, label, at}` `mult` `color` |
| `stats` | 2–4 个同级数字一字排开依次亮出 | `items:[{label, value, color, photo, at}]` `light` |
| `bars` | 2–5 根低机位柱状对比，支持 `gap` 沿差距抬升画括号 | `bars:[{label, value, color, at}]` `gap:{at, a, b, text}` |
| `versus` | 悬殊比例的两个数值按真实面积缩放圆盘对比 | `items:[{id, name, color, tag:{label, value}}]` |
| `chart` | 多年/多季度趋势折线与面积图，支持跟线滚动累计数 | `x` `values` `kind` `unit` `draw` `total` `mark` |
| `line` | 真实日线走势（支持标极值、回溯历史低点水平虚线与局部推近变红） | `data` `title` `draw` `marks` `level` `focus` |
| `share` | 预算或席次构成占比圆环 | `parts:[{label, value, color}]` `focus` `center` |
| `ranking` | 5 项以上排行榜，支持 `climb` 从末尾爬向第一名 | `rows:[{name, value, color}]` `climb` `focus` |
| `compare` | 两方逐行硬指标对比（**仅填纯数字/百分比**，文字请用 `stance-matrix`） | `left` `right` `rows:[{label, left, right, win, at}]` |

### 5. 结构、开场与真人口播（`scenes.js` + `host.js`）
| 场景 | 适用语境 | 核心参数 |
|---|---|---|
| `flash` | 开场全网热词快闪（≥8 条出处每 5 帧换一次） | `keyword` `items:[{cat, left, right, sum}]` `every` |
| `title` | 片名卡或长片章节卡（正片务必配 `items` 实拍或 `bgClip`/`bgWall`） | `title` `brow` `kind:'film'\|'chapter'` `num` `year` `items` |
| `agenda` | 长片目录与章节进度提示（必配 `bgClip`/`bgWall`/`bgImg`） | `items` `title` `at` `cur` |
| `statement` | 1–2 行大字金句压实判断（必配 `items` 实拍或 `bgWall`） | `lines` `hl` `at` `brow` `items` `color` |
| `host` | 真人/数字人主播全屏（景别跳 `zoom`、身后挂墙 `items`、实景换底 `swap`） | `zoom` `items` `swap:{at, words, bgClip\|bgWall}` |
| `custom` | 模板对不上时手写单镜 | `render:(t, c) => HTML`（可调用 `c.bg`、`S25`、`MV`、`KIT`） |

---

## 三、常见报错与检查修法

- **`质量门禁 [Q1]`**：某非数据镜裸用了纯色或织物底 → 加上 `bgClip`、`bgWall`、`bgImg` 或 `enter: "blur"|"flat"`；或数据面板超过 15% → 为部分数据镜补上视频/新闻墙铺底。
- **`质量门禁 [Q2] / [Q3]`**：真素材不够 45% 或字卡超 30% → 把纯字对比拆给 `footage`、`article`、`desk`、`frames`，或给非字卡解释镜加上 `bgClip`/`bgWall`。
- **`质量门禁 [Q4]`**：长镜头缺乏落点或包装占比超 18% → 按语义拆镜，或挂真实的 `at`/`steps`/`zoom`/`hlAt`；`local-hero` 不要连镜。
- **`质量门禁 [Q5]`**：8 镜窗口内同素材超 2 次或连续两镜同静图未换推拉 → 长视频通过不同 `from` 秒数切片，静图更换角度或组入 `bgWall`。
- **`某词找不到`**：`'@句id:词'` 必须与 `script.json` 原文一字不差（包括读法汉字），重复出现用 `#2`。
