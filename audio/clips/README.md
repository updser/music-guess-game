# Clips

本目录保存 Web 游戏直接播放的短音频片段。

当前五月天题库期望片段位于：

```text
audio/clips/mayday/
```

生成方式：

```bash
python3 scripts/generate-clips.py
```

目录下仍保留了一组公有领域/传统旋律 `.wav` 测试音频，方便开发时排查 HTML5 Audio 播放问题；当前 `data/songs.json` 不再引用它们。
