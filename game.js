(function () {
  var root = document.getElementById('game');
  var PLACEHOLDER = 'images/placeholder.svg';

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
  function icon(name) {
    var i = el('img', 'ic');
    i.src = 'images/icons/' + name + '.png'; i.alt = ''; i.setAttribute('aria-hidden', 'true');
    return i;
  }
  function downloadLink(d) {
    var a = el('a', 'link dl', (d.label || 'Download') + (d.size ? ' (' + d.size + ')' : ''));
    a.insertBefore(icon('download'), a.firstChild);
    a.href = d.url;
    return a;
  }
  function section(title, ic) {
    var s = el('section', 'gsec');
    var h = s.appendChild(el('h2', 'h2', null));
    if (ic) h.appendChild(icon(ic));
    h.appendChild(el('span', null, title));
    return s;
  }

  function render(g) {
    var p = parts(g.title), a = g.about || {}, h = g.hero || {};
    var accent = (g.theme && g.theme.accent) || '#9aa3ff';
    document.documentElement.style.setProperty('--tint', accent);
    document.title = p.main + ' | Finnie\'s GameHub';
    var meta = document.querySelector('meta[name="description"]');
    if (meta) meta.setAttribute('content', (a.tagline ? a.tagline + ' ' : '') + (g.description || ''));
    root.textContent = '';
    root.style.setProperty('--c', accent);

    /* banner */
    var feature = el('div', 'feature');
    var slide = el('article', 'slide on');
    var img = el('img', 'art');
    img.alt = ''; img.decoding = 'async';
    img.src = h.image || (g.screenshots && g.screenshots[0]) || PLACEHOLDER;
    img.style.objectPosition = h.focus || '50% 50%';
    img.onerror = function () { img.onerror = null; img.src = PLACEHOLDER; };
    slide.appendChild(img);
    var c = el('div', 'copy');
    var kick = g.jam || g.status || 'In the workshop';
    c.appendChild(el('p', 'kick', kick));
    c.appendChild(el('h1', null, p.main));
    var sub = p.sub || a.tagline || '';
    if (sub) c.appendChild(el('p', 'sub', sub));
    c.appendChild(el('div', 'bar'));
    var cta = el('div', 'cta');
    var demo = safeUrl(g.demoUrl);
    if (demo) {
      var play = el('a', 'play' + (g.jam ? ' open' : ''), g.playLabel || 'Play demo');
      play.href = demo; play.target = '_blank'; play.rel = 'noopener noreferrer';
      play.setAttribute('aria-label', (g.playLabel || 'Play demo') + ': ' + p.main + ' (opens in a new tab)');
      cta.appendChild(play);
    } else {
      cta.appendChild(el('p', 'blurb', 'No play link yet.'));
    }
    var dl = g.download && safeUrl(g.download.url);
    if (dl) cta.appendChild(downloadLink(g.download));
    c.appendChild(cta);
    slide.appendChild(c);
    var slides = el('div', 'slides'); slides.appendChild(slide); feature.appendChild(slides);
    root.appendChild(feature);

    /* trailer (nothing downloads until it is played) */
    if (g.video && g.video.src) {
      var t = section('Trailer', 'monitor');
      t.id = 'trailer';
      var v = el('video', 'trailer');
      v.controls = true; v.preload = 'none'; v.playsInline = true;
      if (g.video.poster) v.poster = g.video.poster;
      v.setAttribute('aria-label', p.main + ' trailer' + (g.video.length ? ', ' + g.video.length : ''));
      v.src = g.video.src;
      t.appendChild(v);
      root.appendChild(t);
      if (location.hash === '#trailer') t.scrollIntoView();
    }

    /* body */
    var body = el('div', 'gbody');
    var main = el('div', 'gmain');

    var about = section('About the game', 'book');
    var intro = (a.intro || []).filter(Boolean);
    if (a.tagline && a.tagline !== sub) about.appendChild(el('p', 'lede', a.tagline));
    if (intro.length) intro.forEach(function (t) { about.appendChild(el('p', null, t)); });
    else if (g.description && g.description.replace(/\.$/, '') !== sub.replace(/\.$/, '')) about.appendChild(el('p', null, g.description));
    if (a.soon) about.appendChild(el('p', 'soon', 'More about this game is coming soon.'));
    main.appendChild(about);

    if (a.points && a.points.length) {
      var s = section(a.pointsTitle || 'What you do', 'star');
      var ul = el('ul', 'plist');
      a.points.forEach(function (t) { ul.appendChild(el('li', null, t)); });
      s.appendChild(ul); main.appendChild(s);
    }
    if (a.controls && a.controls.length) {
      var k = section(a.controlsTitle || 'Controls', 'gamepad');
      var grid = el('dl', 'keys');
      a.controls.forEach(function (row) { grid.appendChild(el('dt', null, row[0])); grid.appendChild(el('dd', null, row[1])); });
      k.appendChild(grid);
      if (a.controlsNote) k.appendChild(el('p', 'soon', a.controlsNote));
      main.appendChild(k);
    }
    if (a.progress) {
      var pr = section("Where it's at", 'flask');
      pr.appendChild(el('p', null, a.progress)); main.appendChild(pr);
    }
    body.appendChild(main);

    /* sidebar */
    var side = el('aside', 'facts');
    var ft = el('h2', 'ftitle', 'Game info');
    ft.insertBefore(icon('info'), ft.firstChild);
    side.appendChild(ft);
    var dl = el('dl');
    function row(k, v) { dl.appendChild(el('dt', null, k)); dl.appendChild(el('dd', null, v)); }
    row('Status', g.status || 'In the workshop');
    if (g.jam) row('Jam', g.jam);
    (a.facts || []).forEach(function (f) { row(f[0], f[1]); });
    side.appendChild(dl);
    if (demo) {
      var b = el('a', 'btn' + (g.jam ? ' open' : ''), g.playLabel || 'Play demo');
      b.href = demo; b.target = '_blank'; b.rel = 'noopener noreferrer';
      side.appendChild(b);
    }
    if (dl) {
      var dp = el('p', 'dlrow'); dp.appendChild(downloadLink(g.download)); side.appendChild(dp);
      if (g.download.note) side.appendChild(el('p', 'dlnote', g.download.note));
    }
    body.appendChild(side);
    root.appendChild(body);
  }

  var id = new URLSearchParams(location.search).get('g') || location.hash.replace('#', '');
  fetch('games.json', { cache: 'no-cache' })
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(function (list) {
      var g = list.filter(function (x) { return x.id === id; })[0];
      if (!g) {
        root.textContent = '';
        root.appendChild(el('p', 'note', 'We could not find that game. '));
        var a = el('a', null, 'See all games'); a.href = 'index.html#games'; root.lastChild.appendChild(a);
        return;
      }
      render(g);
    })
    .catch(function () {
      root.textContent = '';
      root.appendChild(el('p', 'note', 'Could not load the games list. If you opened this file directly, serve the folder with a local web server instead.'));
    });
})();
