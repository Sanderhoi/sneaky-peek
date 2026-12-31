/* Runs mpv (the video player) inside our window and talks to it over its own channel. */
const { spawn } = require('child_process'), net = require('net'), path = require('path'), fs = require('fs'), os = require('os');
const WIN = process.platform === 'win32';

class Mpv {
  constructor(o) { this.o = o; this.n = 0; this.wait = new Map(); this.entry = 0; this.vol = 100; this.mute = false; this.turnv = 0; this.snd = new Set(); this.aspect = 0; }
  bin() { const own = path.join(this.o.dir, 'mpv.exe'); return WIN ? own : 'mpv'; }
  /* Starts mpv once; it stays ready between two videos. */
  start() {
    if (this.up) return this.up;
    return this.up = new Promise((ok, bad) => {
      const pipe = WIN ? '\\\\.\\pipe\\sneakypeek-' + process.pid + '-' + Date.now() : path.join(os.tmpdir(), 'sneakypeek-' + process.pid + '-' + Date.now() + '.sock');
      const p = this.p = spawn(this.bin(), ['--no-config', '--idle=yes', '--force-window=yes', '--wid=' + this.o.wid(), '--input-ipc-server=' + pipe, '--no-osc', '--osd-level=0', '--no-input-default-bindings', '--input-vo-keyboard=no',
        '--input-cursor=no', '--cursor-autohide=no', '--load-scripts=no', ...(this.o.lua ? ['--script=' + this.o.lua] : []), '--ytdl=no', '--hwdec=auto-safe', '--audio-display=no', '--cache=yes', '--demuxer-max-bytes=150MiB', '--network-timeout=20', ...(WIN ? ['--media-controls=no'] : []), '--keep-open=no', '--sub-auto=no',
        '--volume-max=100', '--terminal=no', '--audio-client-name=Sneaky Peek', '--title=Sneaky Peek', '--user-agent=' + this.o.agent, ...(this.o.extra || [])], { stdio: 'ignore', windowsHide: true });
      let tries = 0, over = false;
      const gone = () => {
        if (over) return; over = true; if (this.p === p) { this.p = this.s = this.up = null; this.out = false; clearInterval(this.look); }
        this.wait.forEach(w => w[1](new Error('player stopped'))); this.wait.clear(); this.o.on('gone'); bad(new Error('The video player did not start'));
      };
      p.on('error', gone); p.on('exit', gone);
      const dial = () => {
        const s = net.connect(pipe); let buf = '';
        s.on('error', () => { if (over || this.s) return; if (++tries > 100) return p.kill(); setTimeout(dial, 80); });
        s.on('connect', () => {
          this.s = s; this.snd.clear(); s.setEncoding('utf8');
          s.on('data', d => { buf += d; let i; while ((i = buf.indexOf('\n')) >= 0) { const l = buf.slice(0, i); buf = buf.slice(i + 1); try { this.got(JSON.parse(l)); } catch (e) {} } });
          ['time-pos', 'paused-for-cache', 'duration', 'track-list', 'osd-dimensions', 'video-params/aspect', 'audio-out-params'].forEach((x, i) => this.cmd('observe_property', i + 1, x).catch(() => {}));
          clearInterval(this.look); this.look = setInterval(() => this.mixer(), 400); this.fit(this.aspect); this.o.on('up'); ok();
        });
      };
      dial();
    });
  }
  cmd(...a) {
    return new Promise((ok, bad) => {
      if (!this.s) return bad(new Error('no player')); const id = ++this.n; this.wait.set(id, [ok, bad]);
      this.s.write(JSON.stringify({ command: a, request_id: id }) + '\n');
    });
  }
  got(m) {
    if (m.request_id !== undefined && !m.event) { const w = this.wait.get(m.request_id); this.wait.delete(m.request_id); if (w) { if (m.error === 'success') w[0](m.data); else w[1](new Error(m.error)); } return; }
    if (m.event === 'property-change') {
      if (m.name === 'osd-dimensions') { this.win = m.data && m.data.h > 0 ? m.data.w / m.data.h : 0; return this.crop(); } if (m.name === 'video-params/aspect') { this.pic = m.data || 0; return this.crop(); }
      if (m.name === 'audio-out-params') { const was = this.out; this.out = !!m.data; if (this.out && !was) { if (this.o.lua && !this.own) this.adopt(); else this.push(); } return; }
      if (!this.loaded) return;
      if (m.name === 'time-pos' && typeof m.data === 'number') { const t = Date.now(); if (t - (this.last || 0) > 450) { this.last = t; this.o.on('time', Math.max(0, Math.round(m.data * 1000))); } }
      else if (m.name === 'paused-for-cache') this.o.on('buffer', !!m.data);
      else if (m.name === 'duration' && m.data) this.o.on('duration', Math.round(m.data * 1000));
      else if (m.name === 'track-list' && m.data) this.o.on('tracks', this.tracks(m.data));
    } else if (m.event === 'client-message') { if (m.args[0] === 'sounding' && this.heard && this.heard[0] === m.args[1]) this.heard[1](); }
    else if (m.event === 'start-file') this.now = m.playlist_entry_id;
    else if (m.event === 'file-loaded') { if (this.now === this.entry) this.ready(); else this.early = this.now; }
    else if (m.event === 'playback-restart') { const f = this.seeked; this.seeked = null; if (f) f(); }
    else if (m.event === 'end-file' && m.reason !== 'redirect') {
      if (m.playlist_entry_id !== this.entry) { this.lost = m; return; } this.end(m);
    }
  }
  end(m) { const w = this.load; this.load = null; this.loaded = false; if (w) w[1](new Error(m.file_error || (m.reason === 'eof' ? 'empty stream' : m.reason))); else if (m.reason === 'eof') this.o.on('end'); else if (m.reason === 'error') this.o.on('error', m.file_error || 'error'); }
  ready() {
    const w = this.load; if (!w) return; this.load = null; this.loaded = true;
    Promise.all([this.cmd('get_property', 'duration').catch(() => 0), this.cmd('get_property', 'track-list').catch(() => [])]).then(r => w[0]({ duration: Math.round((r[0] || 0) * 1000), tracks: this.tracks(r[1]) }));
  }
  tracks(l) { return l.filter(t => t.type === 'audio' || t.type === 'sub').map(t => ({ type: t.type === 'sub' ? 'TEXT' : 'AUDIO', index: t.id, extra_info: JSON.stringify({ language: t.lang || t.title || '' }) })); }
  /* Opens a video, paused; resolves as soon as it can play. */
  async open(url) {
    if (!/^https?:\/\//i.test(url)) throw new Error('address'); const n = this.turn = (this.turn || 0) + 1;
    await this.start(); if (n !== this.turn) throw new Error('replaced');
    if (this.load) { this.load[1](new Error('replaced')); this.load = null; } this.loaded = false; this.seeked = null; this.lost = null; this.early = 0;
    await Promise.all([this.cmd('set_property', 'pause', true), this.cmd('set_property', 'sid', 'no'), this.cmd('set_property', 'aid', 'auto')]); if (n !== this.turn) throw new Error('replaced');
    return new Promise((ok, bad) => {
      this.load = [ok, bad]; this.entry = -1;
      this.cmd('loadfile', url, 'replace').then(d => {
        if (n !== this.turn) return; this.entry = d && d.playlist_entry_id; if (this.lost && this.lost.playlist_entry_id === this.entry) this.end(this.lost); else if (this.early === this.entry) this.ready();
      }, e => { if (n === this.turn) { this.load = null; bad(e); } });
    });
  }
  stop() { this.turn = (this.turn || 0) + 1; this.loaded = false; if (this.load) { this.load[1](new Error('replaced')); this.load = null; } this.entry = -1; if (this.s) this.cmd('stop').catch(() => {}); }
  pause(on) { return this.cmd('set_property', 'pause', on); }
  async seek(ms) {
    const back = new Promise(r => { this.seeked = r; setTimeout(r, 15000); }); await this.cmd('seek', ms / 1000, 'absolute'); await back;
  }
  track(type, id) { return type === 'TEXT' ? Promise.all([this.cmd('set_property', 'sid', id), this.cmd('set_property', 'sub-visibility', true)]) : this.cmd('set_property', 'aid', id); }
  subs(on) { return this.cmd('set_property', 'sub-visibility', on); }
  /* Subtitles go up while the buttons are showing */
  lift(on) { return this.s ? this.cmd('set_property', 'sub-pos', on ? 62 : 100) : null; }
  fit(i) { this.aspect = i; if (this.s) this.cmd('set_property', 'keepaspect', i !== 2).catch(() => {}); this.cut = null; this.crop(); }
  /* In a window that is almost as wide as the film, thin black bars would stay beside it. Then the film fills the window and loses a little at its edges. Not in full screen on a 16:9 screen, and not with 'Original with bars'. */
  crop() {
    const far = (a, b) => Math.abs(Math.log(a / b)), on = this.aspect === 0 && this.win && this.pic && far(this.win, 16 / 9) > 0.004 && far(this.win, this.pic) < 0.09 ? 1 : 0;
    if (this.s && on !== this.cut) { this.cut = on; this.cmd('set_property', 'panscan', on).catch(() => {}); }
  }
  /* The volume is that of the app in the volume mixer of Windows. It only exists while there is sound, so it is set again each time the sound starts. */
  volume(v, mute, first) {
    this.vol = Math.max(0, Math.min(100, +v || 0)); this.mute = !!mute; if (first && this.o.lua) return; /* just started: Windows remembers the slider itself */
    this.own = true; this.push(); if (!this.out && this.o.lua) this.start().then(() => this.say('volume', String(this.vol), this.mute ? 'yes' : 'no')).then(() => { this.own = this.out; }).catch(() => {});
  }
  /* The sound starts: take over the slider of Windows. Only when that does not work, set it. */
  async adopt() {
    const n = this.turnv; try { await this.cmd('get_property', 'ao-volume'); } catch (e) { return this.push(); }
    if (n === this.turnv) { this.set = true; this.cmd('set_property', 'volume', 100).catch(() => {}); this.mixer(); }
  }
  /* The small sounds of the app, see mpv/geluid.lua. Just after the start the script may not be listening yet. */
  async say(...a) { for (let i = 0; ; i++) try { return await this.cmd('script-message-to', 'geluid', ...a); } catch (e) { if (i > 20 || !this.s) throw e; await new Promise(r => setTimeout(r, 50)); } }
  async sound(what, id, file) {
    await this.start(); if (what === 'play' && !this.snd.has(id)) { await this.say('load', id, file); this.snd.add(id); } 
    const heard = what === 'play' && new Promise(r => { this.heard = [id, r]; setTimeout(r, 1500); }); await this.say(what, id); await heard;
  }
  async push() {
    const n = ++this.turnv, v = this.vol, m = this.mute; this.set = false; if (!this.s || !this.out) return; let own = 100;
    try { await this.cmd('set_property', 'ao-volume', v); await this.cmd('set_property', 'ao-mute', m); if (n === this.turnv) { this.set = true; this.own = false; } } catch (e) { own = m ? 0 : v; } /* no mixer: mpv does it itself */
    if (n === this.turnv) this.cmd('set_property', 'volume', own).catch(() => {});
  }
  /* Someone moved the slider in the mixer: ours moves along. */
  async mixer() {
    if (!this.set || !this.out) return; const n = this.turnv;
    try {
      const [v, m] = await Promise.all([this.cmd('get_property', 'ao-volume'), this.cmd('get_property', 'ao-mute')]); if (n !== this.turnv || !this.out) return;
      if (Math.round(v) !== Math.round(this.vol) || m !== this.mute) { this.vol = Math.round(v); this.mute = m; this.o.on('volume', { v: this.vol, m }); }
    } catch (e) {}
  }
  quit() { const p = this.p; clearInterval(this.look); if (this.s) try { this.s.write('{"command":["quit"]}\n'); } catch (e) {} if (p) setTimeout(() => { try { p.kill(); } catch (e) {} }, 700); }
}
module.exports = Mpv;
