# Music Guess

Music Guess 是一个移动端优先的“听音乐片段猜歌曲”小游戏 Web MVP。用户进入页面后可以随机挑战 10 首歌曲，通过播放音乐片段、输入歌曲名称、系统判断答案并计算积分，最终生成挑战成绩。

当前版本为 v0.1 纯前端 MVP：不接入后端、不做账号系统、不实现排行榜或多人玩法。题库已按需求切回五月天主题；仓库只包含题库配置和本地裁切流程，不内置五月天或其他商业版权歌曲录音。

## 功能特性

- 深色音乐主题首页
- 本地历史最高分、挑战次数、最近成绩记录
- 10 题随机挑战流程
- HTML5 Audio 播放指定 `startTime` 开始、持续 `duration` 秒的音乐片段
- 答案输入与基础智能匹配
  - 去除空格
  - 忽略大小写
  - 支持“五月天 + 歌名”
  - 支持繁简体/英文/常见别名
  - 支持简单模糊匹配
- 答对一题 +10 分，答错 0 分
- 结束后展示正确题数、最终得分、游戏评价
- 支持 GitHub Pages 静态部署
- 提供本地授权音频裁切脚本，方便把完整音频裁成 10 秒猜歌片段

## 当前五月天题库

`data/songs.json` 默认包含 10 首五月天歌曲：

1. 突然好想你
2. 倔强
3. 温柔
4. 知足
5. 你不是真正的快乐
6. 恋爱ING
7. 离开地球表面
8. 后来的我们
9. 星空
10. 派对动物

> 注意：这些歌曲的商业录音受版权保护。本仓库不会下载、生成或提交五月天原曲片段。你需要自行准备拥有合法授权或自有使用权的音频文件。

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

如果还没有生成音频片段，页面会提示“音频待添加”。

### 2. 准备五月天音频并裁切片段

把你拥有合法授权或自有使用权的完整音频放到 `audio/source/mayday/`，文件名与 `data/songs.json` 保持一致：

| 歌曲 | 源音频文件 |
| --- | --- |
| 突然好想你 | `audio/source/mayday/suddenly-missing-you.mp3` |
| 倔强 | `audio/source/mayday/stubborn.mp3` |
| 温柔 | `audio/source/mayday/tenderness.mp3` |
| 知足 | `audio/source/mayday/contentment.mp3` |
| 你不是真正的快乐 | `audio/source/mayday/you-are-not-truly-happy.mp3` |
| 恋爱ING | `audio/source/mayday/love-ing.mp3` |
| 离开地球表面 | `audio/source/mayday/jump.mp3` |
| 后来的我们 | `audio/source/mayday/here-after-us.mp3` |
| 星空 | `audio/source/mayday/starry-sky.mp3` |
| 派对动物 | `audio/source/mayday/party-animal.mp3` |

然后运行：

```bash
python3 scripts/generate-clips.py
```

脚本会根据 `sourceStartTime` 和 `duration` 裁切片段，输出到 `audio/clips/mayday/`，并把每首歌的 `startTime` 设置为 `0`，这样浏览器播放的就是已经裁好的 10 秒片段。

### 3. 调整片段位置

如果某首歌听起来不够明显，可以修改 `data/songs.json` 中对应歌曲的：

- `sourceStartTime`：从完整音频的第几秒开始裁切
- `duration`：裁切多少秒，当前默认 10 秒

修改后重新运行：

```bash
python3 scripts/generate-clips.py
```

### 4. GitHub Pages 部署

1. 将代码推送到 GitHub 仓库。
2. 打开仓库 `Settings` → `Pages`。
3. Source 选择 `Deploy from a branch`。
4. Branch 选择 `main`，目录选择 `/root`。
5. 保存后等待 GitHub Pages 生成访问地址。

如果需要在 GitHub Pages 上直接播放五月天片段，请确保你对这些片段拥有发布授权，再提交生成的 `audio/clips/mayday/*.mp3` 文件。当前 `.gitignore` 默认忽略这些生成片段，避免误提交未授权音频；确认授权后可以按需调整。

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
│   └── songs.json
├── audio/
│   ├── README.md
│   ├── clips/
│   │   ├── README.md
│   │   └── mayday/
│   │       └── README.md
│   └── source/
│       ├── README.md
│       └── mayday/
│           └── README.md
├── scripts/
│   ├── generate-clips.py
│   └── generate-demo-clips.py
└── README.md
```

## 歌曲数据结构

`data/songs.json` 使用数组保存歌曲列表，字段说明：

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `id` | number | 歌曲唯一 ID |
| `title` | string | 歌曲名称 |
| `artist` | string | 歌手 |
| `category` | string | 分类，例如华语 / 五月天 |
| `difficulty` | string | 难度，例如 easy、normal、hard |
| `audio` | string | Web 游戏播放的片段文件路径 |
| `startTime` | number | 片段播放开始时间，裁切后通常为 0 |
| `duration` | number | 播放时长，单位秒 |
| `sourceAudio` | string | 本地完整源音频路径，用于裁切脚本 |
| `sourceStartTime` | number | 从完整源音频第几秒开始裁切 |
| `aliases` | string[] | 可选别名，用于支持多种答案输入 |

## 开发说明

- 使用原生 HTML + CSS + JavaScript，不依赖 React、Vue 或构建工具。
- `js/game.js` 负责游戏状态、抽题、计分、答案判断与音频控制。
- `js/storage.js` 负责 localStorage 读写。
- `js/app.js` 负责页面事件绑定与 UI 渲染。
- CSS 采用移动端优先布局，目标保证 375px 宽度无横向滚动。
- `scripts/generate-clips.py` 负责从用户提供的授权源音频裁切片段。
- `scripts/generate-demo-clips.py` 保留为开发测试用的公有领域旋律生成工具，不参与五月天题库。

## 开发计划

- v0.1：完成纯前端五月天猜曲 MVP（当前版本）。
- v0.2：增加动漫歌曲、游戏音乐、分类系统、难度系统。
- v0.3：增加排行榜、成就系统。
- v1.0：迁移微信小游戏，实现好友挑战。

## 注意

本项目不包含五月天商业歌曲录音，也不会自动下载第三方音乐。正式上线前请确保所有音频资源拥有合法授权。
