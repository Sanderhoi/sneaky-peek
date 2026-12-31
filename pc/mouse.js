/* Only in the PC version, after the rest: mouse, extra keys, volume and full screen. */
(function () {
  /* Since 2.2.1 the slider is the one in the mixer of Windows, that counts differently. Changed once, so it sounds as loud as before. */
  var first = !!Store.get('volw', 0);
  if (!first) { Store.set('vol', Math.round(100 * Math.pow(Store.get('vol', 100) / 100, 3)) || (Store.get('vol', 100) ? 1 : 0)); Store.set('volw', 1); }
  function vol(d) {
    var v = Store.get('vol', 100), m = Store.get('mute', 0); if (d === 'mute') { m = m ? 0 : 1; Store.set('mute', m); } else if (d) { v = Math.max(0, Math.min(100, v + d)); Store.set('vol', v); Store.set('mute', m = 0); }
    PC.av('volume', v, m, first); first = false; level(m ? 0 : v); if (d) toast(m ? 'Sound off' : 'Volume ' + v + '%');
  }
  /* The volume slider at the top right of the buttons: click or drag; the speaker switches the sound off and on. */
  var vb = el('vol'), sp = icon('sound', 'vi'), tr = el('vt'), fl = el('vf'), pc = el('vp'), drag = false; add(vb, sp, add(tr, fl), pc); $('osd').appendChild(vb);
  function level(v) { fl.style.width = v + '%'; pc.textContent = v ? v + '%' : 'Off'; vb.classList.toggle('off', !v); }
  function slide(e) { var r = tr.getBoundingClientRect(), v = Math.round(Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * 100); if (v !== Store.get('vol', 100) || Store.get('mute', 0)) { Store.set('vol', v); Store.set('mute', 0); vol(0); } }
  sp.onclick = function () { vol('mute'); };
  tr.addEventListener('mousedown', function (e) { if (e.button) return; e.preventDefault(); drag = true; slide(e); });
  document.addEventListener('mousemove', function (e) { if (!drag) return; if (!(e.buttons & 1)) { drag = false; return; } slide(e); P.osd(true); });
  /* Letting go beside the slider must not count as a click on the film. */
  document.addEventListener('mouseup', function () { if (!drag) return; drag = false; dragged = Date.now(); });
  var dragged = 0;
  PC.on(function (what, x) { if (what !== 'volume' || drag) return; Store.set('vol', x.v); Store.set('mute', x.m ? 1 : 0); level(x.m ? 0 : x.v); });
  vol(0);

  /* Every typeface sits a little higher or lower on its line. --mid puts the capitals exactly in the middle of a button. */
  var cx = document.createElement('canvas').getContext('2d');
  function mid() {
    cx.font = '600 100px ' + getComputedStyle(document.body).fontFamily; var m = cx.measureText('H');
    document.documentElement.style.setProperty('--mid', (m.actualBoundingBoxAscent - m.fontBoundingBoxAscent + m.fontBoundingBoxDescent) / 200 + 'em');
  }
  var ap = Theme.apply; Theme.apply = function () { var r = ap.apply(Theme, arguments); mid(); return r; }; document.fonts.addEventListener('loadingdone', mid); mid();

  /* A back button for the mouse */
  var hint0 = hint, back = el('', '‹  Back', 'i'); back.className = 'pcb'; back.onclick = function (e) { e.stopPropagation(); route('back'); };
  hint = function () {
    var a = [], i, N = { OK: 'Enter', 'Hold OK': 'Right click', CH: 'Page keys' }; for (i = 0; i < arguments.length; i += 2) if (arguments[i] !== 'Back') a.push(N[arguments[i]] || arguments[i], arguments[i + 1]);
    hint0.apply(null, a); var h = $('hint'), root = screen_ === 'home' || screen_ === 'intro' || screen_ === 'player' || (screen_ === 'users' && Users.from !== 'home' && !Users.ed) || (screen_ === 'acct' && Acct.mode === 'start');
    if (root) { if (back.parentNode === h) h.removeChild(back); } else { h.insertBefore(back, h.firstChild); h.style.display = 'block'; }
  };
  var pb = el('pcback', '‹'); pb.onclick = function (e) { e.stopPropagation(); P.close(); }; $('player').appendChild(pb);
  var btns = P.btns; P.btns = function () { return btns().concat([['Full screen', function () { PC.full(); }]]); };

  function over(id, t) { return $(id).contains(t); }
  function grid(v) { return v && v.grid !== undefined ? v.grid : v; }
  /* Which item of a list is under the mouse */
  function hit(v, t) { v = grid(v); if (v && v.nodes) for (var k in v.nodes) if (v.nodes[k].contains(t)) { v.i = +k; return true; } return false; }

  /* Right button = hold OK */
  document.addEventListener('contextmenu', function (e) {
    var t = e.target, i; e.preventDefault(); if (Modal.on || P.on || (t && t.tagName === 'INPUT')) return; lastKey = Date.now();
    if (screen_ === 'main' && hit(Sec.items, t)) { if (Sec.items.grid) Sec.items.inn = true; Sec.setZone('items'); Sfx.act('ok', function () { Sec.hold(false); }); }
    else if (screen_ === 'detail' && Detail.eps && hit(Detail.eps, t)) { Detail.zone = 'eps'; Detail.paint(); Detail.hold(); }
    else if (screen_ === 'detail' && over('dseasv', t)) { i = [].findIndex.call($('dseasv').children, function (c) { return c.contains(t); }); if (i >= 0) { Detail.zone = 'sea'; Detail.season(i); Detail.hold(); } }
    else if (screen_ === 'users') { i = Users.d.findIndex(function (d) { return d.contains(t); }); if (Accs.list()[i]) { Users.i = i; Users.b = false; Users.edit(); } }
    else if (screen_ === 'home') Home.rows[2].forEach(function (x, c) { if (x && x.d.contains(t)) { Home.r = 2; Home.c = c; Home.foc(); x.hold(); } });
  });
  document.addEventListener('mouseup', function (e) { if (e.button === 3) { e.preventDefault(); route('back'); } });

  /* Esc leaves what you see, in one go. With the remote, Back first hides the buttons or goes to the categories; with a mouse that looks as if nothing happens. */
  var pk = P.key; P.key = function (k) { if (k === 'back') P.close(); else pk(k); };
  var sk = Sec.key; Sec.key = function (k) { if (k === 'back' && Sec.zone !== 'cats') Sec.zone = 'cats'; sk(k); };
  document.addEventListener('keydown', function (e) {
    var a = document.activeElement; if (e.keyCode !== 27 || !a || a.tagName !== 'INPUT') return;
    e.preventDefault(); e.stopPropagation(); lastKey = Date.now(); a.blur(); if (a.id === 'q') { Sec.typed(true); Sec.setZone('cats'); Sfx.play('ok'); } else route('back');
  }, true);

  /* Wheel: through the list under the mouse; volume while watching */
  var sum = 0, st = 0;
  document.addEventListener('wheel', function (e) {
    var t = e.target, d, v = null; if (e.ctrlKey) return e.preventDefault(); if (Date.now() - st > 250) sum = 0; st = lastKey = Date.now(); sum += e.deltaMode ? e.deltaY * 40 : e.deltaY; if (Math.abs(sum) < 50) return; d = sum > 0 ? 1 : -1; sum = 0;
    if (Modal.on) return void Modal.l.move(0, d); if (P.on) return vol(-5 * d);
    if (screen_ === 'main') { if (over('rail', t)) { if (Sec.zone !== 'cats') Sec.setZone('cats'); v = Sec.cats; } else if (Sec.items && Sec.items.data.length) { if (Sec.zone !== 'items') Sec.setZone('items'); v = Sec.items; } }
    else if (screen_ === 'detail' && Detail.seasons.length) { if (Detail.zone !== 'eps') { Detail.zone = 'eps'; Detail.paint(); } v = Detail.eps; } else if (screen_ === 'faces') { Faces.d.move(0, d); return; }
    else if (screen_ === 'users') return route(d > 0 ? 'right' : 'left'); else if (screen_ === 'crop') return route(d > 0 ? 'chdown' : 'chup');
    if (v) v.move(0, d);
  }, { passive: false });

  /* While watching: moving shows the buttons, a click pauses, two clicks is full screen, a click on the bar jumps there. */
  var mx = 0, my = 0, ct = 0;
  document.addEventListener('mousemove', function (e) {
    if (Math.abs(e.screenX - mx) + Math.abs(e.screenY - my) < 4) return; mx = e.screenX; my = e.screenY; if (P.on && P.item && (!$('osd').classList.contains('on') || Date.now() - ct > 1000)) { ct = Date.now(); P.osd(true); }
  });
  var up = false, osd = P.osd; P.osd = function (on) { osd(on); $('player').classList.toggle('idle', !on); if (up !== !!on) { up = !!on; PC.av('lift', up); } };
  var one = 0; $('player').addEventListener('click', function (e) {
    if (e.target.id === 'obar' || e.target.id === 'ofill') {
      if (P.live() || !P.dur || !AV.ready) return; var r = $('obar').getBoundingClientRect(); P.seekN = 0; P.seekTo = P.dur * Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)); return P.seek(0);
    }
    if (Date.now() - dragged < 300 || e.composedPath().indexOf($('skip')) >= 0) return;
    if (e.composedPath().indexOf($('osd')) >= 0) return; /* also when the button was replaced meanwhile */ if (one) { clearTimeout(one); one = 0; return PC.full(); }
    one = setTimeout(function () { one = 0; if (!P.on) return; if (P.live()) P.osd(!$('osd').classList.contains('on')); else P.toggle(); }, 260);
  });

  document.addEventListener('keydown', function (e) {
    var a = document.activeElement; if (a && a.tagName === 'INPUT') return;
    var k = e.key, c = e.keyCode; if (k === 'f' || k === 'F') PC.full(); else if (P.on && k === ' ') P.toggle(); else if (k === 'm' || k === 'M') vol('mute'); else if (k === '+' || k === '=') vol(5); else if (k === '-') vol(-5);
    else if (P.on && c === 179) P.toggle(); else if (P.on && c === 178) P.close(); else if (P.on && c === 176) P.zap(1); else if (P.on && c === 177) P.zap(-1); else return; e.preventDefault();
  });
  PC.closing(function () { if (P.on) { P.save(); AV.close(); } Cloud.flush(PC.bye, 2500); });
})();
