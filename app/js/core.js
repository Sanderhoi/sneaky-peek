/* Helpers, storage, Xtream API and the fast (virtual) list.
   Deliberately ES5: older Samsung TVs do not know modern JavaScript. */
function $(id) { return document.getElementById(id); }
function el(cls, text, tag) {
  var d = document.createElement(tag || 'div');
  if (cls) d.className = cls;
  if (text !== undefined) d.textContent = text;
  return d;
}
function add(p) { for (var i = 1; i < arguments.length; i++) if (arguments[i]) p.appendChild(arguments[i]); return p; }
var ICONS = {
  live: 'M4 5h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-5v2H9v-2H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2zm6 4v6l5-3z',
  vod: 'M3 9h18v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM2.600 5.400 19.900 2.300l.7 3.900L3.300 9.300z',
  series: 'M7 3h12a2 2 0 0 1 2 2v9h-2V5H7zM3 7h12a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2zm4 4v6l5-3z',
  search: 'M10 3a7 7 0 0 1 5.600 11.200l5.100 5.100-1.400 1.400-5.100-5.100A7 7 0 1 1 10 3zm0 2.200a4.800 4.800 0 1 0 0 9.600 4.800 4.800 0 0 0 0-9.600z',
  heart: 'M12 21C5 15.500 2 12.300 2 8.500A5.300 5.300 0 0 1 7.300 3c1.900 0 3.700 1 4.700 2.500C13 4 14.800 3 16.700 3A5.300 5.300 0 0 1 22 8.500c0 3.800-3 7-10 12.500z',
  clock: 'M12 2a10 10 0 1 1 0 20 10 10 0 0 1 0-20zm-1.200 4.500v6.200l5 3 1.100-1.900-3.800-2.300V6.500z',
  grid: 'M3 3h8v8H3zM13 3h8v8h-8zM3 13h8v8H3zM13 13h8v8h-8z',
  tick: 'M9.300 19 2.500 12.200l2.300-2.300 4.500 4.500L19.200 4.500l2.300 2.300z',
  user: 'M12 3a4.700 4.700 0 1 1 0 9.400A4.700 4.700 0 0 1 12 3zM3 21c0-4.700 4-7 9-7s9 2.300 9 7z',
  cat: 'M4 2.500l5 3.500h6l5-3.500V13a8 8 0 0 1-16 0zm4.700 7.800a1.500 1.500 0 1 0 0 3 1.500 1.500 0 0 0 0-3zm6.600 0a1.500 1.500 0 1 0 0 3 1.500 1.500 0 0 0 0-3zM12 15l1.500 1.600h-3z',
  gear: 'M10 2h4l.6 2.700 1.800.8 2.400-1.500 2.700 2.800-1.500 2.400.7 1.800 2.800.6v3.900l-2.800.6-.7 1.800 1.500 2.300-2.700 2.800-2.400-1.500-1.800.7L14 24h-4l-.6-2.800-1.800-.7-2.300 1.500-2.800-2.800L4 16.900l-.7-1.800-2.800-.6v-3.900l2.800-.6L4 8.200 2.500 5.800 5.300 3l2.300 1.500 1.800-.7zm2 7a3.700 3.700 0 1 0 0 7.400A3.700 3.700 0 0 0 12 9z',
  drop: 'M12 2c4 5 7 8.500 7 12.500a7 7 0 0 1-14 0C5 10.500 8 7 12 2z',
  play: 'M6 3l15 9-15 9z',
  sound: 'M3 9v6h4l6 5V4L7 9zM15.500 8.200a5 5 0 0 1 0 7.600l1.300 1.500a7 7 0 0 0 0-10.600zM18.200 5l1.300-1.500a11 11 0 0 1 0 17L18.200 19a9 9 0 0 0 0-14z',
  pen: 'M3 17.200 14.800 5.400l3.800 3.800L6.800 21H3zM16.200 4l1.700-1.700a1.400 1.400 0 0 1 2 0l1.800 1.800a1.400 1.400 0 0 1 0 2L20 7.800z',
  plus: 'M10 3h4v7h7v4h-7v7h-4v-7H3v-4h7z',
  sync: 'M12 4a8 8 0 0 1 7.400 5H22l-4 5-4-5h2.900A5.600 5.600 0 0 0 7.600 8.500L5.900 6.800A8 8 0 0 1 12 4zM6 10l4 5H7.100a5.600 5.600 0 0 0 9.300.5l1.700 1.700A8 8 0 0 1 4.600 15H2z',
  down: 'M4 7.500h16L12 17z',
  next: 'M4 4l12 8-12 8zM17 4h3v16h-3z',
  prev: 'M20 4L8 12l12 8zM4 4h3v16H4z'
};
function icon(n, cls) {
  var d = el(cls || 'ic', undefined, 'span');
  d.innerHTML = '<svg viewBox="0 0 24 24"><path fill-rule="evenodd" d="' + ICONS[n] + '"/></svg>';
  return d;
}
function two(n) { return (n < 10 ? '0' : '') + n; }
function hm(ts) { var d = new Date(ts * 1000); return two(d.getHours()) + ':' + two(d.getMinutes()); }
function dur(ms) {
  var s = Math.max(0, Math.floor(ms / 1000)), h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60;
  return (h ? h + ':' + two(m) : m) + ':' + two(s % 60);
}
function left(h) { return h.pos > 0 && h.dur > h.pos ? Math.max(1, Math.round((h.dur - h.pos) / 60000)) + ' min left' : ''; }
function num(n) { return String(n).replace(/\B(?=(\d{3})+$)/g, ','); }
var toastT;
function toast(t) {
  $('toast').textContent = t; $('toast').style.display = 'block';
  clearTimeout(toastT); toastT = setTimeout(function () { $('toast').style.display = 'none'; }, 2800);
}
/* Heavy work waits until the remote has been quiet for a moment. */
var lastKey = 0;
function idle(fn) {
  var w = 1200 - (Date.now() - lastKey);
  setTimeout(function () { if (Date.now() - lastKey < 1200) idle(fn); else fn(); }, Math.max(50, w));
}

/* Long work in short pieces, so a button is never kept waiting. step(i) does piece i of n. */
function slices(n, step, done) {
  var i = 0;
  (function go() {
    var t = Date.now(); while (i < n) { step(i++); if (Date.now() - t > 20 && i < n) return setTimeout(go, 0); }
    done();
  })();
}

/* ---------- pictures: only loaded once scrolling pauses ---------- */
var Pics = {
  q: [], t: 0,
  /* TMDB pictures are often sent at full size; a poster needs far less. */
  small: function (u, w) { return u.replace(/(image\.tmdb\.org\/t\/p\/)[^\/]+\//, '$1' + w + '/'); },
  put: function (box, url, w) {
    if (!/^https?:\/\//i.test(url || '')) return;
    Pics.q.push([box, Pics.small(url, w || 'w342')]);
    if (!Pics.t) Pics.t = setTimeout(Pics.flush, 60);
  },
  hold: function () { if (Pics.t) clearTimeout(Pics.t); Pics.t = setTimeout(Pics.flush, 110); },
  flush: function () {
    Pics.t = 0;
    var l = Pics.q; Pics.q = [];
    l.forEach(function (x) {
      if (!document.body.contains(x[0])) return;
      var i = new Image(); i.decoding = 'async';
      i.onload = function () { var a = x[0].querySelector('.ab'); if (a) a.style.display = 'none'; };
      i.onerror = function () { if (i.parentNode) i.parentNode.removeChild(i); };
      i.src = x[1]; x[0].insertBefore(i, x[0].firstChild);
    });
  }
};

/* ---------- storage on the TV ---------- */
var Store = {
  mem: {},
  get: function (k, def) {
    if (k in Store.mem) return Store.mem[k];
    try { var v = JSON.parse(localStorage.getItem('tvk_' + k)); if (v === null) return def; Store.mem[k] = v; return v; } catch (e) { return def; }
  },
  set: function (k, v) { Store.mem[k] = v; try { localStorage.setItem('tvk_' + k, JSON.stringify(v)); } catch (e) { toast('Could not save on this device'); } },
  del: function (k) { delete Store.mem[k]; try { localStorage.removeItem('tvk_' + k); } catch (e) {} },
  /* The same, but separate for every account. */
  mine: function (k, def) { return Store.get(Api.acc.id + '_' + k, def); },
  setMine: function (k, v) { var id = Api.acc.id, was = Store.get(id + '_' + k, []); Store.set(id + '_' + k, v); Cloud.track(id, k, was, v); }
};
var OWN = ['favs', 'hist', 'recent', 'seen', 'prog', 'intro', 'counts'];

/* ---------- accounts ---------- */
var Accs = {
  list: function () { return Store.get('accs', []); },
  find: function (id) { return Accs.list().filter(function (a) { return a.id === id; })[0]; },
  current: function () { return Accs.find(Store.get('cur', '')) || Accs.list()[0]; },
  save: function (a) {
    var l = Accs.list().slice(), i = -1; if (a.o === undefined) a.o = Date.now();
    l.forEach(function (x, n) { if (x.id === a.id) i = n; });
    if (i < 0) l.push(a); else l[i] = a;
    Store.set('accs', l); Cloud.user(a);
  },
  /* A new id is never used before, also not on another device, so a new account cannot inherit old data. */
  newId: function () { return 'a' + (1e6 + Math.floor(Math.random() * 9e14)); },
  remove: function (id) {
    var a = Accs.find(id); if (!a) return; if (/^own-/.test(a.pic || '')) DB.del('av|' + a.pic);
    Store.set('accs', Accs.list().filter(function (a) { return a.id !== id; })); Accs.clean(id);
    Cloud.user(a, true); if (Cloud.me()) Cloud.dirty(['f.' + id, 'h.' + id, 's.' + id].concat(Cloud.own(a.pic) ? ['p.' + a.pic] : []));
  },
  clean: function (id) { OWN.concat('sx').forEach(function (k) { Store.del(id + '_' + k); }); DB.wipe(id); },
  /* The same user has another number in the account */
  renumber: function (id, to) {
    Store.set('accs', Accs.list().map(function (a) { if (a.id !== id) return a; var b = {}, k; for (k in a) b[k] = a[k]; b.id = to; return b; }));
    OWN.forEach(function (k) { var v = Store.get(id + '_' + k, null); if (v !== null) Store.set(to + '_' + k, v); Store.del(id + '_' + k); });
    if (Store.get('cur', '') === id) Store.set('cur', to); if (Api.acc && Api.acc.id === id) Api.acc = Accs.find(to); DB.move(id, to);
  },
  /* A picture somebody cut out belongs to that user only, so it goes when it is replaced. */
  pic: function (a, id, name) {
    var old = a.pic; if (/^own-/.test(old || '') && old !== id) { DB.del('av|' + old); if (Cloud.me()) Cloud.dirty(['p.' + old]); }
    a.pic = id; a.picn = name || ''; if (a.id) Accs.save(a);
  },
  used: function (id) { return ['favs', 'hist', 'recent'].some(function (k) { return Store.get(id + '_' + k, []).length > 0; }); },
  empty: function (id) { OWN.forEach(function (k) { var v = Store.get(id + '_' + k, null); Store.del(id + '_' + k); if (v) Cloud.track(id, k, v, Array.isArray(v) ? [] : {}); }); },
  /* Version 1 had one account without a name: keep its favourites and progress. */
  migrate: function () {
    var a = Store.get('acc', null); if (!a || Accs.list().length) return;
    var id = Accs.newId(), last = Store.get('last', null);
    Accs.save({ id: id, name: 'User 1', base: a.base, user: a.user, pass: a.pass }); Store.set('cur', id);
    Store.set(id + '_favs', Store.get('favs', [])); Store.set(id + '_hist', Store.get('hist', []));
    if (last) Store.set(id + '_recent', [last]);
    ['acc', 'favs', 'hist', 'last'].forEach(Store.del);
  }
};

function keyOf(it) { return it.k + ':' + it.id; }
/* A list as a table, made again only when the list itself changed. The first one with a key counts. */
function table(o, l, key) {
  if (o.tl !== l) { var t = o.tt = {}, i, k; o.tl = l; for (i = l.length - 1; i >= 0; i--) { k = key(l[i]); if (k) t[k] = l[i]; } }
  return o.tt;
}
var Favs = {
  list: function () { return Store.mine('favs', []); },
  has: function (it) { return !!table(Favs, Favs.list(), keyOf)[keyOf(it)]; },
  toggle: function (it) {
    var k = keyOf(it), l = Favs.list(), n = l.filter(function (f) { return keyOf(f) !== k; }), added = n.length === l.length;
    if (added) n.push(it);
    Sfx.next = added ? 'fav' : 'off';
    Store.setMine('favs', n); toast(added ? 'Added to favourites' : 'Removed from favourites');
    return added;
  }
};
/* Continue watching: films and, per series, only the latest episode. */
var Hist = {
  all: function () { return Store.mine('hist', []); },
  of: function (kind) { return Hist.all().filter(function (h) { return h.item.k === (kind === 'series' ? 'episode' : kind); }); },
  get: function (it) { return table(Hist, Hist.all(), function (h) { return keyOf(h.item); })[keyOf(it)]; },
  series: function (sid) { return Hist.all().filter(function (h) { return h.item.k === 'episode' && h.item.sid === sid; })[0]; },
  without: function (it) {
    return Hist.all().filter(function (h) { return keyOf(h.item) !== keyOf(it) && !(it.k === 'episode' && h.item.k === 'episode' && h.item.sid === it.sid); });
  },
  drop: function (it) { Store.setMine('hist', Hist.without(it)); },
  put: function (it, pos, total) { Store.setMine('hist', [{ item: it, pos: pos, dur: total }].concat(Hist.without(it)).slice(0, 100)); }
};
var Recent = {
  all: function () { return Store.mine('recent', []); },
  put: function (it) { Store.setMine('recent', [it].concat(Recent.all().filter(function (x) { return x.id !== it.id; })).slice(0, 40)); },
  drop: function (it) { Store.setMine('recent', Recent.all().filter(function (x) { return x.id !== it.id; })); }
};
/* Watched marks for films and episodes. */
var Seen = {
  has: function (it) { return !!Store.mine('seen', {})[keyOf(it)]; },
  set: function (items, on) {
    var o = Store.mine('seen', {}), m = {}, k; for (k in o) m[k] = o[k]; items.forEach(function (it) { if (on) m[keyOf(it)] = 1; else delete m[keyOf(it)]; });
    Store.setMine('seen', m);
  },
  count: function (eps) { return eps.filter(Seen.has).length; },
  /* Remembered per series, so the posters can show it without asking the server. */
  sum: function (sid, eps) { var o = Store.mine('prog', {}), p = {}, k; for (k in o) p[k] = o[k]; p[sid] = [Seen.count(eps), eps.length]; Store.setMine('prog', p); },
  prog: function (sid) { return Store.mine('prog', {})[sid]; }
};

/* ---------- catalogue on the TV (IndexedDB): opens and searches without waiting ---------- */
var DB = {
  open: function (cb) {
    if (DB.d !== undefined) return cb(DB.d);
    if (DB.w) return DB.w.push(cb);
    DB.w = [cb];
    function done(d) { if (DB.d !== undefined) return; DB.d = d; DB.w.forEach(function (f) { f(d); }); }
    try {
      var r = indexedDB.open('tvk', 1);
      r.onupgradeneeded = function () { r.result.createObjectStore('c'); };
      r.onsuccess = function () { done(r.result); }; r.onerror = function () { done(null); };
      setTimeout(function () { done(null); }, 3000);
    } catch (e) { done(null); }
  },
  get: function (k, cb) {
    DB.open(function (d) {
      if (!d) return cb(null);
      try {
        var r = d.transaction('c').objectStore('c').get(k);
        r.onsuccess = function () {
          var x = r.result, v = null; if (x && x.p) return DB.join(x, cb);
          try { v = x ? JSON.parse(x) : null; } catch (e) {} cb(v);
        };
        r.onerror = function () { cb(null); };
      } catch (e) { cb(null); }
    });
  },
  /* A full list is kept in pieces of 1000. */
  join: function (x, cb) {
    var l = [], bad = false;
    slices(x.p.length, function (i) { try { var a = JSON.parse(x.p[i]), j; for (j = 0; j < a.length; j++) l.push(a[j]); } catch (e) { bad = true; } }, function () { cb(bad ? null : { t: x.t, l: l }); });
  },
  split: function (l, cb) { var p = []; slices(Math.ceil(l.length / 1000), function (i) { p.push(JSON.stringify(l.slice(i * 1000, i * 1000 + 1000))); }, function () { cb(p); }); },
  putList: function (k, t, p) { DB.open(function (d) { if (d) try { d.transaction('c', 'readwrite').objectStore('c').put({ t: t, p: p }, k); } catch (e) {} }); },
  put: function (k, v) { DB.open(function (d) { if (d) try { d.transaction('c', 'readwrite').objectStore('c').put(JSON.stringify(v), k); } catch (e) {} }); },
  del: function (k) { DB.open(function (d) { if (d) try { d.transaction('c', 'readwrite').objectStore('c').delete(k); } catch (e) {} }); },
  /* The lists of one account under another number */
  move: function (id, to) {
    DB.open(function (d) {
      if (d) try {
        var s = d.transaction('c', 'readwrite').objectStore('c'), r = s.openCursor(IDBKeyRange.bound(id + '|', id + '|\uffff'));
        r.onsuccess = function () { var c = r.result; if (!c) return; s.put(c.value, to + c.key.slice(id.length)); c['delete'](); c['continue'](); };
      } catch (e) {}
    });
  },
  wipe: function (id) { DB.open(function (d) { if (d) try { d.transaction('c', 'readwrite').objectStore('c').delete(IDBKeyRange.bound(id + '|', id + '|\uffff')); } catch (e) {} }); }
};

/* ---------- Xtream API ---------- */
var STALE = 12 * 3600 * 1000;
var Api = {
  acc: null, info: null, cache: {}, mem: {}, gen: 0,
  use: function (a) { Api.acc = a; Api.info = null; Api.reset(); },
  reset: function () { Api.cache = {}; Api.mem = {}; Api.gen++; },
  /* Turns what was typed into a clean base address. A full get.php link works too. */
  parse: function (link, user, pass) {
    link = link.trim(); user = user.trim(); pass = pass.trim();
    var u = /[?&]username=([^&]+)/.exec(link), p = /[?&]password=([^&]+)/.exec(link);
    if (u && !user) user = decodeURIComponent(u[1]);
    if (p && !pass) pass = decodeURIComponent(p[1]);
    if (!/^https?:\/\//i.test(link)) link = 'http://' + link;
    link = link.replace(/[?#].*$/, '').replace(/\/[^\/]+\.php$/i, '').replace(/\/+$/, '');
    return { base: link, user: user, pass: pass };
  },
  /* raw = give the text of the answer, without reading it */
  call: function (params, ok, fail, acc, raw) {
    var own = !acc, gen = Api.gen; acc = acc || Api.acc;
    var url = acc.base + '/player_api.php?username=' + encodeURIComponent(acc.user) + '&password=' + encodeURIComponent(acc.pass) + params;
    var x = new XMLHttpRequest(), done = false;
    /* An answer for the previous account is ignored after switching. */
    function old() { return own && gen !== Api.gen; }
    function bad(m) { if (!done) { done = true; if (!old()) fail(m); } }
    x.open('GET', url); x.timeout = 60000;
    x.onload = function () {
      if (done || old()) return;
      if (x.status === 401 || x.status === 403) return bad('The server refuses access. Is your login right and your subscription still active?');
      if (x.status !== 200) return bad('The server returned an error (' + x.status + ').');
      if (raw) { done = true; return ok(x.responseText); }
      var j; try { j = JSON.parse(x.responseText); } catch (e) { return bad(Api.BAD); }
      done = true; ok(j);
    };
    x.onerror = function () { bad('Cannot reach the server. Check the link and your internet.'); };
    x.ontimeout = function () { bad('The server takes too long to answer.'); };
    x.send();
  },
  cached: function (params, ok, fail) {
    if (Api.cache[params]) return ok(Api.cache[params]);
    Api.call(params, function (j) { Api.cache[params] = j; ok(j); }, fail);
  },
  arr: function (j) {
    if (Array.isArray(j)) return j;
    return j && typeof j === 'object' && !j.user_info ? Object.keys(j).map(function (k) { return j[k]; }) : [];
  },
  /* Per section: categories, full list, and lists per category. */
  sec: function (k) { return Api.mem[k] || (Api.mem[k] = { cats: null, all: null, by: {}, wait: null, t: 0 }); },
  cats: function (k, ok, fail) {
    var m = Api.sec(k), key = Api.acc.id + '|' + k + '|cats', gen = Api.gen;
    if (m.cats) return ok(m.cats);
    function net(quiet) {
      Api.call('&action=' + { live: 'get_live_categories', vod: 'get_vod_categories', series: 'get_series_categories' }[k], function (j) {
        var c = Api.arr(j).map(function (c) { return { id: String(c.category_id), name: Api.text(String(c.category_name || 'No name')) }; });
        if (quiet && !c.length) return;
        m.cats = c; DB.put(key, { t: Date.now(), l: c }); if (!quiet) ok(c);
      }, quiet ? function () {} : fail);
    }
    DB.get(key, function (r) {
      if (gen !== Api.gen) return;
      if (!r) return net(false);
      m.cats = r.l; ok(r.l); if (Date.now() - r.t > STALE) net(true);
    });
  },
  /* Some providers send &amp; for & */
  text: function (s) { return s.replace(/&(amp|quot|#0?39|apos);/g, function (m, x) { return x === 'amp' ? '&' : x === 'quot' ? '"' : "'"; }); },
  norm: function (k, s) {
    var c = Array.isArray(s.category_ids) && s.category_ids.length > 1 ? s.category_ids.map(String) : String(s.category_id), n = String(s.name || s.title || '');
    if (n.indexOf('&') >= 0) n = n.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&(#0?39|apos);/g, "'");
    if (k === 'live') return { k: k, id: s.stream_id, name: n, icon: s.stream_icon || '', num: s.num, c: c };
    if (k === 'vod') return { k: k, id: s.stream_id, name: n, icon: s.stream_icon || '', ext: s.container_extension || 'mp4', c: c };
    return { k: k, id: s.series_id, name: n, icon: s.cover || '', c: c };
  },
  /* Reads a long answer beside the app, so the app itself stays free. ok(pieces of 1000 as text), or ok(null) when this TV cannot do that. */
  aside: function (k, text, ok, fail) {
    var w = null, u, done = false;
    function end(f, v) { if (done) return; done = true; if (w) w.terminate(); if (u) URL.revokeObjectURL(u); f(v); }
    if (text.length < 200000) return ok(null);
    try {
      u = URL.createObjectURL(new Blob(['var arr=' + Api.arr + ',norm=' + Api.norm + ';onmessage=function(e){var j;try{j=JSON.parse(e.data[1])}catch(x){return postMessage(0)}' +
        'var l=arr(j).map(function(s){return norm(e.data[0],s)}),p=[],i;for(i=0;i<l.length;i+=1000)p.push(JSON.stringify(l.slice(i,i+1000)));postMessage(p)}'], { type: 'text/javascript' }));
      w = new Worker(u); w.onerror = function (e) { if (e.preventDefault) e.preventDefault(); end(ok, null); };
      w.onmessage = function (e) { if (e.data) end(ok, e.data); else end(fail, Api.BAD); };
      w.postMessage([k, text]);
    } catch (e) { end(ok, null); }
  },
  BAD: 'The server gave no valid answer. Is the link right?',
  /* ok(list, the same list in pieces of text) */
  fetch: function (k, cat, ok, fail) {
    var gen = Api.gen;
    Api.call('&action=' + { live: 'get_live_streams', vod: 'get_vod_streams', series: 'get_series' }[k] + (cat ? '&category_id=' + encodeURIComponent(cat) : ''), function (text) {
      Api.aside(k, text, function (p) {
        if (gen !== Api.gen) return;
        if (p) return DB.join({ p: p }, function (r) { if (gen !== Api.gen) return; if (r) ok(r.l, p); else fail(Api.BAD); });
        var j, l = []; try { j = Api.arr(JSON.parse(text)); } catch (e) { return fail(Api.BAD); }
        slices(Math.ceil(j.length / 1000), function (i) { for (var n = i * 1000, m = Math.min(j.length, n + 1000); n < m; n++) l.push(Api.norm(k, j[n])); }, function () { if (gen === Api.gen) ok(l); });
      }, function (m) { if (gen === Api.gen) fail(m); });
    }, fail, null, true);
  },
  setAll: function (k, l, t) {
    var m = Api.sec(k), c = Store.mine('counts', {}); m.all = l; m.by = {}; m.names = null; m.prep = false; m.t = t;
    if (c[k] !== l.length) { c[k] = l.length; Store.setMine('counts', c); }
  },
  /* Is the full list already on the TV? */
  disk: function (k, cb) {
    var m = Api.sec(k), gen = Api.gen;
    if (m.all || m.looked) return cb();
    if (m.look) return m.look.push(cb);
    m.look = [cb];
    DB.get(Api.acc.id + '|' + k + '|all', function (r) {
      if (gen !== Api.gen) return;
      if (r && !m.all) Api.setAll(k, r.l, r.t);
      m.looked = true; var l = m.look; m.look = null; l.forEach(function (f) { f(); });
    });
  },
  net: function (k, ok, fail) {
    var m = Api.sec(k), key = Api.acc.id + '|' + k + '|all';
    if (m.wait) return m.wait.push([ok, fail]);
    m.wait = [[ok, fail]];
    Api.fetch(k, '', function (l, p) {
      var w = m.wait; m.wait = null;
      if (l.length || !m.all) { Api.setAll(k, l, Date.now()); if (p) DB.putList(key, m.t, p); else if (l.length) DB.split(l, function (p) { if (m.all === l) DB.putList(key, m.t, p); }); }
      w.forEach(function (x) { x[0](m.all); });
    }, function (e) { var w = m.wait; m.wait = null; w.forEach(function (x) { x[1](e); }); });
  },
  all: function (k, ok, fail) { Api.disk(k, function () { var m = Api.sec(k); if (m.all) ok(m.all); else Api.net(k, ok, fail); }); },
  /* On the home screen: gets the lists that are on the TV ready, one by one while the remote is quiet. Opening Films is then immediate. */
  ready: function () {
    var gen = Api.gen, l = ['vod', 'series', 'live'];
    (function next() { idle(function () { if (gen === Api.gen && l.length && !P.on) Api.disk(l.shift(), next); }); })();
  },
  /* Fetches or refreshes the full list in the background. */
  warm: function (k) {
    var gen = Api.gen;
    idle(function () {
      if (gen !== Api.gen) return;
      Api.disk(k, function () { if (Date.now() - Api.sec(k).t > STALE) Api.net(k, function () {}, function () {}); });
    });
  },
  items: function (k, cat, ok, fail) {
    if (!cat) return Api.all(k, ok, fail);
    Api.disk(k, function () {
      var m = Api.sec(k);
      if (m.by[cat]) return ok(m.by[cat]);
      if (m.all) return ok(m.by[cat] = m.all.filter(function (i) { return typeof i.c === 'string' ? i.c === cat : i.c && i.c.indexOf(cat) >= 0; }));
      Api.fetch(k, cat, function (l) { m.by[cat] = l; ok(l); }, fail);
    });
  },
  plain: function (s) { s = s.toLowerCase(); return s.normalize && /[^\x00-\x7f]/.test(s) ? s.normalize('NFD').replace(/[\u0300-\u036f]/g, '') : s; },
  /* Nothing found: words written together or apart (spiderman), else one or two typing mistakes (interstelar). Best first, 60 at most. */
  near: function (l, names, w) {
    var o = [], q = w.join('').replace(/[^a-z0-9]/g, ''), i, j, d, n, sum; if (q.length < 4) return o;
    for (i = 0; i < l.length; i++) if (names[i].replace(/[^a-z0-9]+/g, '').indexOf(q) >= 0) o.push(l[i]);
    if (o.length) return o;
    /* With d mistakes, one of d + 1 parts of the word is still right; that quickly leaves out almost every name. */
    w = w.map(function (x) { var e = x.length > 7 ? 2 : x.length > 3 ? 1 : 0, p = [], s = Math.floor(x.length / (e + 1)), k; for (k = 0; k <= e; k++) p.push(x.slice(k * s, k === e ? x.length : (k + 1) * s)); return { x: x, e: e, p: p }; });
    for (i = 0; i < l.length; i++) {
      n = names[i]; sum = 0;
      for (j = 0; j < w.length; j++) {
        if (n.indexOf(w[j].x) >= 0) continue;
        if (!w[j].e || !w[j].p.some(function (p) { return n.indexOf(p) >= 0; })) break;
        d = Math.min.apply(null, n.split(/[^a-z0-9]+/).map(function (y) { return Api.dist(w[j].x, y, w[j].e); })); if (d > w[j].e) break; sum += d;
      }
      if (j === w.length) o.push([sum, i]);
    }
    return o.sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; }).slice(0, 60).map(function (x) { return l[x[1]]; });
  },
  /* Mistakes between what was typed and the start of a word; two letters swapped is one */
  dist: function (a, b, max) {
    if (b.length < a.length - max) return 99; b = b.slice(0, a.length + max);
    var p2, p = [], c, i, j, m; for (j = 0; j <= b.length; j++) p[j] = j;
    for (i = 1; i <= a.length; i++) {
      c = [i]; m = i;
      for (j = 1; j <= b.length; j++) {
        c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a.charAt(i - 1) === b.charAt(j - 1) ? 0 : 1));
        if (i > 1 && j > 1 && a.charAt(i - 1) === b.charAt(j - 2) && a.charAt(i - 2) === b.charAt(j - 1)) c[j] = Math.min(c[j], p2[j - 2] + 1);
        if (c[j] < m) m = c[j];
      }
      if (m > max) return 99; p2 = p; p = c;
    }
    return Math.min.apply(null, p);
  },
  /* Gets the names ready for searching while nothing else happens. */
  prep: function (k) {
    var m = Api.sec(k), l = m.all, a = []; if (!l || m.names || m.prep) return; m.prep = true;
    slices(Math.ceil(l.length / 500), function (i) { for (var n = i * 500, e = Math.min(l.length, n + 500); n < e; n++) a.push(Api.plain(l[n].name)); }, function () { if (m.all === l && !m.names) m.names = a; });
  },
  /* Best matches first: name starts with it, then a word starts with it, then the rest. */
  find: function (k, q, ok, fail) {
    Api.all(k, function (l) {
      var m = Api.sec(k), w = Api.plain(q).trim().split(/\s+/), a = [], b = [], c = [], i, j, n, p;
      if (!m.names) m.names = l.map(function (x) { return Api.plain(x.name); });
      for (i = 0; i < l.length; i++) {
        n = m.names[i];
        for (j = 0; j < w.length; j++) if (n.indexOf(w[j]) < 0) break;
        if (j < w.length) continue;
        p = n.indexOf(w[0]);
        if (p === 0) a.push(l[i]); else if (/[^a-z0-9]/.test(n.charAt(p - 1))) b.push(l[i]); else c.push(l[i]);
      }
      a = a.concat(b, c); ok(a.length ? a : Api.near(l, m.names, w));
    }, fail);
  },
  b64: function (s) { try { return decodeURIComponent(escape(atob(s || ''))); } catch (e) { return s || ''; } },
  epg: function (id, ok) {
    var c = Api.cache['epg' + id];
    if (c && c.till > Date.now()) return ok(c.l);
    Api.call('&action=get_short_epg&stream_id=' + id + '&limit=14', function (j) {
      var now = Date.now() / 1000, l = Api.arr(j && j.epg_listings).map(function (e) {
        return { t: Api.b64(e.title), d: Api.b64(e.description), a: +e.start_timestamp, b: +e.stop_timestamp };
      }).filter(function (e) { return e.b > now; }).sort(function (x, y) { return x.a - y.a; });
      var till = Date.now() + 600000;
      if (l[0]) till = Math.min(till, l[0].b * 1000);
      Api.cache['epg' + id] = { l: l, till: till }; ok(l);
    }, function () { ok([]); });
  },
  /* Seasons with episodes. Providers send an object per season or one list. */
  seasons: function (j, it) {
    var by = {}, inf = (j && j.info) || {}, tm = +(inf.tmdb || inf.tmdb_id) || 0, yr = +String(inf.releaseDate || inf.releasedate || inf.release_date || '').slice(0, 4) || 0;
    Api.arr(j && j.episodes).forEach(function (g) {
      (Array.isArray(g) ? g : [g]).forEach(function (e) {
        var s = e.season === undefined || e.season === null ? 1 : +e.season || 0, f = e.info || {};
        (by[s] = by[s] || []).push({ k: 'episode', id: e.id, name: String(e.title || 'Episode ' + e.episode_num), ext: e.container_extension || 'mp4', ep: +e.episode_num || 0,
          season: s, sid: it.id, sname: it.name, tm: tm, yr: yr, icon: it.icon, pic: f.movie_image || '', len: typeof f.duration === 'string' ? f.duration : '' });
      });
    });
    return Object.keys(by).map(Number).sort(function (a, b) { return (a || 1e6) - (b || 1e6); }).map(function (s) {
      return { n: s, eps: by[s].sort(function (a, b) { return a.ep - b.ep; }) }; });
  },
  url: function (it, fmt) {
    var dir = { live: 'live', vod: 'movie', episode: 'series' }[it.k];
    return Api.acc.base + '/' + dir + '/' + encodeURIComponent(Api.acc.user) + '/' + encodeURIComponent(Api.acc.pass) + '/' + it.id + '.' + (it.k === 'live' ? fmt : it.ext);
  }
};
function flat(seasons) { return seasons.reduce(function (a, s) { return a.concat(s.eps); }, []); }

/* ---------- list that only draws what is on screen ----------
   Needed because providers often have tens of thousands of channels and films. */
function VList(box, o) {
  this.box = box; this.o = o; this.data = []; this.i = 0; this.top = 0; this.active = false; this.nodes = {};
  box.innerHTML = ''; this.v = el('v'); box.appendChild(this.v); this.H = 0;
}
VList.prototype = {
  set: function (data, i) {
    this.data = data; this.i = Math.max(0, Math.min(i || 0, data.length - 1)); this.top = 0;
    this.redraw();
  },
  redraw: function () { this.H = 0; this.v.innerHTML = ''; this.nodes = {}; this.draw(); },
  cur: function () { return this.data[this.i]; },
  focus: function (on) { this.active = on; this.draw(); },
  move: function (dx, dy) {
    var c = this.o.cols || 1, n = this.data.length, j = this.i;
    if (!n) return false;
    if (dx) { if (c === 1 || (dx < 0 && j % c === 0) || (dx > 0 && (j % c === c - 1 || j === n - 1))) return false; j += dx; }
    else {
      j += dy * c;
      if (j < 0) return false;
      if (j >= n) { if (Math.floor(this.i / c) === Math.floor((n - 1) / c)) return false; j = n - 1; }
    }
    this.i = j; this.draw(); if (this.o.onmove) this.o.onmove(this.cur()); return true;
  },
  page: function (d) {
    if (!this.data.length) return;
    this.i = Math.max(0, Math.min(this.data.length - 1, this.i + d * this.vis() * (this.o.cols || 1)));
    this.draw(); if (this.o.onmove) this.o.onmove(this.cur());
  },
  /* pad = space around the items, so an enlarged item is not cut off */
  /* The size of the box is asked once per list; asking on every button makes the TV lay everything out again. */
  size: function () { if (!this.H) { this.H = this.box.clientHeight; this.W = this.box.clientWidth; } },
  vis: function () { this.size(); return Math.max(1, Math.floor((this.H - (this.o.pad || 0)) / this.o.rowH)); },
  draw: function () {
    var o = this.o, c = o.cols || 1, pad = o.pad || 0, vis = this.vis(), W = this.W - 2 * pad, self = this;
    var row = Math.floor(this.i / c), rows = Math.ceil(this.data.length / c), made = false;
    if (row < this.top) this.top = row;
    if (row >= this.top + vis) this.top = row - vis + 1;
    this.top = Math.max(0, Math.min(this.top, rows - vis));
    var a = Math.max(0, (this.top - 1) * c), b = Math.min(this.data.length, (this.top + vis + 2) * c), k, w = Math.floor(W / c);
    for (k in this.nodes) if (+k < a || +k >= b) { this.v.removeChild(this.nodes[k]); delete this.nodes[k]; }
    for (var i = a; i < b; i++) {
      if (!this.nodes[i]) {
        var n = o.render(this.data[i], i); made = true;
        n.style.top = pad + Math.floor(i / c) * o.rowH + 'px'; n.style.left = pad + (i % c) * w + 'px'; n.style.width = w + 'px'; n.tap = !!o.onclick;
        (function (i) { n.addEventListener('click', function () { self.i = i; if (o.onclick) o.onclick(self); }); })(i);
        this.nodes[i] = n; this.v.appendChild(n);
      }
      this.nodes[i].classList.toggle('foc', this.active && i === this.i);
      this.nodes[i].classList.toggle('cur', !this.active && i === this.i && !!o.mark);
    }
    if (made && Pics.t) Pics.hold();
    this.v.style.transform = 'translateY(' + (-this.top * o.rowH) + 'px)';
  }
};
