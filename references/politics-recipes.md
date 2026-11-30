# 时政多分镜配方与 AI 分工交接指南

这份文档解决一个核心问题：**让不能看图的模型也能按成熟电视/网评节奏出片，不再整片堆字卡、一张图用到尾。**

所有片段均采用 **`shotlist.json`**（配合通用 `film.js`），直接复制到 `shotlist.json` 的 `shots` 数组里替换路径和文案即可。

---

## 一、八套直接可抄的分镜配方

### 配方 A：钩子开场（≤ 8 秒，第一句说完就切现场）

不要把开场写成 12 秒静图字卡。用 `local-hero` 砸出核心疑问（3–5 秒），紧接切到 `footage` 现场或新闻画面：

```json
[
  {
    "scene": "local-hero",
    "until": "@b02",
    "says": "抛出核心疑问，第一帧就有大字与当事人",
    "claimIds": ["c1"], "sourceIds": ["s1"],
    "headline": "又押後？", "sub": "講咗咁耐",
    "img": "assets/img/hook_person.png", "imgW": 1600, "imgH": 1200,
    "personX": 1320, "personY": 100, "personH": 920,
    "fill": "#ffd60a", "accent": "#ffffff", "burst": true,
    "sticker": "?", "shakeAt": "@b01:押後",
    "bgC1": "#c8231a", "bgC2": "#2a0b02", "tone": "charcoal"
  },
  {
    "scene": "footage",
    "until": "@b03",
    "says": "紧接切到记者会/现场实拍画面，交代事件发生地",
    "claimIds": ["c1"], "sourceIds": ["s2"],
    "clip": "press_open", "push": [1.0, 1.07], "tone": "charcoal"
  }
]
```

### 配方 B：原声 + 原文刷黄 + 分屏反驳（黄金证据链）

有当事人原声（`script.json` 里配了 `bite`）时，用 `footage` 满屏放原声（原声段最长可到 9 秒），紧接用 `article` 或 `pol-evidence` 刷黄公文/报道原文，再用 `host: "split"` 左主播右证据逐条反驳：

```json
[
  {
    "scene": "footage",
    "until": "@b04",
    "says": "放当事人 4 秒原声，画面和声音来自同一段源片",
    "claimIds": ["c2"], "sourceIds": ["s1"],
    "clip": "bite_b03", "push": [1.0, 1.05], "tone": "charcoal"
  },
  {
    "scene": "article",
    "until": "@b05",
    "says": "立刻拉出官方公报或报道截图，荧光笔刷黄关键数字/原句",
    "claimIds": ["c3"], "sourceIds": ["s2"],
    "img": "assets/img/gov_press.png",
    "hl": [[210, 340, 820, 68]],
    "zoom": "@b04:公報", "hlAt": "@b04:八月", "tone": "navy"
  },
  {
    "scene": "pol-evidence",
    "until": "@b06",
    "host": "split",
    "says": "主持人占左半屏，右半屏摊开审计/预算原文逐条反驳",
    "claimIds": ["c3"], "sourceIds": ["s2"],
    "img": "assets/img/audit_page.png",
    "hlBox": [320, 420, 960, 64], "hlAt": "@b05:預算",
    "badge": "帳目對不上"
  }
]
```

### 配方 C：昨非今是 / 翻车打脸（2 镜组合）

不要只靠 `pol-slap` 纯字卡：先用 `footage` 或 `local-clash` 露出当事人实拍/人物，再接 `pol-slap` 砸印章（注意 `pol-slap` 计入字卡配额 V2，一条片最多 1 次）：

```json
[
  {
    "scene": "local-clash",
    "until": "@b07",
    "says": "把两方当事人或前后两种说法同框对撞",
    "claimIds": ["c4"], "sourceIds": ["s1", "s3"],
    "left": {"img": "assets/img/side_a.png", "name": "當年說法", "color": "#2563eb"},
    "right": {"img": "assets/img/side_b.png", "name": "最新回應", "color": "#dc2626"},
    "at": ["@b06:最新"]
  },
  {
    "scene": "pol-slap",
    "until": "@b08",
    "says": "左右对照当年承诺与如今现实，重重盖下印章",
    "claimIds": ["c4"], "sourceIds": ["s1", "s3"],
    "pastTitle": "當年承諾", "past": "「公開透明、如期上路」",
    "nowTitle": "最新方案", "now": "期程與預算全面留白",
    "stampText": "自打臉", "stampAt": "@b07:留白"
  }
]
```

### 配方 D：数据与多方对照 + 新闻小屏（`host: "box"`）

讲数据、票数、预算比例时，不要把数字写进 `statement` 字卡里；用 `number` / `bars` / `desk`，有口播素材就叠加 `host: "box"`（右上角 16:9 新闻台主播小屏，完全避开底部字幕和左下角来源角标）：

```json
[
  {
    "scene": "number",
    "until": "@b09",
    "host": "box",
    "says": "把核心预算或受影响人数直接放大成视觉锚点",
    "claimIds": ["c5"], "sourceIds": ["s2"],
    "value": "11 萬戶", "brow": "全港受影響基層住戶",
    "sub": {"label": "合規門檻", "value": "8㎡", "at": "@b08:八平方"},
    "tone": "navy"
  },
  {
    "scene": "desk",
    "until": "@b10",
    "host": "box",
    "says": "三篇不同媒体报道或公文摊在桌上依次翻阅",
    "claimIds": ["c5"], "sourceIds": ["s2", "s3"],
    "items": [
      {"img": "assets/img/news_1.png", "hl": [[180, 260, 700, 64]]},
      {"img": "assets/img/news_2.png", "at": "@b09:另一邊", "hl": [[200, 310, 680, 64]]}
    ],
    "read": {"i": 1, "at": "@b09:落差"}, "tone": "navy"
  }
]
```

### 配方 E：抓不到视频时的正确降级（拒绝全片纯字卡）

当 YouTube / 电视源抓不到视频片段时，**绝对不要把整条片写成 `statement` + `local-quote-card` + `verdict`！**
用下面 5 种**静态真素材 + 数据构造**组合，不用一帧视频也能轻松拿到真素材 ≥ 50%、字卡 ≤ 25%：

| 原想放视频的地方 | 正确降级场景 | 计入 V1 真素材？ |
|---|---|---|
| 记者会 / 议会现场 | `footage`（高清新闻照片 + 慢推 `push:[1, 1.09]`）或 `frames`（3–4 张现场照轮播） | ✅ 是 |
| 新闻报道 / 政府公报 | `article`（`snap_news.mjs` 网页截图 + `hl` 荧光笔刷黄）或 `pol-evidence`（PDF 截页） | ✅ 是 |
| 多家媒体 / 多份文件 | `desk`（2–4 张报道截图桌面透视翻阅） | ✅ 是 |
| 关键政治人物履历/举措 | `profile`（人物照片/抠像 + 2–3 条事实挂 `at`）或 `person`（抠像 + 双组巨字） | ✅ 是 |
| 数据、占比、预算对比 | `number` / `bars` / `compare` / `map`（图形构造，不占字卡配额） | 不占 V2 字卡 |

### 配方 F：全片零纯色背景 + 动态新闻演播室数据大屏（`bgImg` / `bgClip` / `bgMode`）

**全片避免大面积纯色底和长时间静止固定镜头**。`kit.js` 已为所有场景内置通用动态背景参数，随手加两行即可消灭纯色背景并自带持续推拉运镜：

1. **人物 / 冲突 / 多框 / 立场对比场景**：叠真实大场面照片（如演讲密密麻麻人群照）或实拍视频作底：
   ```json
   "bgImg": "assets/img/rally_crowd.jpg",
   "bgDim": 0.36, "bgBlur": 2.5, "bgPush": [1.03, 1.15]
   ```
   或直接铺实拍动态视频（零静帧感）：
   ```json
   "bgClip": "ocean_plaza", "bgDim": 0.32, "bgBlur": 3.5
   ```
2. **数据 / 图表 / 公报场景（`article`、`bars`、`compare`、`number`）**：开启广播级动态新闻大屏背景（流动网格 + 动态柱状图 + 双趋势折线 + 扫描光束）：
   ```json
   "bgMode": "studio-data", "tone": "navy"
   ```

### 配方 G：跨镜接力运镜 + 转折点情绪特效（`local-hero` → `local-clash`）

当需要从「主角 A 登场」无缝切到「A 与 B 对照且 B 遭遇转折/败选/翻车」时，不要硬切两张孤立静图，用内置的跨镜接力运镜 + 喜剧化新闻特效：

```json
[
  {
    "scene": "local-hero",
    "until": "@b02",
    "says": "主角 A 登场，末尾平滑缩小并平移至左侧 1/3 接力下一镜",
    "headline": "主角A穩穩連任", "sub": "781,312 票 · 53.72%",
    "img": "assets/img/person_a_cut.png", "imgW": 1920, "imgH": 2400,
    "personX": 1340, "personY": 95, "personH": 970,
    "rim": "#3b82f6", "exitToLeft": true,
    "bgClip": "crowd_a", "bgDim": 0.42, "bgBlur": 2,
    "claimIds": ["c1"], "sourceIds": ["s1"]
  },
  {
    "scene": "local-clash",
    "until": "@b03",
    "says": "A 稳居左 1/3，B 放大占据右 2/3，背景为 B 的演讲人潮，转折词瞬间触发乌云下雨与流汗特效",
    "handoff": "from-left", "focusAt": "@b02:主角B",
    "left":  { "img": "assets/img/person_a_cut.png", "name": "主角A", "line": "53.7%", "rim": "#3b82f6" },
    "right": { "img": "assets/img/person_b_cut.png", "name": "主角B", "line": "45.7%", "rim": "#22c55e",
               "fx": "storm+sweat", "fxAt": "@b02:宣布敗選" },
    "clash": "差 11.6 萬票", "at": ["@b02", "@b02:主角B"],
    "bgImg": "assets/img/rally_b_crowd.jpg", "bgDim": 0.46, "bgBlur": 1.8, "bgPush": [1.03, 1.15],
    "claimIds": ["c1"], "sourceIds": ["s1"]
  }
]
```

- `fx` 可选值：`"storm"`（乌云+闪电）、`"rain"`（下雨）、`"sweat"`（流汗）、`"storm+sweat"`（乌云下雨闪电+流汗，并伴随人物轻微降饱和度）。

### 配方 H：去 AI 味真人文案 & 实拍/模板避坑清单

1. **去 AI 味口播文案规范**：
   - **禁用结构套话**：禁止“今天我们撕开四层窗户纸”“第一……第二……第三……”“综上所述”这类 AI 分层腔；改为真人即兴聊天的因果递进，允许自然口语衔接、反问与语气词（如台湾「我跟你講啦」「嘛」「怎跑出」「趴」）。
   - **融入在地网络热词 + 鲜明风格**：贴合本地语境词（如「洋流」「青鳥」「小草」「同溫層」「基本盤」「拉抬小雞」），风格可选如「中老年资深评论者：众人皆醉唯我独醒、清高自得、缓缓道来」；但数据、民调与人物原话必须有据可查，并在收尾留出平衡视角。
   - **慢语速拆镜防 V4 报错**：当采用 4.5–5.0 字/秒的慢语速时，单句时长常达 9–12 秒，必须把长句按语义拆成 2 个 4–6 秒分镜（用 `@b04:關鍵詞` 作 `until`），保持每镜节奏鲜活且过 V4/V9 配额（开场第 1 镜可先用 4–5 秒 `footage` 实拍钩子再切 `local-hero`）。
2. **实拍裁标与模板参数避坑（实测高频坑）**：
   - **实拍视频优先于静图**（清晰度一般也没关系），但抽帧后必须在 `out/sheet.png` 逐格肉眼查边角台标/水印；若角落有残留台标，直接在 `footage` 上加 `"push": [1.18, 1.28], "focus": [1120, 490]` 局部推近裁出画外。
   - **`compare` 场景只接受纯数字/百分比**（如 `"48.6%"`、`50`），`rows[].left`/`right` 填中文会渲染成 `[object Object]`；纯文字双向对比请用 `stance-matrix`。
   - **`local-quote-card` 的 `hl` 传单字符串**（勿传数组），且 `hlAt` 必须晚于本镜起始时刻，否则进镜即全亮无刷色动画。
   - **`frames` 的 `pin.value` 仅接受数字**；纯文字说明放 `label`。
---

## 二、真人口播五种形态速查（`kit/host.js`）

启用方法：在 `shotlist.json` 顶层写 `"host": {"name": "host", "faceY": 280}`（前提是已抽 30fps 口播帧到 `assets/clips/host/` 并登记 `counts.json`）。

| 写法 | 版面形态 | 最适合的语境 | 备注 |
|---|---|---|---|
| `"scene": "host"` | 全屏房间（支持 `zoom`、`items` 挂墙照片、`swap` 身后换世界） | 开场立论、转折提问、最终定调 | 回到全屏可写 `"enter": "grow"` 从任意小窗平滑放大 |
| `"host": "pip"` | 左下角圆窗（浮在全屏素材上） | 轻节奏实拍/图表伴随解说 | 若左下角开启了 `.pol-badge` 角标，优先改用 `box` |
| `"host": "box"` | 右上角 16:9 新闻台主播小屏 | 满屏新闻实拍、数据图、公文截图时露脸 | **完全避开底部硬字幕与左下角角标** |
| `"host": "split"` | 左半屏主播 + 右半屏 16:9 证据板（等高并排） | **逐条反驳、对照公文、拆解立场分歧** | 主播与证据并重，底部留足字幕空间 |
| `"host": "window"` | 左 16:9 大图板 + 右竖窗主播 | 细节较多的图表/地图需要更大面积 | 面板宽 1216px，比 `split` 更偏向展示大图表 |

所有形态之间（`room ↔ pip ↔ window ↔ split ↔ box`）均自动平滑 `morph` 过渡，无需手写过渡代码。

---

## 三、双 AI 分工与交接协议

没有视觉能力的快模型（如 DeepSeek flash）**不适合自己找素材或凭空设计画面**，最稳的生产线是“编导/找素材”与“镜头表执行”分工：

| 角色 | 负责什么 | 交付产物 |
|---|---|---|
| **上游编导**（能上网、能看图，如 Antigravity / 人工） | 查证事实、写文案并做好 `caption_segments`、抓取真实视频片段/新闻截图/人物图、写逐镜导演表 | `editorial.json`、`script.json`、`assets/`（`img/` + `clips/` + `counts.json`）、`director.md` |
| **执行模型**（如 DeepSeek flash / CodeBuddy） | 严格按 `director.md` 和已有 `assets/` 填 `shotlist.json`，循环跑 `--check` 修到 V1–V9 全过，再出 `--sheet` 与 720p | `shotlist.json`、`out/sheet.png`、`out/final_burned_720.mp4` |
| **终审**（能看图的模型或本人） | 看 `out/sheet.png` 与关键帧，核对构图、遮挡、人物归属与事实准确度，提出改单或签 `out/review.json` | 改单 / `out/review.json` |

### `director.md` 最小交接格式（上游给下游）

上游只需交一张简表，下游就能零歧义填完 `shotlist.json`：

```markdown
| 镜 | 到哪句 | 建议场景 | 画面主旨 (says) | 指定素材 | 关键落点 (at) | claimIds / sourceIds |
|---|---|---|---|---|---|---|
| 1 | @b02 | local-hero | 开场抛出暂缓疑问 | assets/img/hk-two.png | shakeAt: @b01:押後 | c1 / s1,s2 |
| 2 | @b03 | footage | 记者会现场全貌 | assets/img/hk-clean.jpg | push 1→1.09 | c1 / s2 |
| 3 | @b04 | article | 政府公报刷黄配套不足 | assets/img/press_p1.png | zoom @b03:社會, hl @b03:配套 | c2 / s1 |
```

> **底线提醒**：立场可以鲜明，但真实政治人物的原话、事件日期、头衔身份不能编；真人口播必须使用自有主持人或明确标注的数字人，不得伪造真实公众人物出镜发言。
