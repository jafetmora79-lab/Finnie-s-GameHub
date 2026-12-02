(function () {
  var PLACEHOLDER = 'images/placeholder.svg';
  var root = document.getElementById('games');

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function safeUrl(u) { return typeof u === 'string' && /^https?:\/\//i.test(u) ? u : null; }

  function card(g) {
    var isPh = !!g.placeholder;
    var c = el('article', 'card' + (isPh ? ' placeholder' : ''));
    var shots = (g.screenshots || []).filter(Boolean);

    var img = el('img', 'shot');
    img.loading = 'lazy';
    img.alt = shots.length ? g.title + ' screenshot' : 'Screenshot coming soon for ' + g.title;
    img.src = shots[0] || PLACEHOLDER;
    img.onerror = function () { img.onerror = null; img.src = PLACEHOLDER; };
    c.appendChild(img);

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
    body.appendChild(el('h3', null, g.title));

    var badges = el('div', 'badges');
    badges.appendChild(g.status ? el('span', 'badge', g.status) : el('span', 'badge todo', 'Status: to be added'));
    if (g.jam) badges.appendChild(el('span', 'badge jam', g.jam));
    body.appendChild(badges);

    body.appendChild(g.description ? el('p', 'desc', g.description)
      : el('p', 'desc todo-text', 'Description to be added.'));

    var actions = el('div', 'actions');
    var demo = safeUrl(g.demoUrl);
    if (demo) {
      var a = el('a', 'btn', 'Play demo');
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
    return c;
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
