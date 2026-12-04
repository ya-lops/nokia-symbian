(function () {
  window.Symbian = window.Symbian || {};

  let ctx = null;
  let muted = false;
  let keypadTones = true;
  let silentProfile = false;

  let ringtoneTimer = null;
  let ringbackTimer = null;
  let activeNodes = [];

  const NOTES = {
    C4: 261.63, D4: 293.66, Ds4: 311.13, E4: 329.63, F4: 349.23, Fs4: 369.99,
    G4: 392.00, Gs4: 415.30, A4: 440.00, As4: 466.16, B4: 493.88,
    C5: 523.25, Cs5: 554.37, D5: 587.33, Ds5: 622.25, E5: 659.25, F5: 698.46,
    Fs5: 739.99, G5: 783.99, Gs5: 830.61, A5: 880.00, As5: 932.33, B5: 987.77,
    C6: 1046.50, Cs6: 1108.73, D6: 1174.66, E6: 1318.51, Fs6: 1479.98, G6: 1567.98, A6: 1760.00
  };

  // Classic Nokia melodies: [freqOrNull, durationSec]
  const RINGTONES = {
    "Nokia Tune": [
      [NOTES.E6, 0.14], [NOTES.D6, 0.14], [NOTES.Fs5, 0.28], [NOTES.Gs5, 0.28],
      [NOTES.Cs6, 0.14], [NOTES.B5, 0.14], [NOTES.D5, 0.28], [NOTES.E5, 0.28],
      [NOTES.B5, 0.14], [NOTES.A5, 0.14], [NOTES.Cs5, 0.28], [NOTES.E5, 0.28],
      [NOTES.A5, 0.56], [null, 0.35]
    ],
    "Espionage": [
      [NOTES.E5, 0.15], [NOTES.G5, 0.15], [NOTES.A5, 0.25], [NOTES.As5, 0.15],
      [NOTES.A5, 0.15], [NOTES.G5, 0.22], [NOTES.E5, 0.28],
      [NOTES.D5, 0.15], [NOTES.E5, 0.15], [NOTES.G5, 0.3], [null, 0.35]
    ],
    "Kick": [
      [NOTES.C5, 0.12], [NOTES.E5, 0.12], [NOTES.G5, 0.12], [NOTES.C6, 0.22],
      [NOTES.G5, 0.12], [NOTES.A5, 0.12], [NOTES.B5, 0.18], [NOTES.C6, 0.35],
      [null, 0.25]
    ],
    "Mosquito": [
      [NOTES.A5, 0.09], [NOTES.B5, 0.09], [NOTES.Cs6, 0.09], [NOTES.E6, 0.16],
      [NOTES.Cs6, 0.09], [NOTES.E6, 0.18], [NOTES.Fs6, 0.25], [null, 0.28]
    ],
    "Classic Beep": [
      [1850, 0.12], [null, 0.08], [1850, 0.12], [null, 0.08],
      [1850, 0.12], [null, 0.45]
    ]
  };

  const DTMF = {
    "1": [697, 1209], "2": [697, 1336], "3": [697, 1477],
    "4": [770, 1209], "5": [770, 1336], "6": [770, 1477],
    "7": [852, 1209], "8": [852, 1336], "9": [852, 1477],
    "*": [941, 1209], "0": [941, 1336], "#": [941, 1477]
  };

  function ensureContext() {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!ctx) {
      ctx = new AudioCtx();
    }
    if (ctx.state === "suspended") {
      ctx.resume().catch(function () {});
    }
    return ctx;
  }

  function trackNode(node) {
    activeNodes.push(node);
    if (activeNodes.length > 48) {
      activeNodes = activeNodes.slice(-24);
    }
  }

  function playTone(freq, startOffset, duration, options) {
    const audio = ensureContext();
    if (!audio || muted || !freq) return;
    const opts = options || {};
    const type = opts.type || "triangle";
    const gainLevel = typeof opts.gain === "number" ? opts.gain : 0.14;
    const now = audio.currentTime + (startOffset || 0);

    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainLevel, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + Math.max(0.03, duration));

    osc.connect(gain);
    gain.connect(audio.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
    trackNode(osc);

    if (opts.poly) {
      const over = audio.createOscillator();
      const overGain = audio.createGain();
      over.type = "square";
      over.frequency.setValueAtTime(freq, now);
      overGain.gain.setValueAtTime(0.0001, now);
      overGain.gain.linearRampToValueAtTime(gainLevel * 0.22, now + 0.01);
      overGain.gain.exponentialRampToValueAtTime(0.0001, now + Math.max(0.03, duration));
      over.connect(overGain);
      overGain.connect(audio.destination);
      over.start(now);
      over.stop(now + duration + 0.02);
      trackNode(over);
    }
  }

  function stopAllActive() {
    activeNodes.forEach(function (node) {
      try {
        node.stop();
      } catch (e) {}
    });
    activeNodes = [];
  }

  function stopRingtone() {
    if (ringtoneTimer) {
      clearTimeout(ringtoneTimer);
      ringtoneTimer = null;
    }
    stopAllActive();
  }

  function playSequence(seq, poly) {
    let offset = 0;
    for (let i = 0; i < seq.length; i++) {
      const freq = seq[i][0];
      const dur = seq[i][1];
      if (freq) {
        playTone(freq, offset, dur * 0.92, { type: "triangle", gain: 0.15, poly: poly });
      }
      offset += dur;
    }
    return offset;
  }

  function playRingtone(name, loop) {
    stopRingtone();
    if (muted || silentProfile) return;
    const track = RINGTONES[name] || RINGTONES["Nokia Tune"];
    const totalSec = playSequence(track, true);
    if (loop) {
      ringtoneTimer = setTimeout(function () {
        playRingtone(name, true);
      }, Math.max(400, totalSec * 1000));
    }
  }

  function playNokiaTune() {
    if (muted) return;
    playSequence(RINGTONES["Nokia Tune"], true);
  }

  function playSmsTone() {
    if (muted || silentProfile) return;
    // Iconic Nokia Special Morse: ... -- ...
    const f = 2093;
    const dot = 0.065;
    const dash = 0.18;
    const gap = 0.065;
    const letterGap = 0.16;
    const pattern = [
      dot, gap, dot, gap, dot, letterGap,
      dash, gap, dash, letterGap,
      dot, gap, dot, gap, dot
    ];
    let t = 0;
    for (let i = 0; i < pattern.length; i++) {
      const d = pattern[i];
      if (i % 2 === 0) {
        playTone(f, t, d, { type: "square", gain: 0.09 });
      }
      t += d;
    }
  }

  function playKeyTone(key, isDialing) {
    if (muted || silentProfile || !keypadTones) return;
    if (isDialing && DTMF[key]) {
      const pair = DTMF[key];
      playTone(pair[0], 0, 0.11, { type: "sine", gain: 0.09 });
      playTone(pair[1], 0, 0.11, { type: "sine", gain: 0.09 });
      return;
    }
    const baseFreq = key === "ok" ? 1320 : (key === "end" ? 720 : 1080);
    playTone(baseFreq, 0, 0.035, { type: "sine", gain: 0.05 });
  }

  function stopRingback() {
    if (ringbackTimer) {
      clearInterval(ringbackTimer);
      ringbackTimer = null;
    }
  }

  function playRingback() {
    stopRingback();
    if (muted) return;
    const beep = function () {
      if (muted) return;
      playTone(425, 0, 0.9, { type: "sine", gain: 0.09 });
    };
    beep();
    ringbackTimer = setInterval(beep, 3200);
  }

  function playHangup() {
    stopRingback();
    stopRingtone();
    if (muted) return;
    playTone(480, 0, 0.12, { type: "sine", gain: 0.08 });
    playTone(360, 0.14, 0.18, { type: "sine", gain: 0.08 });
  }

  function playShutter() {
    if (muted || silentProfile) return;
    playTone(1400, 0, 0.04, { type: "square", gain: 0.09 });
    playTone(900, 0.05, 0.06, { type: "triangle", gain: 0.1 });
  }

  function playSnakeEat() {
    if (muted || silentProfile) return;
    playTone(880, 0, 0.05, { type: "square", gain: 0.08 });
    playTone(1320, 0.05, 0.07, { type: "square", gain: 0.08 });
  }

  function playSnakeBonus() {
    if (muted || silentProfile) return;
    playTone(784, 0, 0.06, { type: "square", gain: 0.09 });
    playTone(1046, 0.06, 0.06, { type: "square", gain: 0.09 });
    playTone(1568, 0.12, 0.12, { type: "square", gain: 0.09 });
  }

  function playSnakeGameOver() {
    if (muted || silentProfile) return;
    playTone(440, 0, 0.12, { type: "sawtooth", gain: 0.08 });
    playTone(349, 0.13, 0.12, { type: "sawtooth", gain: 0.08 });
    playTone(261, 0.26, 0.28, { type: "sawtooth", gain: 0.08 });
  }

  function playAlarm() {
    if (muted) return;
    for (let i = 0; i < 4; i++) {
      playTone(1568, i * 0.22, 0.11, { type: "square", gain: 0.11 });
    }
  }

  window.Symbian.Sound = {
    unlock: ensureContext,
    getRingtoneNames: function () {
      return Object.keys(RINGTONES);
    },
    setMuted: function (val) {
      muted = !!val;
      if (muted) {
        stopRingtone();
        stopRingback();
      }
    },
    isMuted: function () {
      return muted;
    },
    setKeypadTones: function (val) {
      keypadTones = !!val;
    },
    isKeypadTones: function () {
      return keypadTones;
    },
    setSilentProfile: function (val) {
      silentProfile = !!val;
      if (silentProfile) {
        stopRingtone();
      }
    },
    playNokiaTune: playNokiaTune,
    playRingtone: playRingtone,
    stopRingtone: stopRingtone,
    playSmsTone: playSmsTone,
    playKeyTone: playKeyTone,
    playRingback: playRingback,
    stopRingback: stopRingback,
    playHangup: playHangup,
    playShutter: playShutter,
    playSnakeEat: playSnakeEat,
    playSnakeBonus: playSnakeBonus,
    playSnakeGameOver: playSnakeGameOver,
    playAlarm: playAlarm
  };
})();
