/* Skipping the intro, and the next episode at the end.
   The times come from two free databases (theintrodb.org and introdb.app), per episode. TVmaze turns the name of a series into its number there.
   Not in there: you press a button when the intro starts, and the app remembers per series how long it takes. */
var Skip = {
  id: null, raw: null, busy: false, n: 0, kind: '', done: null, mark: null,
  DAY: 864e5,

  /* ---------- finding the times ---------- */
  /* A new video, or the same one with more known about the series */
  load: function (it) {
    var t = ++Skip.n;
    if (Skip.id !== it.id) { Skip.id = it.id; Skip.raw = null; Skip.done = null; Skip.mark = null; } else if (Skip.raw) return;
    Skip.busy = false; if (it.k !== 'episode') return Skip.tick();
    if (!(it.season > 0) || !(it.ep > 0)) return Skip.tick();
    Skip.busy = true;
    Skip.find(it, function (r) { if (t !== Skip.n) return; Skip.busy = false; Skip.raw = r; Skip.tick(); if (P.on && $('osd').classList.contains('on')) P.paint(); });
  },
  /* ok(answer, or null when there is none), fail() */
  get: function (url, ok, fail) {
    var x = new XMLHttpRequest(); x.open('GET', url); x.timeout = 12000;
    x.onload = function () { var j = null; if (x.status === 404) return ok(null); if (x.status !== 200) return fail(); try { j = JSON.parse(x.responseText); } catch (e) { return fail(); } ok(j); };
    x.onerror = x.ontimeout = function () { fail(); }; x.send();
  },
  /* Something kept on the device: long when it was found, a few days when it was not */
  kept: function (key, make, cb) {
    DB.get(key, function (r) {
      if (r && Date.now() - r.t < Skip.DAY * (r.v ? 60 : 4)) return cb(r.v);
      make(function (v) { DB.put(key, { t: Date.now(), v: v }); cb(v); }, function () { cb(r ? r.v : null); });
    });
  },
  find: function (it, cb) {
    var at = it.season + '|' + it.ep;
    function byName() {
      Skip.kept('si|' + Skip.squash(it.sname) + '|' + (Skip.hint(it.sname).yr || it.yr || ''), function (ok, fail) { Skip.show(it, ok, fail); }, function (s) {
        if (!s) return cb(null);
        Skip.kept('sk|' + (s.v || s.i) + '|' + at, function (ok, fail) { Skip.times(s, it, ok, fail); }, cb);
      });
    }
    /* Some providers give the TMDB number themselves; then no name is needed. */
    if (it.tm) Skip.kept('sk|t' + it.tm + '|' + at, function (ok, fail) { Skip.times({ t: it.tm }, it, ok, fail); }, function (r) { if (r && r.intro.length) cb(r); else byName(); });
    else byName();
  },
  times: function (s, it, ok, fail) {
    var q = '&season=' + it.season + '&episode=' + it.ep;
    function ms(x) { return typeof x === 'number' ? x : null; }
    function segs(l) { return (Array.isArray(l) ? l : l ? [l] : []).map(function (x) { return [ms(x.start_ms), ms(x.end_ms)]; }); }
    function second(a, bad) {
      if (!s.i || (a && a.intro.length)) return bad && !a ? fail() : ok(a);
      Skip.get('https://api.introdb.app/segments?imdb_id=' + s.i + q, function (j) {
        var b = { len: 0, intro: segs(j && j.intro).filter(function (x) { return x[1]; }), end: a && a.end.length ? a.end : segs(j && j.outro) };
        if (a && !b.intro.length) b.len = a.len; if (b.intro.length || b.end.length) ok(b); else if (bad) fail(); else ok(null);
      }, function () { if (a) ok(a); else fail(); });
    }
    if (!s.t && !s.v) return second(null, false);
    Skip.get('https://api.theintrodb.org/v4/media?details=true&' + (s.t ? 'tmdb_id=' + s.t : 'tvdb_id=' + s.v) + q, function (j) {
      var a = j && { len: j.group_duration_ms || 0, intro: segs(j.intro).filter(function (x) { return x[1]; }), end: segs(j.credits) };
      second(a && (a.intro.length || a.end.length) ? a : null, false);
    }, function () { second(null, true); });
  },

  /* ---------- from the name at the provider to the right series ---------- */
  /* Only letters and figures: "Grey's Anatomy" = "Greys Anatomy", "S.W.A.T." = "SWAT", "Law & Order" = "Law and Order" */
  squash: function (s) { return Api.plain(s).replace(/['’`]/g, '').replace(/&/g, ' ').replace(/\band\b/g, ' ').replace(/^\s*(marvels|dcs)\s+/, '').replace(/[^a-z0-9\u0370-\uffff]+/g, ''); },
  hint: function (s) {
    var y = /[\(\[]\s*((?:19|20)\d\d)\b/.exec(s) || /\S[\s-]+((?:19|20)\d\d)\s*$/.exec(s), c = /[\(\[\s](US|USA|UK|GB|AU|CA|NZ)[\)\]]?\s*(?:[\(\[]\d{4}[\)\]])?\s*$/.exec(s);
    return { yr: y ? +y[1] : 0, sure: /[\(\[]\s*(?:19|20)\d\d/.test(s), cc: c ? { USA: 'US', UK: 'GB' }[c[1]] || c[1] : '' };
  },
  /* The ways to read a name, most literal first. "NCIS: Los Angeles" has to be tried before "NL: Dark" loses its first part. */
  names: function (s) {
    var l = [], seen = {};
    function put(x) { x = x.replace(/\s+/g, ' ').replace(/^[\s\-|:┃]+|[\s\-|:┃]+$/g, ''); var k = Skip.squash(x); if (k && !seen[k]) { seen[k] = 1; l.push(x); } }
    var a = s.replace(/[\(\[][^\)\]]*[\)\]]/g, ' ').replace(/\b(4K|UHD|FHD|HEVC|MULTI)\b/g, ' ').replace(/^\s*[|┃]\s*[^|┃]{1,8}[|┃]/, ' ').replace(/^\s*[A-Z0-9+]{2,6}\s*[|┃]/, ' ').trim();
    var b = a.replace(/^\s*[A-Z0-9+]{2,6}\s*(?::|\s-)\s+/, ''), tail = /\s+-?\s*((19|20)\d\d|US|USA|UK|AU|CA|NZ)\s*$/;
    [a, b, a.replace(tail, ''), b.replace(tail, '')].forEach(put); return l;
  },
  /* l = answer of TVmaze. Only a series with exactly this name; with a year or country in the name, that one. */
  pick: function (l, name, h, yr) {
    var k = Skip.squash(name), best = null, top = -1;
    l.forEach(function (r) {
      var s = r.show, e = s.externals || {}, y = +String(s.premiered || '').slice(0, 4), c = ((s.network || s.webChannel || {}).country || {}).code, n;
      if (Skip.squash(s.name) !== k || (!e.thetvdb && !e.imdb)) return;
      if (h.yr && Math.abs(y - h.yr) > 1 && h.sure) return;
      n = (s.weight || 0) + (h.yr && Math.abs(y - h.yr) <= 1 ? 1000 : 0) + (h.cc && c === h.cc ? 500 : 0) + (!h.yr && yr && Math.abs(y - yr) <= 1 ? 200 : 0);
      if (n > top) { top = n; best = { v: e.thetvdb || 0, i: e.imdb || '' }; }
    });
    return best;
  },
  show: function (it, ok, fail) {
    var l = Skip.names(it.sname), h = Skip.hint(it.sname);
    (function next() {
      var n = l.shift(); if (!n) return ok(null);
      Skip.get('https://api.tvmaze.com/search/shows?q=' + encodeURIComponent(n), function (j) { var s = Skip.pick(j || [], n, h, it.yr); if (s) ok(s); else next(); }, fail);
    })();
  },

  /* ---------- the times in this video ---------- */
  /* The same episode can be a little longer or shorter elsewhere. European versions often run 4% faster; then the times are moved along. */
  fit: function () {
    var r = Skip.raw, d = P.dur, q = r && r.len && d ? r.len / d : 1, o = { intro: [], end: 0 }; if (!d) return o;
    var f = q > 1.034 && q < 1.05 ? 1 / q : q > 0.952 && q < 0.967 ? 1 / q : 1, near = !r || !r.len || f !== 1 || Math.abs(r.len - d) < 25000;
    if (r && q > 0.9 && q < 1.1) {
      r.intro.forEach(function (x) { var a = (x[0] || 0) * f, b = x[1] * f; if (b - a >= 5000 && b - a < 600000 && b < d * 0.8) o.intro.push([a, b]); });
      if (near) r.end.forEach(function (x) { var a = (x[0] || 0) * f; if (!o.end && a > d * 0.6 && a < d - 5000) o.end = a; });
    }
    /* Unknown: the last part of the credits */
    if (!o.end && d > 180000) o.end = d - (d > 900000 ? 40000 : 20000);
    return o;
  },
  now: function () { return P.seekTo === null ? P.pos : P.seekTo; },
  /* Decides which button floats over the video: skip the intro, the end of an intro you are setting yourself, or the next episode */
  tick: function () {
    var k = '', b = $('skip'), t = Skip.now(), s, i;
    if (P.on && P.item && P.item.k === 'episode' && AV.ready && !P.paused) {
      s = Skip.fit(); Skip.seg = null;
      if (Skip.mark !== null && (t < Skip.mark - 1000 || t > Skip.mark + 600000 || !Skip.self())) Skip.mark = null;
      if (Skip.mark !== null) k = 'end';
      else {
        for (i = 0; i < s.intro.length; i++) if (t >= s.intro[i][0] && t < s.intro[i][1] - 1500 && Skip.done !== s.intro[i][1]) { k = 'intro'; Skip.seg = s.intro[i]; break; }
        if (!k && s.end && t >= s.end && P.i < P.list.length - 1) k = 'next';
      }
    }
    if (k !== Skip.kind) { Skip.kind = k; b.innerHTML = ''; if (k) add(b, icon(k === 'end' ? 'tick' : 'next'), document.createTextNode({ intro: 'Skip intro', end: 'Intro ends here', next: 'Next episode' }[k])); }
    b.classList.toggle('on', !!k); b.classList.toggle('foc', !!k && P.btn < 0);
  },
  go: function () {
    var k = Skip.kind; if (k === 'end') return Skip.ends();
    if (k === 'intro') { Skip.done = Skip.seg[1]; P.jump(Skip.seg[1]); return Skip.tick(); }
    /* The credits are rolling, so this one is watched, also when they start early. */
    if (k === 'next') { P.finish(); P.i++; P.start(0); }
  },

  /* ---------- setting it yourself ---------- */
  /* Only when the databases do not have this intro, and not when it is switched off in the settings */
  self: function () { return !!Store.get('selfintro', 1) && P.item.k === 'episode' && !Skip.busy && !!P.dur && !Skip.fit().intro.length; },
  len: function () { return (Store.mine('intro', {})[P.item.sid] || [0])[0]; },
  keep: function (ms) { var o = Store.mine('intro', {}), n = {}, k; for (k in o) n[k] = o[k]; if (ms) n[P.item.sid] = [ms]; else delete n[P.item.sid]; Store.setMine('intro', n); },
  btns: function () {
    if (!AV.ready || !Skip.self()) return [];
    if (Skip.mark !== null) return [['Cancel intro', function () { Skip.mark = null; Skip.tick(); P.osd(true); }]];
    if (Skip.now() > 900000) return [];
    return Skip.len() ? [['Skip intro', Skip.jump], ['Intro length', Skip.menu]] : [['Intro starts here', Skip.starts]];
  },
  jump: function () { P.btn = -1; Skip.used = P.item.id; P.jump(Skip.now() + Skip.len()); P.osd(true); },
  starts: function () { Skip.mark = Skip.now(); P.btn = -1; if (P.paused) P.toggle(); Skip.tick(); P.osd(true); toast('Press the button when the intro is over'); },
  ends: function () {
    var n = Math.round((Skip.now() - Skip.mark) / 1000) * 1000; if (n < 5000) return toast('That is too short for an intro');
    Skip.mark = null; Skip.used = P.item.id; Skip.keep(n); Skip.tick(); P.osd(true); toast('Saved: the intro takes ' + dur(n));
  },
  menu: function (at) {
    var n = Skip.len(); at = typeof at === 'number' ? at : 0;
    function by(d, i) { return function () { Skip.keep(Math.max(5000, Math.min(600000, n + d))); Skip.menu(i); }; }
    menu('Intro of ' + dur(n), [{ label: '5 seconds longer', fn: by(5000, 0) }, { label: '5 seconds shorter', fn: by(-5000, 1) }, { label: 'Forget and set again', fn: function () { Skip.keep(0); P.osd(true); } }, { label: 'Done' }]);
    if (at) Modal.l.move(0, at);
  }
};
$('skip').onclick = function () { Skip.go(); };
