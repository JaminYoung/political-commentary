# political-commentary

面向港台澳及华语**20–30 分钟深度时政评论节目**（兼容专题短片）的自动化制作 Skill：真实影像与记者会原声、多图新闻截图平铺墙、公文原文荧光笔推镜、多方立场对撞与事实验算底稿，彻底告别 PPT 字卡与纯色织物底。

## 核心特性

- **不限制分镜数量与节目时长**：废除固定镜头次数上限与短片式硬配额，支持 20–30 分钟 8 大板块、180–360+ 镜的深度长片。
- **Q1–Q7 长度无关质量门禁与零纯色背景**：
  - **Q1 硬拦截**：除纯数据面板白名单场景（`number`/`bars`/`chart` 等且全片 ≤ 15%）外，**所有非数据场景严禁使用纯色底、纯渐变或斜纹织物底**，强制使用 `bgClip`（循环视频底）、`bgWall`（`grid`/`scroll`/`slant` 多图新闻墙）、`bgImg`（实景大图）或 `enter: "blur"|"flat"` 承接。
  - **Q2–Q7**：按比例与 8 镜滑动窗口控制真素材占比（≥ 45%）、纯字卡上限（≤ 30%）、落点节奏密度（≤ 4.0s）、素材防重复与多场景轮换。
- **长片分章工程与无损拼接**：
  - 支持单目录 `shotsFiles` 拆分章节 JSON（`chapters/ch01.json`…），`--sheet` 自动按 24 镜分页出图（支持 `--chapter` / `--shots` 过滤）；
  - 也支持 8 个独立章节目录分别配音渲染，最后用 `scripts/concat_chapters.mjs` 一键无损拼接成整期 MP4、自动偏移合并 `.srt`/`.vtt` 字幕并生成 `chapters.txt`。
- **立场与语言解耦**：支持 `taiwan` / `hongkong` / `macau` / `general`，并解耦旁白/字幕语言 `zh-TW` / `yue` / `zh-CN`；同一份 `editorial.json` 事实底稿可输出不同立场版本，事实日期、票数、原话不可篡改。
- **同源硬/软字幕与交片闭环**：`shotlist.json` 默认烧录与 `caption_segments` 同源的硬字幕（`captionMode: "burned"`），也可切 `sidecar`；支持 `overlays: "none"` 全关屏幕角标，交片前经 `check_editorial.py` + `render.mjs --check` + `preflight.mjs` + `out/review.json` 闭环验证。

---

## 安装

**Claude Code**（技能目录 `~/.claude/skills/`）：
```bash
git clone https://github.com/JaminYoung/political-commentary.git ~/.claude/skills/political-commentary
cd ~/.claude/skills/political-commentary
pip install -r requirements.txt
npm install && npx playwright install chromium
```

**Codex / Antigravity**（技能目录 `~/.agents/skills/`）：
```bash
git clone https://github.com/JaminYoung/political-commentary.git ~/.agents/skills/political-commentary
cd ~/.agents/skills/political-commentary
pip install -r requirements.txt
npm install && npx playwright install chromium
```

另须安装 `ffmpeg`（写入 `PATH` 或 `scripts/local.json` 的 `"ffmpeg"` 字段），并准备好字体放在 `fonts/`（或 `scripts/local.json` 的 `"fonts_dir"`）：
- `MiSans-Regular/Medium/Semibold/Bold`
- `BebasNeue-Regular.ttf`
- `Montserrat-VF.ttf` / `Montserrat-Italic-VF.ttf`
- `NotoSansTC-Black.otf` / `NotoSansTC-Bold.otf`（台湾繁体必需，零缺字）
- `NotoSansHK-Black.otf` / `NotoSansHK-Bold.otf`（港澳繁体必需，零缺字）

可选（真人口播与视频抠像）：
```bash
pip install faster-whisper onnxruntime rembg pillow
```

---

## 快速使用

### 1. 建新片或新章节（推荐用 `--region`）
```bash
node scripts/new_film.mjs my_episode/ch01 --region hongkong
node scripts/new_film.mjs my_episode/ch01 --region taiwan
node scripts/new_film.mjs my_episode/ch01 --region hongkong --lang zh-CN   # 普通话版
```

### 2. 校验底稿、配音与 Q1–Q7 质检
```bash
python3 scripts/check_editorial.py my_episode/ch01/editorial.json
python3 scripts/temp_voice.py my_episode/ch01/script.json
python3 scripts/export_captions.py my_episode/ch01
node scripts/render.mjs --dir my_episode/ch01 --check-policy politics --check
node scripts/preflight.mjs --dir my_episode/ch01 --stage draft
```

### 3. 分页抽帧检查、出封面与渲染混音
```bash
node scripts/render.mjs --dir my_episode/ch01 --check-policy politics --sheet --sheet-size 24
node scripts/render.mjs --dir my_episode/ch01 --page cover.html --cover --cover-h 720
node scripts/render.mjs --dir my_episode/ch01 --page cover.html --cover --cover-h 1080
node scripts/render.mjs --dir my_episode/ch01 --check-policy politics --video --h 720
python3 scripts/mix.py my_episode/ch01 --check
ffmpeg -y -i my_episode/ch01/out/visual_720.mp4 -i my_episode/ch01/mix_master.wav \
  -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart my_episode/ch01/out/final_burned_720.mp4
```

### 4. 20–30 分钟分章合并整期成片
```bash
node scripts/concat_chapters.mjs --out my_episode/final my_episode/ch01 my_episode/ch02 ... my_episode/ch08 \
  --video final_burned_720.mp4 --name episode_720
```

---

## 核心文档导航

- `SKILL.md`：总控手册、八条铁律与 Q1–Q7 速查
- `references/program-structure.md`：20–30 分钟八板块节目结构与长片防疲劳设计
- `references/background-design.md`：零纯色/织物背景四级体系（`bgClip` / `bgWall` / `bgImg` / `enter:"blur"|"flat"`）
- `references/thinking.md`、`references/motion.md`、`references/grammar.md`：导演分镜思维、2.5D 镜头调度与 16 种无缝承接走法
- `references/politics-recipes.md`：十套可直接套用的 `shotlist.json` 多分镜配方与双 AI 分工协议
- `references/politics-rules.md`、`references/politics-editorial.md`、`references/politics-production.md`：Q1–Q7 + P1–P30 规则、去 AI 味叙事与分章生产流
- `kit/README.md`：40+ 渲染场景模板完整参数说明

---

## 版权与致谢

- 代码与文档采用 MIT 协议；真实新闻截图、议会录像与人物肖像须按实际出处写进 `editorial.json` 并在合理评述范围内使用。
- 渲染底座 `stage25d.js`、`film_base.js`、`moves.js` 及基础场景库派生自开源项目 [HeyChengC/wallstreet-explainer](https://github.com/HeyChengC/wallstreet-explainer)（MIT），已全面重构为面向 20–30 分钟深度时政评论的零纯色背景视听工作流。
