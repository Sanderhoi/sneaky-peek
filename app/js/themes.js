/* Themes: three tile colours, two background colours, a background shape,
   a look (how blocks are drawn) and a font. The rest (text, surfaces, contrast) is derived, so a new theme is one line. */
var THEMES = [
  /* id, name, background top, background bottom, colour 1, 2, 3, shape, look, font */
  ['midnight', 'Midnight', '#131a3a', '#080b1c', '#7aa2ff', '#b18cff', '#ff8fb8', 'tiles', 'soft', ''],
  ['peanut', 'Peanuts Dark', '#17140c', '#0b0906', '#ffc930', '#f2a03d', '#7fcf9a', 'nuts', 'flat', ''],
  ['cream', 'Peanuts Cream', '#fff6dc', '#f8e8b8', '#1f4d36', '#f5c02a', '#b5521a', 'nuts', 'flat', 'round'],
  ['cocoon', 'Cocoon', '#f3f3f7', '#d3d4de', '#12806a', '#ffa45c', '#8b84f0', 'tiles', 'sticker', 'round'],
  ['mint', 'Cocoon Mint', '#8be39a', '#2fd6c0', '#0b5c50', '#ffe27a', '#4b46a8', 'tiles', 'sticker', 'round'],
  ['peach', 'Cocoon Peach', '#ffd593', '#ffad72', '#8c2f1b', '#fff0c9', '#5a3a94', 'tiles', 'sticker', 'round'],
  ['ocean', 'Ocean', '#06405c', '#031a2b', '#38d0e8', '#7fb6ff', '#5ee6b5', 'bubbles', 'glass', ''],
  ['aurora', 'Aurora', '#0b3b3a', '#0b0f2a', '#5df2b0', '#7fc0ff', '#cf9dff', 'waves', 'glass', 'round'],
  ['sunset', 'Sunset', '#4a1942', '#1c0b26', '#ff9a5a', '#ff6f96', '#ffd166', 'sun', 'soft', ''],
  ['forest', 'Forest', '#16331f', '#08150c', '#8fd46a', '#e0b354', '#5cc4a1', 'hills', 'flat', 'serif'],
  ['sakura', 'Sakura', '#fff0f4', '#f8d5df', '#c2366a', '#8a5cc2', '#f0a08a', 'petals', 'soft', 'round'],
  ['lavender', 'Lavender', '#f4f0ff', '#dcd3f7', '#6a4bd0', '#b23a86', '#2a6d9e', 'petals', 'paper', 'serif'],
  ['ember', 'Ember', '#33100b', '#120504', '#ff6b3d', '#ffb03a', '#ff6b80', 'hills', 'soft', 'cond'],
  ['cherry', 'Cherry', '#5c0b27', '#22040f', '#ff7d95', '#ffd0d9', '#ffc26b', 'hearts', 'glass', 'round'],
  ['neon', 'Neon', '#160a2e', '#05030d', '#00f0ff', '#ff5cf4', '#c6ff3d', 'grid', 'outline', 'wide'],
  ['retro', 'Arcade', '#2a2d6a', '#15172a', '#ff6b6b', '#f7d154', '#4fd1b8', 'checker', 'pixel', 'pixel'],
  ['pocket', 'Pocket', '#ccd98a', '#b3c56a', '#1f3a1a', '#33521f', '#47660f', 'dots', 'pixel', 'pixel'],
  ['terminal', 'Terminal', '#03140b', '#000000', '#3dff88', '#3dff88', '#3dff88', 'scan', 'outline', 'mono'],
  ['amber', 'Amber', '#1a0f00', '#000000', '#ffb000', '#ffb000', '#ffb000', 'scan', 'outline', 'mono'],
  ['arctic', 'Arctic', '#f2f8fc', '#cfe2ef', '#1c65a6', '#12717f', '#6a4fba', 'hills', 'glass', ''],
  ['snow', 'Snowfall', '#24507d', '#0b1a2d', '#e8f4ff', '#9ad4ff', '#ffc9d6', 'snow', 'glass', 'round'],
  ['coffee', 'Coffee', '#2e221c', '#140e0b', '#d9a47a', '#a8b58a', '#e5cdb0', 'waves', 'paper', 'serif'],
  ['gold', 'Gold', '#211c10', '#0a0804', '#e8c15a', '#d9a85c', '#f3e3b3', 'rays', 'mono', 'serif'],
  ['galaxy', 'Galaxy', '#2b1258', '#07041a', '#d99aff', '#8fa3ff', '#ff9cda', 'stars', 'glass', 'wide'],
  ['slate', 'Slate', '#2a323b', '#14191e', '#9fb8cf', '#8fc7b4', '#d3b58c', 'none', 'flat', ''],
  ['oled', 'OLED Black', '#000000', '#000000', '#ffffff', '#9ad0ff', '#ffb38a', 'none', 'mono', ''],
  ['white', 'White', '#ffffff', '#f1f1f1', '#111111', '#444444', '#6a6a6a', 'none', 'mono', ''],
  ['news', 'Newspaper', '#f7f3ea', '#ece5d6', '#1f1d1a', '#8c2f24', '#2f4f6b', 'none', 'paper', 'serif'],
  ['comic', 'Comic', '#ffe14d', '#ffc933', '#c9211c', '#1f55bf', '#14713a', 'dots', 'pop', 'comic'],
  ['candy', 'Candy', '#ffe0f1', '#ffc6e3', '#c4287a', '#6fd6e8', '#ffe066', 'stripes', 'sticker', 'round'],
  ['blueprint', 'Blueprint', '#12408c', '#0c2f6b', '#ffffff', '#a9d0ff', '#ffe08a', 'paper', 'outline', 'mono'],
  ['vapor', 'Vaporwave', '#2b1259', '#5a1f5c', '#5af0ff', '#ff9ae6', '#ffe26b', 'sun', 'glass', 'wide'],
  ['jungle', 'Jungle', '#0f4634', '#062018', '#ffcf3d', '#7be36b', '#ff9a66', 'leaves', 'pop', 'cond'],
  ['pumpkin', 'Pumpkin', '#2d1240', '#0d0512', '#ff8a1f', '#9ee34a', '#c08aff', 'stars', 'pop', 'round'],
  ['xmas', 'Christmas', '#7a1420', '#3b070e', '#f6e6c8', '#8fdc9a', '#ffce5c', 'snow', 'soft', 'serif'],
  ['racing', 'Racing', '#a30d14', '#4d0508', '#ffffff', '#ffd93b', '#c9d3dd', 'stripes', 'flat', 'cond'],
  ['desert', 'Desert', '#ffe9cb', '#f5c795', '#8a3b1c', '#14565e', '#6b4a08', 'hills', 'paper', ''],
  ['bauhaus', 'Bauhaus', '#f3ead8', '#eadfc8', '#c5281c', '#1f4fa3', '#f2b51d', 'tri', 'pop', 'cond'],
  ['cinema', 'Cinema', '#3a070c', '#0c0203', '#e0b050', '#f0dcc0', '#e88a80', 'rays', 'soft', 'serif'],
  ['stadium', 'Stadium', '#125c2a', '#083517', '#ffffff', '#ffe04a', '#9fe4ff', 'stripes', 'flat', 'cond']
];
/* look: how round everything is; the rest of a look is in style.css */
var ROUND = { soft: 1, sticker: 1, glass: 1, flat: 0.45, paper: 0.25, outline: 0.4, mono: 0.2, pop: 0.5, pixel: 0 };
var Theme = {
  rgb: function (h) { return [1, 3, 5].map(function (i) { return parseInt(h.substr(i, 2), 16); }); },
  rgba: function (h, a) { return 'rgba(' + Theme.rgb(h).join(',') + ',' + a + ')'; },
  mix: function (a, b, t) {
    a = Theme.rgb(a); b = Theme.rgb(b);
    return '#' + a.map(function (x, i) { var v = Math.round(x + (b[i] - x) * t).toString(16); return v.length < 2 ? '0' + v : v; }).join('');
  },
  lum: function (h) {
    var c = Theme.rgb(h).map(function (v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  },
  contrast: function (a, b) { a = Theme.lum(a); b = Theme.lum(b); return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05); },
  on: function (c) { return Theme.contrast(c, '#ffffff') >= Theme.contrast(c, '#14110f') ? '#ffffff' : '#14110f'; },
  /* A title theme is stored in short form; this gives it the same shape as a normal one. Place 10 holds the picture. */
  title: function (x) {
    var light = Theme.lum(x[2]) > 0.5;
    return [x[0], x[1], x[2], Theme.mix(x[2], light ? '#ffffff' : '#000000', 0.4), x[3], x[4], x[5], x[6], x[7], x[8], { u: x[9], k: x[10], mine: !!x[11] }];
  },
  mine: function () { return Store.get('mythemes', []); },
  titles: function (l) { return l.map(function (x) { return x.full || (x.full = Theme.title(x)); }); },
  get: function (id) {
    function has(t) { return t[0] === id; }
    var x = THEMES.filter(has)[0]; if (x) return x;
    x = Theme.mine().filter(has)[0]; return x ? Theme.title(x) : THEMES[0];
  },
  vars: function (t) {
    var light = Theme.lum(t[2]) > 0.5, base = light ? '#ffffff' : t[2], tx = light ? '#1d1a24' : '#f6f5fa', v = {
      bg1: t[2], bg2: t[3], tx: tx, mu: Theme.mix(tx, t[2], light ? 0.24 : 0.22),
      sf: light ? 'rgba(255,255,255,.62)' : 'rgba(255,255,255,.08)', sf2: light ? 'rgba(29,26,36,.14)' : 'rgba(255,255,255,.18)',
      solid: light ? '#ffffff' : Theme.mix(base, '#ffffff', 0.09), ring: light ? '#1d1a24' : '#ffffff', q: ROUND[t[8]], font: t[9] ? 'tv-' + t[9] : 'SamsungOne'
    };
    /* On a picture the surfaces are denser, so text stays readable. */
    if (t[10]) { v.sf = light ? 'rgba(255,255,255,.72)' : Theme.rgba(Theme.mix(t[2], '#ffffff', 0.1), 0.66); v.mu = Theme.mix(tx, t[2], 0.16); }
    /* Home screen: the picture fills it, a bit larger and higher; blocks are see-through (gl). */
    v.py = '-150px'; v.pz = '2187px 1230px';
    v.ptx = tx; v.pmu = v.mu; v.gp = light ? 'rgba(255,255,255,.72)' : Theme.rgba(Theme.mix(t[2], '#000000', 0.35), 0.7); v.gl = light ? 'rgba(255,255,255,.6)' : Theme.rgba(Theme.mix(t[2], '#000000', 0.35), 0.55);
    v.sh0 = Theme.rgba(t[2], 0); v.sh1 = Theme.rgba(t[2], 0.3); v.sh2 = Theme.rgba(t[2], 0.72); v.sh3 = Theme.rgba(t[2], 0.74);
    [4, 5, 6].forEach(function (n, i) { v['c' + (i + 1)] = t[n]; v['d' + (i + 1)] = Theme.mix(t[n], Theme.on(t[n]) === '#ffffff' ? '#000000' : '#ffffff', 0.18); v['on' + (i + 1)] = Theme.on(t[n]); v['k' + (i + 1)] = Theme.mix(t[n], '#000000', Theme.lum(t[n]) > 0.6 ? 0.6 : Theme.lum(t[n]) > 0.25 ? 0.42 : 0.1); });
    return v;
  },
  /* A still picture: it is painted once and costs nothing while scrolling. */
  shape: function (t) {
    var a = t[4], b = t[5], c = t[6], o = Theme.lum(t[2]) > 0.5 ? 0.13 : 0.1, s = '', i, r = 7;
    function rnd(n) { r = (r * 16807) % 2147483647; return r % n; }
    function nut(x, y, z, q) { return '<g transform="translate(' + x + ' ' + y + ') rotate(' + q + ') scale(' + z + ')"><path d="M-60 0c0-34 30-44 52-30 10 6 18 6 28 0 24-14 58-2 58 34s-34 50-58 34c-10-6-18-6-28 0-22 14-52-4-52-38z"/></g>'; }
    switch (t[7]) {
      case 'orbs': s = '<circle cx="1640" cy="160" r="430" fill="' + a + '"/><circle cx="240" cy="1000" r="380" fill="' + b + '"/><circle cx="1120" cy="1060" r="210" fill="' + c + '"/>'; break;
      case 'tiles': o *= 0.55; for (i = 0; i < 48; i++) s += '<rect width="250" height="150" rx="44" fill="' + [a, b, c][Math.floor(i / 8) % 3] + '" transform="translate(' + ((i % 8) * 290 - 60 - Math.floor(i / 8) * 34) + ' ' + (Math.floor(i / 8) * 190 - 10) + ') skewX(-24)"/>'; break;
      case 'bubbles': for (i = 0; i < 26; i++) s += '<circle cx="' + rnd(1920) + '" cy="' + rnd(1080) + '" r="' + (14 + rnd(80)) + '" fill="none" stroke-width="7" stroke="' + [a, b, c][i % 3] + '"/>'; o *= 1.4; break;
      case 'dots': for (i = 0; i < 24 * 14; i++) s += '<circle cx="' + ((i % 24) * 84 + (Math.floor(i / 24) % 2) * 42) + '" cy="' + Math.floor(i / 24) * 80 + '" r="' + (4 + Math.floor(i / 24) * 1.7) + '" fill="' + a + '"/>'; break;
      case 'stripes': for (i = 0; i < 14; i++) s += '<path fill="' + (i % 2 ? a : b) + '" d="M' + (i * 220 - 700) + ' 1080l600-1080h110l-600 1080z"/>'; break;
      case 'checker': for (i = 0; i < 16 * 9; i++) if ((i + Math.floor(i / 16)) % 2) s += '<path fill="' + b + '" d="M' + (i % 16) * 120 + ' ' + Math.floor(i / 16) * 120 + 'h120v120h-120z"/>'; o *= 0.5; break;
      case 'snow': o = 0.6; for (i = 0; i < 90; i++) s += '<circle cx="' + rnd(1920) + '" cy="' + rnd(1080) + '" r="' + (2 + rnd(7)) + '" fill="#ffffff" opacity="' + (3 + rnd(6)) / 10 + '"/>'; break;
      case 'scan': for (i = 0; i < 135; i++) s += '<path fill="' + a + '" d="M0 ' + i * 8 + 'h1920v2H0z"/>'; break;
      case 'rays': for (i = 0; i < 12; i++) s += '<path fill="' + a + '" d="M960 1200L' + (i * 420 - 1400) + ' -100h190z"/>'; o *= 0.8; break;
      case 'hearts': for (i = 0; i < 20; i++) s += '<path fill="' + [a, b, c][i % 3] + '" transform="translate(' + rnd(1920) + ' ' + rnd(1080) + ') rotate(' + (rnd(60) - 30) + ') scale(' + (3 + rnd(5)) + ')" d="' + ICONS.heart + '"/>'; break;
      case 'leaves': for (i = 0; i < 24; i++) s += '<path fill="' + [b, a][i % 4 === 0 ? 1 : 0] + '" transform="translate(' + (i % 2 ? rnd(420) : 1500 + rnd(420)) + ' ' + rnd(1080) + ') rotate(' + rnd(360) + ')" d="M0 0c70-130 230-130 330 0-100 130-260 130-330 0z"/>'; break;
      case 'tri': s = '<circle cx="1660" cy="200" r="330" fill="' + b + '"/><path fill="' + a + '" d="M0 1080V420l660 660z"/><path fill="' + c + '" d="M900 700h380v380H900z"/>'; o = 0.22; break;
      case 'paper': for (i = 0; i < 48; i++) s += '<path stroke="#fff" stroke-width="' + (i % 4 ? 1 : 3) + '" d="M' + i * 40 + ' 0v1080M0 ' + i * 40 + 'h1920"/>'; o = 0.13; break;
      case 'waves': [[a, 640], [b, 780], [c, 910]].forEach(function (w) { s += '<path fill="' + w[0] + '" d="M0 ' + w[1] + 'c320-170 640-170 960 0s640 170 960 0V1080H0z"/>'; }); break;
      case 'hills': s = '<path fill="' + b + '" d="M0 860 420 480l330 300 360-420 810 560v160H0z"/><path fill="' + a + '" d="M0 1000l560-280 420 240 460-300 480 280v140H0z"/>'; break;
      case 'sun': s = '<circle cx="1500" cy="1080" r="620" fill="' + a + '"/><circle cx="1500" cy="1080" r="450" fill="' + b + '"/><circle cx="1500" cy="1080" r="280" fill="' + c + '"/>'; break;
      case 'nuts': s = '<g fill="' + a + '">'; for (i = 0; i < 16; i++) s += nut(110 + (i % 6) * 340 + rnd(90), 120 + Math.floor(i / 6) * 380 + rnd(120), 0.8 + rnd(9) / 10, rnd(180)); s += '</g>'; break;
      case 'petals': for (i = 0; i < 22; i++) s += '<path fill="' + [a, b, c][i % 3] + '" transform="translate(' + rnd(1920) + ' ' + rnd(1080) + ') rotate(' + rnd(360) + ') scale(' + (1 + rnd(12) / 10) + ')" d="M0 0c30-40 70-30 80 0-10 30-50 40-80 0z"/>'; break;
      case 'stars': o = 0.55; for (i = 0; i < 110; i++) s += '<circle cx="' + rnd(1920) + '" cy="' + rnd(1080) + '" r="' + (1 + rnd(3)) + '" fill="' + ['#ffffff', a, b][i % 3] + '"/>'; break;
      case 'grid': o = 0.16; for (i = 0; i <= 24; i++) s += '<path stroke="' + b + '" stroke-width="2" d="M960 560L' + (i * 400 - 3840) + ' 1080"/>'; for (i = 0; i < 9; i++) s += '<path stroke="' + a + '" stroke-width="2" d="M0 ' + (560 + i * i * 8) + 'H1920"/>'; break;
    }
    return s ? 'url("data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1920 1080" preserveAspectRatio="none"><g opacity="' + o + '">' + s + '</g></svg>').replace(/'/g, '%27').replace(/\(/g, '%28').replace(/\)/g, '%29') + '"),' : '';
  },
  back: function (t) { return Theme.shape(t) + 'linear-gradient(160deg,' + t[2] + ',' + t[3] + ')'; },
  /* The theme list shows small ready-made pictures (th/); drawing twenty backgrounds takes a TV too long. */
  small: function (t) { var g = 'linear-gradient(160deg,' + t[2] + ',' + t[3] + ')'; return t[10] && t[10].mine || !t[10] && t[7] === 'none' ? g : 'url("th/' + t[0] + '.jpg"),' + g; },
  apply: function (id) {
    var t = Theme.get(id), v = Theme.vars(t), k;
    for (k in v) document.documentElement.style.setProperty('--' + k, v[k]);
    document.documentElement.setAttribute('data-look', t[8]);
    var bg = $('bg'), h = document.documentElement; bg.style.backgroundImage = Theme.back(t); h.removeAttribute('data-photo');
    Theme.now = t[0]; if (!t[10]) return;
    h.setAttribute('data-photo', '');
    Photo.full(t, function (u) { if (Theme.now === t[0]) bg.style.backgroundImage = 'url("' + u + '")'; });
  }
};
