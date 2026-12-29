/* Your own storage: keeps users, favourites, continue watching and watched marks the same on every device.
   Every change gets a time. Per film, channel or episode the latest change wins, so two devices can never wipe each other's list.

   The storage is a Firebase project with one account in it, so a password is all you need. In it, under accounts/{number}:  k = the key for the IPTV logins, itself locked with your password;  r = the version of every document in d
   d/u = users (IPTV login locked) · d/f.{user} favourites · d/h.{user} continue watching and recent channels · d/s.{user} watched marks · d/p.{picture} a picture of your own */
var Cloud = {
  busy: false, again: false, wait: null, t: 0, at: 0, off: 0, n: 0,
  SEC: { favs: 'f', hist: 'h', recent: 'h', seen: 's', prog: 's', intro: 's' }, DOCS: { f: ['favs'], h: ['hist', 'recent'], s: ['seen', 'prog', 'intro'] },
  /* The account on this device: { id, key: storage; uid, rt: stay logged in; dk: key for the IPTV logins } */
  me: function () { return Store.get('cloud', null); },
  save: function (x) { var c = Cloud.me(), n = {}, k; for (k in c) n[k] = c[k]; for (k in x) n[k] = x[k]; Store.set('cloud', n); },
  st: function () { return Store.get('sync', null) || { rev: {}, ut: {}, dirty: {} }; },

  MAIL: 'me@sneakypeek.example',

  /* ---------- talking to Firebase ---------- */
  ERR: {
    EMAIL_EXISTS: 'The password is not right.', EMAIL_NOT_FOUND: 'The password is not right.', INVALID_PASSWORD: 'The password is not right.', INVALID_LOGIN_CREDENTIALS: 'The password is not right.',
    TOO_MANY_ATTEMPTS_TRY_LATER: 'Too many attempts. Wait a moment and try again.', USER_DISABLED: 'This account is switched off.', OPERATION_NOT_ALLOWED: 'E-mail and password are not switched on in this storage (Authentication > Sign-in method).',
    ADMIN_ONLY_OPERATION: 'This storage does not accept new accounts.', CONFIGURATION_NOT_FOUND: 'Authentication is not switched on in this storage yet.', PASSWORD_LOGIN_DISABLED: 'E-mail and password are not switched on in this storage (Authentication > Sign-in method).'
  },
  /* ok(answer), fail(message, code, status). Status 0 = no internet. */
  req: function (url, body, ok, fail, tok) {
    var x = new XMLHttpRequest(), done = false;
    function bad(m, c, s) { if (!done) { done = true; fail(m, c, s); } }
    x.open(body ? 'POST' : 'GET', url); x.timeout = 25000; if (body) x.setRequestHeader('Content-Type', 'application/json'); if (tok) x.setRequestHeader('Authorization', 'Bearer ' + tok);
    x.onload = function () {
      var j = null, e, c; try { j = JSON.parse(x.responseText); } catch (z) {}
      if (x.status === 200 && j) { if (!done) { done = true; ok(j); } return; }
      e = (Array.isArray(j) ? j[0] || {} : j || {}).error || {}; c = String(e.message || '').split(/[ :]/)[0];
      if (e.status === 'PERMISSION_DENIED') return bad(/has not been used|is disabled/.test(e.message) ? 'There is no Firestore database in this storage yet.' : 'The storage refuses access. Are the rules set up?', 'DENIED', x.status);
      if (/API key/i.test(e.message || '')) return bad('The API key of the storage is not right.', 'KEY', x.status);
      bad(Cloud.ERR[c] || (/^WEAK_PASSWORD|^PASSWORD_DOES/.test(c) ? 'Choose a longer password.' : x.status === 404 ? 'This storage was not found.' : 'The storage gives an error (' + (c || x.status) + ').'), e.status && !/^[A-Z_]{6,}$/.test(c) ? e.status : c, x.status);
    };
    x.onerror = function () { bad('Cannot reach the storage. Check your internet.', 'NET', 0); }; x.ontimeout = function () { bad('The storage takes too long to answer.', 'NET', 0); };
    x.send(body ? JSON.stringify(body) : null);
  },
  auth: function (what, key, body, ok, fail) { Cloud.req('https://identitytoolkit.googleapis.com/v1/accounts:' + what + '?key=' + encodeURIComponent(key), body, ok, fail); },
  root: function (id) { return 'projects/' + (id || Cloud.me().id) + '/databases/(default)/documents'; },
  store: function (what, body, ok, fail) { Cloud.token(function (t) { Cloud.req('https://firestore.googleapis.com/v1/' + Cloud.root() + what, body, ok, fail, t); }, fail); },
  /* A pass is valid for an hour; with rt we get a new one. */
  token: function (ok, fail) {
    var c = Cloud.me(); if (Cloud.pass && Cloud.pass.till > Date.now()) return ok(Cloud.pass.t); if (!c || c.lost) return fail('Connect again', 'LOST', 0);
    Cloud.req('https://securetoken.googleapis.com/v1/token?key=' + encodeURIComponent(c.key), { grant_type: 'refresh_token', refresh_token: c.rt }, function (j) {
      if (!Cloud.me() || Cloud.me().uid !== c.uid) return fail('', 'GONE', 0);
      Cloud.pass = { t: j.id_token, till: Date.now() + (+j.expires_in - 300) * 1000 }; if (j.refresh_token !== c.rt) Cloud.save({ rt: j.refresh_token }); ok(j.id_token);
    }, function (m, code, s) {
      if (/^(TOKEN_EXPIRED|USER_NOT_FOUND|USER_DISABLED|INVALID_REFRESH_TOKEN)$/.test(code) && Cloud.me()) { Cloud.save({ lost: 1 }); toast('Connect to your storage again in Settings'); }
      fail(m, code, s);
    });
  },
  doc: function (d) { return Cloud.root() + '/accounts/' + Cloud.me().uid + (d ? '/d/' + d : ''); },
  /* Several documents at once: cb({ name: { f: fields, ut: version } }) */
  get: function (names, cb, fail) {
    var pre = Cloud.doc('x').slice(0, -1);
    Cloud.store(':batchGet', { documents: names.map(Cloud.doc) }, function (l) {
      var o = {}; l.forEach(function (r) {
        if (r.readTime) Cloud.off = Date.parse(r.readTime) - Date.now();
        if (r.found) o[r.found.name.indexOf(pre) === 0 ? r.found.name.slice(pre.length) : ''] = { f: r.found.fields || {}, ut: r.found.updateTime };
      }); cb(o);
    }, fail);
  },
  /* The storage of somebody: typed as a project ID, or pasted as the whole block from Firebase */
  parse: function (s) {
    var k = /apiKey["']?\s*:\s*["']([^"']+)/.exec(s), p = /projectId["']?\s*:\s*["']([^"']+)/.exec(s);
    return { id: (p ? p[1] : s).trim().toLowerCase().replace(/\s+/g, '').replace(/^https?:\/\//, '').replace(/\.(web\.app|firebaseapp\.com).*$/, ''), key: k ? k[1] : '' };
  },
  /* The API key is no secret. The first device leaves it in the storage, so the others only need the project ID. */
  find: function (id, ok, fail) { Cloud.req('https://firestore.googleapis.com/v1/' + Cloud.root(id) + '/link/app', null, function (j) { var k = j.fields && j.fields.k && j.fields.k.stringValue; if (k) ok(k); else fail('', '404', 404); }, fail); },

  /* ---------- connect and disconnect ---------- */
  salt: function (id) { return 'sneaky-peek|' + id; },
  /* first = this storage may not have an account yet. ok(true when it was made just now) */
  enter: function (s, pass, first, ok, fail) {
    Crypt.keys(Cloud.salt(s.id), pass, function (k) {
      var b = { email: Cloud.MAIL, password: k.login, returnSecureToken: true };
      function go(made) {
        return function (j) {
          var old = Cloud.me(), pass_ = Cloud.pass, same = !!old && old.uid === j.localId && !old.fresh; Cloud.stop(); if (!same) { Store.del('sync'); Store.del('ustamp'); }
          Cloud.pass = { t: j.idToken, till: Date.now() + (+j.expiresIn - 300) * 1000 };
          Store.set('cloud', { id: s.id, key: s.key, uid: j.localId, rt: j.refreshToken, fresh: same ? 0 : 1 });
          Cloud.unlock(k.key, function () { Cloud.link(); ok(made); }, function (m) { if (old) Store.set('cloud', old); else Store.del('cloud'); Cloud.pass = pass_; fail(m); });
        };
      }
      Cloud.auth('signInWithPassword', s.key, b, go(false), function (m, code, st) {
        if (!first || !/^(INVALID_LOGIN_CREDENTIALS|EMAIL_NOT_FOUND|INVALID_PASSWORD)$/.test(code)) return fail(m, code, st);
        Cloud.auth('signUp', s.key, b, go(true), fail);
      });
    });
  },
  /* Fetches the key for the IPTV logins, or makes one */
  unlock: function (key, ok, fail) {
    Cloud.get([''], function (o) {
      var f = (o[''] || { f: {} }).f, i, d = null, n, w;
      ['k', 'k2'].forEach(function (x) { if (!d && f[x]) d = Crypt.open(f[x].stringValue, key); });
      if (d) { Cloud.save({ dk: d }); return ok(); }
      n = Crypt.b64(Crypt.random(32)); w = { update: { name: Cloud.doc(), fields: { k: { stringValue: Crypt.seal(n, key) } } }, updateMask: { fieldPaths: ['k', 'k2'] } };
      w.currentDocument = o[''] ? { updateTime: o[''].ut } : { exists: false };
      Cloud.store(':commit', { writes: [w] }, function () { Cloud.save({ dk: n }); ok(); }, fail);
    }, fail);
  },
  link: function () {
    var c = Cloud.me();
    Cloud.find(c.id, function () {}, function (m, code, s) {
      if (s === 404) Cloud.store(':commit', { writes: [{ update: { name: Cloud.root() + '/link/app', fields: { k: { stringValue: c.key } } }, currentDocument: { exists: false } }] }, function () {}, function () {});
    });
  },
  password: function (old, pass, ok, fail) {
    var c = Cloud.me();
    Crypt.keys(Cloud.salt(c.id), old, function (a) {
      Cloud.auth('signInWithPassword', c.key, { email: Cloud.MAIL, password: a.login, returnSecureToken: true }, function (j) {
        Crypt.keys(Cloud.salt(c.id), pass, function (b) {
          /* First keep the key locked with both passwords, so that stopping halfway loses nothing. */
          Cloud.pass = { t: j.idToken, till: Date.now() + 3e6 };
          Cloud.store(':commit', { writes: [{ update: { name: Cloud.doc(), fields: { k: { stringValue: Crypt.seal(c.dk, a.key) }, k2: { stringValue: Crypt.seal(c.dk, b.key) } } }, updateMask: { fieldPaths: ['k', 'k2'] } }] }, function () {
            Cloud.auth('update', c.key, { idToken: j.idToken, password: b.login, returnSecureToken: true }, function (u) {
              Cloud.pass = { t: u.idToken, till: Date.now() + 3e6 }; Cloud.save({ rt: u.refreshToken });
              Cloud.store(':commit', { writes: [{ update: { name: Cloud.doc(), fields: { k: { stringValue: Crypt.seal(c.dk, b.key) } } }, updateMask: { fieldPaths: ['k', 'k2'] } }] }, function () {}, function () {}); ok();
            }, fail);
          }, fail);
        });
      }, fail);
    });
  },
  /* Everything out of the storage, and then the account itself. What is on this device stays. */
  erase: function (pass, ok, fail) {
    var c = Cloud.me();
    Crypt.keys(Cloud.salt(c.id), pass, function (a) {
      Cloud.auth('signInWithPassword', c.key, { email: Cloud.MAIL, password: a.login, returnSecureToken: true }, function (j) {
        Cloud.pass = { t: j.idToken, till: Date.now() + 3e6 };
        Cloud.stop();
        (function next(n) {
          Cloud.store('/accounts/' + c.uid + ':runQuery', { structuredQuery: { from: [{ collectionId: 'd' }], select: { fields: [{ fieldPath: '__name__' }] }, limit: 200 } }, function (l) {
            var w = l.filter(function (r) { return r.document; }).map(function (r) { return { 'delete': r.document.name }; }), last = w.length < 200;
            if (last) w.push({ 'delete': Cloud.doc() }, { 'delete': Cloud.root() + '/link/app' });
            Cloud.store(':commit', { writes: w }, function () { if (!last && n < 50) return next(n + 1); Cloud.auth('delete', c.key, { idToken: j.idToken }, function () { Cloud.forget(); ok(); }, fail); }, fail);
          }, fail);
        })(0);
      }, fail);
    });
  },
  stop: function () { clearTimeout(Cloud.t); Cloud.t = 0; Cloud.n++; Cloud.busy = Cloud.again = false; Cloud.wait = null; },
  forget: function () { Cloud.stop(); Cloud.pass = null; Store.del('cloud'); Store.del('sync'); Store.del('ustamp'); Accs.list().forEach(function (a) { Store.del(a.id + '_sx'); }); },

  /* ---------- what changed on this device ---------- */
  now: function () { return Cloud.last = Math.max(Date.now() + Cloud.off, (Cloud.last || 0) + 1); },
  key: function (sec, x) {
    if (sec === 'recent') return String(x.id);
    if (sec === 'hist') return x.item.k === 'episode' ? 's:' + x.item.sid : keyOf(x.item);
    return keyOf(x);
  },
  /* A list or table as { key: value } */
  map: function (sec, v) { var o = {}, i; if (!Array.isArray(v)) return v || o; for (i = v.length - 1; i >= 0; i--) o[Cloud.key(sec, v[i])] = v[i]; return o; },
  same: function (a, b) { return a === b || (Array.isArray(a) && Array.isArray(b) && typeof a[0] === 'number' && a.join() === b.join()); },
  /* Called for every change of a list. Stamps: time of the last change, negative = removed. */
  track: function (id, sec, was, is) {
    if (!Cloud.SEC[sec] || !Cloud.me()) return;
    var a = Cloud.map(sec, was), b = Cloud.map(sec, is), sx = Store.get(id + '_sx', {}), s = sx[sec] = sx[sec] || {}, t = Cloud.now(), hit = false, k;
    for (k in b) if (!Cloud.same(a[k], b[k])) { s[k] = t; hit = true; }
    for (k in a) if (!(k in b)) { s[k] = -t; hit = true; }
    if (sec !== 'favs' && Array.isArray(is) && is.length && (!was.length || Cloud.key(sec, was[0]) !== Cloud.key(sec, is[0]))) { s[Cloud.key(sec, is[0])] = t; hit = true; }
    if (!hit) return; Store.set(id + '_sx', sx); Cloud.dirty([Cloud.SEC[sec] + '.' + id]);
  },
  user: function (a, gone) {
    if (!Cloud.me()) return; var s = Store.get('ustamp', {}), t = Cloud.now(), d = ['u']; s[a.id] = gone ? -t : t; Store.set('ustamp', s);
    if (!gone && Cloud.own(a.pic)) d.push('p.' + a.pic); Cloud.dirty(d);
  },
  /* A picture that is not in the list of the app itself */
  own: function (p) { return !!p && Theme.get(p)[0] !== p || /^my-/.test(p || ''); },
  dirty: function (l) {
    var s = Cloud.st(); l.forEach(function (d) { s.dirty[d] = (s.dirty[d] || 0) + 1; }); Store.set('sync', s);
    /* While something plays the place is saved often; once a minute is enough for the other devices. */
    Cloud.kick(P.on ? 60000 : 3000);
  },
  /* sooner = when to sync at the latest */
  kick: function (ms) {
    if (!Cloud.me() || Cloud.me().lost) return; var at = Date.now() + ms; if (Cloud.t && Cloud.at <= at) return;
    clearTimeout(Cloud.t); Cloud.at = at; Cloud.t = setTimeout(function () { Cloud.t = 0; Cloud.sync(); }, ms);
  },
  /* Look for news now, but not over and over */
  look: function () { if (Cloud.me() && Date.now() - (Cloud.seen || 0) > 10000) Cloud.kick(0); },
  /* Before closing: cb as soon as everything is saved, at the latest after ms */
  flush: function (cb, ms) {
    var done = false; function end(ok) { if (!done) { done = true; cb(ok); } }
    if (!Cloud.me() || Cloud.me().lost || !Object.keys(Cloud.st().dirty).length) return end(true);
    setTimeout(function () { end(false); }, ms); Cloud.sync(function (ok) { if (ok && Object.keys(Cloud.st().dirty).length) Cloud.sync(end); else end(ok); });
  },

  /* ---------- keeping the same ---------- */
  sync: function (cb) {
    if (cb) (Cloud.wait = Cloud.wait || []).push(cb);
    if (!Cloud.me() || Cloud.me().lost) return Cloud.done(false); if (Cloud.busy) { Cloud.again = true; return; }
    Cloud.busy = true; Cloud.changed = false; Cloud.round(0, Cloud.n);
  },
  done: function (ok, m) {
    var w = Cloud.wait || [], a = Cloud.again; Cloud.busy = Cloud.again = false; Cloud.err = ok ? '' : m || '';
    if (ok) { Cloud.seen = Date.now(); Cloud.fails = 0; if (Cloud.me() && Cloud.me().fresh) Cloud.save({ fresh: 0 }); } else { Cloud.fails = (Cloud.fails || 0) + 1; }
    if (Cloud.changed) Cloud.show();
    if (a && ok) return Cloud.sync(); Cloud.wait = null; w.forEach(function (f) { f(ok, m); });
    if (!ok && Cloud.me() && Object.keys(Cloud.st().dirty).length) Cloud.kick(Math.min(600000, 15000 * Math.pow(2, Cloud.fails)));
  },
  round: function (n, id) {
    function bad(m) { if (id === Cloud.n) Cloud.done(false, m); }
    Cloud.get([''], function (o) {
      if (id !== Cloud.n) return;
      var r = o[''] && o[''].f.r && o[''].f.r.mapValue.fields || {}, s = Cloud.st(), need = [], d;
      if (!o['']) return bad('Your data is no longer in the storage. Connect again.');
      for (d in r) if (s.rev[d] !== r[d].stringValue) need.push(d);
      if (!need.length) return Cloud.take({}, r, n, id, bad);
      Cloud.get(need, function (l) { if (id === Cloud.n) Cloud.take(l, r, n, id, bad); }, bad);
    }, bad);
  },
  json: function (x) { try { return JSON.parse(x.f.b.stringValue); } catch (e) { return null; } },
  take: function (l, r, n, id, bad) {
    var s, d, fresh = Cloud.me().fresh, live = {};
    if (l.u) Cloud.users(Cloud.json(l.u) || { users: {} }, fresh); else if (fresh) Cloud.users({ users: {} }, fresh);
    Accs.list().forEach(function (a) { live[a.id] = a; });
    for (d in l) {
      if (d === 'u') continue; var x = d.slice(2), j = Cloud.json(l[d]);
      if (d.charAt(0) === 'p') { if (typeof j === 'string' && j.indexOf('data:image/') === 0) { DB.put('av|' + x, j); Cloud.changed = true; } }
      else if (live[x] && j) Cloud.merge(x, d, j);
    }
    s = Cloud.st(); for (d in l) { s.rev[d] = r[d].stringValue; s.ut[d] = l[d].ut; }
    /* Something of a user here that is not online yet */
    Accs.list().forEach(function (a) {
      var sx = Store.get(a.id + '_sx', {}); for (var k in Cloud.DOCS) if (!r[k + '.' + a.id] && Cloud.DOCS[k].some(function (z) { return sx[z] && Object.keys(sx[z]).length; })) s.dirty[k + '.' + a.id] = s.dirty[k + '.' + a.id] || 1;
      if (Cloud.own(a.pic) && !r['p.' + a.pic]) s.dirty['p.' + a.pic] = s.dirty['p.' + a.pic] || 1;
    });
    if (!r.u && Accs.list().length) s.dirty.u = s.dirty.u || 1;
    Store.set('sync', s); Cloud.push(r, n, id, bad);
  },
  push: function (r, n, id, bad) {
    var s = Cloud.st(), l = Object.keys(s.dirty), w = [], head = {}, mask = [], took = {}, live = {}, q = l.slice();
    if (!l.length) return Cloud.done(true); Accs.list().forEach(function (a) { live[a.id] = 1; live['p' + a.pic] = 1; });
    function rm(d) { if (r[d]) { w.push({ 'delete': Cloud.doc(d) }); mask.push('r.`' + d + '`'); } took[d] = s.dirty[d]; }
    function put(d, b) {
      var v = Math.random().toString(36).slice(2, 10); took[d] = s.dirty[d]; head[d] = v; mask.push('r.`' + d + '`');
      w.push({ update: { name: Cloud.doc(d), fields: { b: { stringValue: JSON.stringify(b) } } }, currentDocument: r[d] ? { updateTime: s.ut[d] } : { exists: false } });
    }
    (function next() {
      var d = q.shift(), x; if (id !== Cloud.n) return; if (!d) return send(); x = d.slice(2);
      if (d === 'u') put(d, Cloud.packUsers()); else if (d.charAt(0) === 'p') {
        if (!live['p' + x]) { rm(d); return next(); }
        return DB.get('av|' + x, function (p) { if (p) put(d, p); else took[d] = s.dirty[d]; next(); });
      } else if (live[x]) put(d, Cloud.pack(x, d.charAt(0))); else rm(d);
      next();
    })();
    function clean() { var z = Cloud.st(), d; for (d in took) if (z.dirty[d] === took[d]) delete z.dirty[d]; return z; }
    function send() {
      if (!w.length) { Store.set('sync', clean()); return Cloud.done(true); }
      var f = {}, at = w.length; Object.keys(head).forEach(function (d) { f[d] = { stringValue: head[d] }; });
      w.push({ update: { name: Cloud.doc(), fields: { r: { mapValue: { fields: f } } } }, updateMask: { fieldPaths: mask }, currentDocument: { exists: true } });
      Cloud.store(':commit', { writes: w }, function (j) {
        if (id !== Cloud.n) return; var z = clean(); for (var i = 0; i < at; i++) if (w[i].update) { var d = w[i].update.name.split('/d/')[1]; z.rev[d] = head[d]; z.ut[d] = j.writeResults[i].updateTime || j.commitTime; }
        mask.forEach(function (m) { var d = m.slice(3, -1); if (!head[d]) { delete z.rev[d]; delete z.ut[d]; } });
        Store.set('sync', z); Cloud.done(true);
      }, function (m, code, st) {
        if (id !== Cloud.n) return;
        /* Another device was just before us: take its changes first and try again. */
        if (n < 5 && (/FAILED_PRECONDITION|ALREADY_EXISTS|ABORTED|NOT_FOUND/.test(code) || st === 409)) return setTimeout(function () { if (id === Cloud.n) Cloud.round(n + 1, id); }, 200 + Math.random() * 800 * (n + 1));
        bad(m);
      });
    }
  },
  /* One document of a user: per list { key: [time, value] }, time negative = removed */
  pack: function (id, k) {
    var sx = Store.get(id + '_sx', {}), o = {}, old = Date.now() - 180 * 864e5;
    Cloud.DOCS[k].forEach(function (sec) {
      var m = Cloud.map(sec, Store.get(id + '_' + sec, null)), s = sx[sec] || {}, x, e = o[sec] = {};
      for (x in m) e[x] = sec === 'seen' ? s[x] || 1 : [s[x] || 1, m[x]];
      for (x in s) if (s[x] < -old && !(x in m)) e[x] = sec === 'seen' ? s[x] : [s[x]];
    }); return o;
  },
  MAX: { hist: 100, recent: 40 },
  merge: function (id, doc, j) {
    var sx = Store.get(id + '_sx', {}), again = false;
    Cloud.DOCS[doc.charAt(0)].forEach(function (sec) {
      var was = Store.get(id + '_' + sec, sec === 'seen' || sec === 'prog' || sec === 'intro' ? {} : []), m = Cloud.map(sec, was), n = {}, s = sx[sec] = sx[sec] || {}, r = j[sec] || {}, x, t, hit = false, l;
      for (x in m) n[x] = m[x];
      for (x in r) {
        t = sec === 'seen' ? r[x] : r[x][0]; if (typeof t !== 'number' || Math.abs(t) <= Math.abs(s[x] || 0)) { if (t !== s[x]) again = true; continue; }
        s[x] = t; if (t > 0) { n[x] = sec === 'seen' ? 1 : r[x][1]; hit = true; } else if (x in n) { delete n[x]; hit = true; }
      }
      for (x in s) if (!(x in r)) again = true;
      if (!hit) return; Cloud.changed = true;
      if (Array.isArray(was)) {
        l = Object.keys(n); l.sort(function (a, b) { return sec === 'favs' ? (s[a] || 0) - (s[b] || 0) : (s[b] || 0) - (s[a] || 0); });
        l.slice(Cloud.MAX[sec] || 1e9).forEach(function (x) { delete s[x]; }); n = l.slice(0, Cloud.MAX[sec] || 1e9).map(function (x) { return n[x]; });
      }
      Store.set(id + '_' + sec, n);
    });
    Store.set(id + '_sx', sx); if (again) { var z = Cloud.st(); z.dirty[doc] = z.dirty[doc] || 1; Store.set('sync', z); }
  },
  packUsers: function () {
    var s = Store.get('ustamp', {}), o = { v: 1, users: {} }, dk = Crypt.un64(Cloud.me().dk), id;
    for (id in s) if (s[id] < 0) o.users[id] = { t: s[id] };
    Accs.list().forEach(function (a) {
      var u = o.users[a.id] = { t: s[a.id] || 1, n: a.name, o: a.o || 0 }; if (a.pic) { u.p = a.pic; u.pn = a.picn || ''; }
      if (a.user) u.x = Crypt.seal({ base: a.base, user: a.user, pass: a.pass }, dk); else if (a.x) u.x = a.x;
    }); return o;
  },
  users: function (j, fresh) {
    var s = Store.get('ustamp', {}), dk = Crypt.un64(Cloud.me().dk), r = j.users, l = Accs.list().slice(), again = false, id;
    function login(id) { return r[id].x ? Crypt.open(r[id].x, dk) : null; }
    function url(x) { return String(x.base).toLowerCase() + '|' + x.user; }
    if (fresh) { Cloud.adopt(r, login, url); l = Accs.list().slice(); s = Store.get('ustamp', {}); }
    for (id in r) {
      var u = r[id], i = -1, a, x; l.forEach(function (y, n) { if (y.id === id) i = n; });
      /* The key was changed after a forgotten password: a device that still has the login puts it back. */
      x = u.t > 0 ? login(id) : null; if (u.t > 0 && !x && i >= 0 && l[i].user) { s[id] = Cloud.now(); again = true; }
      if (Math.abs(u.t) <= Math.abs(s[id] || 0)) { if (u.t !== s[id]) again = true; continue; }
      s[id] = u.t; Cloud.changed = true;
      if (u.t < 0) { if (i >= 0) { l.splice(i, 1); Accs.clean(id); } continue; }
      a = { id: id, name: u.n, base: x ? x.base : '', user: x ? x.user : '', pass: x ? x.pass : '', o: u.o || 0 }; if (u.p) { a.pic = u.p; a.picn = u.pn || ''; } if (!x) a.x = u.x;
      if (i >= 0) { if (url(l[i]) !== url(a) || l[i].pass !== a.pass) { a.moved = 1; if (url(l[i]) !== url(a)) DB.wipe(id); } l[i] = a; } else l.push(a);
    }
    for (id in s) if (!r[id]) again = true;
    l.sort(function (a, b) { return (a.o || 0) - (b.o || 0); }); Store.set('accs', l); Store.set('ustamp', s);
    if (again) { var z = Cloud.st(); z.dirty.u = z.dirty.u || 1; Store.set('sync', z); }
  },
  /* First time on this device: what was already here joins the account. The same IPTV login is the same user. */
  adopt: function (r, login, url) {
    var s = {}, by = {}, id;
    for (id in r) { var x = r[id].t > 0 && login(id); if (x) by[url(x)] = by[url(x)] || id; }
    Accs.list().slice().forEach(function (a, i) {
      var to = by[url(a)], t = to ? 1 : Cloud.now(), sx = {}, n = Cloud.now() - 1e6; if (r[a.id] && r[a.id].t > 0 && url(login(a.id) || {}) === url(a)) to = a.id;
      if (!to) to = r[a.id] ? Accs.newId() : a.id; else { t = 1; delete by[url(a)]; }
      if (to !== a.id) Accs.renumber(a.id, to); a = Accs.find(to); s[to] = t; if (a.o === undefined) { a.o = Date.now() + i; Store.set('accs', Accs.list().slice()); }
      Object.keys(Cloud.SEC).forEach(function (sec) {
        var v = Store.get(to + '_' + sec, null), m = Cloud.map(sec, v), o = sx[sec] = {}, k, c = 0;
        if (Array.isArray(v)) v.forEach(function (y) { k = Cloud.key(sec, y); if (!o[k]) { o[k] = sec === 'favs' ? n + c : n - c; c++; } }); else for (k in m) o[k] = n;
      }); Store.set(to + '_sx', sx);
    }); Store.set('ustamp', s);
  },
  /* Shows what came in, unless somebody is busy: then as soon as that screen is left */
  show: function () {
    var a = Api.acc && Accs.find(Api.acc.id), s = screen_, l = Accs.list(); Cloud.late = false;
    if (P.on || Modal.on || s === 'intro' || s === 'login' || s === 'acct' || s === 'prof' || s === 'faces' || s === 'crop') { Cloud.late = true; return; }
    if (Api.acc && !a) { Sec.reset(); if (!l.length) { Api.acc = null; Api.reset(); return Acct.on(); } Api.use(l[0]); toast('This user was removed on another device'); return Users.open('start'); }
    if (a && a !== Api.acc) { var mv = a.moved; Api.acc = a; if (mv) { delete a.moved; Store.set('accs', l); if (s !== 'users') return switchTo(a); Api.use(a); } } else if (!a && l.length) Api.use(l[0]);
    if (s === 'users') Users.show(); else if (s === 'home') Home.open(); else if (s === 'detail') { if (Detail.item) { if (Detail.eps) Detail.eps.redraw(); Detail.paint(); } }
    else if (s === 'main' && Sec.k !== 'set') { if (Sec.items) Sec.refresh(); } else if (s === 'main' && Sec.items && /^(ac|cl)$/.test((Sec.shown || {}).id)) Sec.load(true);
  }
};
