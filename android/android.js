/* Only in the Android version, before the rest: gives the app the same player as on the Samsung TV, but played by ExoPlayer. */
document.documentElement.classList.add('android');
var AND = {
  /* A button of the remote, as a key press on the page */
  key: function (c, down, rep) {
    var e = document.createEvent('Event'); e.initEvent(down ? 'keydown' : 'keyup', true, true); e.keyCode = c; e.repeat = !!rep; document.dispatchEvent(e);
  },
  /* Typing happens in a line of the TV itself; field is the box it belongs to */
  field: null,
  edit: function (i) {
    var l = i.parentNode, n = i.id === 'q' ? 'Search' : ''; if (!n && l && l.tagName === 'LABEL') n = l.textContent.trim();
    AND.field = i; ANDROID.edit(i.value, n || i.placeholder || '', i.type === 'password' ? 'password' : i.id === 'f1' || i.id === 'g0' ? 'url' : 'text');
  },
  typed: function (v) { var i = AND.field, e; if (!i) return; if (i.maxLength > 0) v = v.slice(0, i.maxLength); if (i.value === v) return; i.value = v; e = document.createEvent('Event'); e.initEvent('input', true, true); i.dispatchEvent(e); },
  done: function (k) { AND.field = null; AND.key(k, true); AND.key(13, false); }
};
/* The page only tells its own boxes about focus while it has the attention of the TV, and the typing line takes that away. So always tell them. */
['focus', 'blur'].forEach(function (n) {
  var p = HTMLInputElement.prototype, own = HTMLElement.prototype[n];
  p[n] = function () {
    var i = this, told = false, e; function f() { told = true; } i.addEventListener(n, f); own.call(i); i.removeEventListener(n, f);
    if (!told) { e = document.createEvent('Event'); e.initEvent(n, false, false); i.dispatchEvent(e); }
    if (n === 'focus') AND.edit(i);
  };
});
/* A remote with a pointer, or a finger */
document.addEventListener('click', function (e) { if (e.target.tagName === 'INPUT') AND.edit(e.target); });
var webapis = (function () {
  var S = 'NONE', L = {}, dur = 0, tr = [], turn = 0, ok = null, sk = {}, sn = 0;
  AND.on = function (t, what, x) {
    if (t !== turn || S === 'NONE') return; var f, r;
    if (what === 'ready') { dur = x.duration; tr = x.tracks; S = 'READY'; f = ok; ok = null; if (f) f[0](); }
    else if (what === 'time') L.oncurrentplaytime(x);
    else if (what === 'buffer') { if (x) L.onbufferingstart(); else L.onbufferingcomplete(); }
    else if (what === 'duration') { dur = x; if (P.on && !P.live() && AV.ready) P.dur = x; }
    else if (what === 'tracks') tr = x;
    else if (what === 'sought' || what === 'seekbad') { r = sk[x]; delete sk[x]; if (r) r[what === 'sought' ? 0 : 1](); }
    else if (what === 'paused') { if (P.on && AV.ready && !P.paused) P.toggle(); }
    else if (what === 'end') { S = 'IDLE'; L.onstreamcompleted(); }
    else if (what === 'error') { S = 'IDLE'; f = ok; ok = null; if (f) f[1]({ name: x }); else L.onerror(x); }
  };
  return {
    avplay: {
      getState: function () { return S; }, open: function (u) { turn++; dur = 0; tr = []; sk = {}; S = 'IDLE'; this.url = u; }, setListener: function (l) { L = l; }, setDisplayRect: function () {},
      prepareAsync: function (a, b) { ok = [a, b]; ANDROID.open(turn, this.url); },
      stop: function () { if (S !== 'NONE') ANDROID.stop(); ok = null; }, close: function () { S = 'NONE'; },
      play: function () { S = 'PLAYING'; ANDROID.pause(false); }, pause: function () { S = 'PAUSED'; ANDROID.pause(true); },
      /* A newer jump replaces the one before */
      seekTo: function (ms, a, b) { sk = {}; sk[++sn] = [a, b]; ANDROID.seek(sn, ms); },
      getDuration: function () { return dur; }, getTotalTrackInfo: function () { return tr; }, setSelectTrack: function (type, i) { ANDROID.track(type, i); }, setSilentSubtitle: function (off) { ANDROID.subs(!off); },
      setDisplayMethod: function (m) { ANDROID.fit(m === 'PLAYER_DISPLAY_MODE_FULL_SCREEN' ? 2 : m === 'PLAYER_DISPLAY_MODE_LETTER_BOX' ? 1 : 0); }
    },
    appcommon: { AppCommonScreenSaverState: { SCREEN_SAVER_ON: 1, SCREEN_SAVER_OFF: 0 }, setScreenSaver: function (on) { ANDROID.awake(!on); } }
  };
})();
var tizen = { application: { getCurrentApplication: function () { return { exit: function () { ANDROID.quit(); } }; } }, tvinputdevice: { registerKey: function () {} } };
