(function () {
  var PLACEHOLDER = 'images/placeholder.svg';
  var root = document.getElementById('games-grid');

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function safeUrl(u) { return typeof u === 'string' && /^https?:\/\//i.test(u) ? u : null; }

  var DEFAULT = { to: '#0b3d91', accent: '#6ea8ff' };
  var current = null;
  var themes = {};
  var meta = document.querySelector('meta[name="theme-color"]');

  function applyTheme(t) {
    var r = document.documentElement.style;
    r.setProperty('--to', t.to || DEFAULT.to);
    r.setProperty('--accent', t.accent || DEFAULT.accent);
    if (meta) meta.setAttribute('content', '#000000');
  }
  function restore() { applyTheme(current && themes[current] ? themes[current] : DEFAULT); }
  function select(g, cardEl, btn) {
    [].forEach.call(document.querySelectorAll('.card.active'), function (c) { c.classList.remove('active'); });
    [].forEach.call(document.querySelectorAll('.title-btn'), function (b) { b.setAttribute('aria-pressed', 'false'); });
    if (current === g.id || !g.theme) { current = null; applyTheme(DEFAULT); return; }
    current = g.id;
    applyTheme(g.theme);
    cardEl.classList.add('active');
    btn.setAttribute('aria-pressed', 'true');
  }

  function card(g) {
    var isPh = !!g.placeholder;
    var c = el('article', 'card' + (isPh ? ' placeholder' : ''));
    var shots = (g.screenshots || []).filter(Boolean);

    var img = el('img', 'shot');
    img.loading = 'lazy';
    img.alt = shots.length ? g.title + ' screenshot' : 'Screenshot coming soon for ' + g.title;
    img.src = shots[0] || PLACEHOLDER;
    img.onerror = function () { img.onerror = null; img.src = PLACEHOLDER; };
    if (shots.length) c.appendChild(img);
    c.dataset.game = g.id;

    if (shots.length > 1) {
      var t = el('div', 'thumbs');
      shots.forEach(function (s, i) {
        var b = el('button'); b.type = 'button';
        b.setAttribute('aria-label', 'Show screenshot ' + (i + 1));
        if (i === 0) b.setAttribute('aria-current', 'true');
        var im = el('img'); im.src = s; im.alt = ''; im.loading = 'lazy';
        b.appendChild(im);
        b.onclick = function () {
          img.src = s;
          [].forEach.call(t.children, function (x) { x.removeAttribute('aria-current'); });
          b.setAttribute('aria-current', 'true');
        };
        t.appendChild(b);
      });
      c.appendChild(t);
    }

    var body = el('div', 'body');
    var h = el('h3');
    var tb = el('button', 'title-btn', g.title);
    tb.type = 'button';
    tb.setAttribute('aria-pressed', 'false');
    tb.title = 'Click to change the page mood';
    tb.onclick = function () { select(g, c, tb); };
    h.appendChild(tb);
    body.appendChild(h);

    var badges = el('div', 'badges');
    badges.appendChild(el('span', 'badge', g.status || 'In the workshop'));
    if (g.jam) badges.appendChild(el('span', 'badge jam', g.jam));
    body.appendChild(badges);

    if (g.description) body.appendChild(el('p', 'desc', g.description));

    var actions = el('div', 'actions');
    var demo = safeUrl(g.demoUrl);
    if (demo) {
      var a = el('a', 'btn', g.id === 'bred-to-kill' ? 'Play on OpenGame' : 'Play demo');
      a.href = demo; a.target = '_blank'; a.rel = 'noopener noreferrer';
      a.setAttribute('aria-label', 'Play demo of ' + g.title + ' (opens in a new tab)');
      actions.appendChild(a);
    }
    var repo = safeUrl(g.repoUrl);
    if (repo) {
      var r = el('a', 'link', 'Source');
      r.href = repo; r.target = '_blank'; r.rel = 'noopener noreferrer';
      actions.appendChild(r);
    }
    if (actions.children.length) body.appendChild(actions);

    c.appendChild(body);

    // Each card sits in its own slot (CSS pushes the block out from the back on hover/focus).
    var slot = el('div', 'slot');
    slot.appendChild(c);
    // Hover (or keyboard focus) previews this game's mood; leaving goes back to the pinned one (or the default).
    if (g.theme) {
      themes[g.id] = g.theme;
      var canHover = window.matchMedia && matchMedia('(hover:hover)').matches;
      if (canHover) {
        slot.addEventListener('pointerenter', function () { applyTheme(g.theme); });
        slot.addEventListener('pointerleave', restore);
      }
      slot.addEventListener('focusin', function () { applyTheme(g.theme); });
      slot.addEventListener('focusout', restore);
    }
    return slot;
  }

  fetch('games.json', { cache: 'no-cache' })
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(function (list) {
      root.textContent = '';
      list.forEach(function (g) { root.appendChild(card(g)); });

    })
    .catch(function () {
      root.textContent = '';
      root.appendChild(el('p', 'note', 'Could not load the games list. If you opened this file directly, serve the folder with a local web server instead.'));
    });
})();
