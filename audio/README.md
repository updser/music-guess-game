# Audio Assets

当前默认题库使用 `audio/clips/` 中的无版权/公有领域/传统旋律合成音频，以及 `audio/midi/` 中的对应 MIDI，可直接试玩。

目录说明：

- `audio/clips/*.wav`：默认无版权合成试玩音频，当前 `data/songs.json` 会作为回退音频引用这些文件。
- `audio/midi/*.mid`：默认无版权 MIDI 试玩文件，当前 `data/songs.json` 会优先引用这些文件。
- `audio/midi/mayday/`：可选，用于放置你拥有合法授权或自制并可分发的五月天 MIDI 文件。
- `audio/source/mayday/`：可选，用于放置你拥有合法授权或自有使用权的五月天完整音频。
- `audio/clips/mayday/`：可选，运行 `scripts/generate-clips.py` 后生成的五月天 10 秒猜歌片段。

重新生成默认试玩音频：

```bash
python3 scripts/generate-demo-clips.py
```

重新生成默认试玩 MIDI：

```bash
python3 scripts/generate-demo-midi.py
```

裁切授权源音频：

```bash
python3 scripts/generate-clips.py
```

注意事项：

- 请不要提交没有授权的完整歌曲文件。
- 请不要提交未经授权的商业歌曲 MIDI；MIDI 旋律/编曲也可能受版权保护。
- 当前 `.gitignore` 默认忽略 `audio/source/*`、`audio/clips/mayday/*.mp3` 和 `audio/midi/mayday/*.mid`，避免误提交未授权素材。
- 默认无版权 `.wav` 音频和 `.mid` 文件可以直接由 GitHub Pages 托管。
