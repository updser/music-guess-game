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



  function readText(view, offset, length) {
    let text = "";
    for (let i = 0; i < length; i += 1) {
      text += String.fromCharCode(view.getUint8(offset + i));
    }
    return text;
  }

  function readVarLength(view, cursor) {
    let value = 0;
    let byte = 0;
    do {
      byte = view.getUint8(cursor.offset);
      cursor.offset += 1;
      value = (value << 7) + (byte & 0x7f);
    } while (byte & 0x80);
    return value;
  }

  function midiNoteToFrequency(noteNumber) {
    return 440 * (2 ** ((noteNumber - 69) / 12));
  }

  function parseMidiFile(arrayBuffer) {
    const view = new DataView(arrayBuffer);
    if (readText(view, 0, 4) !== "MThd") {
      throw new Error("不是有效的 MIDI 文件");
    }

    const headerLength = view.getUint32(4);
    const trackCount = view.getUint16(10);
    const division = view.getUint16(12);
    if (division & 0x8000) {
      throw new Error("暂不支持 SMPTE time division 的 MIDI 文件");
    }

    const rawEvents = [];
    let offset = 8 + headerLength;

    for (let trackIndex = 0; trackIndex < trackCount; trackIndex += 1) {
      if (readText(view, offset, 4) !== "MTrk") break;
      const trackLength = view.getUint32(offset + 4);
      const trackEnd = offset + 8 + trackLength;
      const cursor = { offset: offset + 8 };
      let tick = 0;
      let runningStatus = null;

      while (cursor.offset < trackEnd) {
        tick += readVarLength(view, cursor);
        let status = view.getUint8(cursor.offset);

        if (status < 0x80) {
          if (runningStatus === null) {
            throw new Error("MIDI running status 缺失");
          }
          status = runningStatus;
        } else {
          cursor.offset += 1;
          if (status < 0xf0) runningStatus = status;
        }

        if (status === 0xff) {
          const metaType = view.getUint8(cursor.offset);
          cursor.offset += 1;
          const length = readVarLength(view, cursor);
          if (metaType === 0x51 && length === 3) {
            const tempo = (view.getUint8(cursor.offset) << 16) + (view.getUint8(cursor.offset + 1) << 8) + view.getUint8(cursor.offset + 2);
            rawEvents.push({ type: "tempo", tick, tempo });
          }
          cursor.offset += length;
          continue;
        }

        if (status === 0xf0 || status === 0xf7) {
          const length = readVarLength(view, cursor);
          cursor.offset += length;
          continue;
        }

        const command = status & 0xf0;
        const data1 = view.getUint8(cursor.offset);
        cursor.offset += 1;
        const hasTwoDataBytes = ![0xc0, 0xd0].includes(command);
        const data2 = hasTwoDataBytes ? view.getUint8(cursor.offset) : 0;
        if (hasTwoDataBytes) cursor.offset += 1;

        if (command === 0x90 && data2 > 0) {
          rawEvents.push({ type: "noteOn", tick, channel: status & 0x0f, note: data1, velocity: data2 });
        } else if (command === 0x80 || (command === 0x90 && data2 === 0)) {
          rawEvents.push({ type: "noteOff", tick, channel: status & 0x0f, note: data1 });
        }
      }

      offset = trackEnd;
    }

    rawEvents.sort((a, b) => {
      if (a.tick !== b.tick) return a.tick - b.tick;
      if (a.type === "tempo") return -1;
      if (b.type === "tempo") return 1;
      return 0;
    });

    const notes = [];
    const activeNotes = new Map();
    let currentTick = 0;
    let currentTime = 0;
    let tempo = 500000;

    rawEvents.forEach((event) => {
      const deltaTicks = event.tick - currentTick;
      currentTime += (deltaTicks * tempo) / division / 1000000;
      currentTick = event.tick;

      if (event.type === "tempo") {
        tempo = event.tempo;
        return;
      }

      const key = `${event.channel || 0}:${event.note}`;
      if (event.type === "noteOn") {
        if (activeNotes.has(key)) {
          const previous = activeNotes.get(key);
          const previousDuration = Math.max(currentTime - previous.start, 0.05);
          notes.push({ ...previous, duration: previousDuration });
        }
        activeNotes.set(key, {
          start: currentTime,
          note: event.note,
          velocity: event.velocity / 127
        });
      } else if (event.type === "noteOff" && activeNotes.has(key)) {
        const active = activeNotes.get(key);
        activeNotes.delete(key);
        const duration = Math.max(currentTime - active.start, 0.05);
        notes.push({ ...active, duration });
      }
    });

    return notes.sort((a, b) => a.start - b.start);
  }

  class MidiSynthPlayer {
    constructor() {
      this.context = null;
      this.nodes = [];
      this.stopTimer = null;
      this.cache = new Map();
    }

    async loadNotes(url) {
      if (this.cache.has(url)) return this.cache.get(url);
      const response = await fetch(url, { cache: "no-cache" });
      if (!response.ok) {
        throw new Error(`MIDI 文件加载失败：${url}`);
      }
      const notes = parseMidiFile(await response.arrayBuffer());
      this.cache.set(url, notes);
      return notes;
    }

    async play(url, duration = 10, startTime = 0) {
      this.stop();
      const notes = await this.loadNotes(url);
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) {
        throw new Error("当前浏览器不支持 Web Audio API");
      }

      this.context = this.context || new AudioContextClass();
      if (this.context.state === "suspended") {
        await this.context.resume();
      }

      const now = this.context.currentTime + 0.04;
      const clipStart = Number(startTime) || 0;
      const clipDuration = Math.max(Number(duration) || 10, 1);
      const clipEnd = clipStart + clipDuration;
      const masterGain = this.context.createGain();
      masterGain.gain.setValueAtTime(0.45, now);
      masterGain.connect(this.context.destination);
      this.nodes.push(masterGain);

      let scheduledNoteCount = 0;
      notes.forEach((note) => {
        const noteStart = note.start;
        const noteEnd = note.start + note.duration;
        if (noteEnd <= clipStart || noteStart >= clipEnd) return;

        const relativeStart = Math.max(noteStart - clipStart, 0);
        const clippedEnd = Math.min(noteEnd - clipStart, clipDuration);
        const playAt = now + relativeStart;
        const stopAt = now + Math.max(clippedEnd, relativeStart + 0.05);

        const oscillator = this.context.createOscillator();
        const gain = this.context.createGain();
        oscillator.type = "triangle";
        oscillator.frequency.setValueAtTime(midiNoteToFrequency(note.note), playAt);
        gain.gain.setValueAtTime(0.0001, playAt);
        gain.gain.exponentialRampToValueAtTime(Math.max(0.03, note.velocity * 0.24), playAt + 0.025);
        gain.gain.exponentialRampToValueAtTime(0.0001, Math.max(playAt + 0.05, stopAt - 0.035));
        oscillator.connect(gain);
        gain.connect(masterGain);
        oscillator.start(playAt);
        oscillator.stop(stopAt + 0.02);
        this.nodes.push(oscillator, gain);
        scheduledNoteCount += 1;
      });

      if (scheduledNoteCount === 0) {
        this.stop();
        throw new Error("MIDI 片段内没有可播放音符");
      }

      this.stopTimer = window.setTimeout(() => this.stop(), clipDuration * 1000);
      return clipDuration;
    }

    stop() {
      window.clearTimeout(this.stopTimer);
      this.stopTimer = null;
      this.nodes.forEach((node) => {
        try {
          if (typeof node.stop === "function") node.stop(0);
          if (typeof node.disconnect === "function") node.disconnect();
        } catch (error) {
          // The node may already be stopped or disconnected.
        }
      });
      this.nodes = [];
    }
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
      this.midiPlayer = new MidiSynthPlayer();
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
        throw new Error("没有可播放的歌曲。请检查 songs.json 中的 audio 或 midi 路径。");
      }

      this.stopAudio();
      const duration = Math.max(Number(song.duration) || 10, 1);

      if (song.midi) {
        try {
          const midiStartTime = song.midiStartTime ?? song.startTime;
          return await this.midiPlayer.play(song.midi, duration, midiStartTime);
        } catch (error) {
          console.warn("MIDI 播放失败，尝试回退到音频文件", error);
          this.midiPlayer.stop();
          if (!song.audio) throw error;
        }
      }

      if (!song.audio) {
        throw new Error("歌曲缺少 audio 或 midi 路径");
      }

      this.audio.src = song.audio;
      this.audio.load();
      this.audio.volume = 0.9;

      await waitForAudioEvent(this.audio, "loadedmetadata");
      this.audio.currentTime = Number(song.startTime) || 0;
      await waitForAudioEvent(this.audio, "canplay");
      await this.audio.play();

      this.stopTimer = window.setTimeout(() => {
        this.stopAudio();
      }, duration * 1000);

      return duration;
    }

    pauseAudio() {
      this.audio.pause();
      this.midiPlayer.stop();
      window.clearTimeout(this.stopTimer);
      this.stopTimer = null;
    }

    stopAudio() {
      this.audio.pause();
      this.midiPlayer.stop();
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
    levenshteinDistance,
    parseMidiFile
  };
})();
