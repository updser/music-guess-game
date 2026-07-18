(function () {
  "use strict";

  const STORAGE_KEY = "musicGuessStats";
  const DEFAULT_STATS = {
    bestScore: 0,
    playCount: 0,
    recentScore: 0,
    recentCorrect: 0,
    lastPlayedAt: null
  };

  function readStats() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        return { ...DEFAULT_STATS };
      }

      return { ...DEFAULT_STATS, ...JSON.parse(raw) };
    } catch (error) {
      console.warn("读取本地成绩失败，已使用默认值。", error);
      return { ...DEFAULT_STATS };
    }
  }

  function writeStats(stats) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(stats));
    } catch (error) {
      console.warn("保存本地成绩失败。", error);
    }
  }

  function saveGameResult(score, correctCount) {
    const current = readStats();
    const next = {
      ...current,
      bestScore: Math.max(Number(current.bestScore) || 0, score),
      playCount: (Number(current.playCount) || 0) + 1,
      recentScore: score,
      recentCorrect: correctCount,
      lastPlayedAt: new Date().toISOString()
    };

    writeStats(next);
    return next;
  }

  window.StorageService = {
    readStats,
    saveGameResult
  };
})();
