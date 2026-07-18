# Music Guess

Music Guess 是一个移动端优先的“听音乐片段猜歌曲”小游戏 Web MVP。用户进入页面后可以随机挑战 10 首歌曲，通过播放音乐片段、输入歌曲名称、系统判断答案并计算积分，最终生成挑战成绩。

当前版本为 v0.1 纯前端 MVP：不接入后端、不做账号系统、不实现排行榜或多人玩法。为了保证可以直接试玩，当前曲库使用公有领域/传统旋律的合成测试音频，例如《小星星》《欢乐颂》《两只老虎》等；不包含五月天或其他商业版权歌曲录音。

## 功能特性

- 深色音乐主题首页
- 本地历史最高分、挑战次数、最近成绩记录
- 10 题随机挑战流程
- HTML5 Audio 播放指定 `startTime` 开始、持续 `duration` 秒的音乐片段
- 答案输入与基础智能匹配
  - 去除空格
  - 忽略大小写
  - 支持“歌手 + 歌名”
  - 支持别名，例如中文名和英文名
  - 支持简单模糊匹配
- 答对一题 +10 分，答错 0 分
- 结束后展示正确题数、最终得分、游戏评价
- 支持 GitHub Pages 静态部署
- 内置公有领域/传统旋律合成测试音频，可直接验证猜曲体验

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

### 2. 添加或替换音频文件

当前 `data/songs.json` 默认指向 `audio/clips/` 中的公有领域/传统旋律合成音频，方便直接试玩。

如果你要使用真实歌曲，请将合法授权的音频文件放入 `audio/` 目录，并更新对应 `audio`、`startTime` 与 `duration` 字段。

例如：

```json
{
  "id": 1,
  "title": "示例歌曲",
  "artist": "示例歌手",
  "category": "华语",
  "difficulty": "easy",
  "audio": "audio/example-song.mp3",
  "startTime": 20,
  "duration": 10,
  "aliases": ["示例别名"]
}
```

### 3. GitHub Pages 部署

1. 将代码推送到 GitHub 仓库。
2. 打开仓库 `Settings` → `Pages`。
3. Source 选择 `Deploy from a branch`。
4. Branch 选择 `main`，目录选择 `/root`。
5. 保存后等待 GitHub Pages 生成访问地址。

## 测试音频与真实歌曲片段接入

当前仓库里的 `audio/clips/` 文件是合成测试音频，只用于验证播放和猜曲流程，不是商业歌曲录音。

如需重新生成当前经典旋律试玩音频，可运行：

```bash
python3 scripts/generate-demo-clips.py
```

如果你拥有合法授权的完整音频，可以按以下步骤生成真实片段：

1. 将完整音频放入 `audio/source/`。
2. 在 `data/songs.json` 中确认每首歌的 `audio`、`startTime` 和 `duration`。
3. 使用音频工具裁剪片段，输出到 `audio/clips/` 或其他静态目录。
4. 确保 GitHub Pages 可以访问这些音频文件。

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
│   │   └── README.md
│   └── source/
│       └── README.md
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
| `artist` | string | 歌手或来源 |
| `category` | string | 分类，例如公有领域、古典、华语、动漫、游戏音乐 |
| `difficulty` | string | 难度，例如 easy、normal、hard |
| `audio` | string | 音频文件路径 |
| `startTime` | number | 播放开始时间，单位秒 |
| `duration` | number | 播放时长，单位秒 |
| `aliases` | string[] | 可选别名，用于支持多种答案输入 |

## 开发说明

- 使用原生 HTML + CSS + JavaScript，不依赖 React、Vue 或构建工具。
- `js/game.js` 负责游戏状态、抽题、计分、答案判断与音频控制。
- `js/storage.js` 负责 localStorage 读写。
- `js/app.js` 负责页面事件绑定与 UI 渲染。
- CSS 采用移动端优先布局，目标保证 375px 宽度无横向滚动。

## 开发计划

- v0.1：完成纯前端猜曲 MVP（当前版本）。
- v0.2：增加动漫歌曲、游戏音乐、分类系统、难度系统。
- v0.3：增加排行榜、成就系统。
- v1.0：迁移微信小游戏，实现好友挑战。

## 注意

本项目当前包含的音频均为合成测试音频，不包含商业歌曲录音。正式上线前请确保音频资源拥有合法授权。
