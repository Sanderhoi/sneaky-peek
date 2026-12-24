/* The Sneaky Peek cat, on a few quiet spots: loading, empty lists and errors. purr.js does the rest.
   cat.png and walk.png are both drawn from the same model of the cat. */
var Cat = {
  img: function (src) { var i = el('', undefined, 'img'); i.src = src; i.alt = ''; return i; },
  /* The cat in front of the play screen of the logo */
  make: function () {
    var d = el('cat scr');
    d.innerHTML = '<svg viewBox="225 140 570 402"><rect x="232" y="150" width="555" height="382" rx="64" fill="#ffd584"/><rect x="252" y="170" width="514" height="341" rx="48" fill="#ff8f2e"/>' +
      '<path d="M300 170H718a48 48 0 0 1 48 48V245Q589 423 252 436V218a48 48 0 0 1 48-48z" fill="#ffb84a"/><path d="M502 241L693 341 502 445z" fill="#fff0c4" stroke="#fff0c4" stroke-width="32" stroke-linejoin="round"/></svg>';
    return add(d, Cat.img('cat.png'));
  },
  /* Loading: the cat from the side, walking round a ball of yarn that lies still. walk.png holds 16 steps next to each other. */
  walk: function () {
    var y = el('yarn'), end = 'M47 81C62 92 76 95 88 90s14-14 5-16', w = function (d, c, n) { return '<path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="' + n + '" stroke-linecap="round"/>'; };
    y.innerHTML = '<svg viewBox="0 0 100 100">' + w(end, '#cbb8dc', 11) + '<circle cx="47" cy="47" r="44" fill="#cbb8dc"/>' + w(end, '#0a090d', 8.500) + w(end, '#d8453f', 4) +
      '<circle cx="47" cy="47" r="41" fill="#b32323" stroke="#0a090d" stroke-width="3.500"/>' +
      w('M10 38C24 20 44 10 66 12M8 50C24 28 50 17 77 22M11 62C28 38 56 26 84 34', '#e0605a', 3.500) +
      w('M22 76C24 60 34 48 47 41M35 84C35 68 45 54 60 46M50 86C49 72 58 60 74 52M65 82C64 74 71 66 83 60', '#7d1418', 3.500) + '</svg>';
    return add(el('cat walk'), y, add(el('turn'), add(el('step'), Cat.img('walk.png'))));
  },
  /* A message with the cat above it */
  say: function (id, m) {
    var b = $(id), busy = /…/.test(m); if (m && b.cat_ === m) return; b.cat_ = m; b.innerHTML = ''; if (!m) return;
    add(b, busy ? Cat.walk() : Cat.make(), el('', m));
  }
};
