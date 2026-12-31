/* Only in the PC version, before the rest: gives the app the same player as on the TV, but played by mpv. */
document.documentElement.classList.add('pc');
(function () {
  function fill() { var w = innerWidth, h = innerHeight, s = document.documentElement.style; s.setProperty('--dx', (w - 1920) / 2 + 'px'); s.setProperty('--dy', (h - 1080) / 2 + 'px'); s.setProperty('--k', Math.max(w / 1920, h / 1080, 1) + 0.002); }
  fill(); window.addEventListener('resize', fill);
})();
var webapis = (function () {
  var S = 'NONE', L = {}, dur = 0, tr = [], n = 0, url = '';
  PC.on(function (what, x) {
    if (S === 'NONE' || S === 'IDLE') return;
    if (what === 'time') { if (L.oncurrentplaytime) L.oncurrentplaytime(x); } else if (what === 'buffer') { if (x) L.onbufferingstart(); else L.onbufferingcomplete(); }
    else if (what === 'duration') { dur = x; if (typeof P !== 'undefined' && P.on && !P.live() && AV.ready) P.dur = x; } else if (what === 'tracks') tr = x;
    else if (what === 'end') { S = 'IDLE'; L.onstreamcompleted(); } else if (what === 'error') { S = 'IDLE'; L.onerror(x); } else if (what === 'gone') { S = 'IDLE'; L.onerror('the player stopped'); }
  });
  return {
    avplay: {
      getState: function () { return S; }, open: function (u) { url = u; dur = 0; tr = []; S = 'IDLE'; }, setListener: function (l) { L = l; }, setDisplayRect: function () {},
      stop: function () { if (S !== 'NONE' && S !== 'IDLE' || n) PC.av('stop'); n = 0; S = 'IDLE'; }, close: function () { S = 'NONE'; },
      prepareAsync: function (ok, bad) { var t = n = Date.now() + Math.random(); PC.av('open', url).then(function (r) { if (t !== n) return; if (r.bad) { S = 'IDLE'; return bad({ name: r.bad }); } dur = r.ok.duration; tr = r.ok.tracks; S = 'READY'; ok(); }); },
      play: function () { S = 'PLAYING'; PC.av('pause', false); }, pause: function () { S = 'PAUSED'; PC.av('pause', true); },
      seekTo: function (ms, ok, bad) { PC.av('seek', ms).then(function (r) { if (r.bad) bad(); else ok(); }); },
      getDuration: function () { return dur; }, getTotalTrackInfo: function () { return tr; }, setSelectTrack: function (type, id) { PC.av('track', type, id); }, setSilentSubtitle: function (off) { PC.av('subs', !off); },
      setDisplayMethod: function (m) { PC.av('fit', m === 'PLAYER_DISPLAY_MODE_FULL_SCREEN' ? 2 : m === 'PLAYER_DISPLAY_MODE_LETTER_BOX' ? 1 : 0); }
    },
    appcommon: { AppCommonScreenSaverState: { SCREEN_SAVER_ON: 1, SCREEN_SAVER_OFF: 0 }, setScreenSaver: function (on) { PC.awake(!on); } }
  };
})();
var tizen = { application: { getCurrentApplication: function () { return { exit: function () { PC.quit(); } }; } }, tvinputdevice: { registerKey: function () {} } };

/* On Windows the sounds of the app go through the video player too (see mpv/geluid.lua), because Windows gives every program that makes sound a slider of its own.
   These two stand in for the ones of the browser and do just what sfx.js and users.js ask of them. */
if (PC.snd) (function () {
  var RATE = 48000, n = 0;
  /* two channels, 16 bits */
  function pcm(l, r, g) { var o = new Int16Array(l.length * 2), i, j, x; for (i = j = 0; i < l.length; i++) { x = l[i] * g; o[j++] = 32767 * Math.max(-1, Math.min(1, x)); x = r[i] * g; o[j++] = 32767 * Math.max(-1, Math.min(1, x)); } return o.buffer; }
  function Ctx() { this.state = 'running'; this.sampleRate = RATE; this.destination = {}; }
  Ctx.prototype = {
    suspend: function () {}, resume: function () {},
    createGain: function () { return { gain: { value: 1 }, connect: function () {} }; },
    createBuffer: function (c, len) { var d = new Float32Array(len); return { id: 'k' + ++n, d: d, sent: {}, getChannelData: function () { return d; } }; },
    createBufferSource: function () {
      var s = { buffer: null, connect: function (g) { s.g = g; }, start: function () {
        var b = s.buffer, v = s.g.gain.value, id = b.id + '-' + Math.round(v * 100);
        (b.sent[id] = b.sent[id] || PC.snd('keep', id, pcm(b.d, b.d, v))).then(function () { PC.snd('play', id); });
      } }; return s;
    }
  };
  window.AudioContext = window.webkitAudioContext = Ctx;
  function Tune(src) { this.id = src.replace(/^.*\//, '').replace(/\.mp3$/, ''); this.l = {}; this.v = 1; this.on = false; }
  Tune.prototype = {
    addEventListener: function (k, f) { this.l[k] = f; }, removeAttribute: function () {}, load: function () {},
    play: function () {
      var t = this, id = t.id; t.on = true;
      return PC.snd('has', id).then(function (h) {
        return h || PC.snd('tune', id).then(function (b) { return new OfflineAudioContext(2, 1, RATE).decodeAudioData(b.buffer); }).then(function (a) { return PC.snd('keep', id, pcm(a.getChannelData(0), a.getChannelData(a.numberOfChannels > 1 ? 1 : 0), 1)); });
      }).then(function () { return t.on && PC.snd('play', id); }).then(function (ok) { var f = t.l[ok ? 'playing' : 'error']; if (f) f(); if (!t.on) PC.snd('stop', id); });
    },
    pause: function () { if (this.on) { this.on = false; if (this.v === 1) PC.snd('stop', this.id); } /* after a fade it is silent by itself */ },
    get volume() { return this.v; }, set volume(x) { if (this.v === 1 && x < 1) PC.snd('fade', this.id); this.v = x; }
  };
  window.Audio = Tune;
})();
