# Mayday Source Audio

把你拥有合法授权或自有使用权的五月天完整音频放在这里，并使用 `data/songs.json` 中对应的文件名：

| 歌曲 | 文件名 |
| --- | --- |
| 突然好想你 | `suddenly-missing-you.mp3` |
| 倔强 | `stubborn.mp3` |
| 温柔 | `tenderness.mp3` |
| 知足 | `contentment.mp3` |
| 你不是真正的快乐 | `you-are-not-truly-happy.mp3` |
| 恋爱ING | `love-ing.mp3` |
| 离开地球表面 | `jump.mp3` |
| 后来的我们 | `here-after-us.mp3` |
| 星空 | `starry-sky.mp3` |
| 派对动物 | `party-animal.mp3` |

放好后在项目根目录运行：

```bash
python3 scripts/generate-clips.py
```

脚本会按 `sourceStartTime` 和 `duration` 裁切 10 秒片段到 `audio/clips/mayday/`，并把 `startTime` 归零，方便浏览器直接播放片段文件。

请不要提交未获授权的完整音频文件。
