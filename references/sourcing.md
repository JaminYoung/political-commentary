# 时政影像、新闻墙、原声与抠像采集实操

这份讲清楚做时政评论节目**去哪找高清素材、怎么给长片备足新闻截图墙与视频循环底、怎么安全裁标和抠像**。与 `politics-sourcing.md`（网页截图、PDF 公报与平台可访问性规范）配合使用。

---

## 一、素材优先级（真实与高清是底线）

1. **官方第一手视频源**：立法机关/议会直播回放、政府新闻处记者会、政策发布官方频道（1080p 干净画面优先）。
2. **主流新闻机构现场片与报道截图**：带有时间码、现场记者提问、底部新闻跑马灯条的报道画面（跑马灯本身往往就是事件时间证据）。
3. **官方公报、审计报告、判决书、议案 PDF 原件**：渲染成高分辨率 PNG，用于 `article` / `pol-evidence` 推镜刷黄。
4. **当事人公开社交账号原帖、公开辩论切片、维基共享（Wikimedia Commons）CC 许可肖像**：用于 `profile`、`discs`、`local-hero` 与 `local-clash`。
5. **用户自供素材**：记为 `source_type: "user-provided"` 并写明 `local_path`。

> **长片素材规模意识**：做 20–30 分钟节目时，**不要只准备三五张图来回硬贴**（Q5 会直接拦截连续重复）。为每个板块提前备好 **1–2 段现场长视频（可按 `from` / `bgFrom` 切出多个片段）+ 6–12 张对应板块的新闻截图与现场照**（既能作主画面 `desk`/`article`/`frames`，也能自由组合成各种 `bgWall` 动态平铺墙）。

---

## 二、视频搜索、分段下载与抽帧（`scripts/footage.py`）

1. **搜片**：`python3 scripts/footage.py search "议题关键词 記者會 完整"`
2. **只下需要的那一段**（长发布会动辄一两小时，按需切取最省空间）：
   `python3 scripts/footage.py get <id> --section 00:14:20-00:15:10 -o hearing_p1`
3. **拼时间码联系表选镜**：
   `python3 scripts/footage.py sheet hearing_p1.mp4 --step 2`
4. **查镜头切点**：
   `python3 scripts/footage.py scenes hearing_p1.mp4 --from 10 --to 45`
   注意：一段 B-roll 视频帧序列（`bgClip` 或 `footage`）的首帧和末帧不要压在镜头硬切点上；需要裁掉原片角落台标或底部多余文字时，在抽帧或 `footage` 参数里通过 `push` + `focus` 局部放大裁出画外。
5. **登记帧数**：抽完 30fps 序列放入 `assets/clips/<名>/`，务必将真实帧数写进 `assets/clips/counts.json`，否则渲染器找不到帧会直接报错。

---

## 三、多图新闻平铺墙（`bgWall`）专项采集

由于本 skill 严格禁止纯色与织物背景，每一章都建议建一个专属“新闻与档案池”（例如 `assets/img/ch03_wall_01.jpg` 到 `ch03_wall_08.jpg`）：
- **网页截图（`scripts/snap_news.mjs`）**：用真实报道 URL 批量截取 1600×1000 网页首屏（已自动去广告弹窗与 sticky 浮层），既可直接给 `article` / `desk` 刷黄，也可以缩拼进 `bgWall`。
- **PDF 报告转图片**：把审计报告、财政预算书、法案条文前几页和关键表格页导成 PNG，用作 `bgWallLayout: "slant"` 的斜面档案墙，效果极佳。
- **现场照片裁切**：从记者会、议场全景、群众集会照片中裁出不同景别（全景、中景人群、举牌局部），分别作为 `bgImg` 与 `bgWall` 的拼图单元。

---

## 四、当事人实拍抠像与静态图抠像

1. **静态照片/新闻大图抠像（适合 `local-hero` / `local-clash` / 封面）**：
   ```bash
   python3 scripts/cutout.py assets/img/presser.jpg assets/img/person_cut.png
   ```
   - 灰暗或复杂背景的记者会照片，优先测试 `u2net_human_seg`（通常比 `isnet-general-use` 更干净）；
   - 抠完务必把 `imgW` 和 `imgH` 填进 `shotlist.json`，并肉眼检查边缘有没有残留桌面杂物或话筒残片。
2. **动态实拍逐帧抠像（适合 `person` 与真人口播 `host`）**：
   - 挑一段无镜内切点、人物动作对得上关键词的 30fps 实拍帧序列；
   - `python3 scripts/matte.py <片子>/assets/clips/<名> <片子>/assets/cut/<名>`
   - `python3 scripts/matte_clean.py` 清理边缘噪点、抹掉粘连椅背并生成逐帧头肩中心 `box.json:cx`（保证人物移动时画面依然钉稳）。
   - 如果原片带蓝幕/现场彩色背景反光，再过一遍 `scripts/matte_despill.py` 去色边。
3. **版权与合规提示**：第三方录像、新闻截图、人物照片仅在合理评论与新闻评述范围内引用，所有出处一律如实记入 `editorial.json` 的 `sources`，并在成片简介或交付清单中明确标注来源与日期。
