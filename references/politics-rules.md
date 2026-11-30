# 时政验收规则（和上游财经检查的映射）

上游 `rules.md` 有 43 条，多数是为"讲一笔账"定的。这份写清楚：**哪些留、哪些在时政里不强制、哪些换成新规则**，以及**每一条到底是脚本查的还是人查的**。

## 先说清楚：什么是真的自动

| 脚本 | 真查的 | 不查的 |
|---|---|---|
| `check_editorial.py` | 配置取值与组合（`region`×`stance`）、`styles`/`emotion`/`profanity`/`content_mode` 取值、来源必填字段与日期格式、`claims` 引用的 source 是否存在、`beat_ids` 是否在 `script.json` 里、`factual` 下 fact 是否引用了 synthetic、`unverified` 的归因与标记、`fiction` 的 `fiction_marker` 与至少一条 fiction claim、`film.js` 里 `claimIds`/`sourceIds` 字面量是否对得上 | `film.js` 用变量拼的数组（抓不到，会明说"要人工核对"）；观点是否正确；来源说的和 claim 写的是不是一回事 |
| `render.mjs --check-policy politics --check` | 镜头表结构错误、`says` 缺失、占位图、场景最短时长、`tone` 非法、开口时间、场景连用、第一镜时长、证据镜是否挂了 `sourceIds`、**虚构标记是否每一镜都在**（`KIT_REPORT.fiction`） | 角标叠没叠字、卡片有没有重叠、原话读不读得完、来源挂得对不对 |

**其余全部是人查。** 下面的表里标了"手查"的就是人查，别当成脚本替你查过。

## 时政画面配额（V1–V9 硬门禁）

v0.4 起，`--check-policy politics` 不再关掉画面丰富度检查，而是启用 **V1–V9 硬配额**（`kit/kit.js` `quota()`）。任何一条未过，**`render.mjs --check` 直接退出码 1，`preflight.mjs` 直接阻断**；同时仍保留 `upstream` 的财经专属项豁免（酒红底段数、同一家公司同色不强制，滚数只在票数/席次累加时用）。

| 编号 | 规则 | 阈值 | 说明 |
|---|---|---|---|
| **V1** | 真素材镜头占比 | **≥ 40%**（非全屏 host 镜头中，≥5 镜启用） | `footage`/`montage`/`frames`/`popup`/`person`/`desk`/`device`/`pol-evidence`、`article`（带 `img`）、`profile`/`quote`（带图）、`local-hero`/`pol-hero`（带图/视频）、`local-clash`（双图） |
| **V2** | 纯字卡镜头占比 | **≤ 35%**（≥5 镜启用） | `agenda`/`verdict`/`stance-matrix`/`panel`/`local-quote-card`/`event-timeline`/`timeline`/`pol-slap`、无图 `statement`/`title`/`quote`/`local-hero`/`pol-hero` |
| **V3** | 平均视觉落点间隔 | **≤ 3.5 秒**（片长 ≥20s） | 每镜开场算 1 个，镜内真实 `at` / `steps` / `zoom` 等落点计入（单镜最多记 4 个，防刷分） |
| **V4** | 长镜头与落点密度 | 单镜 **≤ 14 秒**（非 `host` 非原声）；>6.5s 须 ≥1 落点；>10s 须 ≥2 落点且均隔 ≤4.5s | 原声插段（`bite`）可放宽至 9–16 秒；`stance-matrix`/`event-timeline`/`verdict` 只把**真正挂了 `at` cue 的项**算作落点 |
| **V5** | 单一素材主画面复用 | **≤ 2 镜** | 同一张图或同一段 `clip` 不能当主画面超过 2 镜（占位图由 `placeholders` 单独在交片时阻断） |
| **V6** | 大头字与原话卡上限 | `local-hero`/`pol-hero` **≤ 2 次**；`local-quote-card` **≤ 3 次** | 大头字只放钩子与收尾；有原声优先放 `footage` 原声，不要全片原话卡 |
| **V7** | 场景种类数 | >40s **≥ 4 种**；>75s **≥ 5 种** | 防止 2–3 种模板来回套 |
| **V8** | 同场景连续出现 | **≤ 2 镜**（`host` 除外） | 禁止连着 3 镜同一种画面 |
| **V9** | 第一镜时长 | **≤ 8 秒** | 开场第一句说完必须切画面 |

> **地区与语言解耦（v0.4）**：`region`（`taiwan` / `hongkong` / `macau` / `general`）管议题地区与视觉，`lang`（`zh-TW` / `yue` / `zh-CN`）管旁白音色与字幕语言；港澳议题可写 `"lang": "zh-CN"` 出普通话版。`check_editorial.py` 优先直接解析 `shotlist.json` 的 `claimIds` / `sourceIds`。

**上游的"审美"在时政里仍然适用**：一镜一个主角、东西朴素出现、实拍上不压字、字幕带 y≥900 不放东西、时刻挂在字上。

## 时政自己的规则（P 系列）

### 一、事实与来源

| # | 规则 | 怎么查 |
|---|---|---|
| P1 | 每条 `fact` / `quote` / `unverified` 都有 `source_ids` | **自动** |
| P2 | 每个 `source_ids` / `claim_ids` 引用真实存在 | **自动**（claims 之间）；`film.js` 的 `claimIds`/`sourceIds` 只在能抓到字面量时自动 |
| P3 | `beat_ids` 是 `script.json` 里真实的句子 id | **自动**（读同目录 `script.json`） |
| P4 | `published_at` 查不到写 `null`；不许编日期 | **自动**（null 只提醒；格式非法报错） |
| P5 | `accessed_at` 必须写 | **自动** |
| P6 | 来源有 `publisher` 和 `title` | **自动** |
| P7 | `factual` 的事实不来自 `synthetic` 材料 | **自动** |
| P8 | `user-provided` 的 `local_path` 文件真实存在 | **自动** |
| P9 | 官方声明只证明"官方这样说"，不写成事实成立 | **手查**（看 `reasoning` 和文案） |

### 二、立场与风格

| # | 规则 | 怎么查 |
|---|---|---|
| P10 | 香港不用台湾的蓝绿值，反之亦然 | **自动** |
| P11 | `stance:'custom'` 必须有 `stance_note` | **自动** |
| P12 | `styles` 取值合法，第一项是主风格 | **自动** |
| P13 | 立场不改事件时间、票数、原话、身份 | **手查**（对照 `script.json` 和 sources） |
| P14 | 不删掉对方的决定性反证 | **手查**（导演表里能找到"对方最强论据"那一镜） |
| P15 | 不把一个人的话写成整个阵营 | **手查** |
| P16 | 粗口按 `profanity` 档位，不自动升级 | **手查** |

### 三、未证实与虚构

| # | 规则 | 怎么查 |
|---|---|---|
| P17 | `unverified` 有 `attribution` | **自动** |
| P18 | `unverified` 标 `marked_on_screen:true` | **自动**（声明）；画面是否真写了"未证实"**手查** |
| P19 | 未证实的不进标题和封面 | **手查** |
| P20 | `fiction` 有 `fiction_marker` + 至少一条 fiction claim；`overlays:'none'` 时不强制 marker，但 `note` 要写清是虚构演绎 | **自动** |
| P21 | `overlays:'full'` 时虚构标记全片每镜都在 | **自动**（`--check` 打印"虚构标记：全片常驻…每一镜都验过"）；`overlays:'none'` 时打印"已关闭" |
| P22 | 虚构不给真实官员/机构安虚构罪名 | **手查** |
| P23 | `overlays:'none'` 时**所有**上屏标记都要消失：来源角标、性质 chip、虚构标记、角落小字（`kicker`）、原素材台标 | **自动**（`badgeAt` 返回空 + `kicker` 不绘制）+ 抽帧看 |

### 四、画面与追踪

| # | 规则 | 怎么查 |
|---|---|---|
| P23 | 一段角标只挂这一段真正在讲的来源；混了两个来源就拆段或拆镜 | **手查** |
| P24 | 角标不随镜头缩放、不压字幕 | **自动**（帧层实现）+ 抽帧看 |
| P25 | 事实/原话/分析有**文字**标签，不只靠颜色 | **手查**（角标和 `verdict` 的 `nature`） |
| P26 | 全片至少一镜挂 `sourceIds` | **自动**（politics 策略） |
| P27 | `event-timeline` 的节点各挂各的 `at` | **手查**（打开 `film.js`） |
| P28 | `stance-matrix` 主体名过长用 `short` | **手查** |

## 交片前必跑

```powershell
python scripts/check_editorial.py <片子>/editorial.json          # 0 过 / 1 停 / 2 看提醒
node scripts/render.mjs --dir <片子> --check-policy politics --check
node scripts/render.mjs --dir <片子> --check-policy politics --sheet
node scripts/render.mjs --dir <片子> --check-policy politics --video --h 720
python scripts/mix.py <片子> --check
```

**两个脚本零输出不等于能交片**：角标位置、卡片重叠、原话是否读得完，都得自己看 `--sheet` 和抽帧。P 系列里标"手查"的那些，脚本一条都没替你看。


### 五、分镜密度与运镜动态硬规则（P29–P33，彻底根治画面单调）

针对“画面单调、没有分镜、镜头不动”的顽疾，时政片增加以下硬指标：

| # | 规则 | 阈值与指标 | 检查方式 |
|---|---|---|---|
| P29 | **单镜头时长硬上限** | 单镜时长 **不得超过 4.5 秒**；全片平均单镜时长控制在 **2.0 ~ 3.5 秒**（60 秒视频至少 18~25 镜）。 | **自动/手查**（超长必须拆镜或加 step） |
| P30 | **全片无静止死帧** | 每一镜都必须有持续的运镜推进（`autoPushCam`、`camPath` 或 `push: [1.0, 1.12]`）；静止帧占比不得超过 5%。 | **自动**（`motion_check.py` 查静止时长） |
| P31 | **景别跳切（Jump-Cut）** | 同一人物连续出场时，**禁止连续使用相同景别**；必须在大头近景（胸以上）、特写（脸部）、实拍原片、公文局部之间切换。 | **手查**（`--sheet` 查看连续帧） |
| P32 | **重音冲击动作** | 每条片至少包含 2 处以上的视觉重锤动作（印章 `stamp`、爆裂 `burst`、或震动 `shakeAt`），且必须咬合在关键词时刻。 | **自动**（检测 beats 计数） |
| P33 | **场景多样性** | 30 秒以上的片子，场景类型不得少于 4 种；严禁全片 70% 以上全用单一的 `local-hero`。 | **自动**（场景种类统计） |
