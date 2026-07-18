# Source Audio

将你拥有合法授权或自有使用权的完整音频文件放在本目录的子目录中。

五月天题库使用：

```text
audio/source/mayday/
```

放好后在项目根目录运行：

```bash
python3 scripts/generate-clips.py
```

脚本会根据 `data/songs.json` 中的 `sourceAudio`、`sourceStartTime` 和 `duration` 裁剪出真正可猜歌的片段，并输出到 `audio/clips/mayday/`。

请不要提交没有授权的完整歌曲文件。
