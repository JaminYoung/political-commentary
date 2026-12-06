# 时政多分镜配方与 AI 分工交接指南

这份文档提供直接可用的 JSON 镜头表配方（`shotlist.json` / `chapters/*.json`），保证每一镜满足 **Q1–Q7（零纯色/织物背景、无限镜数比例制）**，无视觉能力的执行模型也能稳定出片。

---

## 一、十套直接可用的镜头配方

### 配方 A：零纯色钩子开场（≤ 8 秒，第一句说完就切现场）

**严禁把开头写成裸奔纯渐变 `bgC1`/`bgC2`**。用 `local-hero` 配 `bgClip` 或 `bgWall` 砸出核心疑问（3–5 秒），紧接切到 `footage` 现场画面：

```json
[
  {
    "chapter": "ch01_hook",
    "scene": "local-hero",
    "until": "@b02",
    "says": "抛出核心疑问，第一帧就有大字、当事人与新闻墙铺底",
    "claimIds": ["c1"], "sourceIds": ["s1"],
    "headline": "又押後？", "sub": "講咗咁耐",
    "img": "assets/img/hook_person.png", "imgW": 1600, "imgH": 1200,
    "personX": 1320, "personY": 100, "personH": 920,
    "fill": "#ffd60a", "accent": "#ffffff", "burst": true,
    "sticker": "?", "shakeAt": "@b01:押後",
    "bgWall": ["assets/img/news_1.jpg", "assets/img/news_2.jpg", "assets/img/press_1.jpg", "assets/img/rally_1.jpg"],
    "bgWallLayout": "grid", "bgDim": 0.36, "bgBlur": 1.6
  },
  {
    "chapter": "ch01_hook",
    "scene": "footage",
    "until": "@b03",
    "says": "紧接切到记者会现场实拍画面，交代事件发生地",
    "claimIds": ["c1"], "sourceIds": ["s2"],
    "clip": "press_open", "push": [1.0, 1.07]
  }
]
```

### 配方 B：原声 + 原文刷黄 + 分屏反驳（黄金证据链）

有当事人原声（`script.json` 里配了 `bite`）时，先用 `footage` 满屏放原声（原声段最长可到 20 秒），紧接用 `article` / `pol-evidence`（带 `bgWall` 档案墙或 `enter: "blur"`）刷黄公文原文，再用 `host: "split"`（或叠 `bgClip`）逐条反驳：

```json
[
  {
    "scene": "footage",
    "until": "@b04",
    "says": "放当事人原声，画面和声音来自同一段源片",
    "claimIds": ["c2"], "sourceIds": ["s1"],
    "clip": "bite_b03", "push": [1.0, 1.05]
  },
  {
    "scene": "article",
    "until": "@b05",
    "says": "立刻拉出官方公报或报道截图，荧光笔刷黄关键数字，背后铺档案斜面墙",
    "claimIds": ["c3"], "sourceIds": ["s2"],
    "img": "assets/img/gov_press.png",
    "hl": [[210, 340, 820, 68]],
    "zoom": "@b04:公報", "hlAt": "@b04:八月",
    "bgWall": ["assets/img/gov_p1.png", "assets/img/gov_p2.png", "assets/img/news_1.jpg", "assets/img/news_2.jpg"],
    "bgWallLayout": "slant", "bgDim": 0.30, "bgBlur": 2.2
  },
  {
    "scene": "pol-evidence",
    "until": "@b06",
    "host": "split",
    "says": "主持人占左半屏，右半屏摊开审计原文逐条反驳，背后保留议场视频底",
    "claimIds": ["c3"], "sourceIds": ["s2"],
    "img": "assets/img/audit_page.png",
    "hlBox": [320, 420, 960, 64], "hlAt": "@b05:預算",
    "badge": "帳目對不上",
    "bgClip": "legco_bg", "bgDim": 0.32, "bgBlur": 2.6
  }
]
```

### 配方 C：跨镜接力运镜 + 情绪特效（`local-hero` → `local-clash`）

从「主角 A 登场」无缝切到「A 与 B 对照且 B 遭遇转折/败选/翻车」：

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
    "bgClip": "crowd_a", "bgDim": 0.42, "bgBlur": 2.0,
    "claimIds": ["c1"], "sourceIds": ["s1"]
  },
  {
    "scene": "local-clash",
    "until": "@b03",
    "says": "A 稳居左 1/3，B 放大占据右 2/3，背景为 B 的演讲人潮，转折词触发乌云流汗",
    "handoff": "from-left", "focusAt": "@b02:主角B",
    "left":  { "img": "assets/img/person_a_cut.png", "name": "主角A", "line": "53.7%", "rim": "#3b82f6" },
    "right": { "img": "assets/img/person_b_cut.png", "name": "主角B", "line": "45.7%", "rim": "#22c55e",
               "fx": "storm+sweat", "fxAt": "@b02:宣布敗選" },
    "clash": "差 11.6 萬票", "at": ["@b02", "@b02:主角B"],
    "bgImg": "assets/img/rally_b_crowd.jpg", "bgDim": 0.44, "bgBlur": 1.8, "bgPush": [1.03, 1.15],
    "claimIds": ["c1"], "sourceIds": ["s1"]
  }
]
```

### 配方 D：舆情沸腾 / 昔今打脸（`bgWall` 三行对向滚动墙）

无视频素材时，`bgWallLayout: "scroll"` 能瞬间拉满新闻战情室张力，绝不落入纯色死底：

```json
[
  {
    "scene": "pol-slap",
    "until": "@b08",
    "says": "左右对照当年承诺与如今现实，背后三行媒体报道对向滚过，关键词砸下印章",
    "claimIds": ["c4"], "sourceIds": ["s1", "s3"],
    "pastTitle": "當年承諾", "past": "「公開透明、如期上路」",
    "nowTitle": "最新方案", "now": "期程與預算全面留白",
    "stampText": "自打臉", "stampAt": "@b07:留白",
    "bgWall": ["assets/img/news_1.jpg", "assets/img/news_2.jpg", "assets/img/news_3.jpg", "assets/img/news_4.jpg", "assets/img/press_1.jpg"],
    "bgWallLayout": "scroll", "bgWallSpeed": 30, "bgDim": 0.30, "bgBlur": 1.8
  }
]
```

### 配方 E：新闻桌面 + 倒平立起核心数（`desk` → `number` with `enter: "flat"`）

多份媒体并排翻阅后，直接把桌面倒平变成 3D 背景，立起总金额或投票总数：

```json
[
  {
    "scene": "desk",
    "until": "@b09",
    "says": "三家媒体报道摊在实景桌面上依次翻阅，抬平刷黄关键金额",
    "claimIds": ["c5"], "sourceIds": ["s2", "s3"],
    "bgImg": "assets/img/legco_hall.jpg", "bgDim": 0.30, "bgBlur": 2.4,
    "items": [
      {"img": "assets/img/news_1.jpg", "hl": [[180, 260, 700, 64]]},
      {"img": "assets/img/news_2.jpg", "at": "@b08:另一邊", "hl": [[200, 310, 680, 64]]}
    ],
    "read": {"i": 1, "at": "@b08:落差"}
  },
  {
    "scene": "number",
    "until": "@b10",
    "enter": "flat",
    "host": "box",
    "says": "把桌面报道倒平退成底，核心受影响户数直接立在上方",
    "claimIds": ["c5"], "sourceIds": ["s2"],
    "value": "11 萬戶", "brow": "受影響基層住戶",
    "sub": {"label": "合規門檻", "value": "8㎡", "at": "@b09:八平方"}
  }
]
```

### 配方 F：极少数纯数据面板例外（全片 ≤ 15%）

仅在纯数字、柱状图、走势图等白名单场景中，允许少量开启演播室数据大屏（`"bgMode": "studio-data"`）或极简深色数据底（`"bgMode": "solid-data"`），其余数据镜也建议配 `bgClip` / `bgWall` / `enter: "flat"`：

```json
{
  "scene": "bars",
  "until": "@b12",
  "says": "三年实际执行率对比：宣称投入与实际到位差一大截",
  "claimIds": ["c6"], "sourceIds": ["s2"],
  "bgMode": "studio-data",
  "bars": [
    {"label": "原定目標", "value": "100%", "color": "blue", "at": "@b11:原定"},
    {"label": "實際完成", "value": "23%", "color": "red", "at": "@b11:實際"}
  ],
  "gap": {"at": "@b11:落差", "a": 1, "b": 0, "text": "差 77%"}
}
```

### 配方 G：多方立场交锋与实景虚化承接（`enter: "blur"`）

先播一段现场实拍，下一镜切多方立场矩阵或时间线时，用 `enter: "blur"` 让现场画面虚化当底（或者直接配 `bgClip`/`bgWall`）：

```json
[
  {
    "scene": "footage",
    "until": "@b14",
    "says": "法案委员会吵成一团的现场实拍",
    "clip": "committee_clash", "push": [1.0, 1.07],
    "claimIds": ["c7"], "sourceIds": ["s3"]
  },
  {
    "scene": "stance-matrix",
    "until": "@b16",
    "enter": "blur",
    "says": "基于刚才的冲突现场虚化退成底，摊开三方公开表态与各自依据",
    "claimIds": ["c7"], "sourceIds": ["s3", "s4"],
    "topic": "核心爭議：誰有權決定啟動條款",
    "sides": [
      {"name": "官方提案方", "color": "blue", "view": "行政主導才趕得及進度", "basis": "引用 2025 年修正草案", "at": "@b14:官方"},
      {"name": "反對質詢方", "color": "amber", "view": "繞過審議等於空白授權", "basis": "議事規則第 42 條", "at": "@b15:反對"},
      {"name": "行業公會", "color": "teal", "view": "配套未齊前不應強行罰款", "basis": "問卷八成稱成本難承", "at": "@b15:業界"}
    ]
  }
]
```

### 配方 H：20–30 分钟长片章节过渡 + 首尾呼应

长片不要用纯色章节卡硬切！用前文反常片段 + 带真实 `items` 的 `title(kind: "chapter")` 过渡：

```json
[
  {
    "chapter": "ch04_clash",
    "scene": "title",
    "kind": "chapter",
    "num": "第四章",
    "title": "預算去哪兒了？",
    "year": "2024–2026",
    "until": "@b42",
    "says": "用压暗的议场与公文实拍退成底，切入第四章预算追踪",
    "items": ["assets/img/legco_wide.jpg", "assets/img/budget_cover.jpg", "assets/img/rally_crowd.jpg"],
    "step": 0.65,
    "claimIds": ["c12"], "sourceIds": ["s5"]
  }
]
```

### 配方 I：抓不到视频时的完整平铺墙与实景降级方案

| 原想放视频的场景 | 正确降级做法 | 过 Q1–Q2 吗？ |
|---|---|---|
| 记者会 / 议会现场 | `footage`（高清新闻照 + `push:[1, 1.09]`）或 `frames`（2–3 张现场照并列，配 `bgWall`） | ✅ |
| 人物卡 / 立场 / 打脸背景 | 配 `"bgWall": [...]`（`grid`/`scroll`/`slant`）或 `"bgImg"` 现场大图 | ✅ |
| 公报 / 媒体报道 | `article`（`snap_news.mjs` 截图 + `hl`）或 `pol-evidence` 或 `desk`，叠 `bgWall` | ✅ |
| 关键人物 | `profile`（抠像/圆盘 + 履历）或 `person`（抠像 + 巨字），叠 `bgImg`/`bgWall` | ✅ |

### 配方 J：去 AI 味文案与模板避坑清单

1. **去 AI 味口播文案规范**：禁用“今天我们撕开四层窗户纸”“第一……第二……第三……”“综上所述”这类 AI 套话；改用真实政论主播的自然口语递进与追问，融入当地语境词。长句按语义拆分成 3–6 秒分镜（用 `@b04:關鍵詞` 作 `until`）。
2. **模板参数避坑（实测高频坑）**：
   - **边角台标必须裁干净**：`footage` 加 `"push": [1.18, 1.28], "focus": [x, y]` 放大裁出画外，模糊不算去掉；
   - **`compare` 只传纯数字/百分比**：传中文会渲染出 `[object Object]`，纯文字对比改用 `stance-matrix` 或 `panel`；
   - **`local-quote-card` 的 `hl` 传单字符串**，且 `hlAt` 须晚于镜首时刻；
   - **`frames` 的 `pin.value` 仅传数字**，文字标签放 `pin.brow`。

---

## 二、真人口播五种形态速查（`kit/host.js`）

顶层写 `"host": {"name": "host", "faceY": 280, "bgClip": "studio_bg"}`（确保分屏也有真实背景底）：
- `"scene": "host"`：全屏（支持 `zoom`、`items` 挂墙、`swap` 必须配 `bgClip`/`bgWall`/`bgImg`）；
- `"host": "pip"`：左下角圆窗（若开左下角角标则改用 `box`）；
- `"host": "box"`：右上角 16:9 新闻台主播小屏（完美避开字幕与角标）；
- `"host": "split"`：左半屏主播 + 右半屏 16:9 证据板；
- `"host": "window"`：左 16:9 大图板 + 右竖窗主播。

---

## 三、20–30 分钟长片分工与分章交接协议

| 角色 | 负责什么 | 交付产物 |
|---|---|---|
| **上游编导**（能看图、能联网） | 搭建 8 板块大纲、核实 `editorial.json`、抓视频/新闻截图池、按章写出带 `says`/承接/背景的 `director.md` | `editorial.json`、各章 `script.json`、素材库、`director.md` |
| **执行模型** | 按 `director.md` 填每章 `shotlist.json`（或 `shotsFiles`），跑 `--check` 到 Q1–Q7 全过，分页 `--sheet` 出图，渲染各章并调用 `concat_chapters.mjs` 拼接 | 各章 `shotlist.json`、分页 `sheet_*.png`、整期 `episode.mp4` + `.srt` |
| **终审** | 抽看分页 `sheet_*.png` 与成片关键章节、确认无纯色背景残留、无台标和事实偏差，签 `out/review.json` | 改单 / `out/review.json` |
