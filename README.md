# Music Guess

Music Guess 是一个移动端优先的“听音乐片段猜歌曲”小游戏 Web MVP。用户进入页面后可以随机挑战 10 首歌曲，通过播放音乐片段、输入歌曲名称、系统判断答案并计算积分，最终生成挑战成绩。

当前版本为 v0.1 纯前端 MVP：不接入后端、不做账号系统、不实现排行榜或多人玩法。为了保证能直接试玩，默认题库使用无版权/公有领域/传统旋律的合成测试音频与 MIDI，例如《小星星》《欢乐颂》《两只老虎》等。

项目同时保留了五月天题库模板 `data/mayday-songs.json`、授权音频裁切流程和 MIDI 占位路径；如果未来拥有合法授权音频或自制/授权 MIDI，可以切换到五月天主题。

## 功能特性

- 深色音乐主题首页
- 本地历史最高分、挑战次数、最近成绩记录
- 10 题随机挑战流程
- HTML5 Audio 播放指定 `startTime` 开始、持续 `duration` 秒的音乐片段
- 支持 `.mid` 文件播放：浏览器读取 MIDI 后用 Web Audio API 合成播放，优先 MIDI，失败时回退到 `audio` 音频
- 答案输入与基础智能匹配
  - 去除空格
  - 忽略大小写
  - 支持“歌手 + 歌名”
  - 支持中文名、英文名和常见别名
  - 支持简单模糊匹配
- 答对一题 +10 分，答错 0 分
- 结束后展示正确题数、最终得分、游戏评价
- 支持 GitHub Pages 静态部署
- 默认内置无版权合成 WAV 与 MIDI 片段，可直接验证猜曲体验
- 提供本地授权音频裁切脚本，方便后续切换到真实授权歌曲片段

## 当前默认无版权题库

`data/songs.json` 默认包含 10 首无版权/公有领域/传统旋律：

1. 小星星
2. 欢乐颂
3. 两只老虎
4. 伦敦桥
5. 铃儿响叮当
6. 玛丽有只小羊羔
7. 划小船
8. 友谊地久天长
9. 绿袖子
10. 洋基歌

这些 WAV 音频由 `scripts/generate-demo-clips.py` 合成生成，位于 `audio/clips/`；对应 MIDI 由 `scripts/generate-demo-midi.py` 生成，位于 `audio/midi/`，用于 MVP 试玩和功能验证。

## 使用方法

### 1. 本地运行

由于浏览器对 `fetch()` 本地文件读取有限制，建议使用本地静态服务器打开项目：

```bash
python3 -m http.server 8080
```

然后访问：

```text
http://localhost:8080
```

默认无版权版本可以直接点击“开始挑战”试玩。

### 2. 重新生成无版权试玩音频 / MIDI

如需重新生成当前默认题库的合成音频，可运行：

```bash
python3 scripts/generate-demo-clips.py
```

脚本会生成 `audio/clips/*.wav`。

如需重新生成当前默认题库的 MIDI，可运行：

```bash
python3 scripts/generate-demo-midi.py
```

脚本会生成 `audio/midi/*.mid`。

### 3. 切换到五月天授权音频 / MIDI 模板（可选）

仓库中保留了五月天题库模板：

```text
data/mayday-songs.json
```

如果你拥有合法授权或自有使用权的五月天完整音频，可以：

1. 用 `data/mayday-songs.json` 替换 `data/songs.json`。
2. 将完整音频放到 `audio/source/mayday/`，文件名与模板中的 `sourceAudio` 对应。
3. 运行：

```bash
python3 scripts/generate-clips.py
```

脚本会根据 `sourceStartTime` 和 `duration` 裁切片段，输出到 `audio/clips/mayday/`，并把每首歌的 `startTime` 设置为 `0`。

如果你拥有合法授权或自行制作的五月天 MIDI，可以直接放到 `audio/midi/mayday/`，文件名与 `data/mayday-songs.json` 中的 `midi` 字段对应。页面会优先尝试播放 `midi`，失败时再播放 `audio`。

> 注意：五月天商业录音及歌曲旋律/编曲可能受版权保护。本仓库不会下载、扒谱、生成或提交五月天原曲片段 / MIDI。正式发布前请确认你拥有对应素材的使用和分发授权。

### 4. GitHub Pages 部署

1. 将代码推送到 GitHub 仓库。
2. 打开仓库 `Settings` → `Pages`。
3. Source 选择 `Deploy from a branch`。
4. Branch 选择 `main`，目录选择 `/root`。
5. 保存后等待 GitHub Pages 生成访问地址。

默认无版权版本的音频已在仓库中，可直接由 GitHub Pages 托管。

## 项目结构

```text
music-guess-game
├── index.html
├── css/
│   └── style.css
├── js/
│   ├── app.js
│   ├── game.js
│   └── storage.js
├── data/
│   ├── songs.json
│   └── mayday-songs.json
├── audio/
│   ├── README.md
│   ├── clips/
│   │   ├── README.md
│   │   ├── *.wav
│   │   └── mayday/
│   │       └── README.md
│   ├── midi/
│   │   ├── README.md
│   │   ├── *.mid
│   │   └── mayday/
│   │       └── README.md
│   └── source/
│       ├── README.md
│       └── mayday/
│           └── README.md
├── scripts/
│   ├── generate-clips.py
│   ├── generate-demo-clips.py
│   └── generate-demo-midi.py
└── README.md
```

## 歌曲数据结构

`data/songs.json` 使用数组保存歌曲列表，字段说明：

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `id` | number | 歌曲唯一 ID |
| `title` | string | 歌曲名称 |
| `artist` | string | 歌手、作曲者或来源 |
| `category` | string | 分类，例如无版权 / 公有领域、华语 / 五月天 |
| `difficulty` | string | 难度，例如 easy、normal、hard |
| `audio` | string | Web 游戏播放的 WAV/MP3 片段文件路径，MIDI 不可用时作为回退 |
| `midi` | string | 可选，Web 游戏优先播放的 MIDI 文件路径 |
| `midiStartTime` | number | 可选，MIDI 播放开始时间，单位秒；未设置时使用 `startTime` |
| `startTime` | number | 播放开始时间，单位秒；裁切后的片段通常为 0 |
| `duration` | number | 播放时长，单位秒 |
| `aliases` | string[] | 可选别名，用于支持多种答案输入 |
| `sourceAudio` | string | 可选，本地完整源音频路径，用于裁切脚本 |
| `sourceStartTime` | number | 可选，从完整源音频第几秒开始裁切 |

## 开发说明

- 使用原生 HTML + CSS + JavaScript，不依赖 React、Vue 或构建工具。
- `js/game.js` 负责游戏状态、抽题、计分、答案判断与音频控制。
- `js/storage.js` 负责 localStorage 读写。
- `js/app.js` 负责页面事件绑定与 UI 渲染。
- CSS 采用移动端优先布局，目标保证 375px 宽度无横向滚动。
- `scripts/generate-demo-clips.py` 负责生成当前无版权合成试玩音频。
- `scripts/generate-demo-midi.py` 负责生成当前无版权 MIDI 试玩文件。
- `scripts/generate-clips.py` 负责从用户提供的授权源音频裁切片段。
- 当前 MIDI 播放器面向“短片段 / 简单主旋律 MIDI”场景，用 Web Audio 的合成器播放音高，不等同于完整商用 MIDI 播放器；复杂 MIDI 的音色、鼓组、踏板和弯音等效果可能不会完整还原。

## 开发计划

- v0.1：完成纯前端无版权猜曲 MVP（当前版本）。
- v0.2：增加动漫歌曲、游戏音乐、分类系统、难度系统。
- v0.3：增加排行榜、成就系统。
- v1.0：迁移微信小游戏，实现好友挑战。

## 注意

默认题库使用无版权/公有领域/传统旋律的合成音频与 MIDI，可用于 MVP 试玩。若切换到商业歌曲，请确保所有音频、MIDI、旋律和编曲素材拥有合法授权。
