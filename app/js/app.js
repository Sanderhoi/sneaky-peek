/* Screens and remote control. */
var screen_ = '', KIND = { live: 'Live TV', vod: 'Films', series: 'Series' }, KINDS = ['live', 'vod', 'series'];
var UNIT = { live: 'channels', vod: 'films', series: 'series' };
function show(id) {
  ['users', 'acct', 'prof', 'faces', 'crop', 'login', 'home', 'main', 'detail', 'player'].forEach(function (s) { $(s).classList.toggle('on', s === id); }); document.documentElement.setAttribute('data-screen', id);
  screen_ = id; if (Cloud.late) setTimeout(Cloud.show, 0); if (id !== 'home') Purr.halt(); if (id === 'player' || id === 'login') hint();
}
/* hint('OK', 'Open', 'Hold OK', 'Options') */
function hint() {
  var h = $('hint'), k = [].join.call(arguments, '|'); if (hint.k === k) return; hint.k = k; h.innerHTML = ''; h.style.display = arguments.length ? 'block' : 'none';
  for (var i = 0; i < arguments.length; i += 2) add(h, el('', arguments[i], 'b'), document.createTextNode(arguments[i + 1]));
}
function bar(f) { return add(el('bar'), (function () { var i = el('', undefined, 'i'); i.style.width = Math.max(2, Math.min(100, f * 100)) + '%'; return i; })()); }
function pic(box, it, url, w) {
  add(box, el('ab', it.name.replace(/[^A-Za-z0-9À-ž ]/g, '').trim().slice(0, 2).toUpperCase(), 'span')); Pics.put(box, url === undefined ? it.icon : url, w);
  return box;
}
function epName(e) { return 'S' + e.season + ' E' + e.ep; }

/* ---------- menu ---------- */
var Modal = {
  on: false,
  key: function (k) {
    if (k === 'up') Modal.l.move(0, -1); else if (k === 'down') Modal.l.move(0, 1);
    else if (k === 'back') Modal.close(); else if (k === 'ok') Modal.pick();
  },
  pick: function () { var c = Modal.l.cur(); Modal.close(); if (c && c.fn) c.fn(); },
  close: function () { Modal.on = false; $('modal').classList.remove('on'); Purr.seat('mcat', false); if (P.on) P.osd(true); else if (screen_ === 'home') Purr.home(); if (Cloud.late) setTimeout(Cloud.show, 0); }
};
function menu(title, opts) {
  $('modal').classList.toggle('mc', !!Modal.cat); Purr.seat('mcat', !!Modal.cat); Purr.halt(); Modal.cat = false; Modal.on = true; $('mtitle').textContent = title; $('modal').classList.add('on');
  $('mlist').style.height = Math.min(opts.length, 9) * 70 + 'px';
  var sel = 0; opts.forEach(function (o, i) { if (o.sel) sel = i; });
  Modal.l = new VList($('mlist'), { rowH: 70, onclick: Modal.pick, render: function (o) { return el('row', (o.sel ? '✓  ' : '') + o.label); } });
  Modal.l.active = true; Modal.l.set(opts, sel);
}
function askExit() {
  Modal.cat = true; menu('Close Sneaky Peek?', [{ label: 'Cancel' }, { label: 'Close', fn: function () { Cloud.flush(function () { try { tizen.application.getCurrentApplication().exit(); } catch (e) { window.close(); } }, 2500); } }]);
}

/* ---------- account form ---------- */
var Login = {
  i: 0, busy: false, edit: null, done: null,
  /* a = the user whose IPTV account changes; without it a new user is made */
  open: function (a) {
    Login.from = screen_; Login.edit = a || null; Login.busy = false; Login.try_ = (Login.try_ || 0) + 1; a = a || { name: '', base: '', user: '', pass: '' };
    $('ltitle').textContent = Login.edit ? 'IPTV account' : Accs.list().length ? 'New user' : 'Welcome to Sneaky Peek';
    $('lsub').textContent = Login.edit ? 'The account that ' + a.name + ' watches with.' : 'Choose a name and enter the details you got from your provider.';
    $('l0').style.display = Login.edit ? 'none' : ''; $('f4').textContent = Login.edit ? 'Save and connect' : 'Connect';
    $('f0').value = a.name; $('f1').value = a.base; $('f2').value = a.user; $('f3').value = a.pass; $('loginmsg').textContent = '';
    show('login'); Login.foc(0);
  },
  foc: function (i) {
    Login.i = Math.max(Login.edit ? 1 : 0, Math.min(4, i));
    for (var j = 0; j < 5; j++) $('f' + j).classList.toggle(j < 4 ? 'sel' : 'foc', j === Login.i);
  },
  key: function (k) {
    if (k === 'up') Login.foc(Login.i - 1); else if (k === 'down') Login.foc(Login.i + 1);
    else if (k === 'ok') { if (Login.i < 4) $('f' + Login.i).focus(); else Login.go(); }
    else if (k === 'back') { Login.try_++; if (!Accs.list().length) return Acct.open('start'); Login.busy = false; Login.leave(); }
  },
  leave: function () { if (Login.edit) Prof.show(); else if (Login.from === 'users') Users.show(); else if (Sec.k === 'set') Sec.back(); else Users.open('start'); },
  go: function () {
    if (Login.busy) return;
    var a = Api.parse($('f1').value, $('f2').value, $('f3').value), t = ++Login.try_, old = Login.edit;
    if (!$('f1').value.trim() || !a.user || !a.pass) { Sfx.next = 'no'; $('loginmsg').textContent = 'Fill in the server link, username and password.'; return; }
    Login.busy = true; $('loginmsg').textContent = 'Connecting…';
    Api.call('', function (j) {
      if (t !== Login.try_) return;
      Login.busy = false;
      var u = j && j.user_info;
      if (!u || String(u.auth) === '0') { Sfx.play('no'); $('loginmsg').textContent = 'Login failed. Check your username and password.'; return; }
      if (u.status && u.status !== 'Active') { Sfx.play('no'); $('loginmsg').textContent = 'This subscription is not active (status: ' + u.status + ').'; return; }
      if (old) {
        a.id = old.id; a.o = old.o; a.name = old.name; a.pic = old.pic; a.picn = old.picn;
        if (a.base === old.base || !Accs.used(a.id)) return Login.changed(a, u);
        /* Another provider numbers its films differently, so old favourites could open the wrong thing. */
        $('loginmsg').textContent = '';
        return menu('Same provider with a new link?', [{ label: 'Yes, keep my favourites and history', fn: function () { Login.changed(a, u); } },
          { label: 'No, other provider: start empty', fn: function () { Accs.empty(a.id); Login.changed(a, u); } }]);
      }
      a.name = $('f0').value.trim() || 'User ' + (Accs.list().length + 1); a.id = Accs.newId();
      Sfx.play('done'); Accs.save(a); Api.use(a); Api.info = u;
      Faces.open(a, function () { switchTo(a, u); toast('Welcome, ' + a.name); });
    }, function (m) { if (t === Login.try_) { Login.busy = false; Sfx.play('no'); $('loginmsg').textContent = m; } }, a);
  },
  changed: function (a, u) {
    DB.wipe(a.id); Accs.save(a);
    if (Api.acc && Api.acc.id === a.id) { Api.use(a); Api.info = u; Sec.last = {}; }
    Sfx.play('done'); toast('Connected'); Prof.a = a; Prof.show();
  }
};
/* Home appears at once; the login is checked in the background. */
function switchTo(a, info) {
  Store.set('cur', a.id); Api.use(a); Sec.reset(); Home.r = 1; Home.c = 0; Home.open(); Api.ready();
  if (info) { Api.info = info; return; }
  Api.call('', function (j) {
    var u = Api.info = (j && j.user_info) || {};
    if (String(u.auth) === '0') toast('Login of ' + a.name + ' was refused. Check it in Settings.');
    else if (u.status && u.status !== 'Active') toast('The subscription of ' + a.name + ' is not active (' + u.status + ')');
  }, function (m) { toast(m); });
}
/* ---------- home: three blocks, with Continue watching below each ---------- */
var Home = {
  r: 1, c: 0, rows: [[], [], []],
  latest: function (k) {
    if (k === 'live') { var l = Recent.all()[0]; return l && { item: l }; }
    return Hist.of(k)[0];
  },
  open: function () {
    show('home'); Sec.k = ''; Cloud.look();
    var top = $('htop'), tiles = $('htiles'), cont = $('hcont'), n = Store.mine('counts', {}); Home.tick();
    top.innerHTML = tiles.innerHTML = cont.innerHTML = ''; Home.rows = [[], [], []];
    function reg(r, c, d, fn, hold) { d.onclick = function () { Home.r = r; Home.c = c; Home.foc(); fn(); }; Home.rows[r][c] = { d: d, fn: fn, hold: hold }; return d; }
    add(top, reg(0, 0, add(el('pill who'), avatar(Api.acc), el('tx ell', Api.acc.name, 'span')), function () { Users.open('home'); }),
      reg(0, 1, add(el('pill'), icon('gear'), el('tx', 'Settings', 'span')), function () { Sec.open('set'); }));
    KINDS.forEach(function (k, i) {
      var t = reg(1, i, add(el('tile t' + (i + 1)), icon(k, 'bigic'), icon(k), el('tt', KIND[k]), el('ts', n[k] ? num(n[k]) + ' ' + UNIT[k] : 'Browse and search')), function () { Sec.open(k); });
      t.style.left = 96 + i * 588 + 'px'; add(tiles, t);
      var h = Home.latest(k), c = Home.card(k, h); c.style.left = 96 + i * 588 + 'px'; add(cont, c);
      if (h) reg(2, i, c, function () { Home.resume(h); }, function () { itemMenu(h.item, true, Home.open); });
    });
    if (!Home.rows[Home.r][Home.c]) Home.r = 1;
    Home.foc(); Purr.home();
  },
  card: function (k, h) {
    if (!h) return add(el('cont none'), add(el('in'), el('nm2', 'Continue watching'), el('sb', k === 'live' ? 'Your last channel appears here' : 'What you start appears here')));
    var it = h.item, ep = it.k === 'episode', sb = el('sb ell', ep ? epName(it) + (h.pos ? '  ·  ' + left(h) : '  ·  Up next') : left(h));
    var d = add(el('cont' + (k === 'live' ? ' live' : '')), pic(el('im'), ep ? { name: it.sname, icon: it.icon } : it),
      add(el('in'), el('lb', 'Continue watching'), el('nm2', ep ? it.sname : it.name), sb));
    if (h.pos && h.dur) add(d, bar(h.pos / h.dur));
    if (k === 'live') Api.epg(it.id, function (l) { var e = l[0]; if (e && e.a <= Date.now() / 1000) sb.textContent = e.t; });
    return d;
  },
  resume: function (h) {
    var it = h.item;
    if (it.k === 'live') { var l = Recent.all().slice(); return P.open(l, 0); }
    P.open([it], 0, h.pos);
    if (it.k === 'episode') Api.cached('&action=get_series_info&series_id=' + it.sid, function (j) {
      P.extend(flat(Api.seasons(j, { id: it.sid, name: it.sname, icon: it.icon })));
    }, function () {});
  },
  foc: function () {
    Home.rows.forEach(function (r, i) { r.forEach(function (x, j) { if (x) x.d.classList.toggle('foc', i === Home.r && j === Home.c); }); });
    Purr.foc();
    if (Home.r === 2) hint('OK', 'Continue', 'Hold OK', 'Options'); else hint('OK', 'Open');
  },
  at: function () { return Home.rows[Home.r][Home.c]; },
  key: function (k) {
    var r = Home.r, c = Home.c, R = Home.rows, j;
    if (k === 'back') return askExit();
    if (k === 'ok') return Home.at().fn();
    if (k === 'left' || k === 'right') { for (j = c + (k === 'left' ? -1 : 1); j >= 0 && j < 3; j += k === 'left' ? -1 : 1) if (R[r][j]) { Home.c = j; break; } }
    else if (k === 'up') { if (r === 2) Home.r = 1; else if (r === 1) { Home.back = c; Home.r = 0; Home.c = c === 2 ? 1 : 0; } }
    else if (k === 'down') { if (r === 0) { Home.r = 1; Home.c = Home.back === undefined ? 2 : Home.back; } else if (r === 1 && R[2][c]) Home.r = 2; }
    Home.foc();
  },
  tick: function () {
    var d = new Date(), t = two(d.getHours()) + ':' + two(d.getMinutes()); if (Home.t_ === t + d.getDate()) return; Home.t_ = t + d.getDate(); $('clock').textContent = $('hclock').textContent = t;
    $('hdate').textContent = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][d.getDay()] + ' ' + d.getDate() + ' ' +
      ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][d.getMonth()];
  }
};

/* Hold OK on a film, series or episode. */
function itemMenu(it, inHist, done) {
  var o = [], ep = it.k === 'episode', base = ep ? { k: 'series', id: it.sid, name: it.sname, icon: it.icon } : it;
  if (ep && inHist) o.push({ label: 'Go to series', fn: function () { Detail.open(base); } });
  else if (it.k === 'vod' && inHist) o.push({ label: 'Go to film', fn: function () { Detail.open(it); } });
  o.push({ label: Favs.has(base) ? 'Remove from favourites' : 'Add to favourites', fn: function () { Favs.toggle(base); done(); } });
  if (it.k === 'vod') o.push({ label: Seen.has(it) ? 'Mark as not watched' : 'Mark as watched', fn: function () { var on = !Seen.has(it); Seen.set([it], on); if (on) Hist.drop(it); done(); Sfx.next = on ? 'done' : 'off'; } });
  if (inHist) o.push({ label: 'Remove from this list', fn: function () { if (it.k === 'live') Recent.drop(it); else Hist.drop(it); done(); Sfx.next = 'off'; } });
  menu(ep ? it.sname : it.name, o);
}

/* ---------- section: Live TV, Films, Series and Settings ---------- */
var Sec = {
  k: '', zone: 'cats', cats: null, items: null, shown: null, req: 0, query: '', want: false, last: {},
  reset: function () { Sec.last = {}; Sec.query = ''; Sec.k = ''; Sec.req++; },
  open: function (k) {
    var r = ++Sec.req, t = $('rtitle');
    Sec.k = k; Sec.query = ''; $('q').value = ''; Sec.items = null; Sec.shown = null; Sec.want = false; clearTimeout(Sec.catT);
    show('main'); t.innerHTML = ''; add(t, icon(k === 'set' ? 'gear' : k), document.createTextNode(k === 'set' ? 'Settings' : KIND[k]));
    $('main').className = 'screen on' + (k === 'set' ? ' set-on' : ''); $('content').className = '';
    $('q').placeholder = 'Search all ' + UNIT[k];
    Sec.cats = new VList($('cats'), { rowH: 72, pad: 14, mark: true, onmove: Sec.catMoved, onclick: function () { Sec.setZone('cats'); Sec.enter(); },
      render: function (c) { return add(el('row'), c.ic && icon(c.ic), document.createTextNode(c.name)); } });
    Sec.clear('');
    if (k === 'set') { Sec.cats.set(SETTINGS); Sec.setZone('cats'); return Sec.load(); }
    Sec.setZone('cats'); Cat.say('msg', 'Loading…');
    Api.cats(k, function (c) {
      if (r !== Sec.req) return;
      var own = [{ id: '*q', name: 'Search', ic: 'search' }, { id: '*f', name: 'Favourites', ic: 'heart' }, { id: '*h', name: k === 'live' ? 'Recently watched' : 'Continue watching', ic: 'clock' }, { id: '', name: 'All ' + UNIT[k], ic: 'grid' }];
      var l = own.concat(c), i = -1;
      l.forEach(function (x, n) { if (x.id === Sec.last[k]) i = n; });
      if (i < 1) i = Favs.list().some(function (f) { return f.k === k; }) ? 1 : c.length ? 4 : 3;
      Sec.cats.set(l, i); Sec.setZone(Sec.zone === 'q' ? 'q' : 'cats'); Sec.load(); Api.warm(k);
    }, function (m) { if (r === Sec.req) Cat.say('msg', m); });
  },
  clear: function (m) { Sec.items = null; $('items').innerHTML = ''; $('epg').innerHTML = ''; $('count').textContent = ''; Cat.say('msg', m); },
  setZone: function (z) {
    Sec.zone = z; Sec.cats.focus(z === 'cats'); if (Sec.items) Sec.items.focus(z === 'items'); $('q').classList.toggle('sel', z === 'q');
    var c = Sec.items && Sec.items.cur();
    if (z === 'items' && c) {
      if (c.k === 'drop') hint('OK', 'Open or close', 'Back', 'Categories');
      else if (c.hold) hint('OK', 'Use this theme', 'Hold OK', 'Remove', 'CH', 'Page');
      else if (c.k === 'theme') hint('OK', 'Use this theme', 'CH', 'Page');
      else if (c.k === 'set') hint('OK', 'Change', 'Back', 'Categories');
      else if (c.k === 'live') hint('OK', 'Watch', 'Hold OK', Sec.shown.id === '*h' ? 'Options' : 'Favourite', 'CH', 'Page');
      else hint('OK', c.k === 'episode' ? 'Continue' : 'Open', 'Hold OK', 'Options', 'CH', 'Page');
      Sec.moved(c);
    } else if (z === 'q') hint('OK', 'Type', 'Back', 'Categories');
    else hint('OK', 'Open', 'Back', 'Home');
  },
  catMoved: function () { clearTimeout(Sec.catT); Sec.catT = setTimeout(Sec.load, 300); },
  load: function (keep) {
    clearTimeout(Sec.catT);
    var c = Sec.cats.cur(), k = Sec.k, r = ++Sec.req, i = keep === true && Sec.items ? Sec.items.i : 0; if (!c) return;
    Sec.shown = c; $('title').textContent = c.name;
    if (k === 'set') return c.fn(i);
    if (c.id !== '*q') Sec.last[k] = c.id;
    if (c.id === '*q') return Sec.search();
    if (c.id === '*f') return Sec.fill(Favs.list().filter(function (f) { return f.k === k; }), 'No favourites yet.\nHold OK on ' + (k === 'live' ? 'a channel' : k === 'vod' ? 'a film' : 'a series') + ' to add it.', i);
    if (c.id === '*h') return Sec.fill(k === 'live' ? Recent.all() : Hist.of(k).map(function (h) { return h.item; }), k === 'live' ? 'Channels you watch appear here.' : 'What you have not finished yet appears here.', i);
    /* No flash of "Loading" when the list is already on the TV. */
    var got = false, t = setTimeout(function () { if (!got && r === Sec.req) Sec.clear('Loading…'); }, 120);
    Sec.items = null;
    Api.items(k, c.id, function (l) { got = true; clearTimeout(t); if (r === Sec.req) Sec.fill(l, 'This category is empty.', i); },
      function (m) { got = true; clearTimeout(t); if (r === Sec.req) { Sec.clear(m); Sec.want = false; } });
  },
  search: function () {
    var k = Sec.k, q = Sec.query.trim(), r = ++Sec.req;
    $('title').textContent = 'Search';
    if (q.length < 2) { Api.prep(k); $('content').className = ''; return Sec.clear(q ? 'Type at least 2 letters.' : 'Searches all ' + UNIT[k] + ' at once, in every category.'); }
    function shown(l, where) { Sec.fill(l, 'Nothing found for “' + q + '”.'); $('title').textContent = '“' + q + '”' + where; }
    if (!Api.sec(k).all) Sec.clear('Loading all ' + UNIT[k] + '… This takes longer the first time only.');
    Api.find(k, q, function (l) {
      if (r !== Sec.req) return; if (l.length) return shown(l, '');
      /* Nothing here: the same words in the other sections. */
      var o = KINDS.filter(function (x) { return x !== k; }).sort(function (a) { return a === 'live' ? 1 : -1; });
      (function next() {
        var x = o.shift(); if (r !== Sec.req) return; if (!x) return shown([], ''); if (!Api.sec(x).all) Sec.clear('Also looking in ' + KIND[x].toLowerCase() + '…');
        Api.find(x, q, function (l) { if (r === Sec.req) { if (l.length) shown(l, ' in ' + KIND[x]); else next(); } }, next);
      })();
    },
      function (m) { if (r === Sec.req) Sec.clear(m); });
  },
  /* Results change while you type. */
  typed: function (now) {
    clearTimeout(Sec.typeT); var v = $('q').value; if (v === Sec.query) return;
    function go() { Sec.query = v; if (!Sec.cats.data.length) return; if (Sec.cats.cur().id !== '*q') { Sec.cats.i = 0; Sec.cats.draw(); Sec.shown = Sec.cats.cur(); clearTimeout(Sec.catT); } Sec.search(); }
    if (now) go(); else Sec.typeT = setTimeout(go, 200);
  },
  fill: function (data, empty, i) {
    var live = data.length ? data[0].k === 'live' : Sec.k === 'live'; $('content').className = live ? 'live' : ''; $('epg').innerHTML = '';
    if (!data.length) $('content').className = '';
    Sec.items = new VList($('items'), live
      ? { rowH: 94, pad: 14, render: chRow, onmove: Sec.moved, onclick: Sec.click }
      : { rowH: 432, cols: 6, pad: 22, render: poster, onmove: Sec.moved, onclick: Sec.click });
    Sec.items.set(data, i);
    $('count').textContent = data.length ? num(data.length) : ''; Cat.say('msg', data.length ? '' : empty);
    Sec.ready();
  },
  ready: function () {
    var n = Sec.items && Sec.items.data.length;
    if (Sec.want && n && Sec.zone === 'cats') Sec.setZone('items'); else if (Sec.zone === 'items') Sec.setZone(n ? 'items' : 'cats');
    Sec.want = false;
  },
  click: function () { Sec.setZone('items'); Sec.play(); },
  enter: function () {
    var c = Sec.cats.cur(); if (!c) return;
    if (Sec.shown !== c) Sec.load();
    if (c.id === '*q') { if (Sec.items && Sec.items.data.length && Sec.query) Sec.setZone('items'); else { Sec.setZone('q'); $('q').focus(); } return; }
    if (Sec.items) { if (Sec.items.data.length) Sec.setZone('items'); } else Sec.want = true;
  },
  moved: function (it) {
    clearTimeout(Sec.epgT); if (it.k !== 'live') return;
    Sec.epgT = setTimeout(function () { Api.epg(it.id, function (l) { if (screen_ === 'main' && Sec.items && Sec.items.cur() === it) Sec.guide(it, l); }); }, 250);
  },
  guide: function (it, l) {
    var b = $('epg'), now = Date.now() / 1000, e = l[0], is = e && e.a <= now; b.innerHTML = ''; add(b, el('cn ell', it.name));
    if (!e) return add(b, el('now', 'No programme information'));
    if (is) add(b, el('now', e.t), bar((now - e.a) / (e.b - e.a)), el('tm', hm(e.a) + ' – ' + hm(e.b)), e.d && el('ds', e.d));
    l.slice(is ? 1 : 0).forEach(function (n) { add(b, add(el('nx'), el('tm', hm(n.a), 'span'), document.createTextNode(n.t))); });
  },
  play: function () {
    var it = Sec.items && Sec.items.cur(); if (!it) return;
    if (it.fn) return it.fn();
    if (it.k === 'live') return P.open(Sec.items.data, Sec.items.i);
    if (it.k === 'episode') return Home.resume(Hist.get(it) || { item: it, pos: 0 });
    Detail.open(it);
  },
  /* Hold OK, or the yellow button for favourites */
  hold: function (fav) {
    var it = Sec.items && Sec.items.cur(), h = Sec.shown && Sec.shown.id === '*h'; if (!it) return; if (it.hold && !fav) return it.hold(); if (it.fn) return;
    if ((fav && it.k !== 'episode') || (it.k === 'live' && !h)) { Favs.toggle(it); return Sec.refresh(); }
    itemMenu(it, h, Sec.refresh);
  },
  refresh: function () {
    if (Sec.shown && (Sec.shown.id === '*f' || Sec.shown.id === '*h')) Sec.load(true); else if (Sec.items) Sec.items.redraw();
  },
  back: function () { show('main'); Sec.refresh(); if (Sec.k === 'set') Sec.load(true); Sec.setZone(Sec.zone === 'items' && !(Sec.items && Sec.items.data.length) ? 'cats' : Sec.zone); },
  key: function (k) {
    var z = Sec.zone, I = Sec.items;
    if (k === 'back') {
      if (z === 'items' || z === 'q') return Sec.setZone('cats');
      Sec.req++; clearTimeout(Sec.catT); return Home.open();
    }
    if (z === 'q') {
      if (k === 'ok') $('q').focus(); else if (k === 'left') Sec.setZone('cats'); else if (k === 'down') Sec.setZone(I && I.data.length ? 'items' : 'cats');
    } else if (z === 'cats') {
      if (k === 'up') Sec.cats.move(0, -1); else if (k === 'down') Sec.cats.move(0, 1);
      else if (k === 'chup') Sec.cats.page(-1); else if (k === 'chdown') Sec.cats.page(1);
      else if (k === 'ok' || k === 'right') Sec.enter();
    } else if (I) {
      if (k === 'up') { if (!I.move(0, -1) && Sec.k !== 'set') Sec.setZone('q'); }
      else if (k === 'down') I.move(0, 1);
      else if (k === 'left') { if (!I.move(-1, 0)) Sec.setZone('cats'); }
      else if (k === 'right') I.move(1, 0);
      else if (k === 'chup') I.page(-1); else if (k === 'chdown') I.page(1);
      else if (k === 'yellow') Sec.hold(true); else if (k === 'ok') Sec.play();
    }
  }
};
function chRow(it) {
  var g = el('lg', undefined, 'span'); Pics.put(g, it.icon, 'w185');
  return add(el('ch'), el('no', it.num || '', 'span'), g, Favs.has(it) && icon('heart', 'st'), document.createTextNode(it.name));
}
function poster(it) {
  var ep = it.k === 'episode', h = it.k === 'series' ? null : Hist.get(it), p = it.k === 'series' && Seen.prog(it.id), im = pic(el('im'), ep ? { name: it.sname, icon: it.icon } : it);
  if ((it.k === 'vod' && Seen.has(it)) || (p && p[0] && p[0] >= p[1])) add(im, icon('tick', 'badge tick'));
  else if (p && p[0]) add(im, el('badge', p[0] + '/' + p[1]));
  if (!ep && Favs.has(it)) add(im, icon('heart', 'badge heart'));
  if (h && h.pos && h.dur) add(im, bar(h.pos / h.dur));
  return add(el('po'), im, el('nm' + (h ? ' one' : ''), ep ? it.sname : it.name), h && el('sm ell', (ep ? epName(it) + '  ·  ' : '') + (h.pos ? left(h) : 'Up next')));
}

/* ---------- settings ---------- */
/* Theme page: drop-down lists of which one is open. Behaves like a VList for the rest of the app. */
function Drops(box, groups, o) {
  var me = this, cur, at = 0; me.o = o = o || { cur: function () { return Store.get('theme', 'midnight'); }, word: ' themes', rowH: 250, cols: 4, card: themeCard, item: themeItem, zone: function () { Sec.setZone('items'); } };
  cur = o.cur(); me.box = box; me.active = false; box.innerHTML = '';
  groups.forEach(function (g, i) { if (g[1].some(function (t) { return t[0] === cur; })) at = i; });
  me.data = groups.map(function (g, i) { return { k: 'drop', name: g[0], l: g[1], fn: function () { me.toggle(i); } }; });
  me.h = at; me.inn = false; me.open = -1; me.grid = null; me.toggle(at, true);
}
Drops.prototype = {
  H: 92,
  toggle: function (i, first) {
    var me = this, n = me.data.length, y = 0; me.open = me.open === i ? -1 : i; me.h = i; me.inn = false; me.box.innerHTML = ''; me.grid = null; me.heads = [];
    me.data.forEach(function (g, j) {
      var d = add(el('drop ell' + (j === me.open ? ' open' : '')), icon('down', 'ar'), document.createTextNode(g.name), el('vl', g.l.length + me.o.word, 'span'));
      d.style.top = 14 + y + 'px'; d.onclick = function () { me.o.zone(); me.toggle(j); }; me.box.appendChild(d); me.heads.push(d); y += me.H;
      if (j !== me.open) return;
      var b = el('grid'), h = me.box.clientHeight - n * me.H - 14, cur = me.o.cur(), at = 0; b.style.top = 8 + y + 'px'; b.style.height = h + 'px'; me.box.appendChild(b); y += h;
      me.grid = new VList(b, { rowH: me.o.rowH, cols: me.o.cols, pad: 20, render: me.o.card, onclick: function () { me.inn = true; me.o.zone(); me.cur().fn(); } });
      g.l.forEach(function (t, x) { if (t[0] === cur) at = x; });
      me.grid.set(g.l.map(me.o.item), at);
    });
    if (!first) me.draw();
  },
  cur: function () { return this.inn && this.grid ? this.grid.cur() : this.data[this.h]; },
  focus: function (on) { this.active = on; this.draw(); },
  redraw: function () { if (this.grid) this.grid.redraw(); this.draw(); },
  draw: function () {
    var me = this; me.heads.forEach(function (d, i) { d.classList.toggle('foc', me.active && !me.inn && i === me.h); });
    if (me.grid) me.grid.focus(me.active && me.inn);
  },
  move: function (dx, dy) {
    var me = this, ok = true;
    if (me.inn) {
      if (me.grid.move(dx, dy)) return true; if (dx) return false;
      if (dy < 0) me.inn = false; else if (me.open < me.data.length - 1) { me.inn = false; me.h = me.open + 1; } else ok = false;
    } else if (dx) return false;
    else if (dy > 0) { if (me.h === me.open) me.inn = true; else if (me.h < me.data.length - 1) me.h++; else ok = false; }
    else if (me.h > 0) { me.h--; if (me.h === me.open) me.inn = true; } else ok = false;
    me.draw(); if (ok) me.o.zone(); return ok;
  },
  page: function (d) { if (this.inn) this.grid.page(d); else this.move(0, d); }
};
/* The second list appears once you made a theme of your own with "Use as theme". */
function themeGroups() { var g = [['Normal themes', THEMES]], m = Theme.mine(); if (m.length) g.push(['My films & series', Theme.titles(m)]); return g; }
function themeItem(t) {
  var o = { k: 'theme', t: t, fn: function () { Store.set('theme', t[0]); Theme.apply(t[0]); Sec.items.redraw(); Sfx.next = 'done'; } };
  if (t[10] && t[10].mine) o.hold = function () { menu(t[1], [{ label: 'Cancel' }, { label: 'Remove this theme', fn: function () { Photo.forget(t[0]); again(); } }]); };
  return o;
}
function themeCard(o) {
  var t = o.t, use = t[0] === Store.get('theme', 'midnight'), sw = el('sw' + (t[10] ? ' ph' : '')), nm = el('nm', t[1]); sw.style.backgroundImage = Theme.small(t);
  if (t[10] && t[10].mine) Photo.thumb(t, sw);
  [4, 5, 6].forEach(function (c, n) { var u = el('', undefined, 'u'); u.setAttribute('class', 'l-' + t[8]); u.style.color = u.style.backgroundColor = t[c]; u.style.left = 40 + n * 80 + 'px'; u.style.borderRadius = 18 * ROUND[t[8]] + 'px'; add(sw, u); });
  if (use) add(sw, icon('tick', 'badge tick'));
  if (t[9]) nm.style.fontFamily = 'tv-' + t[9];
  return add(el('th' + (use ? ' use' : '')), sw, nm);
}
function setRows(l, i) {
  $('content').className = '';
  l.forEach(function (o) { o.k = 'set'; });
  Sec.items = new VList($('items'), { rowH: 116, pad: 14, onclick: Sec.click, render: function (o) { return add(el('set ell'), o.av && avatar(o.av), o.val !== undefined && el('vl', o.val, 'span'), document.createTextNode(o.name)); } });
  Sec.items.set(l, i); $('count').textContent = ''; Cat.say('msg', ''); Sec.ready();
}
function again() { Sec.load(true); }
var SETTINGS = [
  { id: 'th', name: 'Themes', ic: 'drop', fn: function () {
    $('content').className = ''; $('count').textContent = ''; Cat.say('msg', '');
    Sec.items = new Drops($('items'), themeGroups()); Sec.ready();
  } },
  { id: 'ac', name: 'Users', ic: 'user', fn: function (i) {
    setRows(Accs.list().map(function (a) {
      return { name: a.name, av: a, val: a.id === Api.acc.id ? 'Watching now' : '', fn: function () { Prof.open(a); } };
    }).concat([{ name: '+  Add user', fn: function () { Login.open(); } }]), i);
  } },
  { id: 'cl', name: 'My storage', ic: 'sync', fn: function (i) { setRows(Acct.rows(), i); } },
  { id: 'pl', name: 'Playback', ic: 'play', fn: function (i) {
    var ts = Store.get('fmt', 'ts') === 'ts', pic = ['Automatic', 'Original with bars', 'Fill the screen'];
    setRows([{ name: 'Live TV format', val: ts ? 'TS (standard)' : 'HLS', fn: function () { Store.set('fmt', ts ? 'm3u8' : 'ts'); again(); } },
      { name: 'Picture size', val: pic[Store.get('aspect', 0)], fn: function () { Store.set('aspect', (Store.get('aspect', 0) + 1) % 3); again(); } },
      { name: 'Set unknown intros yourself', val: Store.get('selfintro', 1) ? 'On' : 'Off', fn: function () { Store.set('selfintro', Store.get('selfintro', 1) ? 0 : 1); again(); } }], i);
  } },
  { id: 'da', name: 'Account data', ic: 'grid', fn: function (i) {
    var u = Api.info || {}, exp = +u.exp_date;
    function sure(t, fn) { return function () { menu(t, [{ label: 'Cancel' }, { label: 'Clear', fn: function () { fn(); toast('Cleared'); Sfx.next = 'off'; } }]); }; }
    setRows([{ name: 'Reload channels, films and series', fn: function () { DB.wipe(Api.acc.id); Api.reset(); toast('Lists will be loaded again'); } },
      { name: 'Clear continue watching', fn: sure('Clear continue watching?', function () { Store.setMine('hist', []); Store.setMine('recent', []); }) },
      { name: 'Clear all watched marks', fn: sure('Clear all watched marks?', function () { Store.setMine('seen', {}); Store.setMine('prog', {}); }) },
      { name: 'Subscription ends', val: exp ? new Date(exp * 1000).toLocaleDateString('en-GB') : 'Unknown', fn: function () {} },
      { name: 'Connections at the same time', val: u.max_connections || 'Unknown', fn: function () {} }], i);
  } },
  { id: 'sn', name: 'Sounds', ic: 'sound', fn: function (i) {
    var on = Store.get('introsnd', 1);
    setRows([{ name: 'Button sounds', val: Sfx.NAMES[Sfx.level()], fn: function () { Store.set('sfx', (Sfx.level() + 1) % 4); Sfx.vol(); again(); Sfx.next = 'ok'; } },
      { name: 'Opening sound', val: on ? 'On' : 'Off', fn: function () { Start.stop(); Store.set('introsnd', on ? 0 : 1); again(); } }].concat(STARTS.map(function (s) {
      var use = on && s[0] === Start.id();
      return { name: s[1], start: s[0], val: use ? '✓  In use' : s[2], fn: function () { Store.set('introsnd', 1); Store.set('startsnd', s[0]); again(); Start.hear(s[0]); Sfx.next = 'none'; } };
    })), i);
  } },
  { id: 'sp', name: 'Sneaky Purr', ic: 'cat', fn: function (i) {
    setRows([{ name: 'Walks around in the app', val: Purr.on() ? 'On' : 'Off', fn: function () { Store.set('purr', Purr.on() ? 0 : 1); again(); } }], i);
  } }
];

/* ---------- film and series page ---------- */
var Detail = {
  on: false, b: 0, zone: 'btn', item: null, eps: null, seasons: [], s: 0,
  open: function (it) {
    Detail.on = true; Detail.from = screen_; Detail.item = it; Detail.zone = 'btn'; Detail.b = 0; Detail.seasons = []; Detail.s = 0; Detail.meta = ''; Detail.bg = ''; Detail.w = null;
    $('dtitle').textContent = it.name; $('dmeta').textContent = 'Loading…'; $('dplot').textContent = ''; $('dback').innerHTML = $('dseasv').innerHTML = $('dposter').innerHTML = '';
    $('dposter').className = 'im'; pic($('dposter'), it); $('dback').className = '';
    Detail.eps = new VList($('deps'), { rowH: 126, pad: 14, onclick: function () { Detail.zone = 'eps'; Detail.playEp(); }, render: epRow });
    show('detail'); Detail.paint(); Cloud.look();
    Api.cached(it.k === 'vod' ? '&action=get_vod_info&vod_id=' + it.id : '&action=get_series_info&series_id=' + it.id, function (j) {
      if (Detail.item !== it) return;
      var f = (j && j.info) || {}, m = [], d = f.releasedate || f.releaseDate || f.release_date, bg = Array.isArray(f.backdrop_path) ? f.backdrop_path[0] : f.backdrop_path;
      if (d) m.push(String(d).slice(0, 4)); if (f.genre) m.push(f.genre); if (it.k === 'vod' && f.duration) m.push(f.duration); if (+f.rating) m.push('★ ' + (+f.rating).toFixed(1));
      Detail.meta = m.join('   ·   '); $('dplot').textContent = f.plot || f.description || ''; Detail.back(it, bg);
      if (it.k === 'vod') { if (j.movie_data && j.movie_data.container_extension) it.ext = j.movie_data.container_extension; }
      else { Detail.seasons = Api.seasons(j, it); Detail.where(); }
      if (Detail.on && !P.on) Detail.paint();
    }, function (m) { if (Detail.item === it) { Detail.meta = m; Detail.paint(); } });
  },
  /* The picture of the film or series fills the screen. Without one at the provider: from TVmaze (series), else the poster beside the text. */
  back: function (it, u) {
    function put(u) { Detail.bg = u; $('dback').className = ''; Detail.wall(u); }
    if (/^https?:/i.test(u || '')) return put(u);
    if (/^https?:/i.test(it.icon || '')) { $('dback').className = 'po'; Detail.wall(it.icon); }
    if (it.k === 'series') Photo.series(it.name, function (u) { if (u && Detail.item === it) { put(u); if (Detail.on && !P.on) Detail.paint(); } });
  },
  wall: function (u) {
    var b = $('dback'), i = new Image(); i.decoding = 'async'; i.alt = ''; Detail.w = i;
    i.onload = function () { if (Detail.w !== i) return; b.innerHTML = ''; add(b, i); };
    i.onerror = function () { var p = Detail.item && Detail.item.icon; if (Detail.w === i && p && p !== u) { b.className = 'po'; Detail.wall(p); } };
    i.src = Pics.small(u, b.className ? 'w780' : 'w1920_and_h1080_bestv2');
  },
  /* Opens the season you are in, on the episode to continue with. */
  where: function () {
    var h = Hist.series(Detail.item.id), id = h && String(h.item.id), l = Detail.seasons, n = 0;
    Detail.s = 0; if (!l.length) return;
    l.forEach(function (s, i) { s.eps.forEach(function (e, j) { if (String(e.id) === id) { Detail.s = i; n = j; } }); });
    Seen.sum(Detail.item.id, flat(l)); Detail.eps.set(l[Detail.s].eps, n);
  },
  next: function () {
    var it = Detail.item, h, l, i; if (it.k === 'vod') return Hist.get(it);
    if ((h = Hist.series(it.id))) return h;
    l = flat(Detail.seasons); for (i = l.length - 1; i >= 0; i--) if (Seen.has(l[i])) break;
    /* After the last watched episode; everything watched: start again. */
    return l.length ? { item: l[i + 1] || l[0], pos: 0, dur: 0 } : null;
  },
  list: function () {
    var it = Detail.item, h = Detail.next(), b = [];
    if (it.k === 'vod') {
      if (h && h.pos) b.push(['Continue at ' + dur(h.pos), function () { P.open([it], 0, h.pos); }]);
      b.push([h && h.pos ? 'From the start' : 'Play', function () { P.open([it], 0, 0); }]);
      b.push([Seen.has(it) ? 'Not watched' : 'Mark as watched', function () { var on = !Seen.has(it); Seen.set([it], on); if (on) Hist.drop(it); Detail.paint(); }]);
    } else if (h) b.push([(h.pos ? 'Continue ' : 'Play ') + epName(h.item), function () { Detail.start(h.item.id, h.pos); }]);
    b.push([Favs.has(it) ? 'Remove favourite' : 'Favourite', function () { Favs.toggle(it); Detail.paint(); }]);
    if (Detail.bg || /^https?:/i.test(it.icon || '')) b.push(['Use as theme', function () { Photo.make(it, Detail.bg || it.icon, !Detail.bg); }]);
    if (Detail.bg || /^https?:/i.test(it.icon || '')) b.push(['Use as profile picture', function () { Crop.ask(it, Detail.bg); }]); return b;
  },
  start: function (id, pos) {
    var l = flat(Detail.seasons), i = -1; l.forEach(function (e, n) { if (String(e.id) === String(id)) i = n; });
    if (i < 0) return toast('This episode is no longer on the server'); P.open(l, i, pos, true);
  },
  playEp: function () { var e = Detail.eps.cur(), h = e && Hist.get(e); if (e) Detail.start(e.id, h ? h.pos : 0); },
  paint: function () {
    var it = Detail.item, bx = $('dbtns'), l = Detail.list(), z = Detail.zone, sv = $('dseasv'), all = flat(Detail.seasons), foc = null;
    $('dmeta').textContent = [Detail.meta, all.length ? Seen.count(all) + ' of ' + all.length + ' episodes watched' : it.k === 'vod' && Seen.has(it) ? '✓ Watched' : ''].filter(Boolean).join('   ·   ');
    bx.innerHTML = sv.innerHTML = ''; Detail.b = Math.min(Detail.b, l.length - 1);
    l.forEach(function (b, i) { var d = el('btn' + (z === 'btn' && i === Detail.b ? ' foc' : ''), b[0]); d.onclick = b[1]; add(bx, d); });
    var fb = z === 'btn' && bx.children[Detail.b]; bx.style.transform = 'translateX(' + -(fb ? Math.max(0, fb.offsetLeft + fb.offsetWidth - 1380) : 0) + 'px)';
    Detail.seasons.forEach(function (s, i) {
      var w = Seen.count(s.eps), d = add(el('chip' + (i === Detail.s ? z === 'sea' ? ' foc' : ' cur' : '')), document.createTextNode(s.n ? 'Season ' + s.n : 'Specials'), el('mu', w === s.eps.length ? '✓' : w + '/' + s.eps.length, 'span'));
      d.onclick = function () { Detail.zone = 'sea'; Detail.season(i); }; add(sv, d); if (i === Detail.s) foc = d;
    });
    if (foc) { var x = Math.max(0, Math.min(foc.offsetLeft - 600, sv.scrollWidth - 1740)); sv.style.transform = 'translateX(' + -x + 'px)'; }
    Detail.eps.focus(z === 'eps');
    if (z === 'eps') hint('OK', 'Watch', 'Hold OK', 'Mark as watched'); else if (z === 'sea') hint('◀ ▶', 'Season', 'Hold OK', 'Mark whole season'); else hint('OK', 'Choose', 'Back', 'Back');
  },
  season: function (i) { Detail.s = i; Detail.eps.set(Detail.seasons[i].eps); Detail.paint(); },
  mark: function (eps, on) { Sfx.next = on ? 'done' : 'off';
    Seen.set(eps, on); Seen.sum(Detail.item.id, flat(Detail.seasons));
    /* Continue watching must not point to an episode you just marked. */
    var h = Hist.series(Detail.item.id);
    if (on && h && Seen.has(h.item)) { Hist.drop(h.item); var n = Detail.next(); if (n && !Seen.has(n.item)) Hist.put(n.item, 0, 0); }
    Detail.eps.redraw(); Detail.paint();
  },
  hold: function () {
    var s = Detail.seasons[Detail.s], e = Detail.eps.cur(), all, i;
    if (Detail.zone === 'sea' && s) { i = Seen.count(s.eps) < s.eps.length; return menu('Season ' + s.n, [{ label: i ? 'Mark whole season as watched' : 'Mark whole season as not watched', fn: function () { Detail.mark(s.eps, i); } }, { label: 'Cancel' }]); }
    if (Detail.zone !== 'eps' || !e) return;
    all = flat(Detail.seasons); i = all.indexOf(e);
    menu(epName(e) + '  ' + e.name, [{ label: Seen.has(e) ? 'Mark as not watched' : 'Mark as watched', fn: function () { Detail.mark([e], !Seen.has(e)); } },
      { label: 'Mark everything up to here as watched', fn: function () { Detail.mark(all.slice(0, i + 1), true); } },
      { label: 'Play from the start', fn: function () { Detail.start(e.id, 0); } }]);
  },
  show: function () {
    show('detail');
    /* After playing on automatically: show the season and episode you ended at. */
    if (P.item && P.item.k === 'episode' && Detail.seasons.length) {
      Detail.seasons.forEach(function (s, i) { s.eps.forEach(function (e, n) { if (e.id === P.item.id) { Detail.s = i; Detail.eps.set(s.eps, n); } }); });
      Seen.sum(Detail.item.id, flat(Detail.seasons));
    }
    Detail.paint();
  },
  key: function (k) {
    var z = Detail.zone, n = Detail.seasons.length;
    if (k === 'back') { Detail.on = false; Detail.item = null; if (Detail.from === 'home') return Home.open(); return Sec.back(); }
    if (z === 'btn') {
      if (k === 'left' && Detail.b > 0) Detail.b--; else if (k === 'right') Detail.b++;
      else if (k === 'down' && n) Detail.zone = 'sea';
      else if (k === 'ok') return Detail.list()[Detail.b][1]();
    } else if (z === 'sea') {
      if (k === 'left' && Detail.s > 0) return Detail.season(Detail.s - 1);
      if (k === 'right' && Detail.s < n - 1) return Detail.season(Detail.s + 1);
      if (k === 'up') Detail.zone = 'btn'; else if (k === 'down' || k === 'ok') Detail.zone = 'eps';
    } else {
      if (k === 'up') { if (Detail.eps.move(0, -1)) return; Detail.zone = 'sea'; }
      else if (k === 'down') { Detail.eps.move(0, 1); return; } else if (k === 'ok') return Detail.playEp(); else return;
    }
    Detail.paint();
  }
};
function epRow(e) {
  var h = Hist.get(e), seen = Seen.has(e), im = pic(el('im'), { name: String(e.ep) }, e.pic || '', 'w300');
  if (h && h.pos && h.dur) add(im, bar(h.pos / h.dur));
  return add(el('ep' + (seen ? ' seen' : '')), im, el('nm', e.ep + '.  ' + e.name), el('sm', [e.len, h && h.pos ? left(h) : h ? 'Up next' : ''].filter(Boolean).join('   ·   ')),
    seen && add(el('wd'), icon('tick'), document.createTextNode('Watched')));
}
/* Back from the player to the screen it was started from */
function back2ui() {
  if (Detail.on) return Detail.show();
  if (P.from === 'home') return Home.open();
  if (Sec.items && P.list === Sec.items.data) Sec.items.i = P.i;
  Sec.back();
}

/* ---------- keys ---------- */
var KEYS = { 37: 'left', 38: 'up', 39: 'right', 40: 'down', 13: 'ok', 10009: 'back', 27: 'back', 8: 'back', 415: 'play', 19: 'pause', 10252: 'playpause', 413: 'stop', 412: 'rw', 417: 'ff', 427: 'chup', 428: 'chdown', 33: 'chup', 34: 'chdown', 405: 'yellow' };
for (var d_ = 0; d_ < 10; d_++) KEYS[48 + d_] = String(d_);
['MediaPlay', 'MediaPause', 'MediaPlayPause', 'MediaStop', 'MediaRewind', 'MediaFastForward', 'ChannelUp', 'ChannelDown', 'ColorF2Yellow', '0', '1', '2', '3', '4', '5', '6', '7', '8', '9'].forEach(function (n) {
  try { tizen.tvinputdevice.registerKey(n); } catch (e) {} });

function route(k) { if (screen_ === 'intro') return Intro.end(); Sfx.act(k, function () { route_(k); }); }
function route_(k) {
  if (Modal.on) return Modal.key(k);
  var s = { users: Users, acct: Acct, prof: Prof, faces: Faces, crop: Crop, login: Login, home: Home, main: Sec, detail: Detail, player: P }[screen_]; if (s) s.key(k);
}
/* What holding OK does here, if anything */
function holder() {
  if (Modal.on) return null;
  if (screen_ === 'home' && Home.at().hold) return Home.at().hold;
  if (screen_ === 'users' && !Users.b && Accs.list()[Users.i]) return Users.edit;
  if (screen_ === 'main' && Sec.zone === 'items') return function () { Sec.hold(false); };
  if (screen_ === 'detail' && Detail.zone !== 'btn') return Detail.hold;
  return null;
}
var hold = null, okDown = false, okT = 0;
document.addEventListener('keydown', function (e) {
  var a = document.activeElement, c = e.keyCode; lastKey = Date.now();
  if (a && a.tagName === 'INPUT') {
    /* 65376 = Done and 65385 = Cancel on the TV keyboard */
    if (c === 13 || c === 65376 || c === 65385 || c === 10009 || c === 27 || c === 38 || c === 40) {
      e.preventDefault(); if (c === 13) { okDown = true; okT = lastKey; } a.blur(); Sfx.play(c === 38 ? 'up' : c === 40 ? 'down' : 'ok');
      if (a.id === 'q') { Sec.typed(true); if (c !== 38 && Sec.items && Sec.items.data.length && Sec.query) Sec.setZone('items'); }
      else if (a.id === 'pname') Prof.foc(c === 13 || c === 65376 || c === 40 ? 1 : 0);
      else if (screen_ === 'acct') { if (c === 13 || c === 65376 || c === 40) Acct.step(1); else if (c === 38) Acct.step(-1); }
      else if (c === 13 || c === 65376 || c === 40) Login.foc(Login.i + 1); else if (c === 38) Login.foc(Login.i - 1);
    }
    return;
  }
  var k = KEYS[c]; if (!k) return;
  e.preventDefault();
  if (k === 'ok') {
    /* Ignore auto-repeat. The keyboard of the TV can swallow a key release, so do not wait for one forever. */
    if (e.repeat || (okDown && lastKey - okT < 800)) { okT = lastKey; return; }
    okDown = true; okT = lastKey;
    var h = holder(); if (h) { hold = setTimeout(function () { hold = null; Sfx.act('ok', h); }, 600); return; }
  }
  route(k);
});
document.addEventListener('keyup', function (e) {
  if (e.keyCode !== 13) return;
  okDown = false; if (hold) { clearTimeout(hold); hold = null; route('ok'); }
});
/* The pointer of the remote, or the mouse. A click beside everything stays silent; looked up first, because the click can replace what is on the screen. */
var tapped = false;
document.addEventListener('click', function (e) { tapped = false; Sfx.next = ''; for (var n = e.target; n && n !== document; n = n.parentNode) if (n.onclick || n.tap || n.tagName === 'INPUT') { tapped = true; break; } }, true);
document.addEventListener('click', function () { lastKey = Date.now(); var w = Sfx.next; Sfx.next = ''; if (w || tapped) Sfx.play(w || 'ok'); });
[0, 1, 2, 3].forEach(function (i) { $('f' + i).addEventListener('focus', function () { Login.foc(i); }); });
$('f4').onclick = function () { Login.foc(4); Login.go(); };
$('pname').addEventListener('focus', function () { Prof.foc(0); });
$('pname').addEventListener('blur', function () { Prof.rename(); });
$('q').addEventListener('focus', function () { Sec.setZone('q'); });
$('q').addEventListener('input', function () { lastKey = Date.now(); Sec.typed(false); });

/* ---------- start ---------- */
Cat.next = Cat.img('walk.png'); Accs.migrate();
/* Once, new in 2.0.1: 17 titles have a picture of their own now, and category names are read again. */
if (Store.get('ver', '') !== '2.0.1') {
  Store.set('ver', '2.0.1'); ['django-unchained', 'project-x', '21-jump-street', 'the-shawshank-redemption', 'the-wolf-of-wall-street', 'spider-man-across-the-spider-verse', 'spider-man-into-the-spider-verse', 'dune', 'interstellar', 'digger', 'resident-evil', 'primetime', 'the-social-network', 'bleach', 'tokyo-ghoul', 'your-name', 'puss-in-boots-the-last-wish'].forEach(function (id) { if (Store.get('theme', '') !== id) DB.del('ph|' + id); DB.del('th|' + id); });
  Accs.list().forEach(function (a) { KINDS.forEach(function (k) { DB.del(a.id + '|' + k + '|cats'); }); });
}
Theme.apply(Store.get('theme', 'midnight'));
setInterval(Home.tick, 10000); Home.tick();
/* News from the other devices: once a minute while somebody is there and nothing plays */
setInterval(function () { if (!P.on && !document.hidden && Date.now() - lastKey < 18e5) Cloud.look(); }, 60000);
if (Accs.current()) Api.use(Accs.current());
if (Cloud.me()) Cloud.kick(Accs.list().length ? 0 : 100);
Intro.play(function () { if (!Cloud.me() && !Store.get('asked', 0)) Acct.open('start'); else Acct.on(); });
