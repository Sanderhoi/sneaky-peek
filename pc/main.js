/* Sneaky Peek for Windows. Two windows on top of each other: below, the normal window with the video in it (mpv);
   on top, without a frame and see-through, the same app as on the TV. */
const { app, BaseWindow, BrowserWindow, ipcMain, session, powerSaveBlocker, screen, Menu } = require('electron');
const path = require('path'), fs = require('fs'), url = require('url'), Mpv = require('./mpv'), Update = require('./update');
const TEST = !app.isPackaged && process.env.SNEAKY_TEST;
/* On Windows all sound comes from mpv, so that the volume mixer shows one slider for the whole app. */
const LUA = process.platform === 'win32' ? path.join(process.resourcesPath, 'mpv', 'geluid.lua') : TEST && process.env.SNEAKY_LUA || '';
if (process.env.SNEAKY_DATA && !app.isPackaged) app.setPath('userData', process.env.SNEAKY_DATA);
if (!app.requestSingleInstanceLock()) app.quit();
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');
app.commandLine.appendSwitch('disable-features', 'CalculateNativeWinOcclusion');
Menu.setApplicationMenu(null);
let win, ui, mpv, upd, renew = false, block = null, leaving = false, done = false;
const keep = () => path.join(app.getPath('userData'), 'window.json'), page = url.pathToFileURL(path.join(__dirname, 'app', 'index.html')).href;

function place() {
  if (!win || win.isDestroyed() || ui.isDestroyed()) return;
  /* The app is made for 1920 x 1080. It fills the whole window and is scaled so that 16:9 just fits; pc.css divides the room that is left. */
  const n = win.getContentBounds(), o = ui.getBounds();
  /* With a screen scale such as 125% rounding leaves one black line under the title bar. */
  if (s16() && !win.isFullScreen() && !win.isMaximized()) { n.y--; n.height++; }
  if (n.x !== o.x || n.y !== o.y || n.width !== o.width || n.height !== o.height) ui.setBounds(n);
  ui.webContents.setZoomFactor(Math.max(0.25, Math.min(n.width / 1920, n.height / 1080)));
}
/* On Windows the background of the window lies over the video, so it is see-through while mpv is running. Full screen and minimising bring it back. */
function glass() { if (s16() && win && !win.isDestroyed()) win.setBackgroundColor(mpv && mpv.s ? '#00000000' : '#000000'); }
function size() {
  let s = {}; try { s = JSON.parse(fs.readFileSync(keep(), 'utf8')); } catch (e) {}
  const a = screen.getPrimaryDisplay().workArea, w = Math.min(1600, Math.round(a.width * 0.8)), d = { width: w, height: Math.round(w * 9 / 16) };
  /* Only where a screen still is */
  if (s.b && screen.getAllDisplays().some(q => s.b.x < q.bounds.x + q.bounds.width - 80 && s.b.x + s.b.width > q.bounds.x + 80 && s.b.y >= q.bounds.y - 10 && s.b.y < q.bounds.y + q.bounds.height - 80)) return [s.b, s.max];
  return [d, false];
}
function start() {
  const agent = app.userAgentFallback.replace(/ (sneaky-?peek|Electron)\/\S+/gi, '').replace(/ sneaky peek\/\S+/i, ''); app.userAgentFallback = agent;
  const [b, max] = size();
  win = new BaseWindow({ ...b, useContentSize: true, minWidth: 660, minHeight: 400, backgroundColor: '#000000', title: 'Sneaky Peek', icon: path.join(__dirname, 'icon.png') });
  if (s16()) win.setAspectRatio(16 / 9);
  ui = new BrowserWindow({ parent: win, width: 640, height: 360, show: false, frame: false, transparent: true, backgroundColor: '#00000000', hasShadow: false, resizable: false, movable: false, minimizable: false, maximizable: false, skipTaskbar: true, thickFrame: false, title: 'Sneaky Peek',
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false, sandbox: true, backgroundThrottling: false, spellcheck: false, additionalArguments: LUA ? ['--sneaky-snd'] : [] } });
  mpv = new Mpv({ dir: path.join(process.resourcesPath, 'mpv'), agent, lua: LUA, extra: TEST ? (process.env.SNEAKY_MPV || '').split(' ').filter(Boolean) : [], on: (what, x) => { if (what === 'up' || what === 'gone') glass(); if (!ui.isDestroyed()) ui.webContents.send('av', what, x); },
    wid: () => { const h = win.getNativeWindowHandle(); return String(h.length >= 8 ? h.readBigUInt64LE(0) : h.readUInt32LE(0)); } });

  upd = new Update({ repo: require('./package.json').update, test: TEST && process.env.SNEAKY_UPDATE, on: s => { if (!ui.isDestroyed()) ui.webContents.send('update', s); } });

  /* Providers do not allow apps by name. Only this window, that shows nothing but our own page, may read their answers. */
  session.defaultSession.webRequest.onHeadersReceived((d, cb) => {
    const h = d.responseHeaders || {}; if (/^https:\/\/api\.introdb\.app\//.test(d.url)) for (const k of Object.keys(h)) if (k.toLowerCase() === 'access-control-allow-origin') delete h[k]; /* only names its own site */
    if (!Object.keys(h).some(k => k.toLowerCase() === 'access-control-allow-origin')) h['Access-Control-Allow-Origin'] = ['*']; cb({ responseHeaders: h });
  });
  session.defaultSession.setPermissionRequestHandler((w, p, cb) => cb(false));
  const c = ui.webContents; c.setWindowOpenHandler(() => ({ action: 'deny' })); c.on('will-navigate', e => e.preventDefault()); c.on('did-finish-load', place);
  c.on('render-process-gone', () => { if (!leaving) { mpv.stop(); c.reload(); } });
  c.on('before-input-event', (e, k) => { if (k.type === 'keyDown' && (k.key === 'F11' || (k.alt && k.key === 'Enter'))) { e.preventDefault(); full(); } else if ((k.control || k.meta) && /^[-+=0rw]$/i.test(k.key)) e.preventDefault(); });
  c.loadURL(page);
  ui.once('ready-to-show', () => { place(); ui.show(); ui.focus(); if (TEST) app.emit('sneaky-ready'); setTimeout(() => mpv.start().catch(() => {}), LUA ? 0 : 1500); });
  if (max) win.maximize();
  for (const e of ['resize', 'resized', 'move', 'moved', 'maximize', 'unmaximize', 'restore', 'enter-full-screen', 'leave-full-screen']) win.on(e, () => { place(); setTimeout(place, 60); });
  for (const e of ['restore', 'maximize', 'unmaximize', 'enter-full-screen', 'leave-full-screen']) win.on(e, () => { glass(); setTimeout(glass, 60); });
  /* The keys belong to the app on top. Not while the mouse is on the title bar or an edge: that would break off dragging the window. */
  const take = () => {
    if (done || !win.isFocused()) return; const c = screen.getCursorScreenPoint(), o = win.getBounds(), i = win.getContentBounds(), inside = b => c.x >= b.x && c.x < b.x + b.width && c.y >= b.y && c.y < b.y + b.height;
    if (inside(o) && !inside(i)) return setTimeout(take, 200); ui.focus(); ui.webContents.focus();
  };
  win.on('focus', () => setTimeout(take, 30)); ui.on('blur', () => setTimeout(take, 60)); screen.on('display-metrics-changed', () => setTimeout(place, 200));
  win.on('close', e => { if (done) return; e.preventDefault(); close(); }); ui.on('close', e => { if (done) return; e.preventDefault(); close(); });
}
function s16() { return process.platform === 'win32'; }
function full(on) { win.setFullScreen(on === undefined ? !win.isFullScreen() : !!on); }
/* First let the app save where you were, also online */
function close() { if (leaving) return; leaving = true; ui.webContents.send('closing'); setTimeout(bye, 4000); }
function bye() {
  if (done) return; done = true;
  try { if (!win.isFullScreen()) fs.writeFileSync(keep(), JSON.stringify({ b: win.isMaximized() ? win.getNormalBounds() : win.getContentBounds(), max: win.isMaximized() })); } catch (e) {}
  mpv.quit(); ui.webContents.session.flushStorageData(); setTimeout(async () => { if (renew && !await upd.run()) app.relaunch(); app.exit(0); }, 900); win.hide(); ui.hide();
}
const own = e => e.senderFrame && e.senderFrame.url.split('#')[0] === page;
ipcMain.handle('av', async (e, what, ...a) => {
  if (!own(e)) return;
  if (!['open', 'stop', 'pause', 'seek', 'track', 'subs', 'fit', 'lift', 'volume'].includes(what)) return;
  try { return { ok: await mpv[what](...a) }; } catch (x) { return { bad: String(x.message || x) }; }
});
/* Sounds of the app: samples made by our own page, by name. */
const sdir = () => path.join(app.getPath('userData'), 'sounds'), kept = new Set(), name = id => typeof id === 'string' && /^[a-z0-9-]{1,40}$/.test(id);
ipcMain.handle('snd', async (e, what, id, pcm) => {
  if (!own(e) || !LUA || !name(id)) return; const file = path.join(sdir(), id + '.pcm');
  try {
    if (what === 'tune') { const b = await fs.promises.readFile(path.join(__dirname, 'app', 'start', id + '.mp3')); return new Uint8Array(b); }
    if (what === 'has') return kept.has(id);
    if (what === 'keep' && pcm instanceof ArrayBuffer && pcm.byteLength < 4e6) { await fs.promises.mkdir(sdir(), { recursive: true }); await fs.promises.writeFile(file, Buffer.from(pcm)); kept.add(id); return true; }
    if (what === 'play' && !kept.has(id)) return false;
    if (['play', 'stop', 'fade'].includes(what)) { await mpv.sound(what, id, file); return true; }
  } catch (x) { return false; }
});
ipcMain.on('full', (e, on) => { if (own(e)) full(on); }); ipcMain.on('quit', e => { if (own(e)) close(); }); ipcMain.on('bye', e => { if (own(e)) bye(); });
ipcMain.on('update', (e, what) => {
  if (!own(e) || !upd) return; if (what === 'state') { if (upd.s) e.sender.send('update', upd.s); }
  else if (what === 'get') upd.get(); else if (what === 'run' && upd.s && upd.s.st === 'ready' && !leaving) { renew = true; close(); }
});
ipcMain.on('awake', (e, on) => { if (!own(e)) return; if (block !== null) { powerSaveBlocker.stop(block); block = null; } if (on) block = powerSaveBlocker.start('prevent-display-sleep'); });
app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
app.on('window-all-closed', () => app.quit());
app.whenReady().then(start);
