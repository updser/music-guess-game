# Source Audio

本目录用于放置你拥有合法授权或自有使用权的完整源音频。

当前默认无版权题库不需要源音频；已经可以直接播放 `audio/clips/*.wav`。

如未来切换到五月天模板，可将音频放到：

```text
audio/source/mayday/
```

然后在项目根目录运行：

```bash
python3 scripts/generate-clips.py
```

脚本会根据 `data/songs.json` 中的 `sourceAudio`、`sourceStartTime` 和 `duration` 裁剪出真正可猜歌的片段。

请不要提交没有授权的完整歌曲文件。
