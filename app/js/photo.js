/* Pictures for title themes. Each one is fetched once, made smaller and kept on the TV. */
var Photo = {
  url: function (u) {
    return Pics.small(u, 'w1280');
  },
  /* cb(canvas, address), or cb(null) when there is no picture. f = cut out a square: middle (% of the width, % of the height) and size (% of the height). */
  grab: function (url, w, h, cb, f) {
    Photo.image(url, function (i, o) {
      if (!i) return cb(null);
      var c = document.createElement('canvas'), s = Math.max(w / i.width, h / i.height); c.width = w; c.height = h;
      if (f) { var z = Math.min(f[2] / 100 * i.height, i.width), at = function (p, n) { return Math.max(0, Math.min(n - z, p / 100 * n - z / 2)); }; c.getContext('2d').drawImage(i, at(f[0], i.width), at(f[1], i.height), z, z, 0, 0, w, h); }
      else c.getContext('2d').drawImage(i, (w - i.width * s) / 2, (h - i.height * s) * 0.3, i.width * s, i.height * s);
      URL.revokeObjectURL(o); cb(c, url);
    });
  },
  /* cb(picture, its address in memory), or cb(null) */
  image: function (url, cb) {
    var x = new XMLHttpRequest(), done = false;
    function end(i, o) { if (!done) { done = true; cb(i, o); } }
    try { x.open('GET', url); } catch (e) { return end(null); }
    x.responseType = 'blob'; x.timeout = 25000;
    x.onload = function () {
      if (x.status !== 200 || !x.response) return end(null);
      var o = URL.createObjectURL(x.response), i = new Image();
      i.onload = function () { end(i, o); }; i.onerror = function () { URL.revokeObjectURL(o); end(null); }; i.src = o;
    };
    x.onerror = x.ontimeout = function () { end(null); }; x.send();
  },
  /* No fixed picture: look for the title at the provider and use its background. */
  find: function (t, cb) {
    var k = t[10].k, want = Photo.words(t[1]), gen = Api.gen; if (!Api.acc) return setTimeout(function () { if (Api.acc && Theme.now === t[0]) Photo.find(t, cb); }, 1500);
    Api.find(k, want, function (l) {
      var best = null, n = 1e9;
      l.slice(0, 200).forEach(function (it) { var w = Photo.words(it.name), d = w.length - want.length; if (Photo.same(w, want) && d < n) { n = d; best = it; } });
      if (!best) return cb(null);
      Photo.backdrop(k, best.id, function (u) { cb(gen === Api.gen ? u : null); });
    }, function () { cb(null); });
  },
  words: function (s) { return Api.plain(s).replace(/[^a-z0-9]+/g, ' ').trim(); },
  /* "NL - Interstellar (2014) 4K" is Interstellar; "Interstellar Wars" is not. */
  same: function (name, want) {
    var i = (' ' + name + ' ').indexOf(' ' + want + ' '); if (i < 0) return false;
    var rest = (name.slice(0, i) + ' ' + name.slice(i + want.length)).trim();
    return !rest || rest.split(/\s+/).every(function (w) { return /^(\d{4}|4k|uhd|fhd|hd|sd|hevc|hdr|multi|sub|subs|dub|[a-z]{2,3}|\d{3,4}p)$/.test(w) && w !== 'of' && w !== 'and'; });
  },
  /* A name without language, year and quality: "NL | Dark (2017) 4K" is Dark */
  clean: function (s) {
    return s.replace(/^\s*[A-Z0-9]{2,6}\s*[|:]\s*/, '').replace(/^\s*[A-Z]{2}\s+-\s+/, '').replace(/[\(\[][^\)\]]*[\)\]]/g, ' ').replace(/\s-\s*\d{4}\s*$/, '').replace(/\b(4K|UHD|FHD|HD|HEVC|MULTI)\b/g, ' ').replace(/\s+/g, ' ').trim();
  },
  /* Background of a series from TVmaze (free, no account): cb(address) or cb(null) */
  known: {},
  series: function (name, cb) {
    var n = Photo.clean(name), k = Photo.words(n), x; if (k in Photo.known) return cb(Photo.known[k]); if (!k) return cb(null);
    x = new XMLHttpRequest(); x.open('GET', 'https://api.tvmaze.com/singlesearch/shows?embed=images&q=' + encodeURIComponent(n)); x.timeout = 12000;
    x.onload = function () {
      var j, l = [], u = null; if (x.status !== 200 && x.status !== 404) return cb(null);
      try { j = JSON.parse(x.responseText); if (Photo.words(j.name) === k) l = j._embedded.images.filter(function (i) { return i.type === 'background'; }); } catch (e) {}
      if (l[0]) u = l[0].resolutions.original.url.replace(/^http:/, 'https:'); Photo.known[k] = u; cb(u);
    };
    x.onerror = x.ontimeout = function () { cb(null); }; x.send();
  },
  /* A standing poster as a wide picture: sharp in the middle, soft on both sides */
  wide: function (url, cb) {
    Photo.image(url, function (i, o) {
      if (!i) return cb(null);
      var c = document.createElement('canvas'), s = document.createElement('canvas'), x = c.getContext('2d'), w = Math.round(900 * i.width / i.height); c.width = 1600; c.height = 900; s.width = 32; s.height = 18;
      s.getContext('2d').drawImage(i, 0, i.height * 0.2, i.width, i.width * 9 / 16, 0, 0, 32, 18); x.imageSmoothingQuality = 'high'; x.drawImage(s, 0, 0, 1600, 900);
      x.fillStyle = 'rgba(0,0,0,.35)'; x.fillRect(0, 0, 1600, 900); x.drawImage(i, (1600 - w) / 2, 0, w, 900); URL.revokeObjectURL(o); cb(c);
    });
  },
  backdrop: function (k, id, cb) {
    Api.cached(k === 'vod' ? '&action=get_vod_info&vod_id=' + id : '&action=get_series_info&series_id=' + id, function (j) {
      var b = j && j.info && j.info.backdrop_path; b = Array.isArray(b) ? b[0] : b; cb(/^https?:/i.test(b || '') ? b : null);
    }, function () { cb(null); });
  },
  full: function (t, cb) {
    DB.get('ph|' + t[0], function (d) {
      if (d) return cb(d);
      function load(u) {
        if (!u) return;
        Photo.grab(Photo.url(u), 1600, 900, function (c) {
          if (!c) { var i = new Image(); i.onload = function () { cb(Photo.url(u)); }; i.src = Photo.url(u); return; }
          Photo.keep(t[0], c, cb);
        });
      }
      if (t[10].u) load(t[10].u); else Photo.find(t, load);
    });
  },
  keep: function (id, c, cb) {
    var d; try { d = c.toDataURL('image/jpeg', 0.84); } catch (e) { return; }
    DB.put('ph|' + id, d); cb(d);
  },
  /* Small pictures for the theme list: newest request first, two at a time, off-screen ones are skipped. */
  q: [], busy: 0,
  thumb: function (t, box) {
    DB.get('th|' + t[0], function (d) {
      if (d) return Photo.into(box, d);
      DB.get('ph|' + t[0], function (p) { Photo.q.push([t, box, 0, p || Photo.url(t[10].u).replace('/w1280/', '/w300/')]); Photo.pump(); });
    });
  },
  /* Round profile picture of a title */
  face: function (t, box) {
    DB.get('av|' + t[0], function (d) {
      if (d) return Photo.into(box, d);
      if (Photo.src(t)) { Photo.q.push([t, box, 1]); Photo.pump(); }
    });
  },
  src: function (t) { return t[10].u; },
  cut: function (t, u, box, cb) {
    Photo.grab(Photo.url(u), 300, 300, function (c) {
      if (c) try { var d = c.toDataURL('image/jpeg', 0.86); DB.put('av|' + t[0], d); Photo.into(box, d); } catch (e) {}
      cb();
    }, [50, 32, 70]);
  },
  into: function (box, d) { box.classList.add('has'); box.style.backgroundImage = 'url("' + d + '")'; },
  pump: function () {
    var x; if (Photo.busy >= 2) return;
    while ((x = Photo.q.pop()) && !document.body.contains(x[1])) {}
    if (!x) return; Photo.busy++;
    if (x[2]) { Photo.cut(x[0], Photo.src(x[0]), x[1], function () { Photo.busy--; Photo.pump(); }); return Photo.pump(); }
    Photo.grab(x[3], 320, 180, function (c) {
      Photo.busy--; if (c) try { var d = c.toDataURL('image/jpeg', 0.8); DB.put('th|' + x[0][0], d); Photo.into(x[1], d); } catch (e) {}
      Photo.pump();
    });
    Photo.pump();
  },
  /* Three clear colours and a dark background colour out of a picture */
  colours: function (c) {
    var s = document.createElement('canvas'), n = 24, bin = [], i, d, x; s.width = 64; s.height = 36; s.getContext('2d').drawImage(c, 0, 0, 64, 36);
    d = s.getContext('2d').getImageData(0, 0, 64, 36).data; for (i = 0; i < n; i++) bin.push(0);
    for (i = 0; i < d.length; i += 4) { x = Photo.hsv(d[i], d[i + 1], d[i + 2]); bin[Math.floor(x[0] * n) % n] += x[1] * x[1] * x[2]; }
    function top(not) {
      var b = -1, v = 0; bin.forEach(function (y, j) { var far = not.every(function (o) { var g = Math.abs(o - j); return Math.min(g, n - g) >= 3; }); if (far && y > v) { v = y; b = j; } });
      return v > 1.5 ? b : -1;
    }
    var a = top([]), grey = a < 0; if (grey) a = 14;
    var b2 = top([a]); if (b2 < 0) b2 = (a + 3) % n; var c2 = top([a, b2]); if (c2 < 0) c2 = (a + n - 3) % n;
    var S = grey ? 0.25 : 0.85;
    return [Photo.hsl((a + 0.5) / n, grey ? 0.15 : 0.5, 0.08), Photo.hsl((a + 0.5) / n, S, 0.68), Photo.hsl((b2 + 0.5) / n, S, 0.7), Photo.hsl((c2 + 0.5) / n, S * 0.8, 0.78)];
  },
  hsv: function (r, g, b) {
    var M = Math.max(r, g, b), m = Math.min(r, g, b), D = M - m, h = !D ? 0 : M === r ? ((g - b) / D + 6) % 6 : M === g ? (b - r) / D + 2 : (r - g) / D + 4;
    return [h / 6, M ? D / M : 0, M / 255];
  },
  hsl: function (h, s, l) {
    var a = s * Math.min(l, 1 - l);
    return '#' + [0, 8, 4].map(function (n) { var k = (n + h * 12) % 12, v = Math.round((l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))) * 255).toString(16); return v.length < 2 ? '0' + v : v; }).join('');
  },
  /* A theme from a film or series you choose yourself */
  make: function (it, url, poster) {
    if (!url) return toast('Your provider has no background picture for this title');
    toast('Making a theme…');
    (poster ? Photo.wide : function (u, f) { Photo.grab(u, 1600, 900, f); })(poster ? Pics.small(url, 'w780') : Photo.url(url), function (c) {
      if (!c) return toast('Could not load the picture');
      var id = 'my-' + it.k + '-' + Photo.words(it.name).replace(/ /g, '-'), p;
      try { p = Photo.colours(c); } catch (e) { return toast('Could not load the picture'); }
      Store.set('mythemes', [[id, it.name, p[0], p[1], p[2], p[3], 'none', 'glass', '', url, it.k, 1]].concat(Theme.mine().filter(function (x) { return x[0] !== id; })));
      DB.del('th|' + id); DB.del('av|' + id); Photo.keep(id, c, function () { Store.set('theme', id); Theme.apply(id); toast(it.name + ' is now your theme'); });
    });
  },
  forget: function (id) {
    Store.set('mythemes', Theme.mine().filter(function (x) { return x[0] !== id; })); DB.del('ph|' + id); DB.del('th|' + id);
    if (Store.get('theme', '') === id) { Store.set('theme', 'midnight'); Theme.apply('midnight'); }
  }
};
