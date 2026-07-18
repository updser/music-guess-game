(function () {
  "use strict";

  const elements = {
    homeView: document.querySelector("#home-view"),
    gameView: document.querySelector("#game-view"),
    resultView: document.querySelector("#result-view"),
    bestScore: document.querySelector("#best-score"),
    playCount: document.querySelector("#play-count"),
    dataStatus: document.querySelector("#data-status"),
    startGameBtn: document.querySelector("#start-game-btn"),
    quitGameBtn: document.querySelector("#quit-game-btn"),
    questionCount: document.querySelector("#question-count"),
    difficultyTag: document.querySelector("#difficulty-tag"),
    progressBar: document.querySelector("#progress-bar"),
    currentScore: document.querySelector("#current-score"),
    playStatus: document.querySelector("#play-status"),
    playBtn: document.querySelector("#play-btn"),
    replayBtn: document.querySelector("#replay-btn"),
    answerForm: document.querySelector("#answer-form"),
    answerInput: document.querySelector("#answer-input"),
    submitAnswerBtn: document.querySelector("#submit-answer-btn"),
    feedback: document.querySelector("#feedback"),
    nextQuestionBtn: document.querySelector("#next-question-btn"),
    correctCount: document.querySelector("#correct-count"),
    finalScore: document.querySelector("#final-score"),
    gameRating: document.querySelector("#game-rating"),
    resultBestScore: document.querySelector("#result-best-score"),
    recentScore: document.querySelector("#recent-score"),
    restartGameBtn: document.querySelector("#restart-game-btn"),
    backHomeBtn: document.querySelector("#back-home-btn")
  };

  let songs = [];
  let game = null;
  let playUiTimer = null;

  function resetPlayUi(statusText = "点击播放音乐片段") {
    window.clearTimeout(playUiTimer);
    playUiTimer = null;
    elements.playBtn.textContent = "▶";
    elements.playStatus.textContent = statusText;
  }

  function showView(viewName) {
    [elements.homeView, elements.gameView, elements.resultView].forEach((view) => {
      view.classList.remove("view-active");
    });
    elements[`${viewName}View`].classList.add("view-active");
  }

  function renderStats() {
    const stats = window.StorageService.readStats();
    elements.bestScore.textContent = stats.bestScore;
    elements.playCount.textContent = stats.playCount;
    elements.resultBestScore.textContent = stats.bestScore;
    elements.recentScore.textContent = stats.recentScore;
  }

  async function hasPlayableAudio(song) {
    try {
      const response = await fetch(song.audio, { method: "HEAD", cache: "no-cache" });
      return response.ok;
    } catch (error) {
      return false;
    }
  }

  async function getMissingAudioCount(songList) {
    const results = await Promise.all(songList.map(hasPlayableAudio));
    return results.filter((ready) => !ready).length;
  }

  async function loadSongs() {
    try {
      const response = await fetch("data/songs.json", { cache: "no-cache" });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      songs = await response.json();
      if (!Array.isArray(songs) || songs.length === 0) {
        throw new Error("歌曲库为空");
      }

      elements.startGameBtn.disabled = false;
      elements.startGameBtn.textContent = "开始挑战";
      elements.dataStatus.textContent = `已加载 ${songs.length} 首五月天歌曲，正在检查音频片段…`;

      const missingCount = await getMissingAudioCount(songs);
      if (missingCount > 0) {
        elements.startGameBtn.textContent = "开始挑战（音频待添加）";
        elements.dataStatus.textContent = `已加载 ${songs.length} 首五月天歌曲；还有 ${missingCount} 个音频片段未生成。请先把授权音频放入 audio/source/mayday/ 并运行裁切脚本。`;
        return;
      }

      elements.dataStatus.textContent = `已加载 ${songs.length} 首五月天歌曲，音频片段已就绪。`;
    } catch (error) {
      console.error(error);
      elements.dataStatus.textContent = "歌曲库加载失败，请通过本地服务器或 GitHub Pages 打开页面。";
      elements.startGameBtn.disabled = true;
    }
  }

  function renderQuestion() {
    const state = game.state;
    const song = state.song;

    if (!song) {
      finishGame();
      return;
    }

    elements.questionCount.textContent = `${state.questionNumber}/${state.totalQuestions}`;
    elements.difficultyTag.textContent = song.difficulty || "normal";
    elements.progressBar.style.width = `${(state.questionNumber / state.totalQuestions) * 100}%`;
    elements.currentScore.textContent = state.score;
    resetPlayUi();
    elements.answerInput.value = "";
    elements.answerInput.disabled = false;
    elements.submitAnswerBtn.disabled = false;
    elements.feedback.textContent = "听到五月天片段后输入歌名；歌名、五月天 + 歌名或常见别名都可以。";
    elements.feedback.className = "feedback";
    elements.nextQuestionBtn.classList.add("hidden");
    elements.answerInput.focus();
  }

  async function playFragment() {
    if (!game) return;

    try {
      elements.playStatus.textContent = "正在播放片段…";
      elements.playBtn.textContent = "Ⅱ";
      const duration = await game.playCurrentFragment();
      window.clearTimeout(playUiTimer);
      playUiTimer = window.setTimeout(() => {
        resetPlayUi("片段播放结束，可重新播放");
      }, duration * 1000);
    } catch (error) {
      const song = game.state.song;
      resetPlayUi(`音频缺失：${song ? song.audio : "未知路径"}。请先放入授权音频并运行裁切脚本。`);
      console.warn(error);
    }
  }

  function startGame() {
    game = new window.MusicGuessGame(songs);
    showView("game");
    renderQuestion();
  }

  function submitAnswer(event) {
    event.preventDefault();
    if (!game) return;

    const result = game.submitAnswer(elements.answerInput.value);
    if (!result) return;

    elements.currentScore.textContent = result.score;
    elements.answerInput.disabled = true;
    elements.submitAnswerBtn.disabled = true;
    resetPlayUi("已提交答案，可进入下一题");
    elements.feedback.className = `feedback ${result.correct ? "is-correct" : "is-wrong"}`;
    elements.feedback.innerHTML = result.correct
      ? `回答正确！答案是 <strong>${result.song.title}</strong> - ${result.song.artist}。+10 分`
      : `回答错误。正确答案：<strong>${result.song.title}</strong> - ${result.song.artist}。`;

    elements.nextQuestionBtn.textContent = game.state.questionNumber >= game.totalQuestions ? "查看成绩" : "下一题";
    elements.nextQuestionBtn.classList.remove("hidden");
  }

  function nextQuestion() {
    if (!game) return;

    if (game.state.questionNumber >= game.totalQuestions) {
      finishGame();
      return;
    }

    game.nextQuestion();
    renderQuestion();
  }

  function getRating(score) {
    if (score >= 90) return "金耳朵！你的音乐记忆太强了。";
    if (score >= 70) return "表现优秀，歌单雷达很灵敏！";
    if (score >= 50) return "不错，再多听几首就能冲高分。";
    return "继续练习，下一局一定更好！";
  }

  function finishGame() {
    if (!game) return;

    const score = game.score;
    const correct = game.correctCount;
    const stats = window.StorageService.saveGameResult(score, correct);

    elements.correctCount.textContent = correct;
    elements.finalScore.textContent = score;
    elements.gameRating.textContent = getRating(score);
    elements.resultBestScore.textContent = stats.bestScore;
    elements.recentScore.textContent = stats.recentScore;
    renderStats();
    showView("result");
  }

  function backHome() {
    if (game) {
      game.stopAudio();
    }
    renderStats();
    showView("home");
  }

  elements.startGameBtn.addEventListener("click", startGame);
  elements.restartGameBtn.addEventListener("click", startGame);
  elements.backHomeBtn.addEventListener("click", backHome);
  elements.quitGameBtn.addEventListener("click", backHome);
  elements.playBtn.addEventListener("click", playFragment);
  elements.replayBtn.addEventListener("click", playFragment);
  elements.answerForm.addEventListener("submit", submitAnswer);
  elements.nextQuestionBtn.addEventListener("click", nextQuestion);

  elements.startGameBtn.disabled = true;
  renderStats();
  loadSongs();
})();
