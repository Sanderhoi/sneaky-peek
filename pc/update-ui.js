/* Only in the PC version: "Update" at the top of Settings, but only when there is a newer version. One press downloads and installs it. */
(function () {
  var s = null, row = { id: 'up', name: 'Update', ic: 'sync', fn: show_ }, here = false;
  function label() { return s.st === 'get' ? 'Downloading Sneaky Peek ' + s.v : s.st === 'ready' ? 'Install Sneaky Peek ' + s.v : s.st === 'bad' ? 'Download failed. Try again' : 'Update to Sneaky Peek ' + s.v; }
  function val() { return s.st === 'get' ? s.pct + '%' : s.st === 'ready' ? 'Restarts the app' : Math.round(s.size / 1e6) + ' MB'; }
  function show_(i) { setRows([{ name: label(), val: val(), fn: press }], i); }
  function press() { if (s.st === 'ready') PC.update('run'); else if (s.st !== 'get') PC.update('get'); }
  function seen() { return screen_ === 'main' && Sec.k === 'set' && !P.on; }
  PC.onUpdate(function (x) {
    if (!x) return; var was = s && s.st; s = x;
    if (!here) { here = true; SETTINGS.unshift(row); if (seen()) { Sec.cats.set(SETTINGS, Sec.cats.i + 1); Sec.cats.focus(Sec.zone === 'cats'); } }
    if (seen() && Sec.shown === row) again();
    if (x.st === was) return;
    /* Never closes the app while you are doing something else. */
    if (x.st === 'ready') { if (seen() && Sec.shown === row && !Modal.on) { toast('Installing. The app will open again by itself.'); setTimeout(function () { PC.update('run'); }, 1500); } else toast('The update is ready. Install it in Settings.'); }
    if (x.st === 'bad') toast('The update could not be downloaded.');
  });
  PC.update('state');
})();
