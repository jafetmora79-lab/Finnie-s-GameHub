/* Shared by index.html (app.js) and game.html (game.js). */
var Hub = (function () {
  var PLACEHOLDER = 'images/placeholder.svg';
  var reduce = !!(window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches);

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function safeUrl(u) { return typeof u === 'string' && /^https?:\/\//i.test(u) ? u : null; }
  function parts(title) {
    var i = title.indexOf(':');
    return i < 0 ? { main: title, sub: '' } : { main: title.slice(0, i), sub: title.slice(i + 1).trim() };
  }
  function accent(g) { return (g.theme && g.theme.accent) || '#9aa3ff'; }
  function pageUrl(g) { return 'game.html?g=' + encodeURIComponent(g.id); }
  function cover(g) { return (g.screenshots || []).filter(Boolean)[0] || PLACEHOLDER; }
  function fact(g, name) {
    var f = ((g.about && g.about.facts) || []).filter(function (x) { return x[0] === name; })[0];
    return f ? f[1] : '';
  }
  function image(src, cls, alt) {
    var img = el('img', cls);
    img.alt = alt || '';
    img.decoding = 'async';
    img.onerror = function () { img.onerror = null; img.src = PLACEHOLDER; };
    if (src) img.src = src;
    return img;
  }
  function icon(name) { var i = el('img', 'ic'); i.alt = ''; i.src = 'images/icons/' + name + '.png'; return i; }
  function withIcon(n, name) { n.insertBefore(icon(name), n.firstChild); return n; }
  /* The gold "play" button, (green for jam entries), or null when the game has no link yet. */
  function playButton(g, cls) {
    var url = safeUrl(g.demoUrl);
    if (!url) return null;
    var label = g.playLabel || 'Play demo';
    var a = el('a', 'play' + (g.jam ? ' open' : '') + (cls ? ' ' + cls : ''), label);
    a.href = url; a.target = '_blank'; a.rel = 'noopener noreferrer';
    a.setAttribute('aria-label', label + ': ' + parts(g.title).main + ' (opens in a new tab)');
    return a;
  }
  /* Optional download button; text is the short label shown on it. */
  function downloadButton(g, text) {
    var d = g.download, url = d && safeUrl(d.url);
    if (!url) return null;
    var full = (d.label || 'Download') + (d.size ? ' (' + d.size + ')' : '');
    var a = withIcon(el('a', 'ghost', text || full), 'download');
    a.href = url;
    a.setAttribute('aria-label', full + ': ' + parts(g.title).main);
    return a;
  }
  /* Small facts row: genre and engine, only when games.json has them. */
  function specs(g) {
    var ul = el('ul', 'specs');
    [fact(g, 'Genre'), fact(g, 'Engine')].filter(Boolean).forEach(function (t) { ul.appendChild(el('li', null, t)); });
    return ul.childNodes.length ? ul : null;
  }

  /* Pixel weather drifting over the banner. theme.fx picks one of these. */
  var FX = {
    embers: { n: 46, vx: [-6, 10], vy: [-46, -16], size: [2, 4], alpha: [.35, .95] },
    snow:   { n: 70, vx: [-14, 4], vy: [16, 46], size: [2, 5], alpha: [.3, .85], color: '#ffffff' },
    mist:   { n: 16, vx: [6, 20], vy: [-1, 1], size: [90, 220], alpha: [.025, .07], flat: true },
    dust:   { n: 40, vx: [10, 34], vy: [-5, 5], size: [2, 4], alpha: [.2, .6] }
  };
  function weather(canvas) {
    var ctx = canvas.getContext('2d'), list = [], kind = null, color = '#fff', w = 0, h = 0, raf = 0, last = 0, seen = true;
    function rnd(r) { return r[0] + Math.random() * (r[1] - r[0]); }
    function size() {                     // on a new size, spread the particles over it again
      var cw = canvas.clientWidth, ch = canvas.clientHeight;
      if (cw === w && ch === h) return;
      w = canvas.width = cw; h = canvas.height = ch;
      list.forEach(function (p) { p.x = Math.random() * w; p.y = Math.random() * h; });
    }
    function frame(t) {
      raf = 0;
      if (!kind || !seen || document.hidden) return;
      var dt = Math.min(.05, (t - last) / 1000 || 0); last = t;
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = color;
      list.forEach(function (p) {
        p.x += p.vx * dt; p.y += p.vy * dt;
        if (p.x > w) p.x = -p.w; else if (p.x < -p.w) p.x = w;
        if (p.y > h) p.y = -p.h; else if (p.y < -p.h) p.y = h;
        ctx.globalAlpha = p.a;
        ctx.fillRect(Math.round(p.x / 2) * 2, Math.round(p.y / 2) * 2, p.w, p.h);
      });
      raf = requestAnimationFrame(frame);
    }
    function wake() { if (!raf && !reduce) raf = requestAnimationFrame(frame); }
    if (!reduce) {
      if (window.ResizeObserver) new ResizeObserver(size).observe(canvas); else window.addEventListener('resize', size);
      document.addEventListener('visibilitychange', wake);
      if (window.IntersectionObserver) new IntersectionObserver(function (e) { seen = e[e.length - 1].isIntersecting; wake(); }).observe(canvas);
    }
    return function set(g) {
      if (reduce) return;
      size();
      kind = FX[g.theme && g.theme.fx];
      ctx.clearRect(0, 0, w, h);
      if (!kind) return;
      color = kind.color || accent(g);
      list = [];
      var n = Math.round(kind.n * Math.min(1, Math.max(.4, w / 1200)));
      for (var i = 0; i < n; i++) {
        var s = Math.round(rnd(kind.size));
        list.push({ x: Math.random() * w, y: Math.random() * h, w: s, h: kind.flat ? Math.round(s / 6) : s, vx: rnd(kind.vx), vy: rnd(kind.vy), a: rnd(kind.alpha) });
      }
      wake();
    };
  }

  function games() {
    return fetch('games.json', { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); });
  }
  var LOAD_ERROR = 'Could not load the games list. If you opened this file directly, serve the folder with a local web server instead.';

  return { reduce: reduce, el: el, safeUrl: safeUrl, parts: parts, accent: accent, pageUrl: pageUrl, cover: cover, image: image,
    icon: icon, withIcon: withIcon, playButton: playButton, downloadButton: downloadButton, specs: specs, weather: weather, games: games, LOAD_ERROR: LOAD_ERROR };
})();
