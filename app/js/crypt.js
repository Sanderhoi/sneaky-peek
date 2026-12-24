/* Encryption for the Sneaky Peek account. The key is made out of the password on this device and is never sent:
   the server gets a second code that is made from the same password, and cannot get back to the key or the password with it. */
var Crypt = {
  ROUNDS: 600000,
  K: null, H: [1779033703, -1150833019, 1013904242, -1521486534, 1359893119, -1694144372, 528734635, 1541459225],
  /* SHA-256 of one block of 16 numbers, added to the state h */
  block: function (h, m, w) {
    var K = Crypt.K, i, x, y, t1, t2, a = h[0], b = h[1], c = h[2], d = h[3], e = h[4], f = h[5], g = h[6], j = h[7];
    if (!K) {
      K = Crypt.K = new Int32Array(64); i = 0;
      for (x = 2; i < 64; x++) { for (y = 2; y * y <= x; y++) if (x % y === 0) break; if (y * y > x) { t1 = Math.pow(x, 1 / 3); K[i++] = ((t1 - Math.floor(t1)) * 4294967296) | 0; } }
    }
    for (i = 0; i < 64; i++) {
      if (i < 16) w[i] = m[i];
      else { x = w[i - 15]; y = w[i - 2]; w[i] = (w[i - 16] + ((x >>> 7 | x << 25) ^ (x >>> 18 | x << 14) ^ (x >>> 3)) + w[i - 7] + ((y >>> 17 | y << 15) ^ (y >>> 19 | y << 13) ^ (y >>> 10))) | 0; }
      t1 = (j + ((e >>> 6 | e << 26) ^ (e >>> 11 | e << 21) ^ (e >>> 25 | e << 7)) + ((e & f) ^ (~e & g)) + K[i] + w[i]) | 0;
      t2 = (((a >>> 2 | a << 30) ^ (a >>> 13 | a << 19) ^ (a >>> 22 | a << 10)) + ((a & b) ^ (a & c) ^ (b & c))) | 0;
      j = g; g = f; f = e; e = (d + t1) | 0; d = c; c = b; b = a; a = (t1 + t2) | 0;
    }
    h[0] = h[0] + a | 0; h[1] = h[1] + b | 0; h[2] = h[2] + c | 0; h[3] = h[3] + d | 0; h[4] = h[4] + e | 0; h[5] = h[5] + f | 0; h[6] = h[6] + g | 0; h[7] = h[7] + j | 0;
  },
  /* Goes on from state h, after `before` bytes, with the bytes d */
  sha: function (d, h, before) {
    var n = d.length, p = new Uint8Array(((n + 72) >> 6) << 6), v = new DataView(p.buffer), m = new Int32Array(16), w = new Int32Array(64), i, j;
    h = new Int32Array(h || Crypt.H); p.set(d); p[n] = 128; v.setUint32(p.length - 8, Math.floor((n + (before || 0)) / 536870912)); v.setUint32(p.length - 4, ((n + (before || 0)) * 8) >>> 0);
    for (i = 0; i < p.length; i += 64) { for (j = 0; j < 16; j++) m[j] = v.getInt32(i + j * 4); Crypt.block(h, m, w); }
    return h;
  },
  bytes: function (h) { var o = new Uint8Array(h.length * 4), v = new DataView(o.buffer), i; for (i = 0; i < h.length; i++) v.setInt32(i * 4, h[i]); return o; },
  /* The two halves of HMAC with this key, ready to go on from */
  pads: function (key) {
    var k = new Uint8Array(64), a = new Int32Array(Crypt.H), b = new Int32Array(Crypt.H), m = new Int32Array(16), n = new Int32Array(16), w = new Int32Array(64), v = new DataView(k.buffer), i;
    k.set(key.length > 64 ? Crypt.bytes(Crypt.sha(key)) : key);
    for (i = 0; i < 16; i++) { m[i] = v.getInt32(i * 4) ^ 0x36363636; n[i] = v.getInt32(i * 4) ^ 0x5c5c5c5c; }
    Crypt.block(a, m, w); Crypt.block(b, n, w); return [a, b];
  },
  hmac: function (key, d) { var p = Crypt.pads(key); return Crypt.sha(Crypt.bytes(Crypt.sha(d, p[0], 64)), p[1], 64); },
  /* PBKDF2 without help from the browser, in pieces so the screen keeps moving */
  slow: function (pass, salt, rounds, cb) {
    var p = Crypt.pads(pass), s = new Uint8Array(salt.length + 4), u, t, m = new Int32Array(16), h = new Int32Array(8), w = new Int32Array(64), i = 1;
    s.set(salt); s[salt.length + 3] = 1; u = Crypt.sha(Crypt.bytes(Crypt.sha(s, p[0], 64)), p[1], 64); t = new Int32Array(u);
    m[8] = 128 << 24; m[15] = 768;
    (function go() {
      var end = Date.now() + 40, j;
      while (i < rounds) {
        for (j = 0; j < 8; j++) m[j] = u[j]; h.set(p[0]); Crypt.block(h, m, w);
        for (j = 0; j < 8; j++) m[j] = h[j]; h.set(p[1]); Crypt.block(h, m, w);
        for (j = 0; j < 8; j++) { u[j] = h[j]; t[j] ^= h[j]; }
        if (++i % 500 === 0 && Date.now() > end) return setTimeout(go, 0);
      }
      cb(Crypt.bytes(t));
    })();
  },
  utf8: function (s) { s = unescape(encodeURIComponent(s)); var o = new Uint8Array(s.length), i; for (i = 0; i < s.length; i++) o[i] = s.charCodeAt(i); return o; },
  text: function (b) { var s = '', i; for (i = 0; i < b.length; i++) s += String.fromCharCode(b[i]); return decodeURIComponent(escape(s)); },
  b64: function (b) { var s = '', i; for (i = 0; i < b.length; i++) s += String.fromCharCode(b[i]); return btoa(s); },
  un64: function (s) { s = atob(s); var o = new Uint8Array(s.length), i; for (i = 0; i < s.length; i++) o[i] = s.charCodeAt(i); return o; },
  /* cb({ login: what the server gets instead of the password, key: what stays here }) */
  keys: function (salt, pass, cb) {
    salt = Crypt.utf8(salt); var p = Crypt.utf8(pass), done = false;
    function end(m) { if (done) return; done = true; cb({ login: Crypt.b64(Crypt.bytes(Crypt.hmac(m, Crypt.utf8('login')))), key: Crypt.bytes(Crypt.hmac(m, Crypt.utf8('key'))) }); }
    function own() { if (!done) Crypt.slow(p, salt, Crypt.ROUNDS, end); }
    try {
      var s = window.crypto.subtle;
      s.importKey('raw', p, { name: 'PBKDF2' }, false, ['deriveBits']).then(function (k) {
        return s.deriveBits({ name: 'PBKDF2', salt: salt, iterations: Crypt.ROUNDS, hash: { name: 'SHA-256' } }, k, 256);
      }).then(function (b) { end(new Uint8Array(b)); }, own);
    } catch (e) { own(); }
  },
  random: function (n) { return nacl.randomBytes(n); },
  /* Locks something with a key of 32 bytes; open gives null when the key is not right */
  seal: function (o, key) { var n = Crypt.random(24), c = nacl.secretbox(Crypt.utf8(JSON.stringify(o)), n, key), a = new Uint8Array(24 + c.length); a.set(n); a.set(c, 24); return Crypt.b64(a); },
  open: function (s, key) { try { var a = Crypt.un64(s), d = nacl.secretbox.open(a.subarray(24), a.subarray(0, 24), key); return d ? JSON.parse(Crypt.text(d)) : null; } catch (e) { return null; } }
};
