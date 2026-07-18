# Music Guess

Music Guess 是一个移动端优先的“听音乐片段猜歌曲”小游戏 Web MVP。用户进入页面后可以随机挑战 10 首歌曲，通过播放音乐片段、输入歌曲名称、系统判断答案并计算积分，最终生成挑战成绩。

当前版本为 v0.1 纯前端 MVP：不接入后端、不做账号系统、不实现排行榜或多人玩法。示例歌曲数据先以五月天歌曲为主，并使用非版权合成测试音频保证可以直接试玩。

## 功能特性

- 深色音乐主题首页
- 本地历史最高分、挑战次数、最近成绩记录
- 10 题随机挑战流程
- HTML5 Audio 播放指定 `startTime` 开始、持续 `duration` 秒的音乐片段
- 答案输入与基础智能匹配
  - 去除空格
  - 忽略大小写
  - 支持“歌手 + 歌名”
  - 支持简单模糊匹配
- 答对一题 +10 分，答错 0 分
- 结束后展示正确题数、最终得分、游戏评价
- 支持 GitHub Pages 静态部署
- 内置非版权合成测试音频，可直接验证播放流程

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

### 2. 添加音频文件

MVP 仓库不包含版权音乐文件。当前 `data/songs.json` 先以五月天歌曲为主，默认指向 `audio/clips/` 中的非版权合成测试音频，方便直接试玩。若要使用真实歌曲，请将合法授权的音频文件放入 `audio/` 目录，并更新对应 `audio`、`startTime` 与 `duration` 字段。

例如：

```json
{
  "id": 1,
  "title": "晴天",
  "artist": "周杰伦",
  "category": "华语",
  "difficulty": "easy",
  "audio": "audio/qingtian.mp3",
  "startTime": 20,
  "duration": 10
}
```

### 3. GitHub Pages 部署

1. 将代码推送到 GitHub 仓库。
2. 打开仓库 `Settings` → `Pages`。
3. Source 选择 `Deploy from a branch`。
4. Branch 选择 `main`，目录选择 `/root`。
5. 保存后等待 GitHub Pages 生成访问地址。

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
│   └── README.md
└── README.md
```

## 歌曲数据结构

`data/songs.json` 使用数组保存歌曲列表，字段说明：

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `id` | number | 歌曲唯一 ID |
| `title` | string | 歌曲名称 |
| `artist` | string | 歌手 |
| `category` | string | 分类，例如华语、动漫、游戏音乐 |
| `difficulty` | string | 难度，例如 easy、normal、hard |
| `audio` | string | 音频文件路径 |
| `startTime` | number | 播放开始时间，单位秒 |
| `duration` | number | 播放时长，单位秒 |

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

本项目仅提供游戏代码与示例歌曲元数据，不提供任何版权音乐文件。正式上线前请确保音频资源拥有合法授权。
