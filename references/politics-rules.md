# 时政质量门禁（Q1–Q7）与事实立场规则（P1–P28）

这份文档定义时政评论视频的**自动化质量门禁（Q 系列：长度无关比例制与零纯色硬检）**与**事实来源与立场规范（P 系列）**，适用于从 1 分钟专题到 20–30 分钟完整节目的任意长度。

---

## 一、什么是自动检查，什么是人工复核

| 工具 | 自动查什么 | 不查什么（需人查） |
|---|---|---|
| `check_editorial.py` | `region`×`stance` 组合、`styles`/`emotion`/`profanity`/`content_mode` 取值、来源必填字段、日期格式、`claims` 引用存在性、`beat_ids` 在 `script.json` 存在性、`shotlist.json` 与 `shotsFiles` 中 `claimIds`/`sourceIds` 对齐、`unverified`/`fiction` 声明 | 观点推论是否客观公允；来源网页内容与 claim 摘要是否完全吻合 |
| `render.mjs --check-policy politics --check` | 镜头表字段拼写、cue 解析、**Q1–Q7 质量门禁（含零纯色背景硬检）**、占位图检查、`says` 缺失、场景最短时长、开口时间、证据镜是否挂 `sourceIds`、虚构标记全片一致性 | 角标/文字美学、背景亮度是否合适、原话是否读得完、抠像边缘干净度 |
| `preflight.mjs` | 文件结构与 JSON 合法性、文案与 `timeline.json` 签名一致性、港台简繁残留、浏览器运行报错、Q1–Q7 门禁、cue 落在镜内、字幕安全区越界、确定性 `seek(t)`、`local-clash` 双人可见性、音频流与封面尺寸、`review.json` 哈希校验 | 图像遮挡细节、语义扭曲、配音情感自然度 |

---

## 二、长度无关质量门禁（Q1–Q7 硬门禁）

`--check-policy politics` 启用 `kit/kit.js` 的 `Q1–Q7` 门禁。**完全废除任何总镜数限制、总时长上限以及 `local-hero <= 2` / `quote-card <= 3` / `statement <= 3` / `chapter <= 3` 等绝对次数上限**，全部改为比例制与滑动窗口检查。任一未过，`render --check` 退出码 **1**，`preflight` 直接阻断。

| 编号 | 规则 | 硬标准 | 说明与修法 |
|---|---|---|---|
| **Q1** | **零纯色/织物背景** | 非数据面板场景 **0 违规**；无实景铺底的纯数据面板（仅限白名单场景）占全片 **≤ 15%**（<8 镜小样最多 1 镜） | 严禁裸用 `tone` 织物或纯渐变 `bgC1`/`bgC2`；必须加 `bgClip`、`bgWall`、`bgImg` 或用 `enter: "blur"\|"flat"` 承接上一镜真素材 |
| **Q2** | **真素材占比** | 非全屏 `host` 镜头中 **≥ 45%**（≥5 镜启用） | 包含 `footage`/`montage`/`frames`/`popup`/`person`/`desk`/`device`/`pol-evidence`、有图 `article`/`profile`/`quote`/`local-hero`/`pol-hero`/`local-clash`、有 `items` 的 `title`/`statement`，以及挂了 `bgClip`/`bgWall` 的非字卡解释镜 |
| **Q3** | **纯字卡占比** | 非全屏 `host` 镜头中 **≤ 30%**（≥5 镜启用） | `agenda`/`verdict`/`stance-matrix`/`panel`/`local-quote-card`/`event-timeline`/`timeline`/`pol-slap`、无实拍 `statement`/`title`/`quote`/`local-hero` 计入字卡 |
| **Q4** | **节奏密度与比例控管** | 全片平均落点间隔 **≤ 4.0 秒**；单镜 **≤ 16 秒**（原声 `bite` ≤ 20 秒）；>7 秒须 ≥1 镜内落点；>11 秒须 ≥2 落点且均隔 ≤4.8 秒；≥12 镜时 `local-hero`/`pol-hero` 与 `local-quote-card` 各占 **≤ 18%** 且 `hero` 不连镜 | 镜内 `at` / `steps` / `zoom` / `hlAt` / `stampAt` 计入落点（单镜最多记 4 个，防止刷分）；长片可放任意数量的高潮人物镜和原话卡，只要比例克制且间隔实拍 |
| **Q5** | **滑动窗口防重复** | **任意连续 8 镜窗口**内同一主画面素材 **≤ 2 次**；禁止连续 2 镜使用完全相同的静图且 `push`/`focus` 未变；全片同一张静图作主画面 **≤ `max(3, 8%)`** | 同一长视频按不同 `from` 起始秒数切段（每 4 秒区分片段）不计重复；多用不同新闻截图与现场照片组成 `bgWall` 或轮换 |
| **Q6** | **场景多样性与连用上限** | 除 `host` 与 `footage` 外，同一种场景最多连续 **2 镜**；>40s **≥4 种**、>120s **≥6 种**、>300s **≥8 种** | 允许多个 `footage` 连切不同现场片段；长片自然覆盖实拍、公文、桌面、立场、时间线、图表、关系网与判断 |
| **Q7** | **开场第一镜时长** | 第一镜 **≤ 8 秒** | 开场第一句钩子说完必须切换镜头 |

---

## 三、时政事实、立场与合规规则（P1–P28）

### 一、事实与来源
| # | 规则 | 检查方式 |
|---|---|---|
| P1 | 每条 `fact` / `quote` / `unverified` 都有 `source_ids` | **自动** |
| P2 | 每个 `source_ids` / `claim_ids` 引用真实存在（含 `shotlist.json` 与 `shotsFiles`） | **自动** |
| P3 | `beat_ids` 是 `script.json` 里真实的句子 id | **自动** |
| P4 | `published_at` 查不到写 `null`；绝不编日期 | **自动** |
| P5 | `accessed_at` 必须填写 | **自动** |
| P6 | 来源有 `publisher` 和 `title` | **自动** |
| P7 | `factual` 的事实不来自 `synthetic` 材料 | **自动** |
| P8 | `user-provided` 的 `local_path` 文件真实存在 | **自动** |
| P9 | 官方声明只证明“官方这样说”，不写成事实成立 | **手查** |

### 二、立场与风格
| # | 规则 | 检查方式 |
|---|---|---|
| P10 | 香港不用台湾的蓝绿立场值，台湾不用香港的建制/泛民值 | **自动** |
| P11 | `stance: "custom"` 必须有 `stance_note` | **自动** |
| P12 | `styles` 取值合法，第一项为主风格 | **自动** |
| P13 | 立场不改事件时间、票数、原话、身份 | **手查** |
| P14 | 不删掉对方的决定性反证（20–30 分钟节目单设板块 6 直面反证） | **手查** |
| P15 | 不把一个人的话写成整个阵营 | **手查** |
| P16 | 粗口严格按 `profanity` 档位控制 | **手查** |

### 三、未证实与虚构
| # | 规则 | 检查方式 |
|---|---|---|
| P17 | `unverified` 必须有 `attribution` | **自动** |
| P18 | `unverified` 标 `marked_on_screen: true`，画面同步出现“未证实” | **自动+手查** |
| P19 | 未证实内容不进标题和封面 | **手查** |
| P20 | `fiction` 有 `fiction_marker` + 至少一条 fiction claim | **自动** |
| P21 | `overlays: "full"` 时虚构标记全片每镜都在；`overlays: "none"` 时全关 | **自动** |
| P22 | 虚构模式不给真实官员/机构安虚构罪名 | **手查** |
| P23 | `overlays: "none"` 时关闭所有来源角标、性质 chip、虚构标记与台标 | **自动+抽帧看** |

### 四、画面、追踪与长片运镜
| # | 规则 | 检查方式 |
|---|---|---|
| P24 | `overlays: "full"` 时，角标不随镜头缩放、不压底部字幕带 | **自动+抽帧看** |
| P25 | 事实/原话/分析有文字标签，不只靠颜色区分 | **手查** |
| P26 | 全片至少挂有 `sourceIds` 关联事实底稿 | **自动** |
| P27 | `event-timeline` / `stance-matrix` 的节点各自挂 `at` 依次亮起 | **手查** |
| P28 | 长主体名在 `stance-matrix` 中使用 `short` 字段防止挤压 | **手查** |
| P29 | **长片动态与景别跳切**：所有镜头保持持续底座推进或镜内移动（静止帧很少），同一人物连续出现切换远近景别或切换实拍/新闻墙底 | **抽帧+`motion_check.py`** |
| P30 | **重音冲击动作对齐**：`stamp`、`burst`、`shakeAt`、`hlAt` 必须严格咬合口播关键词 `cue` | **自动+手查** |
