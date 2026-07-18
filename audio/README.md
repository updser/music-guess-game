# Audio Assets

当前 `audio/clips/` 中的 `.wav` 文件是合成的公有领域/传统旋律测试音频，用于直接试玩猜曲流程。

如果未来要使用真实歌曲，请将合法授权的音频文件放在本目录或子目录中，并在 `data/songs.json` 中填写对应路径。

示例：

```json
{
  "title": "示例歌曲",
  "artist": "示例歌手",
  "audio": "audio/example-song.mp3",
  "startTime": 20,
  "duration": 10,
  "aliases": ["示例别名"]
}
```

注意事项：

- 当前仓库不包含商业版权音乐文件。
- 建议使用经过授权的 MP3/OGG/WAV 文件。
- `startTime` 表示片段开始秒数，`duration` 表示播放时长。
- GitHub Pages 可直接托管本目录中的静态音频文件。
