/* Sneaky Purr comes alive. purr.png holds every movement, all drawn with the parts of the one model of the cat.
   One small canvas is redrawn per picture, and nothing runs when the cat is not on the screen. */
var PURR = {
  walk: [0, 16], sit: [16, 18], blink: [34, 3], down: [37, 8], turn: [45, 5], nap: [50, 6],
  sleep: [56, 12], paw: [68, 7], lick: [75, 22], towash: [97, 5], wash: [102, 20], up: [122, 7],
  wave: [129, 14], look: [143, 24], stretch: [167, 24], crouch: [191, 13], air: [204, 12], land: [216, 12]
};

/* Per picture, six numbers: where it is in purr.png (x, y, width, height) and where it goes in the canvas (x, y) */
var PURR_AT = [
  0,1550,147,104,26,50, 149,1550,147,104,27,49, 157,1442,146,106,29,47, 305,1442,143,106,31,47, 883,1442,140,106,33,47, 1036,1331,136,108,35,48, 866,1550,135,104,36,49, 0,1656,134,103,37,50,
  728,1550,136,104,37,50, 588,1550,138,104,36,49, 1025,1442,140,106,35,47, 595,1442,142,106,32,47, 450,1442,143,106,30,47, 749,1331,143,108,28,48, 298,1550,145,104,26,49, 1395,1550,145,103,26,50,
  419,141,115,120,38,36, 536,141,115,120,38,36, 653,141,115,120,38,36, 1238,141,114,120,39,36, 915,0,113,121,40,35, 1145,0,112,121,41,35, 0,264,110,120,43,36, 224,264,109,120,44,36,
  446,264,108,120,45,36, 556,264,108,120,45,36, 222,628,108,119,45,37, 332,628,108,119,45,37, 1131,507,109,119,44,37, 795,507,110,119,43,37, 115,507,112,119,41,37, 1048,386,113,119,40,37,
  468,386,114,119,39,37, 776,264,115,119,38,37, 770,141,115,120,38,36, 112,264,110,120,43,36, 1242,507,109,119,44,37, 119,1761,149,98,26,55, 659,1862,157,89,22,64, 0,1961,162,81,19,71,
  716,1656,127,101,31,54, 113,869,118,115,36,40, 453,0,111,125,40,31, 683,0,114,121,38,35, 887,141,115,120,38,36, 563,1761,123,98,48,57, 406,1862,106,94,61,61, 0,1862,93,97,68,58,
  1003,1550,83,104,69,52, 1286,1656,86,100,61,55, 0,987,118,114,36,41, 436,1218,121,111,35,45, 0,1761,117,99,43,57, 1132,1862,121,84,44,72, 1195,2044,127,72,43,84, 1465,1961,122,77,46,80,
  0,2044,122,77,46,80, 674,1961,122,79,46,78, 798,1961,122,79,46,78, 922,1961,122,79,46,78, 1046,1961,122,79,46,78, 1170,1961,122,79,46,78, 124,2044,122,77,46,80, 248,2044,123,76,46,81,
  498,2044,123,75,46,82, 623,2044,123,75,46,82, 748,2044,123,75,46,82, 373,2044,123,76,46,81, 1347,628,115,118,38,37, 1464,628,115,118,38,37, 1444,749,116,116,38,39, 1087,749,117,116,38,39,
  473,869,117,115,38,40, 120,987,118,114,38,41, 240,987,118,114,38,41, 360,987,118,114,38,41, 233,869,118,115,38,40, 1206,749,117,116,38,39, 575,749,117,117,38,38, 0,749,115,118,39,37,
  584,386,114,119,40,36, 1354,141,112,120,41,35, 1468,141,111,120,42,35, 343,507,111,119,43,36, 694,749,111,117,44,38, 1183,869,111,115,45,40, 1310,987,111,114,45,41, 1423,987,111,114,45,41,
  1409,869,110,115,45,40, 1296,869,111,115,44,40, 0,869,111,116,43,39, 351,749,112,118,42,37, 229,507,112,119,41,36, 1163,386,113,119,40,36, 117,749,115,118,39,37, 1325,749,117,116,38,39,
  353,869,118,115,38,40, 480,987,118,114,38,41, 600,987,117,114,38,41, 719,987,117,114,38,41, 592,869,117,115,38,40, 711,869,116,115,38,40, 829,869,116,115,38,40, 947,869,116,115,38,40,
  838,987,117,114,38,41, 957,987,116,114,39,41, 0,1103,116,113,40,42, 118,1103,115,113,41,42, 784,1103,114,112,42,43, 900,1103,114,112,43,43, 1016,1103,113,112,44,43, 559,1218,112,111,45,44,
  673,1218,112,111,45,44, 787,1218,112,111,45,44, 1361,1103,112,112,45,43, 1131,1103,113,112,44,43, 1246,1103,113,112,43,43, 352,1103,114,113,42,42, 235,1103,115,113,41,42, 1193,987,115,114,40,41,
  1075,987,116,114,39,41, 1065,869,116,115,38,40, 893,264,115,119,38,36, 1010,264,115,119,38,36, 1127,264,115,119,38,36, 1244,264,115,119,38,36, 1361,264,115,119,38,36, 1478,264,115,119,38,36,
  0,386,115,119,38,36, 117,386,115,119,38,36, 234,386,115,119,38,36, 700,386,114,119,39,36, 1278,386,113,119,40,36, 456,507,111,119,42,36, 907,507,110,119,43,36, 442,628,108,119,45,36,
  552,628,108,119,45,36, 1102,628,107,119,45,36, 662,628,108,119,44,36, 1353,507,109,119,43,36, 569,507,111,119,41,36, 1393,386,113,119,39,36, 816,386,114,119,38,36, 1004,141,115,120,38,36,
  351,386,115,119,38,37, 566,0,115,121,38,35, 799,0,114,121,38,35, 1030,0,113,121,39,35, 1259,0,112,121,40,35, 1373,0,111,121,41,35, 1486,0,111,121,42,35, 0,141,110,121,43,35,
  335,264,109,120,44,36, 1464,507,109,119,44,37, 465,749,108,118,45,38, 772,628,108,119,45,37, 666,264,108,120,45,36, 882,628,108,119,45,37, 0,628,109,119,44,37, 992,628,108,119,44,37,
  111,628,109,119,43,37, 1019,507,110,119,42,37, 682,507,111,119,41,37, 0,507,113,119,40,37, 932,386,114,119,39,37, 234,749,115,118,38,38, 1121,141,115,120,38,36, 428,1656,144,101,29,52,
  835,1761,144,97,31,56, 514,1862,143,93,33,60, 1419,1761,142,97,35,56, 420,1761,141,98,36,55, 1143,1656,141,100,37,53, 445,1550,141,104,38,51, 894,1331,140,108,40,48, 1045,1218,141,110,40,47,
  901,1218,142,110,39,47, 146,1218,143,111,38,46, 0,1218,144,111,38,46, 638,1103,144,112,39,45, 291,1218,143,111,40,45, 160,1331,145,109,37,47, 1243,1550,150,103,31,52, 95,1862,155,95,24,58,
  1309,1442,156,104,20,50, 590,1331,157,108,18,46, 0,1442,155,106,20,48, 845,1656,149,100,25,53, 981,1761,144,97,29,56, 1127,1761,144,97,29,56, 996,1656,145,100,28,53, 739,1442,142,106,30,47,
  307,1331,140,109,32,44, 1188,1218,139,110,33,43, 1174,1331,140,107,32,46, 281,1656,145,101,27,52, 252,1862,152,94,20,59, 818,1862,159,86,13,67, 1255,1862,164,82,8,72, 1421,1862,165,81,6,74,
  332,1961,169,79,2,75, 503,1961,169,79,2,76, 164,1961,166,80,5,76, 1294,1961,169,78,2,77, 0,1331,158,109,5,45, 0,0,143,139,12,17, 145,0,147,138,10,18, 294,0,157,129,7,24,
  112,141,166,120,6,31, 468,1103,168,112,8,37, 1329,1218,168,109,10,39, 1316,1331,163,106,16,42, 1088,1550,153,103,29,48, 807,749,141,116,42,38, 280,141,137,120,46,36, 270,1761,148,98,38,57,
  1033,2044,160,72,28,81, 873,2044,158,73,28,80, 979,1862,151,86,30,67, 1167,1442,140,105,34,48, 1211,628,134,118,36,35, 950,749,135,116,36,37, 449,1331,139,109,33,44, 136,1656,143,102,30,51,
  688,1761,145,97,29,56, 1273,1761,144,97,30,56, 1374,1656,142,99,32,54, 574,1656,140,101,33,52
];

/* One cat on one place. next() is called when there is nothing left to do and puts new steps in the queue.
   A step: a = movement, fps, n = times, back = backwards, to = walk or jump to this x, end = what to do afterwards */
function Actor(box, next) {
  var A = this;
  A.g = el('pf', undefined, 'canvas'); A.g.width = 208; A.g.height = 236; A.c = A.g.getContext('2d'); A.zz = add(el('zz'), el('', 'z', 'i'), el('', 'z', 'i'), el('', 'z', 'i'));
  A.d = add(el('purr'), A.g, A.zz); add(box, A.d);
  Actor.sheet(function () { var i = A.i_; A.k_ = ''; A.draw(i); });
  A.next = next; A.q = []; A.s = null; A.on = false; A.x = 0; A.y = 0; A.dir = 1; A.hide = 0; A.pose = 'sit';
  A.run = function () { A.tick(); };
  A.draw(PURR.sit[0]);
}
/* All pictures of the cat, unpacked beside the app when the TV can do that, so nothing stands still. */
Actor.sheet = function (cb) {
  if (Actor.img) return cb(); if (Actor.w) return Actor.w.push(cb); Actor.w = [cb];
  function done(i) { if (Actor.img) return; Actor.img = i; Actor.w.forEach(function (f) { f(); }); Actor.w = null; }
  function plain() { var i = Cat.img('purr.png'); i.onload = function () { done(i); }; }
  if (!window.createImageBitmap) return plain();
  try {
    var x = new XMLHttpRequest(); x.open('GET', 'purr.png'); x.responseType = 'blob'; x.onerror = plain;
    x.onload = function () { try { createImageBitmap(x.response).then(done, plain); } catch (e) { plain(); } }; x.send();
  } catch (e) { plain(); }
};
Actor.prototype = {
  start: function () { if (this.on) return; this.on = true; this.s = null; this.d.classList.add('go'); this.tick(); },
  stop: function () { this.on = false; this.q = []; this.s = null; clearTimeout(this.t); cancelAnimationFrame(this.r || 0); this.d.classList.remove('go'); this.zz.classList.remove('on'); },
  draw: function (i) {
    var cut = Math.round(this.cut || 154), k = i + '/' + this.hide + '/' + cut, o = i * 6, R = PURR_AT, c = this.c; if (this.k_ === k) return; this.k_ = k; this.i_ = i;
    c.clearRect(0, 0, 208, 236); if (Actor.img) c.drawImage(Actor.img, R[o], R[o + 1], R[o + 2], R[o + 3], R[o + 4], R[o + 5] + Math.round(this.hide), R[o + 2], R[o + 3]);
    if (cut < 236) c.clearRect(0, cut, 208, 236 - cut);
  },
  put: function (glide) {
    var t = 'translate(' + (Math.round(this.x * 2) / 2 - 104) + 'px,' + (Math.round(this.y * 2) / 2 - 150) + 'px)', c = glide ? 'transform .14s ease-out' : 'none';
    if (this.c_ !== c) { this.c_ = c; this.d.style.transition = c; }
    if (this.t_ !== t) { this.t_ = t; this.d.style.transform = t; }
  },
  flip: function () { this.dir = -this.dir; this.g.style.transform = this.dir < 0 ? 'scaleX(-1)' : 'none'; },
  add: function (a, fps, o) { var s = o || {}; s.a = a; s.fps = fps; this.q.push(s); return this; },
  tick: function () {
    var A = this, now = Date.now(), s = A.s, m, n, i, p, done; if (!A.on) return;
    if (!s) {
      if (!A.q.length) A.next(A);
      s = A.s = A.q.shift(); if (!s) { A.t = setTimeout(A.run, 1000); return; }
      s.t = now; s.x = A.x; s.y = A.y; s.n = s.n || 1; if (s.begin) s.begin();
      if (s.to !== undefined) s.ms = s.a === 'walk' ? Math.abs(s.to - A.x) / 73 * 1000 : s.ms;
    }
    m = PURR[s.a]; n = m[1];
    if (s.to !== undefined || s.rise) {
      p = s.ms ? Math.min(1, (now - s.t) / s.ms) : 1; done = p >= 1;
      if (s.rise) A.hide = s.rise[0] + (s.rise[1] - s.rise[0]) * (1 - (1 - p) * (1 - p));
      if (s.to !== undefined) A.x = s.x + (s.to - s.x) * p;
      if (s.high) A.y = s.y + (s.toY - s.y) * p - s.high * 4 * p * (1 - p);
      i = s.a === 'air' ? Math.min(n - 1, Math.floor(p * n)) : Math.floor((now - s.t) * s.fps / 1000) % n;
      /* jumping out from behind a block: what is still behind its edge stays hidden */
      A.cut = s.rise && s.high ? 154 + s.toY - A.y : 0; A.draw(m[0] + i); A.put(false);
    } else {
      i = Math.floor((now - s.t) * s.fps / 1000); done = i >= n * s.n;
      if (!done) {
        i = i % n; if (s.back) i = n - 1 - i;
        if (s.a === 'sit') { if (i % 6 === 0) A.wink = Math.random() < 0.09; if (A.wink && i % 6 < 2) { m = PURR.blink; i = Math.floor(i / 6); } }
        A.draw(m[0] + i); A.put(true);
      }
    }
    if (done) A.cut = 0;
    if (done || (s.until && s.until())) { A.s = null; if (s.end) s.end(); return A.tick(); }
    if (s.to !== undefined || s.rise) A.r = requestAnimationFrame(A.run); else A.t = setTimeout(A.run, 1000 / s.fps);
  },
  /* ---- what the cat can do; all of it starts and ends sitting, unless it says so ---- */
  sit: function (n) { return this.add('sit', 12, { n: n || 1 }); },
  look: function () { return this.add('look', 11); },
  lick: function (n) { return this.add('paw', 24).add('lick', 24, { n: Math.ceil(n / 2) }).add('paw', 24, { back: true }); },
  wash: function (n) { return this.add('paw', 24).add('lick', 24).add('towash', 20).add('wash', 22, { n: n }).add('towash', 20, { back: true }).add('lick', 24).add('paw', 24, { back: true }); },
  wave: function (n) { return this.add('up', 24).add('wave', 24, { n: n }).add('up', 24, { back: true }); },
  sleep: function (n, until) {
    var z = this.zz.classList;
    return this.add('nap', 9).add('sleep', 6.5, { n: n, until: until, begin: function () { z.add('on'); }, end: function () { z.remove('on'); } }).add('nap', 10, { back: true });
  },
  /* standing up and going somewhere */
  stand: function () { var A = this; if (A.pose === 'stand') return A; A.pose = 'stand'; return A.add('down', 20, { back: true }); },
  down: function () { this.pose = 'sit'; return this.add('down', 20); },
  stretch: function () { return this.add('stretch', 12.6); },
  face: function (dir) {
    var A = this; if ((A.dir_ || A.dir) === dir) return A; A.dir_ = dir;
    return A.add('turn', 18, { end: function () { A.flip(); } }).add('turn', 18, { back: true });
  },
  walk: function (to, from) { return this.face(to < from ? -1 : 1).add('walk', 26.7, { to: to }); },
  jump: function (to, y, high) { return this.add('crouch', 25).add('air', 0, { to: to, toY: y, high: high || 62, ms: 580 }).add('land', 25); }
};

/* ---------- on the home screen: along the top of the three blocks ---------- */
var Purr = {
  a: null, col: -1, room: [], goal: -1, naps: 0,
  on: function () { return !!Store.get('purr', 1); },
  /* Where the cat may walk: per block from x to x, and how high. The clock and the buttons stay free. */
  measure: function () {
    var t = $('htiles').children, c = $('hclock'), d = $('hdate'), top = t[0].offsetTop, lo = 0, hi = 1920;
    if (top - 130 < 170) { lo = Math.max(c.offsetLeft + c.offsetWidth, d.offsetLeft + d.offsetWidth) + 90; hi = $('htop').offsetLeft - 90; }
    Purr.room = [0, 1, 2].map(function (i) {
      var l = t[i].offsetLeft, a = Math.max(l + 66, lo), b = Math.min(l + t[i].offsetWidth - 66, hi);
      return { a: a, b: b, ok: b - a > 40, top: top, up: t[i].offsetHeight * 0.0225 };
    });
    Purr.level();
  },
  level: function () { Purr.room.forEach(function (r, i) { r.y = r.top - (Home.r === 1 && Home.c === i ? r.up : 0); }); },
  home: function () {
    if (!Purr.on()) { if (Purr.a) { Purr.a.stop(); Purr.a.d.style.display = 'none'; } Purr.col = -1; return; }
    if (!Purr.a) Purr.a = new Actor($('home'), Purr.next);
    Purr.measure(); var A = Purr.a, r = Purr.room[Purr.col]; A.stop(); clearTimeout(Purr.w); A.draw(PURR.sit[0]); A.d.style.display = 'none';
    /* Coming back: the cat is still where it was. The first time it peeks over a block after a moment. */
    if (r && r.ok) { A.x = Math.min(r.b, Math.max(r.a, A.x)); A.y = r.y; A.hide = 0; A.pose = 'sit'; A.dir_ = A.dir; A.c_ = ''; A.put(false); A.d.style.display = ''; Purr.w = setTimeout(Purr.go, 300); }
    else { Purr.col = -1; Purr.w = setTimeout(Purr.go, 1800); }
  },
  busy: function () { return screen_ !== 'home' || Modal.on || document.hidden; },
  go: function () {
    if (Purr.busy() || !Purr.on() || !Purr.a) return; var A = Purr.a, R = Purr.room, l, i, r;
    if (Purr.col < 0) {
      l = [0, 1, 2].filter(function (k) { return R[k].ok; }); if (!l.length) return;
      i = Purr.col = l[Math.floor(Math.random() * l.length)]; r = R[i]; A.x = r.a + (r.b - r.a) * (0.25 + Math.random() * 0.5); A.y = r.y;
      if ((A.x > 960) === (A.dir > 0)) A.flip(); A.dir_ = A.dir; A.hide = 156; A.c_ = ''; A.put(false); A.d.style.display = '';
      A.q = []; A.pose = 'stand';
      A.add('sit', 12, { rise: [156, 64], ms: 420 }).add('look', 11).add('sit', 12, { rise: [64, 156], ms: 220 }).add('sit', 12, { rise: [156, 156], ms: 700 });
      A.add('sit', 12, { rise: [156, 60], ms: 160 });
      A.add('air', 0, { rise: [60, 0], to: Math.min(r.b, Math.max(r.a, A.x + A.dir * 46)), toY: r.y, high: 74, ms: 460 }).add('land', 25);
    }
    A.start();
  },
  halt: function () { if (Purr.a) { clearTimeout(Purr.w); Purr.a.stop(); } },
  /* A block gets bigger when it is chosen, so the cat goes up a little with it. It also comes and has a look at what you chose. */
  foc: function () {
    Purr.goal = Home.r > 0 ? Home.c : -1; if (!Purr.a || Purr.col < 0) return; Purr.level(); var A = Purr.a, r = Purr.room[Purr.col], s = A.s;
    if (r && !(s && s.high)) { A.y = r.y; A.put(true); }
  },
  to: function (i) { /* to a block next to this one, with a jump over the gap */
    var A = Purr.a, r = Purr.room[Purr.col], n = Purr.room[i], right = i > Purr.col, from = right ? r.b : r.a, land = right ? n.a : n.b;
    if (Math.abs(land - from) > 190) return false;
    A.stand().walk(from, A.x); A.jump(land, n.y);
    A.q[A.q.length - 2].end = function () { Purr.col = i; A.y = n.y; };
    return land;
  },
  next: function (A) {
    if (Purr.busy()) return Purr.halt();
    var R = Purr.room, r = R[Purr.col], x, g = Purr.goal, p = Math.random(), quiet = Date.now() - lastKey, i, y; if (!r) return Purr.halt();
    if (g >= 0 && g !== Purr.col && R[g].ok && quiet > 1200) {
      i = Purr.col + (g > Purr.col ? 1 : -1);
      if (R[i].ok) { y = Purr.to(i); if (y !== false) { x = R[i].a + (R[i].b - R[i].a) * (0.3 + Math.random() * 0.4); if (i === g) { A.walk(x, y).down().look(); } return; } }
    }
    if (A.pose === 'stand') { x = r.a + (r.b - r.a) * Math.random(); if (Math.abs(x - A.x) > 40) A.walk(x, A.x); A.down().sit(2); return; }
    if (quiet > 45000 && p < 0.45) return A.sleep(16, function () { return Date.now() - lastKey < 400; }).sit().stand().stretch().down();
    if (p < 0.22) A.lick(5).sit(); else if (p < 0.44) A.wash(3).sit(2); else if (p < 0.56) A.look().sit();
    else if (p < 0.76) { x = r.a + (r.b - r.a) * Math.random(); A.stand(); if (p < 0.62) A.stretch(); if (Math.abs(x - A.x) > 40) A.walk(x, A.x); A.down().sit(2); }
    else A.sit(3);
  },
  /* ---- sitting on an edge: waving at the question whether to close, washing during a pause ---- */
  edge: {},
  seat: function (id, on) {
    if (id === 'mcat' && Purr.a) Purr.a.d.style.visibility = on ? 'hidden' : '';
    var A = Purr.edge[id]; if (!A) { if (!on) return; A = Purr.edge[id] = new Actor($(id), id === 'mcat' ? Purr.bye : Purr.wait); A.x = 80; A.y = 150; A.put(false); A.flip(); }
    if (on && A.on) return; A.stop(); A.n = 0; A.draw(PURR.sit[0]); if (on && Purr.on()) A.start();
  },
  bye: function (A) { if (A.n++ % 4 === 0) A.wave(3).sit(); else if (A.n % 4 === 3) A.look(); else A.sit(2); },
  wait: function (A) {
    var n = A.n++; if (n > 7) return A.sleep(60).sit(2);
    if (n % 3 === 0) A.sit(1).lick(5); else if (n % 3 === 1) A.sit(2).wash(3); else A.sit(2).look();
  }
};
document.addEventListener('visibilitychange', function () { if (document.hidden) Purr.halt(); else if (screen_ === 'home') Purr.home(); });
