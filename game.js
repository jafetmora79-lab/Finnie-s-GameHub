(function () {
  var el = Hub.el, parts = Hub.parts;
  var root = document.getElementById('game');

  function section(title, icon) {
    var s = el('section', 'gsec');
    s.appendChild(Hub.withIcon(el('h2', null, title), icon));
    return s;
  }

  /* "A D / Space (S + Space)" -> the key names become keycaps, the rest stays text. */
  function keys(text) {
    var dd = el('dd');
    text.split(/\b(WASD|Space|Esc|Shift|Ctrl|Enter|Tab|A(?! [a-z])|[B-Z])\b/).forEach(function (t, i) {
      if (i % 2) dd.appendChild(el('kbd', null, t));
      else if (t) dd.appendChild(document.createTextNode(t));
    });
    return dd;
  }

  function banner(g, sub) {
    var h = g.hero || {}, src = h.image || Hub.cover(g);
    var stage = el('section', 'stage solo');
    var backs = el('div', 'backs');
    backs.setAttribute('aria-hidden', 'true');
    backs.appendChild(Hub.image(src, 'back on'));
    stage.appendChild(backs);
    var fx = el('canvas', 'fx');
    fx.setAttribute('aria-hidden', 'true');
    stage.appendChild(fx);

    var wrap = el('div', 'wrap select');
    var c = el('div', 'copy on');
    var back = el('a', 'crumb', '← All games');
    back.href = 'index.html#games';
    c.appendChild(back);
    c.appendChild(el('p', 'kick', g.jam || g.status || 'In the workshop'));
    c.appendChild(el('h1', 'title', parts(g.title).main));
    if (sub) c.appendChild(el('p', 'sub', sub));
    var specs = Hub.specs(g);
    if (specs) c.appendChild(specs);
    var cta = el('div', 'cta');
    cta.appendChild(Hub.playButton(g, 'big') || el('p', 'blurb', 'No play link yet.'));
    var dl = Hub.downloadButton(g, (g.download && g.download.short) || 'Windows');
    if (dl) cta.appendChild(dl);
    c.appendChild(cta);
    var copies = el('div', 'copies');
    copies.appendChild(c);
    wrap.appendChild(copies);
    var frame = el('div', 'frame'), screens = el('div', 'screens');
    var art = Hub.image(src, 'art on'), box = el('div', 'screenbox');
    art.style.objectPosition = h.focus || '50% 50%';
    screens.appendChild(art);
    frame.appendChild(screens);
    box.appendChild(frame);
    wrap.appendChild(box);
    stage.appendChild(wrap);
    root.appendChild(stage);
    Hub.weather(fx)(g);
  }

  function render(g, list) {
    var p = parts(g.title), a = g.about || {}, sub = p.sub || a.tagline || '';
    document.documentElement.style.setProperty('--tint', Hub.accent(g));
    document.title = p.main + ' | Finnie\'s GameHub';
    var meta = document.querySelector('meta[name="description"]');
    if (meta) meta.setAttribute('content', (a.tagline ? a.tagline + ' ' : '') + (g.description || ''));
    root.textContent = '';
    banner(g, sub);

    /* trailer (nothing downloads until it is played) */
    if (g.video && g.video.src) {
      var t = section('Trailer', 'monitor'), v = el('video');
      t.id = 'trailer'; t.classList.add('wrap');
      v.controls = true; v.preload = 'none'; v.playsInline = true;
      if (g.video.poster) v.poster = g.video.poster;
      v.setAttribute('aria-label', p.main + ' trailer' + (g.video.length ? ', ' + g.video.length : ''));
      v.src = g.video.src;
      t.appendChild(v);
      root.appendChild(t);
    }

    /* gallery: a row of captioned pictures, in order */
    if (a.gallery && a.gallery.items && a.gallery.items.length) {
      var ga = section(a.gallery.title || 'Gallery', 'star'), ol = el('ol', 'gallery');
      ga.classList.add('wrap');
      if (a.gallery.text) ga.appendChild(el('p', null, a.gallery.text));
      a.gallery.items.forEach(function (it) {
        var li = el('li'), pic = el('span', 'thumb'), img = Hub.image(null, null, it.title);
        img.loading = 'lazy'; img.src = it.image;
        pic.appendChild(img); li.appendChild(pic);
        li.appendChild(el('h3', null, it.title));
        if (it.text) li.appendChild(el('p', null, it.text));
        ol.appendChild(li);
      });
      ga.appendChild(ol);
      root.appendChild(ga);
    }

    var body = el('div', 'wrap gbody'), main = el('div', 'gmain');

    var about = section('About the game', 'book');
    var intro = (a.intro || []).filter(Boolean);
    if (a.tagline && a.tagline !== sub) about.appendChild(el('p', 'lede', a.tagline));
    if (intro.length) intro.forEach(function (t) { about.appendChild(el('p', null, t)); });
    else if (g.description && g.description.replace(/\.$/, '') !== sub.replace(/\.$/, '')) about.appendChild(el('p', null, g.description));
    if (a.soon) about.appendChild(el('p', 'soon', 'More about this game is coming soon.'));
    main.appendChild(about);

    if (a.points && a.points.length) {
      var s = section(a.pointsTitle || 'What you do', 'star'), ul = el('ul', 'plist');
      a.points.forEach(function (t) { ul.appendChild(el('li', null, t)); });
      s.appendChild(ul); main.appendChild(s);
    }
    if (a.controls && a.controls.length) {
      var k = section(a.controlsTitle || 'Controls', 'gamepad'), dl = el('dl', 'keys');
      a.controls.forEach(function (row) {
        var r = el('div');
        r.appendChild(el('dt', null, row[0])); r.appendChild(keys(row[1]));
        dl.appendChild(r);
      });
      k.appendChild(dl);
      if (a.controlsNote) k.appendChild(el('p', 'soon', a.controlsNote));
      main.appendChild(k);
    }
    if (a.progress) {
      var pr = section("Where it's at", 'flask');
      pr.appendChild(el('p', null, a.progress)); main.appendChild(pr);
    }
    body.appendChild(main);

    var side = el('aside', 'facts'), inner = el('div');
    inner.appendChild(Hub.withIcon(el('h2', null, 'Game info'), 'info'));
    var info = el('dl');
    [['Status', g.status || 'In the workshop']].concat(g.jam ? [['Jam', g.jam]] : [], a.facts || []).forEach(function (f) {
      info.appendChild(el('dt', null, f[0])); info.appendChild(el('dd', null, f[1]));
    });
    inner.appendChild(info);
    var play = Hub.playButton(g);
    if (play) inner.appendChild(play);
    var dl = Hub.downloadButton(g);
    if (dl) {
      inner.appendChild(dl);
      if (g.download.note) inner.appendChild(el('p', 'dlnote', g.download.note));
    }
    side.appendChild(inner);
    body.appendChild(side);
    root.appendChild(body);

    var others = list.filter(function (x) { return x.id !== g.id; });
    if (others.length) {
      var more = el('section', 'wrap others');
      more.appendChild(el('h2', null, 'Pick another world'));
      var rail = el('div', 'rail');
      others.forEach(function (o) {
        var link = el('a', 'pick'), thumb = el('span', 'thumb'), img = Hub.image(null);
        link.href = Hub.pageUrl(o);
        link.style.setProperty('--c', Hub.accent(o));
        img.loading = 'lazy'; img.src = Hub.cover(o);
        thumb.appendChild(img); link.appendChild(thumb);
        link.appendChild(el('span', 'name', parts(o.title).main));
        rail.appendChild(link);
      });
      more.appendChild(rail);
      root.appendChild(more);
    }
  }

  function jumpToTrailer() {
    var t = location.hash === '#trailer' && document.getElementById('trailer');
    if (t) t.scrollIntoView();
  }

  function message(text, link) {
    root.textContent = '';
    var p = el('p', 'wrap note', text);
    if (link) { var a = el('a', null, 'See all games'); a.href = 'index.html#games'; p.appendChild(a); }
    root.appendChild(p);
  }

  var id = new URLSearchParams(location.search).get('g') || location.hash.replace('#', '');
  Hub.games()
    .then(function (list) {
      var g = list.filter(function (x) { return x.id === id; })[0];
      if (g) { render(g, list); jumpToTrailer(); } else message('We could not find that game. ', true);
    })
    .catch(function (e) { if (window.console) console.error(e); message(Hub.LOAD_ERROR); });
})();
