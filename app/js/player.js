/* Player: Samsung AVPlay with on-screen controls. */
var AV = {
  tok: 0, ready: false,
  has: function () { return typeof webapis !== 'undefined' && !!webapis.avplay; },
  state: function () { try { return webapis.avplay.getState(); } catch (e) { return 'NONE'; } },
  close: function () {
    AV.tok++; AV.ready = false;
    if (!AV.has()) return;
    try { webapis.avplay.stop(); } catch (e) {}
    try { webapis.avplay.close(); } catch (e) {}
  },
  open: function (url, start, cb) {
    AV.close();
    var t = AV.tok, p = webapis.avplay;
    function g(f) { return function () { if (t === AV.tok) f.apply(null, arguments); }; }
    function begin() { try { p.play(); AV.ready = true; cb.ready(); } catch (e) { cb.error(String(e.name || e)); } }
    try {
      p.open(url);
      p.setListener({
        onbufferingstart: g(function () { cb.buffer(true); }),
        onbufferingcomplete: g(function () { cb.buffer(false); }),
        oncurrentplaytime: g(function (ms) { cb.time(ms); }),
        onstreamcompleted: g(function () { cb.end(); }),
        onsubtitlechange: g(function (d, text) { cb.sub(text, +d); }),
        onerror: g(function (e) { cb.error(String(e)); })
      });
      p.setDisplayRect(0, 0, 1920, 1080);
      AV.aspect(Store.get('aspect', 0));
      p.prepareAsync(g(function () {
        if (start > 0) { try { p.seekTo(start, g(begin), g(begin)); } catch (e) { begin(); } } else begin();
      }), g(function (e) { cb.error(String(e && e.name || e)); }));
    } catch (e) { setTimeout(g(function () { cb.error(String(e.name || e)); }), 0); }
  },
  aspect: function (i) {
    try { webapis.avplay.setDisplayMethod(['PLAYER_DISPLAY_MODE_AUTO_ASPECT_RATIO', 'PLAYER_DISPLAY_MODE_LETTER_BOX', 'PLAYER_DISPLAY_MODE_FULL_SCREEN'][i]); } catch (e) {}
  },
  duration: function () { try { return webapis.avplay.getDuration(); } catch (e) { return 0; } },
  tracks: function (type) {
    var l = []; try { l = webapis.avplay.getTotalTrackInfo(); } catch (e) {}
    return l.filter(function (t) { return t.type === type; }).map(function (t, i) {
      var x = {}; try { x = JSON.parse(t.extra_info); } catch (e) {}
      var lang = String(x.language || x.track_lang || '').replace(/\0/g, '').trim();
      return { index: t.index, label: (LANG[lang.toLowerCase()] || lang || 'Track ' + (i + 1)) };
    });
  },
  select: function (type, index) { try { webapis.avplay.setSelectTrack(type, index); return true; } catch (e) { return false; } }
};
var LANG = { nl: 'Dutch', dut: 'Dutch', nld: 'Dutch', en: 'English', eng: 'English', de: 'German', ger: 'German', deu: 'German', fr: 'French', fre: 'French', fra: 'French', es: 'Spanish', spa: 'Spanish', it: 'Italian', ita: 'Italian', tr: 'Turkish', tur: 'Turkish', ar: 'Arabic', ara: 'Arabic', pl: 'Polish', pol: 'Polish', und: '' };

var P = {
  on: false, list: [], i: 0, item: null, pos: 0, dur: 0, paused: false, btn: -1, tries: 0, seekTo: null, subsOn: false, audio: -1, sub: -1, num: '',
  /* list = channels or episodes you can step through; start in ms */
  open: function (list, i, start, whole) {
    if (!AV.has()) return toast('Playing only works on the TV itself');
    Sfx.next = 'play'; Start.stop(); Sfx.rest(true); P.on = true; P.list = list; P.i = i; P.whole = !!whole; P.from = screen_;
    document.body.classList.add('playing'); document.documentElement.classList.add('playing');
    screenSaver(false); show('player'); P.start(start || 0);
  },
  live: function () { return P.item.k === 'live'; },
  start: function (start) {
    clearTimeout(P.retryT); clearTimeout(P.seekT);
    P.item = P.list[P.i]; P.tries = 0; P.pos = start; P.dur = 0; P.seekTo = null; P.subsOn = false; P.audio = -1; P.sub = -1; P.lastSave = 0;
    P.fmt = Store.get('fmt', 'ts'); $('subs').textContent = ''; P.epg = [];
    if (P.live()) {
      var id = P.item.id; clearTimeout(P.recT); P.recT = setTimeout(function () { if (P.on && P.item && P.item.id === id) Recent.put(P.item); }, 4000);
      Api.epg(id, function (l) { if (P.on && P.item.id === id) { P.epg = l; P.paint(); } });
    }
    Skip.load(P.item); P.load(); P.osd(true);
  },
  load: function () {
    P.paused = false; Cat.say('pmsg', 'Loading…');
    AV.open(Api.url(P.item, P.fmt), P.live() ? 0 : P.pos, {
      ready: function () { P.dur = P.live() ? 0 : AV.duration(); Cat.say('pmsg', ''); P.paint(); Skip.tick(); },
      buffer: function (b) { if (!AV.ready) return; Cat.say('pmsg', ''); $('pmsg').textContent = b ? 'Buffering…' : ''; },
      time: function (ms) {
        if (P.seekTo === null) P.pos = ms;
        if (P.live()) P.tries = 0;
        else if (Math.abs(ms - P.lastSave) > 10000) { P.lastSave = ms; P.save(); }
        if ($('osd').classList.contains('on')) P.paint();
        Skip.tick();
      },
      sub: function (text, d) {
        if (!P.subsOn) return;
        $('subs').innerHTML = ''; String(text || '').replace(/<br\s*\/?>/gi, '\n').replace(/<[^>]+>/g, '').split('\n').forEach(function (r) { $('subs').appendChild(el('', r)); });
        clearTimeout(P.subT); P.subT = setTimeout(function () { $('subs').textContent = ''; }, d || 4000);
      },
      end: function () { if (P.live()) return P.fail('ended'); P.finish(); if (P.i < P.list.length - 1) { P.i++; P.start(0); } else P.close(); },
      error: function (e) { P.fail(e); }
    });
  },
  /* Live: first try the other format, then reconnect a few times. */
  fail: function (e) {
    AV.close(); P.tries++;
    if (P.live() && P.tries <= 4) {
      P.fmt = P.fmt === 'ts' ? 'm3u8' : 'ts';
      Cat.say('pmsg', 'Reconnecting…');
      P.retryT = setTimeout(P.load, P.tries === 1 ? 300 : 2500);
    } else Cat.say('pmsg', 'This cannot be played (' + e + '). Press Back.');
  },
  /* From 92% on it counts as watched: the credits are rolling. */
  save: function () {
    if (P.live() || P.pos <= 15000) return;
    if (P.dur && P.pos > P.dur * 0.92) P.finish(); else Hist.put(P.item, P.pos, P.dur);
  },
  /* Watched: mark it, and put the next episode ready under Continue watching. */
  finish: function () {
    var it = P.item, n = it.k === 'episode' && P.list[P.i + 1];
    Seen.set([it], true); if (n) Hist.put(n, 0, 0); else Hist.drop(it);
    if (it.k === 'episode' && P.whole) Seen.sum(it.sid, P.list);
  },
  /* Started from Home: the other episodes arrive while the video already plays. */
  extend: function (list) {
    if (!P.on || !P.item || P.item.k !== 'episode') return;
    for (var i = 0; i < list.length; i++) if (String(list[i].id) === String(P.item.id)) { P.list = list; P.i = i; P.whole = true; P.item = list[i]; Skip.load(P.item); return P.paint(); }
  },
  close: function () {
    if (P.on && !P.live() && AV.ready) P.save();
    P.on = false; Sfx.rest(false); P.num = ''; $('pnum').textContent = '';
    clearTimeout(P.retryT); clearTimeout(P.seekT); clearTimeout(P.zapT); clearTimeout(P.numT); clearTimeout(P.recT); AV.close(); P.osd(false); Skip.n++; Skip.id = null; Skip.tick(); screenSaver(true);
    document.body.classList.remove('playing'); document.documentElement.classList.remove('playing');
    back2ui(); Cloud.kick(500);
  },
  zap: function (d) { P.go((P.i + d + P.list.length) % P.list.length); },
  /* Wait a moment before opening: many providers allow one connection at a time. */
  go: function (i) {
    if (P.list.length < 2) return;
    if (!P.live()) { P.save(); P.i = i; return P.start(0); }
    AV.close(); clearTimeout(P.retryT); P.i = i; P.item = P.list[i]; P.epg = []; P.btn = -1;
    Cat.say('pmsg', ''); P.osd(true); clearTimeout(P.zapT); P.zapT = setTimeout(function () { P.start(0); }, 450);
  },
  toggle: function () {
    if (!AV.ready) return;
    try { if (P.paused) webapis.avplay.play(); else webapis.avplay.pause(); P.paused = !P.paused; } catch (e) {}
    if (P.paused && !P.live()) { P.save(); Cloud.kick(500); } screenSaver(P.paused); P.osd(true); Skip.tick();
  },
  /* Repeated presses add up; only then do we really jump. */
  seek: function (s) {
    if (P.live() || !AV.ready) return;
    Skip.done = null; if (P.seekTo === null) { P.seekTo = P.pos; P.seekN = 0; }
    P.seekN++;
    var step = s * (P.seekN > 20 ? 6 : P.seekN > 8 ? 3 : 1);
    P.seekTo = Math.max(0, Math.min(P.dur ? P.dur - 5000 : 1e12, P.seekTo + step * 1000));
    P.osd(true); clearTimeout(P.seekT);
    P.seekT = setTimeout(P.hop, 600);
  },
  /* Straight to a place, without waiting for more presses */
  jump: function (ms) {
    if (P.live() || !AV.ready) return;
    clearTimeout(P.seekT); P.seekTo = Math.max(0, Math.min(P.dur ? P.dur - 5000 : 1e12, ms)); P.seekN = 0; P.hop();
  },
  /* A jump that is still busy must not undo a newer one. */
  hop: function () {
    var t = P.seekTo, tok = AV.tok; if (t === null) return;
    function mine() { return tok === AV.tok && P.seekTo === t; }
    function fin() { if (mine()) { P.pos = t; P.seekTo = null; P.paint(); Skip.tick(); } }
    try { webapis.avplay.seekTo(Math.floor(t), fin, function () { if (mine()) { P.seekTo = null; toast('Seeking does not work in this video'); } }); } catch (e) { P.seekTo = null; }
  },
  btns: function () {
    var b = [];
    if (!P.live()) b.push([P.paused ? 'Play' : 'Pause', P.toggle]);
    if (P.item.k === 'episode') {
      if (P.i > 0) b.push(['Previous episode', function () { P.go(P.i - 1); }, 'prev']);
      if (P.i < P.list.length - 1) b.push(['Next episode', function () { P.go(P.i + 1); }, 'next']);
      b = b.concat(Skip.btns());
    }
    b.push(['Audio', function () { P.trackMenu('AUDIO'); }], ['Subtitles', function () { P.trackMenu('TEXT'); }], ['Picture size', P.aspectMenu]);
    if (P.item.k !== 'episode') b.push([Favs.has(P.item) ? 'Remove favourite' : 'Favourite', function () { Favs.toggle(P.item); P.osd(true); }]);
    return b;
  },
  trackMenu: function (type) {
    var txt = type === 'TEXT', l = AV.tracks(type);
    var o = l.map(function (t) {
      return { label: t.label, sel: txt ? P.subsOn && P.sub === t.index : P.audio === t.index, fn: function () {
        if (!AV.select(type, t.index)) return toast('Could not switch');
        if (txt) { P.sub = t.index; P.subsOn = true; try { webapis.avplay.setSilentSubtitle(false); } catch (e) {} } else P.audio = t.index;
      } };
    });
    if (!l.length) return toast(txt ? 'No subtitles in this stream' : 'No other audio tracks');
    if (txt) o.unshift({ label: 'Off', sel: !P.subsOn, fn: function () { P.subsOn = false; $('subs').textContent = ''; try { webapis.avplay.setSilentSubtitle(true); } catch (e) {} } });
    menu(txt ? 'Subtitles' : 'Audio', o);
  },
  aspectMenu: function () {
    menu('Picture size', ['Automatic', 'Original with bars', 'Fill the screen'].map(function (n, i) {
      return { label: n, sel: Store.get('aspect', 0) === i, fn: function () { Store.set('aspect', i); AV.aspect(i); } };
    }));
  },
  osd: function (on) {
    clearTimeout(P.osdT); $('osd').classList.toggle('on', on);
    if (!on) { P.btn = -1; return Skip.tick(); }
    P.paint(); P.osdT = setTimeout(function () { if (!P.paused && !Modal.on) P.osd(false); }, 5000);
  },
  paint: function () {
    if (!P.item) return; $('skip').classList.toggle('foc', !!Skip.kind && P.btn < 0);
    var it = P.item, f = 0; $('osd').classList.toggle('pz', P.paused); Purr.seat('ocat', P.paused);
    $('otitle').textContent = it.k === 'episode' ? it.sname : (it.k === 'live' && it.num ? it.num + '  ' : '') + it.name;
    if (P.live()) {
      var e = P.epg[0], now = Date.now() / 1000, is = e && e.a <= now;
      $('osub').textContent = is ? e.t : 'No programme information';
      $('ot1').textContent = is ? hm(e.a) + ' – ' + hm(e.b) : '';
      var n = P.epg[is ? 1 : 0]; $('ot2').textContent = n ? 'Next ' + hm(n.a) + '  ' + n.t : '';
      if (is) f = (now - e.a) / (e.b - e.a);
    } else {
      var pos = P.seekTo === null ? P.pos : P.seekTo;
      $('osub').textContent = it.k === 'episode' ? 'Season ' + it.season + ', episode ' + it.ep + '  ' + it.name : '';
      $('ot1').textContent = dur(pos) + (P.paused ? '  Paused' : ''); $('ot2').textContent = P.dur ? dur(P.dur) : '';
      if (P.dur) f = pos / P.dur;
    }
    $('ofill').style.width = Math.min(100, f * 100) + '%';
    var bx = $('obtns'), bs = P.btns();
    if (P.btn >= bs.length) P.btn = bs.length - 1;
    /* Only when something changed: a button that is replaced between pressing and letting go of the mouse misses the click. */
    var key = bs.map(function (b) { return b[0]; }).join('|') + P.btn; if (key === bx.key) return; bx.key = key; bx.innerHTML = '';
    bs.forEach(function (b, i) { var d = el('btn' + (i === P.btn ? ' foc' : '')); add(d, b[2] && icon(b[2]), document.createTextNode(b[0])); d.onclick = b[1]; bx.appendChild(d); });
    /* Wide letters in some themes: make the row fit. */
    bx.style.zoom = 1; if (bx.scrollWidth > bx.clientWidth) bx.style.zoom = Math.max(0.6, bx.clientWidth / (bx.scrollWidth + 4));
  },
  digit: function (n) {
    if (!P.live()) return;
    P.num = (P.num + n).slice(-5); $('pnum').textContent = P.num; clearTimeout(P.numT);
    P.numT = setTimeout(function () {
      var want = +P.num, hit = -1; P.num = ''; $('pnum').textContent = '';
      P.list.forEach(function (c, i) { if (hit < 0 && +c.num === want) hit = i; });
      if (hit >= 0) P.go(hit); else toast('Channel ' + want + ' is not in this list');
    }, 1500);
  },
  /* Down starts at Pause, or at Skip intro when you still have to press that yourself */
  first: function () { var b = P.btns(), i; if (Skip.used !== P.item.id) for (i = 0; i < b.length; i++) if (b[i][1] === Skip.jump) return i; return 0; },
  key: function (k) {
    var vis = $('osd').classList.contains('on'), live = P.live();
    if (k === 'back' || k === 'stop') { if (k === 'back' && vis && !P.paused && AV.ready) return P.osd(false); return P.close(); }
    if (k === 'chup') return P.zap(1);
    if (k === 'chdown') return P.zap(-1);
    if (k === 'playpause') return P.toggle();
    if (k === 'play') { if (P.paused) P.toggle(); return; }
    if (k === 'pause') { if (!P.paused) P.toggle(); return; }
    if (k === 'rw') return P.seek(-30);
    if (k === 'ff') return P.seek(30);
    if (k === 'yellow' && P.item.k !== 'episode') { Favs.toggle(P.item); return P.osd(true); }
    if (/^\d$/.test(k)) return P.digit(k);
    if (k === 'ok' && P.btn < 0 && Skip.kind && !P.paused) return Skip.go();
    if (vis && P.btn >= 0) {
      if (k === 'left') P.btn = Math.max(0, P.btn - 1);
      else if (k === 'right') P.btn = Math.min(P.btns().length - 1, P.btn + 1);
      else if (k === 'up') P.btn = -1;
      else if (k === 'ok') P.btns()[P.btn][1]();
      if (P.on) P.osd(true);
      return;
    }
    if (live) {
      if (k === 'up') return P.zap(1);
      if (k === 'down') return P.zap(-1);
      if (k === 'ok') P.btn = 0;
      return P.osd(true);
    }
    if (k === 'left') return P.seek(-10);
    if (k === 'right') return P.seek(10);
    if (k === 'ok') return P.toggle();
    if (k === 'down' || k === 'up') P.btn = P.first();
    P.osd(true);
  }
};
function screenSaver(on) {
  try { webapis.appcommon.setScreenSaver(on ? webapis.appcommon.AppCommonScreenSaverState.SCREEN_SAVER_ON : webapis.appcommon.AppCommonScreenSaverState.SCREEN_SAVER_OFF); } catch (e) {}
}
/* To another app and back: close the connection, then continue where you were. */
document.addEventListener('visibilitychange', function () {
  if (document.hidden) { if (P.on) P.save(); Cloud.flush(function () {}, 1); } else Cloud.look();
  if (!P.on) return;
  if (document.hidden) { P.save(); clearTimeout(P.retryT); clearTimeout(P.zapT); clearTimeout(P.seekT); P.seekTo = null; AV.close(); }
  else { P.tries = 0; P.load(); P.osd(true); }
});
