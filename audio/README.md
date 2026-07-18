# Audio Assets

将游戏音频文件放在本目录中，并在 `data/songs.json` 中填写对应路径。

示例：

```json
{
  "title": "突然好想你",
  "artist": "五月天",
  "audio": "audio/mayday-suddenly-missing-you.mp3",
  "startTime": 20,
  "duration": 10
}
```

注意事项：

- MVP 阶段仓库不包含版权音乐文件。
- 建议使用经过授权的 MP3/OGG 文件。
- `startTime` 表示片段开始秒数，`duration` 表示播放时长。
- GitHub Pages 可直接托管本目录中的静态音频文件。

## 当前测试音频

当前仓库包含 `audio/clips/` 中的非版权合成测试音频，用于试玩和验证播放流程。它们不是五月天原曲，也不包含版权歌曲旋律。
