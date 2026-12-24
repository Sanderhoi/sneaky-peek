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
