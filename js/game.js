(function () {
  "use strict";

  const TOTAL_QUESTIONS = 10;
  const SCORE_PER_CORRECT = 10;

  function normalizeText(text) {
    return String(text || "")
      .toLowerCase()
      .replace(/[\s·・,，.。!！?？《》<>【】\[\]()（）"'“”‘’_-]/g, "")
      .trim();
  }

  function levenshteinDistance(a, b) {
    if (a === b) return 0;
    if (!a) return b.length;
    if (!b) return a.length;

    const rows = Array.from({ length: a.length + 1 }, () => []);
    for (let i = 0; i <= a.length; i += 1) rows[i][0] = i;
    for (let j = 0; j <= b.length; j += 1) rows[0][j] = j;

    for (let i = 1; i <= a.length; i += 1) {
      for (let j = 1; j <= b.length; j += 1) {
        const cost = a[i - 1] === b[j - 1] ? 0 : 1;
        rows[i][j] = Math.min(
          rows[i - 1][j] + 1,
          rows[i][j - 1] + 1,
          rows[i - 1][j - 1] + cost
        );
      }
    }

    return rows[a.length][b.length];
  }

  function isFuzzyMatch(input, song) {
    const answer = normalizeText(input);
    const artist = normalizeText(song.artist);
    const candidates = [song.title, ...(song.aliases || [])]
      .map(normalizeText)
      .filter(Boolean);

    if (!answer || candidates.length === 0) return false;

    return candidates.some((candidate) => {
      const artistTitle = normalizeText(`${song.artist}${candidate}`);
      const titleArtist = normalizeText(`${candidate}${song.artist}`);

      if ([candidate, artistTitle, titleArtist].includes(answer)) return true;
      if (answer.includes(candidate)) return true;
      if (artist && answer.includes(artist) && answer.includes(candidate)) return true;

      const distance = levenshteinDistance(answer, candidate);
      const similarity = 1 - distance / Math.max(answer.length, candidate.length);
      return candidate.length >= 3 && similarity >= 0.72;
    });
  }

  function waitForAudioEvent(audio, eventName) {
    if (eventName === "loadedmetadata" && audio.readyState >= 1) {
      return Promise.resolve();
    }
    if (eventName === "canplay" && audio.readyState >= 3) {
      return Promise.resolve();
    }

    return new Promise((resolve, reject) => {
      const timeout = window.setTimeout(() => {
        cleanup();
        reject(new Error("音频加载超时"));
      }, 8000);

      function cleanup() {
        window.clearTimeout(timeout);
        audio.removeEventListener(eventName, handleReady);
        audio.removeEventListener("error", handleError);
      }

      function handleReady() {
        cleanup();
        resolve();
      }

      function handleError() {
        cleanup();
        reject(new Error("音频文件加载失败"));
      }

      audio.addEventListener(eventName, handleReady, { once: true });
      audio.addEventListener("error", handleError, { once: true });
    });
  }

  function shuffle(items) {
    const list = [...items];
    for (let i = list.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [list[i], list[j]] = [list[j], list[i]];
    }
    return list;
  }

  function buildChallengeSongs(songs) {
    if (!songs.length) return [];

    const shuffled = shuffle(songs);
    if (shuffled.length >= TOTAL_QUESTIONS) {
      return shuffled.slice(0, TOTAL_QUESTIONS);
    }

    const challenge = [];
    while (challenge.length < TOTAL_QUESTIONS) {
      challenge.push(...shuffle(songs));
    }
    return challenge.slice(0, TOTAL_QUESTIONS);
  }

  class MusicGuessGame {
    constructor(songs) {
      this.songs = Array.isArray(songs) ? songs : [];
      this.audio = new Audio();
      this.audio.preload = "auto";
      this.stopTimer = null;
      this.reset();
    }

    reset() {
      this.challengeSongs = buildChallengeSongs(this.songs);
      this.currentIndex = 0;
      this.score = 0;
      this.correctCount = 0;
      this.answered = false;
      this.stopAudio();
    }

    get totalQuestions() {
      return TOTAL_QUESTIONS;
    }

    get currentSong() {
      return this.challengeSongs[this.currentIndex] || null;
    }

    get state() {
      return {
        currentIndex: this.currentIndex,
        questionNumber: this.currentIndex + 1,
        totalQuestions: TOTAL_QUESTIONS,
        score: this.score,
        correctCount: this.correctCount,
        answered: this.answered,
        isFinished: this.currentIndex >= TOTAL_QUESTIONS,
        song: this.currentSong
      };
    }

    async playCurrentFragment() {
      const song = this.currentSong;
      if (!song) {
        throw new Error("没有可播放的歌曲。请检查 songs.json 中的 audio 路径。");
      }

      this.stopAudio();
      this.audio.src = song.audio;
      this.audio.load();
      this.audio.volume = 0.9;

      await waitForAudioEvent(this.audio, "loadedmetadata");
      this.audio.currentTime = Number(song.startTime) || 0;
      await waitForAudioEvent(this.audio, "canplay");
      await this.audio.play();

      const duration = Math.max(Number(song.duration) || 10, 1);
      this.stopTimer = window.setTimeout(() => {
        this.stopAudio();
      }, duration * 1000);

      return duration;
    }

    pauseAudio() {
      this.audio.pause();
      window.clearTimeout(this.stopTimer);
      this.stopTimer = null;
    }

    stopAudio() {
      this.audio.pause();
      window.clearTimeout(this.stopTimer);
      this.stopTimer = null;
    }

    submitAnswer(input) {
      if (this.answered || !this.currentSong) {
        return null;
      }

      const correct = isFuzzyMatch(input, this.currentSong);
      this.answered = true;
      this.stopAudio();

      if (correct) {
        this.score += SCORE_PER_CORRECT;
        this.correctCount += 1;
      }

      return {
        correct,
        score: this.score,
        correctCount: this.correctCount,
        song: this.currentSong
      };
    }

    nextQuestion() {
      this.stopAudio();
      this.currentIndex += 1;
      this.answered = false;
      return this.state;
    }
  }

  window.MusicGuessGame = MusicGuessGame;
  window.MusicGuessUtils = {
    normalizeText,
    isFuzzyMatch,
    levenshteinDistance
  };
})();
