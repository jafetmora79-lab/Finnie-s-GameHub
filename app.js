(function () {
  var PLACEHOLDER = 'images/placeholder.svg';
  var ROTATE_MS = 7000;
  var grid = document.getElementById('games-grid');
  var slidesEl = document.getElementById('slides');
  var dotsEl = document.getElementById('dots');
  var feature = document.getElementById('feature');
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches;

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
  function daysLeft(g) {
    if (!g.jamDeadline) return null;
    var d = Math.ceil((new Date(g.jamDeadline + 'T23:59:59') - new Date()) / 86400000);
    return d >= 0 ? d : null;
  }
  function icon(name) {
    var i = el('img', 'ic');
    i.src = 'images/icons/' + name + '.png'; i.alt = ''; i.setAttribute('aria-hidden', 'true');
    return i;
  }
  function playLabel(g) { return g.playLabel || 'Play demo'; }

  /* ---------- featured banner (rotates) ---------- */
  var slides = [], dots = [], current = -1, timer = null, paused = false;

  function buildSlide(g, i) {
    var h = g.hero, p = parts(g.title);
    var s = el('article', 'slide');
    s.setAttribute('role', 'group');
    s.setAttribute('aria-roledescription', 'slide');
    s.setAttribute('aria-label', (i + 1) + ' of ' + FEATURED.length + ': ' + p.main);
    s.setAttribute('aria-hidden', 'true');

    var img = el('img', 'art');
    img.alt = '';
    img.decoding = 'async';
    img.style.objectPosition = h.focus || '50% 50%';
    img.dataset.src = h.image;
    s.appendChild(img);

    var c = el('div', 'copy');
    var kick = h.kicker || g.status || '';
    var dl = daysLeft(g);
    if (g.jam) kick = g.jam.split(' · ')[0] + (dl != null ? ' · ' + dl + (dl === 1 ? ' day' : ' days') + ' left' : '');
    var subText = p.sub;
    if (g.jam && !subText) subText = h.kicker || '';
    if (g.tag) kick = g.tag + (kick ? ' \u00b7 ' + kick : '');
    if (kick) c.appendChild(el('p', 'kick', kick));
    c.appendChild(el('h1', null, p.main));
    if (subText) c.appendChild(el('p', 'sub', subText));
    c.appendChild(el('div', 'bar'));
    var blurb = h.blurb || g.description;
    if (blurb) c.appendChild(el('p', 'blurb', blurb));

    var cta = el('div', 'cta');
    var demo = safeUrl(g.demoUrl);
    if (demo) {
      var a = el('a', 'play' + (g.jam ? ' open' : ''), playLabel(g));
      a.href = demo; a.target = '_blank'; a.rel = 'noopener noreferrer';
      a.setAttribute('aria-label', playLabel(g) + ': ' + p.main + ' (opens in a new tab)');
      cta.appendChild(a);
    }
    var hasVideo = g.video && g.video.src;
    var more = el('a', 'more', hasVideo ? 'Watch trailer →' : 'See more →');
    more.href = 'game.html?g=' + encodeURIComponent(g.id) + (hasVideo ? '#trailer' : '');
    cta.appendChild(more);
    c.appendChild(cta);
    s.appendChild(c);
    return s;
  }

  function load(i) {                      // images load only when a slide is shown or next in line
    var img = slides[i] && slides[i].querySelector('.art');
    if (img && img.dataset.src) { img.src = img.dataset.src; delete img.dataset.src; }
  }

  function show(i) {
    if (!slides.length || i === current) return;
    var prev = current;
    load(i); load((i + 1) % slides.length);
    slides.forEach(function (s) { s.classList.remove('out'); });
    if (prev >= 0) { slides[prev].classList.remove('on'); slides[prev].classList.add('out'); slides[prev].setAttribute('aria-hidden', 'true'); }
    slides[i].classList.add('on'); slides[i].removeAttribute('aria-hidden');
    dots.forEach(function (d, k) { k === i ? d.setAttribute('aria-current', 'true') : d.removeAttribute('aria-current'); });
    document.documentElement.style.setProperty('--tint', accent(FEATURED[i]));
    current = i;
  }

  function schedule() {
    clearTimeout(timer);
    if (reduce || paused || slides.length < 2 || document.hidden) return;
    timer = setTimeout(function () { show((current + 1) % slides.length); schedule(); }, ROTATE_MS);
  }

  var FEATURED = [];
  function initFeature(list) {
    FEATURED = list.filter(function (g) { return g.hero && g.hero.image; });
    if (!FEATURED.length) { feature.hidden = true; return; }
    FEATURED.forEach(function (g, i) {
      var s = buildSlide(g, i); slides.push(s); slidesEl.appendChild(s);
      var d = el('button'); d.type = 'button';
      d.setAttribute('aria-label', 'Show ' + parts(g.title).main);
      d.onclick = function () { show(i); schedule(); };
      dots.push(d); dotsEl.appendChild(d);
    });
    if (FEATURED.length < 2) dotsEl.hidden = true;
    show(0);
    feature.addEventListener('pointerenter', function () { paused = true; schedule(); });
    feature.addEventListener('pointerleave', function () { paused = false; schedule(); });
    feature.addEventListener('focusin', function () { paused = true; schedule(); });
    feature.addEventListener('focusout', function () { paused = false; schedule(); });
    document.addEventListener('visibilitychange', schedule);
    schedule();
  }

  /* ---------- cards ---------- */
  function card(g) {
    var p = parts(g.title);
    var c = el('article', 'card' + (g.placeholder ? ' placeholder' : '') + ((g.tag || g.jam) ? ' feat' : ''));
    c.id = 'g-' + g.id;
    c.style.setProperty('--c', accent(g));

    var shots = (g.screenshots || []).filter(Boolean);
    var img = el('img', 'shot');
    img.loading = 'lazy'; img.decoding = 'async';
    img.alt = shots.length ? p.main + ' screenshot' : 'Screenshot coming soon for ' + p.main;
    img.src = shots[0] || PLACEHOLDER;
    img.onerror = function () { img.onerror = null; img.src = PLACEHOLDER; };
    c.appendChild(img);

    var body = el('div', 'in');
    body.appendChild(el('h3', null, p.main));
    var cardSub = p.sub || (g.hero && g.hero.kicker) || '';
    if (cardSub) body.appendChild(el('p', 'sub', cardSub));

    var badges = el('div', 'badges');
    badges.appendChild(el('span', 'badge', g.status || 'In the workshop'));
    if (g.tag) { var tb = el('span', 'badge jam', g.tag); tb.insertBefore(icon('tag'), tb.firstChild); badges.appendChild(tb); }
    if (g.jam) { var jb = el('span', 'badge jam', g.jam); jb.insertBefore(icon('trophy'), jb.firstChild); badges.appendChild(jb); }
    body.appendChild(badges);

    if (g.description) body.appendChild(el('p', 'desc', g.description));

    var actions = el('div', 'actions');
    var demo = safeUrl(g.demoUrl);
    if (demo) {
      var a = el('a', 'btn' + (g.jam ? ' open' : ''), playLabel(g));
      a.href = demo; a.target = '_blank'; a.rel = 'noopener noreferrer';
      a.setAttribute('aria-label', playLabel(g) + ': ' + p.main + ' (opens in a new tab)');
      actions.appendChild(a);
    }
    var dl = g.download && safeUrl(g.download.url);
    if (dl) {
      var w = el('a', 'link', 'Windows');
      w.insertBefore(icon('download'), w.firstChild);
      w.href = dl;
      w.setAttribute('aria-label', (g.download.label || 'Download') + ': ' + p.main + (g.download.size ? ' (' + g.download.size + ')' : ''));
      actions.appendChild(w);
    }
    var repo = safeUrl(g.repoUrl);
    if (repo) {
      var r = el('a', 'link', 'Source');
      r.insertBefore(icon('wrench'), r.firstChild);
      r.href = repo; r.target = '_blank'; r.rel = 'noopener noreferrer';
      actions.appendChild(r);
    }
    var about = el('a', 'link', 'About');
    about.insertBefore(icon('book'), about.firstChild);
    about.href = 'game.html?g=' + encodeURIComponent(g.id);
    about.setAttribute('aria-label', 'About ' + p.main);
    actions.appendChild(about);
    body.appendChild(actions);
    c.appendChild(body);
    return c;
  }

  fetch('games.json', { cache: 'no-cache' })
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(function (list) {
      grid.textContent = '';
      list.forEach(function (g) { grid.appendChild(card(g)); });
      initFeature(list);
    })
    .catch(function () {
      grid.textContent = '';
      grid.appendChild(el('p', 'note', 'Could not load the games list. If you opened this file directly, serve the folder with a local web server instead.'));
    });
})();
