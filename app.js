(function () {
  var ROTATE_MS = 7000;
  var el = Hub.el, parts = Hub.parts, accent = Hub.accent;
  var $ = function (id) { return document.getElementById(id); };
  var stage = $('feature'), grid = $('games-grid'), filters = $('filters'), pauseBtn = $('pause');

  function daysLeft(g) {
    if (!g.jamDeadline) return null;
    var d = Math.ceil((new Date(g.jamDeadline + 'T23:59:59') - new Date()) / 86400000);
    return d >= 0 ? d : null;
  }

  /* ---------- select screen ---------- */
  var featured = [], items = [], current = -1, timer = null, hovering = false, stopped = Hub.reduce, setWeather;

  function kicker(g) {
    var dl = daysLeft(g), text = g.jam || (g.hero.kicker || g.status || 'In the workshop');
    if (g.jam && dl != null) text += ' · ' + dl + (dl === 1 ? ' day' : ' days') + ' left';
    return (g.tag ? g.tag + ' · ' : '') + text;
  }

  function buildCopy(g) {
    var p = parts(g.title), c = el('article', 'copy');
    c.appendChild(el('p', 'kick', kicker(g)));
    c.appendChild(el('h2', 'title', p.main));
    var sub = p.sub || (g.jam && g.hero.kicker) || '';
    if (sub) c.appendChild(el('p', 'sub', sub));
    var blurb = g.hero.blurb || g.description;
    if (blurb) c.appendChild(el('p', 'blurb', blurb));
    var specs = Hub.specs(g);
    if (specs) c.appendChild(specs);
    var cta = el('div', 'cta'), play = Hub.playButton(g, 'big');
    if (play) cta.appendChild(play);
    var video = g.video && g.video.src;
    var more = el('a', 'ghost', video ? 'Watch trailer' : 'See more');
    more.href = Hub.pageUrl(g) + (video ? '#trailer' : '');
    more.setAttribute('aria-label', video ? 'Watch trailer: ' + p.main : 'See more about ' + p.main);
    cta.appendChild(more);
    c.appendChild(cta);
    return c;
  }

  function build(g, i) {
    var name = parts(g.title).main, it = { copy: buildCopy(g) };
    it.back = Hub.image(null, 'back');
    it.art = Hub.image(null, 'art');
    it.art.style.objectPosition = g.hero.focus || '50% 50%';
    it.back.dataset.src = it.art.dataset.src = g.hero.image;
    var b = it.pick = el('button', 'pick');
    b.type = 'button';
    b.style.setProperty('--c', accent(g));
    b.setAttribute('aria-label', 'Show ' + name);
    var thumb = el('span', 'thumb');
    thumb.appendChild(Hub.image(Hub.cover(g)));
    b.appendChild(thumb);
    b.appendChild(el('span', 'name', name));
    b.appendChild(el('span', 'time'));
    b.onclick = function () { stop(); show(i); };
    $('backs').appendChild(it.back);
    $('screens').appendChild(it.art);
    $('copies').appendChild(it.copy);
    $('rail').appendChild(b);
    return it;
  }

  function load(i) {                      // art loads only when a game is shown or next in line
    [items[i].back, items[i].art].forEach(function (img) {
      if (img.dataset.src) { img.src = img.dataset.src; delete img.dataset.src; }
    });
  }

  function show(i) {
    if (i === current) return;
    load(i); load((i + 1) % items.length);
    items.forEach(function (it, k) {
      [it.back, it.art, it.copy, it.pick].forEach(function (n) { n.classList.toggle('on', k === i); });
      if (k === i) { it.pick.setAttribute('aria-current', 'true'); it.copy.removeAttribute('aria-hidden'); }
      else { it.pick.removeAttribute('aria-current'); it.copy.setAttribute('aria-hidden', 'true'); }
    });
    document.documentElement.style.setProperty('--tint', accent(featured[i]));
    setWeather(featured[i]);
    current = i;
    var rail = $('rail'), p = items[i].pick;      // keep the pick visible if the rail ever scrolls
    if (rail.scrollWidth > rail.clientWidth) rail.scrollLeft = p.offsetLeft - (rail.clientWidth - p.offsetWidth) / 2;
    schedule();
  }
  function step(d) { stop(); show((current + d + items.length) % items.length); }

  function schedule() {
    clearTimeout(timer);
    stage.classList.remove('run');
    if (stopped || hovering || items.length < 2 || document.hidden) return;
    void stage.offsetWidth;               // restart the countdown bar
    stage.classList.add('run');
    timer = setTimeout(function () { show((current + 1) % items.length); }, ROTATE_MS);
  }
  function setStopped(v) {
    stopped = v;
    pauseBtn.textContent = v ? 'Auto-play: off' : 'Auto-play: on';
    pauseBtn.setAttribute('aria-pressed', String(!v));
    schedule();
  }
  function stop() { if (!stopped) setStopped(true); }

  /* A connected controller: d-pad or left stick to choose, A to open the game's page. */
  function initGamepad() {
    if (!navigator.getGamepads) return;
    var held = true, polling = false;
    function poll() {
      var pads = Array.prototype.filter.call(navigator.getGamepads(), Boolean);
      if (!pads.length) { polling = false; return; }
      var dir = 0, a = false;
      pads.forEach(function (p) {
        var on = function (n) { return p.buttons[n] && p.buttons[n].pressed; };
        if (on(14) || p.axes[0] < -.6) dir = -1;
        if (on(15) || p.axes[0] > .6) dir = 1;
        if (on(0)) a = true;
      });
      if (!held && document.hasFocus()) {
        if (dir) step(dir);
        else if (a) location.href = Hub.pageUrl(featured[current]);
      }
      held = !!(dir || a);
      requestAnimationFrame(poll);
    }
    window.addEventListener('gamepadconnected', function () { if (!polling) { polling = true; held = true; poll(); } });
  }

  function initStage(list) {
    featured = list.filter(function (g) { return g.hero && g.hero.image; });
    if (!featured.length) { stage.hidden = true; return; }
    setWeather = Hub.weather($('fx'));
    items = featured.map(build);
    if (items.length < 2) { $('rail').hidden = pauseBtn.hidden = true; }
    pauseBtn.onclick = function () { setStopped(!stopped); };
    setStopped(stopped);
    show(0);
    stage.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') { hovering = true; schedule(); } });
    stage.addEventListener('pointerleave', function () { hovering = false; schedule(); });
    stage.addEventListener('focusin', function () { hovering = true; schedule(); });
    stage.addEventListener('focusout', function () { hovering = false; schedule(); });
    $('rail').addEventListener('keydown', function (e) {
      var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (!d) return;
      e.preventDefault(); step(d); items[current].pick.focus();
    });
    document.addEventListener('visibilitychange', schedule);
    initGamepad();
  }

  /* ---------- library ---------- */
  function card(g) {
    var p = parts(g.title), url = Hub.pageUrl(g);
    var c = el('article', 'card' + (g.placeholder ? ' placeholder' : ''));
    c.id = 'g-' + g.id;
    c.style.setProperty('--c', accent(g));
    var hasShot = (g.screenshots || []).some(Boolean);
    var pic = el('a', 'shot');
    pic.href = url; pic.tabIndex = -1; pic.setAttribute('aria-hidden', 'true');
    var img = Hub.image(null, null, '');
    img.loading = 'lazy'; img.src = Hub.cover(g);
    pic.appendChild(img);
    c.appendChild(pic);

    var body = el('div', 'in');
    var badge = el('span', 'badge', g.tag || g.jam || g.status || 'In the workshop');
    if (g.tag || g.jam) Hub.withIcon(badge, g.tag ? 'tag' : 'trophy');
    body.appendChild(badge);
    var h = el('h3'), link = el('a', null, p.main);
    link.href = url; h.appendChild(link); body.appendChild(h);
    var sub = p.sub || (g.hero && g.hero.kicker) || '';
    if (sub) body.appendChild(el('p', 'sub', sub));
    if (g.description) body.appendChild(el('p', 'desc', g.description));
    if (!hasShot) body.appendChild(el('p', 'note', 'Screenshot coming soon.'));
    var specs = Hub.specs(g);
    if (specs) body.appendChild(specs);

    var actions = el('div', 'actions'), play = Hub.playButton(g);
    if (play) actions.appendChild(play);
    var dl = Hub.downloadButton(g, (g.download && g.download.short) || 'Windows');
    if (dl) actions.appendChild(dl);
    var about = Hub.withIcon(el('a', 'ghost', 'About'), 'book');
    about.href = url; about.setAttribute('aria-label', 'About ' + p.main);
    actions.appendChild(about);
    var repo = Hub.safeUrl(g.repoUrl);
    if (repo) {
      var r = Hub.withIcon(el('a', 'ghost', 'Source'), 'wrench');
      r.href = repo; r.target = '_blank'; r.rel = 'noopener noreferrer';
      actions.appendChild(r);
    }
    body.appendChild(actions);
    c.appendChild(body);
    return c;
  }

  function fill(list) {
    grid.textContent = '';
    /* Rows of three, with wide cards first so the last row is never left with a gap. */
    var wide = list.length === 1 ? 0 : [0, 4, 2][list.length % 3];
    list.forEach(function (g, i) {
      var c = card(g);
      if (i < wide) c.classList.add('wide');
      if (list.length === 1) c.classList.add('full');
      grid.appendChild(c);
    });
  }

  function initLibrary(list) {
    var playable = list.filter(function (g) { return Hub.safeUrl(g.demoUrl); });
    var building = list.filter(function (g) { return !Hub.safeUrl(g.demoUrl); });
    fill(list);
    if (!playable.length || !building.length) return;
    [['All games', list], ['Play now', playable], ['Still building', building]].forEach(function (f, i) {
      var b = el('button', null, f[0] + ' ');
      b.type = 'button';
      b.appendChild(el('span', null, f[1].length));
      b.setAttribute('aria-pressed', String(i === 0));
      b.onclick = function () {
        Array.prototype.forEach.call(filters.children, function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        fill(f[1]);
      };
      filters.appendChild(b);
    });
  }

  Hub.games()
    .then(function (list) { initLibrary(list); initStage(list); })
    .catch(function (e) {
      if (window.console) console.error(e);
      stage.hidden = true;
      grid.textContent = '';
      grid.appendChild(el('p', 'note', Hub.LOAD_ERROR));
    });
})();
