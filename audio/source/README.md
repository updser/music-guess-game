# Source Audio

将你拥有合法授权的完整音频文件放在本目录中，然后运行：

```bash
python3 scripts/generate-clips.py
```

脚本会根据 `data/songs.json` 中的 `sourceAudio`、`sourceStartTime` 和 `duration` 裁剪出真正可猜歌的片段，并输出到 `audio/clips/`。

注意：请不要提交没有授权的完整歌曲文件。
