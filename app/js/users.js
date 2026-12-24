/* Opening screen, choosing a user, and changing one. A user is one IPTV account with a name and a picture. */

/* ---------- opening screen: the logo with its own sound ---------- */
/* Opening sounds: file in start/, name, character. Which one plays is chosen at Settings > Sounds. */
var STARTS = [['sneaky', 'Sneaky Peek', 'Original'], ['deep-purr', 'Deep Purr', 'Deep bass'], ['basement', 'Basement', 'Deep bass'], ['long-drop', 'Long Drop', 'Deep bass'], ['big-screen', 'Big Screen', 'Deep bass'],
  ['heartbeat', 'Heartbeat', 'Deep bass'], ['thunder', 'Thunder', 'Deep bass'], ['rubber-bass', 'Rubber Bass', 'Funky bass'], ['wobble', 'Wobble', 'Heavy bass'], ['night-drive', 'Night Drive', 'Synth and bass'],
  ['lift-off', 'Lift Off', 'Space'], ['choir', 'Choir', 'Voices'], ['jazz-club', 'Jazz Club', 'Piano and bass'], ['guitar', 'Guitar', 'Warm'], ['harp', 'Harp', 'Soft'], ['music-box', 'Music Box', 'Soft'],
  ['marimba', 'Marimba', 'Cheerful'], ['arcade', 'Arcade', 'Retro game'], ['pirate-ship', 'Pirate Ship', 'Accordion'], ['meow', 'Meow', 'Sneaky Purr']];
var Start = {
  id: function () { var c = Store.get('startsnd', ''); return STARTS.some(function (s) { return s[0] === c; }) ? c : 'sneaky'; },
  /* Listen to one; the previous one stops. */
  hear: function (id) { Start.stop(); try { var a = Start.a = new Audio('start/' + id + '.mp3'), p = a.play(); if (p && p.catch) p.catch(function () {}); } catch (e) {} },
  stop: function () { var a = Start.a; Start.a = null; if (a) try { a.pause(); a.removeAttribute('src'); a.load(); } catch (e) {} }
};
var Intro = {
  play: function (cb) {
    var box = $('intro'), img = box.querySelector('img'), begun = false, s = null;
    Intro.cb = cb; screen_ = 'intro';
    function go() { if (begun || !Intro.cb) return; begun = true; box.classList.add('go'); Intro.t = setTimeout(Intro.end, 3000); }
    /* Picture and sound start together; if the sound cannot play, the logo does not wait for it. */
    function sound() {
      try {
        if (!Store.get('introsnd', 1)) return go();
        s = Intro.s = new Audio('start/' + Start.id() + '.mp3'); s.addEventListener('playing', go); s.addEventListener('error', go);
        var p = s.play(); if (p && p.catch) p.catch(go);
      } catch (e) { go(); }
      setTimeout(go, 700);
    }
    setTimeout(Sfx.init, 1300);
    if (img.complete) sound(); else { img.onload = img.onerror = sound; setTimeout(go, 1500); }
  },
  end: function () {
    var cb = Intro.cb; if (!cb) return; Intro.cb = null; clearTimeout(Intro.t); cb();
    $('intro').classList.add('out'); setTimeout(function () { var d = $('intro'); if (d) d.parentNode.removeChild(d); }, 400);
    var s = Intro.s, n = 10; if (!s) return;
    var f = setInterval(function () { n--; try { s.volume = Math.max(0, s.volume - 0.1); if (!n) { s.pause(); s.removeAttribute('src'); s.load(); } } catch (e) { n = 0; } if (n <= 0) clearInterval(f); }, 40);
  }
};

/* ---------- round picture of a user ---------- */
/* Without a choice, everyone gets a colour of their own with the first letter of the name. */
var FIRST = ['sunset', 'ocean', 'cherry', 'aurora', 'pumpkin', 'galaxy', 'jungle', 'peanut'];
function avatar(a) {
  var t = Theme.get(a.pic || FIRST[(parseInt(String(a.id).slice(1), 10) || 0) % FIRST.length]);
  /* The picture of a theme that was removed from the list is still on the TV. */
  if (a.pic && t[0] !== a.pic) { t = t.slice(); t[0] = a.pic; t[10] = {}; }
  return face(t, a.name);
}
function face(t, name) {
  var d = el('av'), l = el('', (name || '?').charAt(0).toUpperCase(), 'b');
  d.style.backgroundImage = 'linear-gradient(160deg,' + t[4] + ',' + t[5] + ')'; l.style.color = Theme.on(Theme.mix(t[4], t[5], 0.5)); add(d, l);
  if (t[10]) Photo.face(t, d);
  return d;
}

/* ---------- who is watching ---------- */
var Users = {
  i: 0, b: false, ed: false, from: 'start',
  open: function (from) {
    var id = Api.acc && Api.acc.id; Users.from = from; Users.i = 0; Users.b = Users.ed = false;
    Accs.list().forEach(function (a, n) { if (a.id === id) Users.i = n; }); Users.show();
  },
  show: function () {
    var v = $('uv'), l = Accs.list(), n = l.length + 1; v.innerHTML = ''; Users.d = [];
    function put(d, i, name) {
      d = add(el('us'), d, el('nm ell', name)); d.style.left = i * 330 + 'px';
      d.onclick = function () { Users.i = i; Users.b = false; Users.foc(); Users.pick(); }; Users.d.push(d); add(v, d);
    }
    l.forEach(function (a, i) { put(add(avatar(a), icon('pen', 'pen')), i, a.name); });
    put(add(el('av plus'), icon('plus')), n - 1, 'Add user');
    v.style.width = n * 330 + 'px'; Users.i = Math.min(Users.i, n - 1); show('users'); Users.foc();
  },
  foc: function () {
    var n = Users.d.length, w = 1650, all = n * 330, x = all <= w ? (w - all) / 2 : -Math.max(0, Math.min(all - w, Users.i * 330 - w / 2 + 165));
    $('uv').style.transform = 'translateX(' + x + 'px)'; $('users').classList.toggle('ed', Users.ed);
    $('utitle').textContent = Users.ed ? 'Which user do you want to edit?' : 'Who’s watching?';
    Users.d.forEach(function (d, i) { d.classList.toggle('foc', !Users.b && i === Users.i); });
    var u = $('ubtn'); u.innerHTML = ''; add(u, icon(Users.ed ? 'tick' : 'pen'), el('tx', Users.ed ? 'Done' : 'Edit users', 'span')); u.classList.toggle('foc', Users.b);
    u.onclick = function () { Users.b = true; Users.pick(); };
    if (Users.b || Users.ed || !Accs.list()[Users.i]) hint('OK', Users.b ? 'Choose' : Accs.list()[Users.i] ? 'Edit' : 'Add'); else hint('OK', 'Watch', 'Hold OK', 'Edit');
  },
  pick: function () {
    if (Users.b) { Users.ed = !Users.ed; Users.b = false; return Users.foc(); }
    var a = Accs.list()[Users.i]; if (!a) return Login.open();
    if (Users.ed) return Users.edit(); if (!a.user) { Prof.a = a; Prof.from = screen_; Prof.i = 2; Login.open(a); return toast('Enter the IPTV login of ' + a.name + ' once more'); }
    Sfx.next = 'enter'; if (Users.from === 'home' && a.id === Api.acc.id) Home.open(); else switchTo(a);
  },
  edit: function () { Prof.open(Accs.list()[Users.i]); },
  key: function (k) {
    if (k === 'back') { if (Users.ed) { Users.ed = Users.b = false; return Users.foc(); } if (Users.from === 'home') return Home.open(); return askExit(); }
    if (k === 'ok') return Users.pick();
    if (k === 'down') Users.b = true; else if (k === 'up') Users.b = false;
    else if (!Users.b) { if (k === 'left' && Users.i > 0) Users.i--; else if (k === 'right' && Users.i < Users.d.length - 1) Users.i++; }
    Users.foc();
  }
};

/* ---------- change a user: name, picture and IPTV account ---------- */
var Prof = {
  i: 0, a: null, from: '',
  open: function (a) { Prof.a = a; Prof.from = screen_; Prof.i = 1; Prof.show(); },
  show: function () {
    var a = Prof.a, t = a.pic && Theme.get(a.pic); $('ppic').innerHTML = ''; add($('ppic'), avatar(a)); $('pname').value = a.name;
    function row(id, name, val) { $(id).innerHTML = ''; add($(id), el('vl ell', val, 'span'), document.createTextNode(name)); }
    row('p1', 'Picture', t ? (t[0] === a.pic ? t[1] : a.picn || 'Own theme') : 'Choose one'); row('p2', 'IPTV account', a.user + ' · ' + a.base.replace(/^https?:\/\//i, ''));
    show('prof'); Prof.foc(Prof.i);
  },
  foc: function (i) {
    Prof.i = i; $('pname').classList.toggle('sel', i === 0);
    for (var j = 1; j < 5; j++) $('p' + j).classList.toggle('foc', j === i);
    hint('OK', i === 3 ? 'Done' : i === 4 ? 'Remove' : 'Change', 'Back', 'Done');
  },
  rename: function () {
    var n = $('pname').value.trim(), a = Prof.a; if (!a || n === a.name) return;
    if (!n) { $('pname').value = a.name; return; }
    a.name = n; Accs.save(a); if (!a.pic) { $('ppic').innerHTML = ''; add($('ppic'), avatar(a)); }
  },
  leave: function () { if (Prof.from === 'main') Sec.back(); else Users.show(); },
  remove: function () {
    var a = Prof.a;
    menu('Remove ' + a.name + ' with all favourites?', [{ label: 'Cancel' }, { label: 'Remove', fn: function () {
      Sfx.next = 'off'; var on = Api.acc && Api.acc.id === a.id; Accs.remove(a.id);
      if (!on && Accs.list().length) return Prof.leave();
      var n = Accs.list()[0]; Sec.reset(); if (n) { Api.use(n); return Users.open('start'); }
      Api.acc = null; Api.reset(); Login.open();
    } }]);
  },
  act: function () {
    var i = Prof.i, a = Prof.a;
    if (i === 0) $('pname').focus(); else if (i === 1) Faces.open(a, Prof.show); else if (i === 2) Login.open(a); else if (i === 3) Prof.leave(); else Prof.remove();
  },
  key: function (k) {
    var i = Prof.i;
    if (k === 'back') return Prof.leave(); if (k === 'ok') return Prof.act();
    if (k === 'up') i = i > 2 ? 2 : Math.max(0, i - 1); else if (k === 'down') i = Math.min(3, i + 1) > 3 || i === 4 ? i : Math.min(3, i + 1);
    else if (k === 'right' && i === 3) i = 4; else if (k === 'left' && i === 4) i = 3;
    Prof.foc(i);
  }
};
[1, 2, 3, 4].forEach(function (i) { $('p' + i).onclick = function () { Prof.foc(i); Prof.act(); }; });

/* ---------- choose a picture: the same titles as the themes ---------- */
var Faces = {
  open: function (a, done) {
    Faces.done = done; $('ftitle').textContent = 'Choose a picture for ' + a.name; show('faces');
    var g = themeGroups(), d = Faces.d = new Drops($('flist'), g.reverse(), {
      cur: function () { return a.pic || ''; }, word: ' pictures', rowH: 236, cols: 7, zone: function () { hint('OK', d.inn ? 'Use this picture' : 'Open or close', 'CH', 'Page'); },
      card: function (o) { return add(el('fc' + (o.t[0] === a.pic ? ' use' : '')), face(o.t, a.name), el('nm', o.t[1])); },
      item: function (t) { return { t: t, fn: function () { Accs.pic(a, t[0]); done(); Sfx.next = 'done'; } }; }
    });
    d.active = d.inn = true; d.draw(); d.o.zone();
  },
  key: function (k) {
    var d = Faces.d;
    if (k === 'back') return Faces.done(); if (k === 'ok') return d.cur().fn();
    if (k === 'up') d.move(0, -1); else if (k === 'down') d.move(0, 1); else if (k === 'left') d.move(-1, 0); else if (k === 'right') d.move(1, 0);
    else if (k === 'chup') d.page(-1); else if (k === 'chdown') d.page(1);
    d.o.zone();
  }
};

/* ---------- a picture of your own, cut out of a film or series ---------- */
var Crop = {
  ask: function (it, bg) {
    var po = /^https?:/i.test(it.icon || '') ? Pics.small(it.icon, 'w780') : '', id = Detail.item;
    function go(u) {
      toast('Loading the picture…');
      Photo.image(u, function (i, o) {
        if (screen_ !== 'detail' || Detail.item !== id) { if (o) URL.revokeObjectURL(o); return; }
        if (!i || !i.width) { Sfx.play('no'); return toast('Could not load the picture'); }
        $('toast').style.display = 'none'; Crop.open(it, i, o);
      });
    }
    if (bg) bg = Photo.url(bg);
    if (!bg || !po) return go(bg || po);
    menu('Which picture?', [{ label: 'Background', fn: function () { go(bg); } }, { label: 'Poster', fn: function () { go(po); } }]);
  },
  open: function (it, i, o) {
    var s = Math.min(1360 / i.width, 800 / i.height), w = Math.round(i.width * s), h = Math.round(i.height * s), st = $('cstage').style;
    Crop.it = it; Crop.img = i; Crop.o = o; Crop.s = s; Crop.m = Math.min(i.width, i.height);
    Crop.d = Crop.m * 0.5; Crop.x = i.width / 2; Crop.y = i.height * 0.35;
    $('ctitle').textContent = 'Move the circle to your picture, ' + Api.acc.name;
    st.width = w + 'px'; st.height = h + 'px'; st.left = 96 + (1360 - w) / 2 + 'px'; st.top = 150 + (800 - h) / 2 + 'px'; $('cimg').src = o;
    $('cprev').innerHTML = ''; Crop.p = el('av'); Crop.p.style.backgroundImage = 'url("' + o + '")'; add($('cprev'), Crop.p, el('nm ell', Api.acc.name));
    show('crop'); hint('◀ ▲ ▼ ▶', 'Move', 'CH', 'Size', 'OK', 'Save', 'Back', 'Cancel'); Crop.draw();
  },
  draw: function () {
    var i = Crop.img, r = Crop.d / 2, s = Crop.s, c = $('cring').style, k = 270 / Crop.d;
    Crop.x = Math.max(r, Math.min(i.width - r, Crop.x)); Crop.y = Math.max(r, Math.min(i.height - r, Crop.y));
    c.width = c.height = Crop.d * s + 'px'; c.left = (Crop.x - r) * s + 'px'; c.top = (Crop.y - r) * s + 'px';
    Crop.p.style.backgroundSize = i.width * k + 'px ' + i.height * k + 'px'; Crop.p.style.backgroundPosition = -(Crop.x - r) * k + 'px ' + -(Crop.y - r) * k + 'px';
  },
  leave: function () { URL.revokeObjectURL(Crop.o); $('cimg').removeAttribute('src'); Crop.img = null; Detail.show(); },
  save: function () {
    var c = document.createElement('canvas'), r = Crop.d / 2, a = Accs.find(Api.acc.id), id = 'own-' + Date.now() + Math.floor(Math.random() * 1000), d; c.width = c.height = 400;
    try { c.getContext('2d').drawImage(Crop.img, Crop.x - r, Crop.y - r, Crop.d, Crop.d, 0, 0, 400, 400); d = c.toDataURL('image/jpeg', 0.88); } catch (e) { Sfx.next = 'no'; return toast('Could not save the picture'); }
    DB.put('av|' + id, d); Accs.pic(a, id, Crop.it.name); Api.acc = a;
    Crop.leave(); Sfx.next = 'done'; toast('This is your new picture');
  },
  key: function (k) {
    if (k === 'back') return Crop.leave(); if (k === 'ok') return Crop.save();
    var x = Crop.x, y = Crop.y, d = Crop.d, q = d * 0.07;
    if (k === 'left') Crop.x -= q; else if (k === 'right') Crop.x += q; else if (k === 'up') Crop.y -= q; else if (k === 'down') Crop.y += q;
    else if (k === 'chup') Crop.d = Math.min(Crop.m, d * 1.12); else if (k === 'chdown') Crop.d = Math.max(Crop.m * 0.12, d / 1.12); else return;
    Crop.draw(); if (x !== Crop.x || y !== Crop.y || d !== Crop.d) Sfx.next = { chup: 'up', chdown: 'down' }[k] || k;
  }
};
