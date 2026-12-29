/* Looks whether there is a newer version and, when asked, downloads and starts its installer.
   Where to look is "update" in package.json (owner/name on GitHub). Without it the app never looks and never shows a button. */
const { app, net } = require('electron');
const path = require('path'), fs = require('fs'), crypto = require('crypto'), { spawn } = require('child_process');
const FILE = 'SneakyPeek-pc.exe', MAX = 600e6;
const newer = (a, b) => { a = a.split('.'); b = b.split('.'); for (let i = 0; i < 3; i++) if (+a[i] !== +b[i]) return +a[i] > +b[i]; return false; };

module.exports = class Update {
  /* test: only in a test, another address instead of GitHub */
  constructor({ repo, on, test }) {
    this.on = on; this.s = null; this.ok = !!repo && (!!test || (process.platform === 'win32' && app.isPackaged)); this.mode = test ? 0o755 : 0o600;
    this.api = test ? test + '/api' : 'https://api.github.com/repos/' + repo; this.web = test ? test + '/web' : 'https://github.com/' + repo;
    this.dir = path.join(app.getPath('userData'), 'update');
    const clean = () => { if (!this.s || this.s.st === 'new') try { fs.rmSync(this.dir, { recursive: true, force: true }); } catch (e) {} };
    /* Just after an update the installer can still be busy closing, so again a bit later. */
    if (this.ok) { clean(); setTimeout(clean, 30000); setTimeout(() => this.look(), test ? 300 : 5000); setInterval(() => this.look(), 6 * 3600e3); }
  }
  tell(x) { this.s = Object.assign({}, this.s, x); this.on(this.s); }
  /* Silent when it fails: no internet is no reason to bother anyone. */
  async look() {
    if (this.s && this.s.st !== 'new') return;
    try {
      const r = await net.fetch(this.api + '/releases/latest', { headers: { Accept: 'application/vnd.github+json' }, credentials: 'omit', signal: AbortSignal.timeout(20000) }); if (!r.ok) return;
      const j = await r.json(), m = /^v(\d+\.\d+\.\d+)$/.exec(j.tag_name), f = (j.assets || []).find(a => a.name === FILE), h = f && /^sha256:([0-9a-f]{64})$/.exec(f.digest);
      if (!m || !h || f.state !== 'uploaded' || !(f.size > 0 && f.size < MAX) || !newer(m[1], app.getVersion()) || (this.s && this.s.st !== 'new')) return;
      this.sha = h[1]; this.tell({ st: 'new', v: m[1], size: f.size });
    } catch (e) {}
  }
  async get() {
    const s = this.s; if (!s || s.st === 'get' || s.st === 'ready') return;
    this.tell({ st: 'get', pct: 0 }); const file = path.join(this.dir, FILE); let fd = null;
    try {
      fs.mkdirSync(this.dir, { recursive: true }); fd = fs.openSync(file, 'w', this.mode);
      const stop = new AbortController(); let t; const alive = () => { clearTimeout(t); t = setTimeout(() => stop.abort(), 60000); }; alive();
      try {
        const r = await net.fetch(this.web + '/releases/download/v' + s.v + '/' + FILE, { credentials: 'omit', signal: stop.signal }); if (!r.ok) throw new Error('HTTP ' + r.status);
        const h = crypto.createHash('sha256'); let n = 0, pct = 0;
        for await (const c of r.body) { alive(); n += c.length; if (n > s.size) throw new Error('size'); fs.writeSync(fd, c); h.update(c); const p = Math.floor(n / s.size * 100); if (p !== pct) this.tell({ pct: pct = p }); }
        if (n !== s.size || h.digest('hex') !== this.sha) throw new Error('damaged');
      } finally { clearTimeout(t); }
      fs.closeSync(fd); fd = null; this.file = file; this.tell({ st: 'ready' });
    } catch (e) {
      if (fd !== null) try { fs.closeSync(fd); } catch (x) {}
      try { fs.rmSync(this.dir, { recursive: true, force: true }); } catch (x) {}
      this.tell({ st: 'bad' });
    }
  }
  /* The very last thing the app does. The installer waits for the app to be gone and opens the new version itself. */
  run() {
    return new Promise(done => {
      try { const p = spawn(this.file, ['/S'], { detached: true, stdio: 'ignore', cwd: app.getPath('temp') }); p.once('spawn', () => { p.unref(); done(true); }); p.once('error', () => done(false)); } catch (e) { done(false); }
    });
  }
};
