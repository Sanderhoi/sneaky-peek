/* A small sound for everything you do. All notes come from the opening sound, so it is one family.
   The sounds are calculated once on the TV and then played from memory: no files, no waiting. */
var Sfx = {
  c: null, b: {}, next: '', last: 0,
  VOL: [0, 0.45, 1, 1.8], NAMES: ['Off', 'Soft', 'Normal', 'Loud'],
  /* name: length in seconds, then notes: [start, halftones above D3, loudness, decay, kind] */
  SET: {
    right: [0.13, [0, 12, 0.10, 0.030, 0]],
    left: [0.13, [0, 10, 0.10, 0.030, 0]],
    down: [0.13, [0, 7, 0.11, 0.032, 0]],
    up: [0.13, [0, 9, 0.11, 0.032, 0]],
    ok: [0.36, [0, 7, 0.15, 0.05, 0], [0.055, 12, 0.17, 0.08, 0], [0.055, -12, 0.20, 0.07, 2]],
    back: [0.32, [0, 12, 0.14, 0.05, 0], [0.055, 5, 0.15, 0.07, 0]],
    fav: [0.70, [0, 12, 0.13, 0.07, 0], [0.06, 16, 0.10, 0.15, 1], [0.12, 19, 0.10, 0.18, 1], [0.18, 24, 0.09, 0.20, 1]],
    off: [0.40, [0, 9, 0.13, 0.05, 0], [0.07, 5, 0.13, 0.06, 0], [0.14, 0, 0.15, 0.09, 0]],
    done: [0.70, [0, 0, 0.14, 0.10, 0], [0, -12, 0.24, 0.12, 2], [0.02, 12, 0.10, 0.18, 1], [0.08, 19, 0.09, 0.20, 1]],
    no: [0.42, [0, 1, 0.20, 0.06, 0], [0.13, 0, 0.22, 0.09, 0], [0.13, -12, 0.20, 0.08, 2]],
    enter: [1.00, [0, -12, 0.42, 0.24, 2], [0, 0, 0.12, 0.16, 0], [0.03, 12, 0.10, 0.25, 1], [0.09, 16, 0.09, 0.25, 1], [0.15, 19, 0.08, 0.25, 1]],
    play: [0.75, [0, -12, 0.40, 0.20, 2], [0, 12, 0.13, 0.09, 0], [0.07, 19, 0.10, 0.18, 1]]
  },
  /* kind 0 = soft pluck, 1 = small bell, 2 = bass with overtones, so small speakers show it too */
  make: function (s, rate) {
    var n = Math.floor(s[0] * rate), d = new Float32Array(n), i, j, x, t, f, v, p, env, a;
    for (j = 1; j < s.length; j++) {
      x = s[j]; f = 146.83 * Math.pow(2, x[1] / 12); p = 0;
      for (i = Math.floor(x[0] * rate); i < n; i++) {
        t = i / rate - x[0]; env = Math.min(t / 0.004, 1) * Math.exp(-t / x[3]); a = 6.2832 * f * t;
        if (x[4] === 0) v = Math.sin(a) + 0.35 * Math.sin(2 * a) * Math.exp(-t * 8) + 0.19 * Math.sin(3 * a) * Math.exp(-t * 14);
        else if (x[4] === 1) v = Math.sin(a + 0.9 * Math.exp(-t / 0.12) * Math.sin(2 * a));
        else { p += 6.2832 * f * (1 + 1.2 * Math.exp(-t / 0.03)) / rate; v = Math.sin(p) * 1.8; v = 0.6 * v / (1 + Math.abs(v)) * 1.5 + 0.35 * Math.sin(p); }
        d[i] += v * env * x[2];
      }
    }
    for (i = 0, a = Math.floor(0.02 * rate); i < a; i++) d[n - 1 - i] *= i / a;
    return d;
  },
  init: function () {
    var A = window.AudioContext || window.webkitAudioContext, l = Object.keys(Sfx.SET); if (!A) return;
    try {
      Sfx.c = new A(); Sfx.g = Sfx.c.createGain(); Sfx.g.connect(Sfx.c.destination); Sfx.vol();
    } catch (e) { Sfx.c = null; return; }
    /* One at a time, so the opening screen keeps moving smoothly. */
    (function one() {
      var k = l.shift(), d, b; if (!k) return;
      d = Sfx.make(Sfx.SET[k], Sfx.c.sampleRate); b = Sfx.c.createBuffer(1, d.length, Sfx.c.sampleRate); b.getChannelData(0).set(d); Sfx.b[k] = b; setTimeout(one, 15);
    })();
  },
  level: function () { return Store.get('sfx', 2); },
  vol: function () { if (Sfx.g) Sfx.g.gain.value = Sfx.VOL[Sfx.level()]; },
  /* Never over a film or channel; only the start of one has a sound. */
  play: function (k) {
    var s, now = Date.now(); if (!Sfx.c || !Sfx.b[k] || !Sfx.level() || (P.on && k !== 'play')) return;
    if (now - Sfx.last < 55) return; Sfx.last = now;
    try { if (Sfx.c.state === 'suspended') Sfx.c.resume(); s = Sfx.c.createBufferSource(); s.buffer = Sfx.b[k]; s.connect(Sfx.g); s.start(0); } catch (e) {}
  },
  /* What is selected now; moving against an edge changes nothing and stays silent. */
  at: function () { var s = Modal.on ? $('modal') : $(screen_); return s && (s.querySelector('.foc') || s.querySelector('input.sel')); },
  /* Runs an action and gives it its sound. The action can choose another one with Sfx.next. */
  act: function (k, fn) {
    var on = P.on, a = Sfx.at(), scr = screen_, m = Modal.on, move = k !== 'ok' && k !== 'back'; Sfx.next = '';
    fn(); var w = Sfx.next; Sfx.next = '';
    if (on && P.on) return;
    if (w) return Sfx.play(w);
    if (move && a === Sfx.at() && scr === screen_ && m === Modal.on) return;
    Sfx.play({ chup: 'up', chdown: 'down' }[k] || (Sfx.SET[k] ? k : 'ok'));
  },
  /* The sound part of the TV is left alone while something plays. */
  rest: function (on) {
    clearTimeout(Sfx.t); if (!Sfx.c) return;
    if (on) Sfx.t = setTimeout(function () { if (P.on) try { Sfx.c.suspend(); } catch (e) {} }, 900); else try { Sfx.c.resume(); } catch (e) {}
  }
};
