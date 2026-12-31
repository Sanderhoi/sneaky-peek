/* Only in the PC version: "Update" on the home screen and at the top of Settings, but only when there is a newer version. One press downloads and installs it. */
(function () {
  var s = null, row = { id: 'up', name: 'Update', ic: 'sync', fn: show_ }, here = false;
  function label() { return s.st === 'get' ? 'Downloading Sneaky Peek ' + s.v : s.st === 'ready' ? 'Install Sneaky Peek ' + s.v : s.st === 'bad' ? 'Download failed. Try again' : 'Update to Sneaky Peek ' + s.v; }
  function val() { return s.st === 'get' ? s.pct + '%' : s.st === 'ready' ? 'Restarts the app' : Math.round(s.size / 1e6) + ' MB'; }
  function show_(i) { setRows([{ name: label(), val: val(), fn: press }], i); }
  function press() { if (s.st === 'ready') PC.update('run'); else if (s.st !== 'get') PC.update('get'); }
  function seen() { return screen_ === 'main' && Sec.k === 'set' && !P.on; }
  /* The button on the home screen, to the left of your picture. It joins the first row, so the arrow keys find it too. */
  var pill = null, tx, mine = false;
  function word() { return s.st === 'get' ? 'Updating ' + s.pct + '%' : s.st === 'ready' ? 'Install update' : s.st === 'bad' ? 'Try update again' : 'Update'; }
  function home() { return screen_ === 'home' && !P.on && !Modal.on; }
  function go() { mine = true; press(); }
  function put() {
    if (!s) return; var top = $('htop'), R = Home.rows;
    if (!top.firstChild) return; if (pill && pill.parentNode === top) { tx.textContent = word(); return; }
    pill = add(el('pill up'), icon('sync'), tx = el('tx', word(), 'span')); top.insertBefore(pill, top.firstChild);
    R[0].unshift({ d: pill, fn: go }); R[0].forEach(function (b, c) { b.d.onclick = function () { Home.r = 0; Home.c = c; Home.foc(); b.fn(); }; });
    if (Home.r === 0) { Home.c++; Home.foc(); }
  }
  var open = Home.open; Home.open = function () { var up = s && Home.r === 0 && Home.rows[0].length === 3, c = Home.c; if (up) Home.c = Math.max(0, c - 1); open(); put(); if (up && !c) { Home.c = 0; Home.foc(); } };
  /* Up from the blocks goes to the same buttons as without an update */
  var key = Home.key; Home.key = function (k) { var r = Home.r; key(k); if (k === 'up' && r === 1 && Home.r === 0 && Home.rows[0].length === 3) { Home.c++; Home.foc(); } };
  PC.onUpdate(function (x) {
    if (!x) return; var was = s && s.st; s = x;
    if (!here) { here = true; SETTINGS.unshift(row); if (seen()) { Sec.cats.set(SETTINGS, Sec.cats.i + 1); Sec.cats.focus(Sec.zone === 'cats'); } }
    if (seen() && Sec.shown === row) again();
    put();
    if (x.st === was) return;
    /* Never closes the app while you are doing something else. */
    if (x.st === 'ready') { if (seen() && Sec.shown === row && !Modal.on || mine && home()) { toast('Installing. The app will open again by itself.'); setTimeout(function () { PC.update('run'); }, 1500); } else toast('The update is ready. Install it on the home screen.'); }
    if (x.st === 'bad') mine = false;
    if (x.st === 'bad') toast('The update could not be downloaded.');
  });
  PC.update('state');
})();
