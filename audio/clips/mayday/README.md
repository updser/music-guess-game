# Mayday Clips

这里用于存放从你拥有合法授权或自有使用权的五月天源音频中裁切出的 10 秒猜歌曲片段。

当前默认版本使用无版权/公有领域旋律，`data/songs.json` 不引用本目录。

如果未来要切换到五月天模板：

1. 用 `data/mayday-songs.json` 替换 `data/songs.json`。
2. 将授权源音频放入 `audio/source/mayday/`。
3. 运行：

```bash
python3 scripts/generate-clips.py
```

请先确认版权许可，再决定是否提交生成的 `.mp3` 文件。
