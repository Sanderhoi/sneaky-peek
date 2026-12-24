/* Connecting this device to your own online storage, so that every device has the same users. */
var Acct = {
  i: 0, mode: 'start', busy: false, n: 0, api: '',
  TEXT: {
    start: ['Welcome to Sneaky Peek', 'Connect your own free Firebase storage and your TV and PC share the same users, favourites and progress. Without it, everything stays on this device.', [], 'Connect my storage'],
    link: ['Connect my storage', 'The code is the project ID of your Firebase. The very first time you can also paste the whole block with apiKey and projectId here.', ['Code', '*Password'], 'Connect'],
    first: ['First time with this storage', 'Enter the web API key of your Firebase and choose a password. You need the password on every device; it cannot be looked up, so keep it safe.', ['Code', 'Web API key', '*Choose a password (at least 8 characters)', '*The same password again'], 'Connect'],
    pass: ['Change password', 'Your other devices have to connect again with the new password.', ['*Old password', '*New password (at least 8 characters)', '*The new password again'], 'Change'],
    erase: ['Delete my online data', 'Everything in the storage is deleted. The users on this device stay here.', ['*Password'], 'Delete']
  },
  /* With a storage that is built in (storage.js), only the password is asked. */
  hid: function (i) { var m = Acct.mode; return i < 4 && (!Acct.TEXT[m][2][i] || (!!STORAGE.id && ((m === 'link' && i < 1) || (m === 'first' && i < 2)))); },
  open: function (mode, vals) {
    var t = Acct.TEXT[Acct.mode = mode || 'start'], i, l; Acct.busy = false; Acct.n++; Acct.f = t[2].length; if (!vals) { Acct.from = screen_; Acct.api = ''; }
    $('atitle').textContent = mode === 'start' && Accs.list().length ? 'New: the same on TV and PC' : t[0]; $('asub').textContent = STORAGE.id && mode === 'link' ? 'Enter the password of your storage. The first time you choose one.' : STORAGE.id && mode === 'first' ? 'Type the password once more. You need it on every device; it cannot be looked up, so keep it safe.' : t[1]; $('amsg').textContent = '';
    for (i = 0; i < 4; i++) { l = t[2][i]; $('al' + i).style.display = Acct.hid(i) ? 'none' : ''; if (l) { $('at' + i).textContent = l.replace('*', ''); $('g' + i).type = l.charAt(0) === '*' ? 'password' : 'text'; } $('g' + i).value = vals && vals[i] || ''; }
    $('g4').textContent = t[3]; $('g5').textContent = Acct.mode === 'start' ? Accs.list().length ? 'Not now' : 'Continue without' : 'Cancel';
    if (mode === 'link' && !vals) $('g0').value = STORAGE.id || (Cloud.me() || {}).id || ''; show('acct'); for (i = 0; i < 4 && (Acct.hid(i) || ((mode === 'link' || mode === 'first') && $('g' + i).value)); i++) {} Acct.foc(i);
  },
  foc: function (i) { Acct.i = i; for (var j = 0; j < 6; j++) $('g' + j).classList.toggle(j < 4 ? 'sel' : 'foc', j === i); hint('OK', i < 4 ? 'Type' : 'Choose', 'Back', 'Back'); },
  step: function (d) { var i = Math.min(4, Acct.i), was = Acct.i; if (d > 0 && was > 3) return; do i += d; while (i >= 0 && i < 4 && Acct.hid(i)); Acct.foc(i < 0 ? was : i); },
  key: function (k) {
    if (k === 'up') Acct.step(-1); else if (k === 'down') Acct.step(1); else if (k === 'left' && Acct.i === 5) Acct.foc(4); else if (k === 'right' && Acct.i === 4) Acct.foc(5);
    else if (k === 'ok') { if (Acct.i < 4) $('g' + Acct.i).focus(); else if (Acct.i === 4) Acct.go(); else Acct.leave(); } else if (k === 'back') Acct.leave();
  },
  leave: function () {
    Acct.n++; Acct.busy = false;
    if (Acct.mode === 'start') { if (!Accs.list().length && screen_ === 'acct' && Acct.i !== 5) return askExit(); Store.set('asked', 1); return Acct.on(); }
    if (Acct.from === 'main') return Sec.back(); if (Store.get('asked', 0) && Accs.list().length) return Users.open('start'); Acct.from = ''; Acct.open('start');
  },
  on: function () { if (Accs.list().length) Users.open('start'); else Login.open(); },
  say: function (m, bad) { $('amsg').textContent = m; if (bad) { Acct.busy = false; if (Sfx.next !== undefined) Sfx.next = 'no'; Sfx.play('no'); } },
  go: function () {
    var v = [0, 1, 2, 3].map(function (i) { return $('g' + i).value; }), m = Acct.mode, n = ++Acct.n; if (Acct.busy) return;
    function guard(f) { return function (a) { if (n === Acct.n) f(a); }; }
    var bad = guard(function (t) { Acct.say(t, true); });
    if (m === 'start') return Acct.open('link');
    if (m === 'link' || m === 'first') {
      var s = Cloud.parse(v[0]), p = m === 'link' ? v[1] : v[2]; if (s.key) Acct.api = s.key; if (/^[a-z0-9-]{4,}$/.test(s.id)) $('g0').value = s.id; else return Acct.say('Enter the project ID of your Firebase, for example sneaky-peek-1a2b3.', true);
      if (m === 'first') {
        s.key = Cloud.parse(v[1]).key || v[1].trim(); if (!s.key) return Acct.say('Enter the web API key. You find it in Firebase at Project settings.', true);
        if (p.length < 8) return Acct.say('Choose a password of at least 8 characters.', true); if (p !== v[3]) return Acct.say('The two passwords are not the same.', true);
        Acct.busy = true; Acct.say('Connecting…'); return Acct.enter(s, p, true, guard, bad);
      }
      if (!p) return Acct.say('Enter your password.', true); Acct.busy = true; Acct.say('Connecting…');
      return Cloud.find(s.id, guard(function (k) { s.key = k; Acct.enter(s, p, false, guard, bad); }), function (t, c, st) {
        if (n !== Acct.n) return; if (!st) return bad(t);
        Acct.busy = false; Acct.open('first', [s.id, Acct.api || (STORAGE.id === s.id ? STORAGE.key : '') || ((Cloud.me() || {}).id === s.id ? Cloud.me().key : ''), p, '']);
      });
    }
    if (m === 'pass') {
      if (v[1].length < 8) return Acct.say('Choose a password of at least 8 characters.', true); if (v[1] !== v[2]) return Acct.say('The two new passwords are not the same.', true);
      Acct.busy = true; Acct.say('One moment…'); return Cloud.password(v[0], v[1], guard(function () { Acct.busy = false; toast('Your password is changed'); Sfx.play('done'); Acct.leave(); }), bad);
    }
    if (!v[0]) return Acct.say('Enter your password.', true);
    Acct.busy = true; Acct.say('Deleting…'); Cloud.erase(v[0], guard(function () { Acct.busy = false; toast('Your online data is deleted'); Acct.leave(); }), bad);
  },
  enter: function (s, p, first, guard, bad) {
    Cloud.enter(s, p, first, guard(function () {
      Acct.say('Getting your users…');
      Cloud.sync(guard(function (ok) {
        Acct.busy = false; Store.set('asked', 1); Sfx.play('done'); if (!Api.acc && Accs.list().length) Api.use(Accs.current());
        toast(ok ? 'Connected' : 'Connected. Your users will follow as soon as the storage answers.');
        if (Acct.from === 'main') Sec.back(); else Acct.on();
      }));
    }), bad);
  },
  off: function () {
    function out(keep) { Cloud.forget(); if (keep) { toast('Disconnected'); return again(); } Accs.list().slice().forEach(function (a) { Accs.remove(a.id); }); Sec.reset(); Api.acc = null; Api.reset(); Store.del('asked'); Acct.open('start'); }
    function ask(ok) {
      menu(ok ? 'Disconnect this device?' : 'Not everything is saved online yet. Disconnect anyway?', [{ label: 'Cancel' }, { label: 'Disconnect and keep the users here', fn: function () { out(true); } }, { label: 'Disconnect and remove the users here', fn: function () { out(false); } }]);
    }
    toast('One moment…'); Cloud.flush(function (ok) { $('toast').style.display = 'none'; ask(ok || !Object.keys(Cloud.st().dirty).length); }, 6000);
  },
  rows: function () {
    var c = Cloud.me(); if (!c) return [{ name: 'Connect my storage', val: 'TV and PC the same', fn: function () { Acct.open('link'); } }];
    return [{ name: 'Storage', val: c.id, fn: function () {} },
      c.lost ? { name: 'Connect again', val: 'Password needed', fn: function () { Acct.open('link'); } } : { name: 'Sync now', val: Cloud.err ? 'No connection' : Cloud.seen ? 'Last time ' + hm(Cloud.seen / 1000) : '', fn: function () { Cloud.sync(function (ok, m) { toast(ok ? 'Everything is up to date' : m || 'Could not sync'); if (screen_ === 'main' && Sec.shown && Sec.shown.id === 'cl') again(); }); } },
      { name: 'Change password', fn: function () { Acct.open('pass'); } }, { name: 'Disconnect this device', fn: Acct.off }, { name: 'Delete my online data', fn: function () { Acct.open('erase'); } }];
  }
};
[0, 1, 2, 3].forEach(function (i) { $('g' + i).addEventListener('focus', function () { Acct.foc(i); }); });
$('g4').onclick = function () { Acct.foc(4); Acct.go(); }; $('g5').onclick = function () { Acct.foc(5); Acct.leave(); };
