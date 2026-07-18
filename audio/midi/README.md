# MIDI Assets

本目录保存可由浏览器直接合成播放的 `.mid` 文件。

当前默认题库使用 `audio/midi/*.mid` 中的无版权/公有领域/传统旋律 MIDI 文件。这些文件由 `scripts/generate-demo-midi.py` 从项目内的公开领域旋律数据生成，用于验证 MIDI 播放体验。

重新生成默认 MIDI：

```bash
python3 scripts/generate-demo-midi.py
```

说明：

- Web 页面不会依赖浏览器原生 MIDI 播放能力，而是读取 `.mid` 文件后用 Web Audio API 合成播放。
- `data/songs.json` 同时保留 `midi` 和 `audio` 字段：优先播放 MIDI；如果 MIDI 加载失败，会回退到 WAV/MP3 音频片段。
- 请不要提交未经授权的商业歌曲 MIDI。

MVP 限制：当前解析器面向短片段主旋律 MIDI，只处理 tempo、note on/off 和常见 running status；复杂编曲 MIDI 的音色、鼓组、延音踏板、弯音等不会完整还原。
