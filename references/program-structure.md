# 20–30 分钟深度时政评论节目架构与长片生产流

一份 20–30 分钟的时政评论节目不是把 3 分钟短片拉长十倍，而是一场有起承转合、有证据递进、有反证博弈的完整叙事。**不限制分镜数量**（通常在 180–360 镜之间，5,500–8,500 字口播），关键在于**章节节奏与视觉密度控制**。

---

## 一、常见深度时政节目的八大板块结构

以下结构综合自深度政论评论栏目的常见拆解脉络，适用于 20–30 分钟成片（做 8–12 分钟中等专题时可合并第 3/5 板块）：

| 板块 | 时长区间 | 建议字数 | 建议镜数 | 叙事功能 | 核心画面组合 |
|---|---|---|---|---|---|
| **1. 冷开场钩子** | 0:00–0:25 | 70–110 字 | 4–8 镜 | 0.5 秒内开口，用反差数字、荒谬原话或全网热议直接锁住注意力 | `footage` 快切 + `flash` / `local-hero`（必带视频/新闻墙底） |
| **2. 事件定锚与总览** | 0:25–2:30 | 450–650 字 | 16–28 镜 | 讲清时间、地点、核心人物与争议焦点；给出全片总问题 | `footage` + `desk` 多报摊开 + `profile` + `event-timeline` |
| **3. 制度/历史溯源** | 2:30–6:30 | 900–1,300 字 | 28–45 镜 | 把事件放回法案流程、选区格局、预算机制或历史沿革里 | `map`（配实景底图）+ `flow` + `timeline` + 档案新闻墙 |
| **4. 第一轮抓包与交锋** | 6:30–11:30 | 1,200–1,600 字 | 36–55 镜 | 抛出核心矛盾：放出当事人公开承诺原声，再甩出公文/现实落差 | `footage(bite)` + `local-clash` 接力 + `pol-evidence` + `pol-slap` |
| **5. 深水区数据与账目拆解** | 11:30–17:30 | 1,400–1,800 字 | 40–65 镜 | 全片硬核证据段：预算去向、投票记录、民调走势、时间线缺口 | `article` 推镜刷黄 + `bars`/`compare`/`chart`/`network`（穿插实拍） |
| **6. 对方最强反证直面** | 17:30–21:30 | 900–1,200 字 | 26–40 镜 | 主动摆出对方最硬的辩护理由，再逐条检验其成立条件，建立公信力 | `stance-matrix`（叠议会/记者会视频底）+ `host:"split"` / `panel` |
| **7. 外溢影响与体制追因** | 21:30–26:00 | 1,000–1,400 字 | 30–48 镜 | 从个案拔高到制度漏洞、受影响民生群体与各方政治算计 | `chain` + `frames` + `discs` + 回扣前文关键人物与数字 |
| **8. 追责收束与观察指标** | 26:00–29:00 | 600–900 字 | 18–30 镜 | 压实判断、留出反转条件、给出观众接下来能亲眼验证的节点 | `verdict` + `statement(items)` + `local-hero` 首尾呼应收尾 |

---

## 二、三种主流时政评论形态的板块微调

1. **深度独白拆解型**（单人主持/旁白主讲，如香港政策/台湾法案深度拆解）
   - 重心在第 3、5、7 板块；`article`、`pol-evidence`、`desk`、`flow`、`network` 占高比例；
   - 有口播主持人时，`host` 在 60–75% 的时长里以全屏/`box`/`split`/`pip` 出现，避免长段纯旁白枯燥。
2. **战情多方对峙型**（选战复盘、议会攻防、舆论混战）
   - 重心在第 4、6 板块；高频使用 `local-clash`（左 1/3 → 右 2/3 跨镜接力）、`stance-matrix`、`footage(bite)` 多方原声对剪、`bars`（票数/民调）与 `bgWallLayout: "scroll"` 舆论滚动墙。
3. **听证与公报复盘型**（围绕大型审计报告、记者会答问、司法裁决）
   - 重心在第 2、4、5 板块；以真实记者会长段落拆分的多段 `footage`（不同 `from` 秒数切段）+ `pol-evidence` 局部特写 + `panel` 逐条对照为主轴。

---

## 三、20–30 分钟长片防疲劳“波浪节奏设计”

观众看 25 分钟政论视频，最大的敌人不是“不够长”，而是**连续 3 分钟同一种视觉质感**。设计分镜时，每隔 **3–5 分钟** 必须人为制造一次“波浪换挡”：

1. **章节微钩子（Chapter Hook）**：每进入新板块前，不直接甩一张干巴巴的“第三章”卡片，而是先给一个 **2–3 秒的视觉反转或悬念提问**（比如先甩出一张打问号的法案截图或一句原声），再切 `title(kind:"chapter", items:[实景视频])` 或 `agenda`。
2. **四类画面轮替律**：严格避免连续超过 2 镜同一种非实拍模板（Q6）。理想循环是：**现场视频（`footage`）→ 原文/公文证据（`article`/`pol-evidence`）→ 关系/数据演绎（`network`/`bars`/`compare`）→ 人物交锋/观点总结（`local-clash`/`stance-matrix`/`local-quote-card`）**。
3. **原声呼吸感**：每 2–4 分钟至少插一段 **3–12 秒的真实原声（`bite`）**，让当事人的语气、现场嘈杂声打破单一旁白音色。
4. **背景纹理随章节切换**：前一章讲“议会攻防”用 `bgClip: "legco_floor"`，下一章讲“全网舆论反扑”切 `bgWallLayout: "scroll"` 多报滚动墙，再下一章讲“预算去向”切 `bgWallLayout: "slant"` 公文墙 + 局部 `studio-data` 面板。
5. **情绪与语速微调**：证据核对段冷静克制（停顿略充分，留出阅读公文时间），打脸对比与追责段提高短句频率和打击点密度（配合 `shakeAt`/`stamp`）。

---

## 四、长片工程化的两种目录组织方案

> 渲染引擎与质量门禁 **Q1–Q7 不限制总镜数和总时长**，但为避免单次修改牵一发而动全身、降低 Playwright 与 TTS 失败重跑成本，强烈建议按章节拆解工程。

### 方案 A：独立分章目录 + `concat_chapters.mjs` 一键拼接（推荐用于 20–30 分钟整期节目）

每章是一个独立的片子目录（`ch01_hook/` 到 `ch08_verdict/`），好处是：**每章单独配音对齐、单独过 `--check` 与 `preflight`、修改某章无需重渲另外 20 分钟视频**。

```text
episode_2026_12/
├─ editorial.json              # 全期共用或软链接到各章的核实底稿
├─ ch01_hook/                  # 板块 1–2（约 2.5 分钟，25 镜）
│  ├─ script.json / timeline.json / shotlist.json / editorial.json
│  └─ out/final_burned_720.mp4 + captions.zh-TW.srt
├─ ch02_origins/               # 板块 3（约 4 分钟，38 镜）
├─ ...
├─ ch08_verdict/               # 板块 8（约 3 分钟，28 镜）
└─ out_episode/                # concat_chapters.mjs 合并输出
   ├─ episode_720.mp4
   ├─ episode_720.zh-TW.srt / .vtt
   └─ chapters.txt             # YouTube / B站章节时间戳
```

合并命令：
```bash
node scripts/concat_chapters.mjs --out out_episode ch01_hook ch02_origins ... ch08_verdict --video final_burned_720.mp4 --name episode_720
```
- 自动校验所有章节分辨率、帧率、音视频编码一致性；
- 无损拼接视频（如分辨率不一致可加 `--reencode`）；
- 按各章 `ffprobe` 实测精确时长累加偏移，输出全期同源 `.srt` / `.vtt` 和 `chapters.txt`。

### 方案 B：单目录 `shotsFiles` 分章 JSON 架构（适合 5–15 分钟长片或整体一气呵成配音）

如果配音是一整条长口播（`host` 真人口播或整期音频对齐），不便拆目录，可在 `shotlist.json` 中使用 `shotsFiles`：

```json
{
  "region": "taiwan",
  "lang": "zh-TW",
  "captionMode": "burned",
  "overlays": "none",
  "shotsFiles": [
    "chapters/ch01_hook.json",
    "chapters/ch02_origins.json",
    "chapters/ch03_clash.json",
    "chapters/ch04_verdict.json"
  ]
}
```

每个章节文件可以是数组，也可以是 `{"chapter": "第三章 · 预算去向", "shots": [...]}`：
- `film.js` 自动按顺序合并所有章节镜头，并自动为每镜打上 `chapter` 标签；
- `check_editorial.py` 与 `preflight.mjs` 自动扫描所有 `shotsFiles`；
- `render.mjs --sheet` 超过 24 镜自动分页输出 `sheet_01.png`、`sheet_02.png`…，也可用 `--chapter ch03_clash` 或 `--shots 49:72` 局部抽帧审查；
- `render.mjs --video --range 180:360` 可分段验证渲染效果。
