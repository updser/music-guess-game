# Clips

本目录保存 Web 游戏直接播放的短音频片段。

当前默认题库优先引用 `audio/midi/` 中的 `.mid` 文件；如果 MIDI 不可用，会回退到这里的无版权/公有领域/传统旋律 `.wav` 合成测试音频。

重新生成：

```bash
python3 scripts/generate-demo-clips.py
```

`audio/clips/mayday/` 保留给未来授权五月天音频片段使用；当前默认 `data/songs.json` 不引用五月天片段。
