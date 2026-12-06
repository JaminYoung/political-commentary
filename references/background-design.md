# 零纯色背景与平铺素材视觉系统

时政评论节目建立在**现场真实感、档案厚重感与舆论张力**之上。大面积纯色、空洞的深蓝斜纹织物底、廉价霓虹光晕是原财经模板的遗留，会瞬间把严肃政论变成廉价幻灯片。

本系统从**渲染引擎、门禁校验（Q1）、场景模板与文档**四层彻底消灭纯色背景。

---

## 一、背景铁律（Q1 硬门禁）

1. **非纯数据面板场景，绝对禁止裸奔纯色底或织物底**：
   - `local-hero` / `pol-hero` / `local-clash` / `local-quote-card` / `pol-slap` / `pol-evidence` / `stance-matrix` / `event-timeline` / `verdict` / `panel` / `article` / `desk` / `frames` / `profile` / `quote` / `discs` / `network` / `flow` / `timeline` / `map` / `cards3d` / `chain` / `title` / `statement` / `agenda` / `device` / `headlines` / `custom`，**必须有真实影像或素材铺底**。
   - **禁止使用 `bgC1` / `bgC2` 纯渐变替代正片背景**（它们仅保留给封面 `cover.js` 兼容使用）。
2. **唯一的纯色/网格例外：纯数据面板（≤ 15%）**：
   - 仅限这 11 个纯数据演绎场景：`number`、`equation`、`change`、`stats`、`bars`、`versus`、`chart`、`share`、`ranking`、`compare`、`line`。
   - 即便在这 11 个场景中，也建议优先配 `bgClip`、`bgWall`、`bgImg` 或用 `enter: "flat"` / `"blur"` 承接上一镜真素材；**无真实素材铺底的纯数据面板（`bgMode: "studio-data"` / `"solid-data"` 或默认底）在全片中的比例不得超过 15%**（不足 8 镜的小样最多允许 1 镜）。

---

## 二、四种合法背景方案与精确写法

### 方案 1：`bgClip` — 视频素材循环动态底（最高级，优先使用）

只要手头有记者会、议场、街头集会、演播室空镜等视频帧序列（`assets/clips/<名>/`），就用 `bgClip` 铺底：

```json
{
  "scene": "stance-matrix",
  "until": "@b12",
  "says": "三方围绕预算案各自亮明立场",
  "bgClip": "legco_debate",
  "bgFrom": 4.0,
  "bgRate": 0.9,
  "bgLoop": true,
  "bgDim": 0.34,
  "bgBlur": 2.4,
  "bgSat": 1.05,
  "bgPush": [1.03, 1.12],
  "sides": [ ... ]
}
```

- **自动无缝循环**：`bgLoop` 默认为 `true`，长镜头播放超过片段总帧数时自动回绕循环，绝不冻帧死屏。
- **同源多用**：同一场长记者会视频，可通过不同 `bgFrom`（如 `0`、`8.5`、`22.0`）切出不同时间段作多个镜头的动态底。

### 方案 2：`bgWall` — 多图新闻截图 / 现场照动态平铺墙（无视频时的绝对主力）

当拿不到足够视频片段，或需要营造**舆论沸腾、多方报道围攻、公文卷宗堆积**的氛围时，用 `bgWall` 传入 3–12 张真实新闻截图、公报页面或现场照片路径数组。引擎支持三种 **100% 确定性随时间 `t` 演算**的布局：

#### A. `"grid"` — 视差拼接墙（默认，适合公文、现场组图、多方反应）
```json
{
  "scene": "local-hero",
  "until": "@b02",
  "says": "开场抛出核心追问，背后铺满各方争议报道墙",
  "headline": "誰在拖延？",
  "img": "assets/img/person_cut.png",
  "bgWall": [
    "assets/img/news_01.jpg",
    "assets/img/news_02.jpg",
    "assets/img/press_01.jpg",
    "assets/img/rally_01.jpg"
  ],
  "bgWallLayout": "grid",
  "bgWallCols": 4,
  "bgDim": 0.34,
  "bgBlur": 1.6,
  "bgPush": [1.02, 1.10],
  "bgPan": [-30, -14, 30, 14]
}
```

#### B. `"scroll"` — 三行对向新闻卷轴墙（最适合热议、舆情、打脸与多方表态）
```json
{
  "scene": "pol-slap",
  "until": "@b18",
  "says": "当年承诺与现实落差对比，背后三行新闻报道对向滚动",
  "bgWall": [
    "assets/img/clip_a.jpg",
    "assets/img/clip_b.jpg",
    "assets/img/clip_c.jpg",
    "assets/img/clip_d.jpg",
    "assets/img/clip_e.jpg"
  ],
  "bgWallLayout": "scroll",
  "bgWallSpeed": 32,
  "bgDim": 0.32,
  "bgBlur": 1.8,
  "past": "「三年内全線到位」",
  "now": "預算歸零、期程無限期延後",
  "stampText": "跳票"
}
```
- 奇数行向左滑、偶数行向右滑，自带微倾角与暗角，极度贴合政论战情室 / 媒体拆解质感。

#### C. `"slant"` — 2.5D 斜面档案墙（适合 `article`、`desk`、`event-timeline`、`verdict`）
```json
{
  "scene": "verdict",
  "says": "总结陈词，背后倾斜透视档案墙缓缓推过",
  "bgWall": [
    "assets/img/doc_p1.jpg",
    "assets/img/doc_p2.jpg",
    "assets/img/news_03.jpg",
    "assets/img/news_04.jpg"
  ],
  "bgWallLayout": "slant",
  "bgWallCols": 4,
  "bgDim": 0.30,
  "bgBlur": 2.0,
  "bgTint": "rgba(10, 22, 46, 0.38)",
  "judgment": "關鍵不在口號，在誰簽了那筆預算"
}
```

### 方案 3：`bgImg` — 单张实景照片慢推摇移底

适用于有明确空间指向的镜头（例如立法院外抗议群像、政府总部大楼、造势人潮大图）：
```json
{
  "scene": "local-clash",
  "bgImg": "assets/img/rally_crowd.jpg",
  "bgDim": 0.42,
  "bgBlur": 1.8,
  "bgSat": 1.08,
  "bgPush": [1.03, 1.15],
  "bgPan": [-24, -8, 24, 8]
}
```

### 方案 4：`enter: "blur"` / `"flat"` — 承接上一镜真实素材

当上一镜已经是实拍、新闻截图或视频/平铺墙底时，下一镜用：
- `"enter": "blur"`：上一镜末帧在 0.45 秒内虚化并压暗退成这一镜的底，视觉连贯零割裂；
- `"enter": "flat"`（适用于 `number`、`chart`、`equation`、`change`、`stats`、无 `items` 的 `title`/`statement`）：上一镜的新闻卡或实拍倒平变成 3D 透视桌面，新数字或图表从桌面上立起来。

---

## 三、前景与背景的对比度与可读性规范

在动态视频或密集新闻墙上叠加文字、公文、卡片时，**绝不能让背景喧宾夺主**：

1. **压暗阈值（`bgDim`）**：
   - 前景是**细字清单/多方立场/原文**（`stance-matrix`、`event-timeline`、`panel`、`verdict`、`article`）：`bgDim` 压到 **`0.26–0.36`**，`bgBlur` 给 **`2.0–3.2`**，必要时加 `"bgTint": "rgba(8,14,28,0.42)"`。
   - 前景是**人物抠像 + 粗描边大字**（`local-hero`、`local-clash`、`pol-hero`）：`bgDim` 可放到 **`0.38–0.48`**，`bgBlur` 给 **`1.4–2.2`**，让现场人物轮廓与群体氛围更清晰。
2. **去饱和（`bgSat`）**：
   - 花花绿绿的新闻截图墙容易抢走前景黄字/红印章注意力，可设 `"bgSat": 0.72–0.90` 让背景颜色略微收敛，突出前景高饱和重点。
3. **磨砂卡片隔离**：
   - 渲染引擎已为 `stance-matrix`、`event-timeline`、`verdict`、`panel`、`pol-slap` 内置深色半透明磨砂底（`backdrop-filter: blur(10px)`），确保叠在任何视频或新闻墙上字迹依然锐利。
4. **真人口播分屏/换世界（`host`）**：
   - 使用 `host: "window"` / `"split"` 时，可在 `shotlist.json` 顶层 `host` 对象里配全局默认铺底（`bgClip`/`bgImg`/`bgWall`），或在单镜上覆写；
   - 使用 `scene: "host"` 的 `swap` 时，必须在 `swap` 里写 `bgClip` / `bgImg` / `bgWall`，不再退回旧织物阶段。
