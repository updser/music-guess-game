# Audio Assets

当前项目题库是五月天主题，但仓库不内置五月天或其他商业版权歌曲录音。

目录说明：

- `audio/source/mayday/`：放置你拥有合法授权或自有使用权的五月天完整音频。
- `audio/clips/mayday/`：运行 `scripts/generate-clips.py` 后生成的 10 秒猜歌片段。
- `audio/clips/*.wav`：之前用于开发验证的公有领域/传统旋律合成测试音频，可保留作调试素材，但当前 `data/songs.json` 不再引用它们。

裁切流程：

```bash
python3 scripts/generate-clips.py
```

注意事项：

- 请不要提交没有授权的完整歌曲文件。
- 当前 `.gitignore` 默认忽略 `audio/source/*` 和 `audio/clips/mayday/*.mp3`，避免误提交未授权音频。
- 如果确认拥有发布授权，并需要 GitHub Pages 托管片段，可按需调整 `.gitignore` 后再提交。
