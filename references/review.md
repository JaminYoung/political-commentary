# 交付前质量检查与抽帧核验指南

程序只能验证结构和规则（Q1–Q7、cue 不越界、无占位图、音画流同步），**构图美感、文字可读性与语义严谨性**必须靠分页抽帧和复核卡把关。

---

## 一、四步标准质检流程

### 第 1 步：事实底稿与镜头表门禁（几秒完成，零渲染成本）
```bash
python3 scripts/check_editorial.py <目录>/editorial.json
node scripts/render.mjs --dir <目录> --check-policy politics --check
```
- 确认 `check_editorial.py` 返回 0（或确认仅剩已知 `null` 日期提醒）；
- 确认 `render.mjs --check` 打印 **`质量门禁（politics Q1–Q7）：全部通过`**，特别核对输出里的：
  - **`违规纯色/织物` 必须为 `0`**；
  - **`纯数据底` 占比 `≤ 15%`**；
  - **背景构成**里 `视频底` / `新闻墙` / `实景图` 分布均衡；
  - 所有提醒（warns）逐条修改或能说明原因。

### 第 2 步：分页出抽帧联系表看图（`--sheet`）
```bash
# 全片（或全章）自动按每页 24 镜分页出图（超过 24 镜生成 out/sheet_01.png, sheet_02.png...）
node scripts/render.mjs --dir <目录> --check-policy politics --sheet --sheet-size 24

# 只看某一章或某一区间镜头
node scripts/render.mjs --dir <目录> --check-policy politics --sheet --chapter ch03
node scripts/render.mjs --dir <目录> --check-policy politics --sheet --shots 1:24
```
逐镜看开头、中间、末尾三格画面，重点查 **五件事**：
1. **第一帧定格感**：第 1 镜“开头”格必须立刻有主角、有动态实景/新闻墙背景、没有黑屏或空舞台；
2. **背景可读性**：叠在 `bgClip` / `bgWall` / `bgImg` 上的前景文字、卡片、荧光笔高亮是否足够清晰，背景亮度是否压低到不抢戏；
3. **人物与台标**：抠像边缘是否干净，原素材四个角落有没有未裁干净的电视台台标或烧录字幕；
4. **安全区与遮挡**：底部字幕带（`y ≥ 900`）有没有压到卡片、印章或注解字；人物眼睛有没有被花字挡住；
5. **动态变化**：对比一镜内的开头/中间/末尾三帧，检查画面是否在缓慢推拉推进、高亮与节点是否按时间顺序亮起。

### 第 3 步：关键动作连续帧与运动量化抽查
- 跨镜衔接（例如 `local-hero` 左退接 `local-clash` 右进）、人物挥手换背景、印章砸落等复杂动作，用 `strip.py` 抽连续帧确认无穿帮；
- 720p 渲染出片后，可用 `motion_check.py` 抽测重点段落（如 `--from 60 --to 150`）：
  ```bash
  python3 scripts/motion_check.py <目录>/out/visual_720.mp4 --from 60 --to 150
  ```
  重点确认“画面完全不动的时间”不过高、“定住超过 2 秒”接近 0、“往里推 : 往外拉”大于 1.3。

### 第 4 步：预检闭环与整片拼接检验
```bash
node scripts/preflight.mjs --dir <目录> --stage delivery
```
- 如果制作 20–30 分钟分章长片，全部章节目录通过 `preflight` 后再执行拼接：
  ```bash
  node scripts/concat_chapters.mjs --out <整期输出> ch01 ch02 ... ch08 --video final_burned_720.mp4 --name episode_720
  ```
- 拼接完成后用 `ffprobe` 校验最终整片时长、音视频流及 `chapters.txt` / `.srt` 偏移是否与各章之和吻合；
- 最终将全部核查结论与具体文字证据写入 `out/review.json`（详见 `references/self-review.md`）。
