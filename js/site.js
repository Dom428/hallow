// Hallow website: theme toggles, hero screenshots, category tabs + search, app details dialog, optional live versions from GitHub.
// No frameworks, no trackers. The page works without this file (cards link to each app's GitHub page).
(function () {
  'use strict';
  var root = document.documentElement;
  var KEY = 'hallow-theme';
  var data = null;

  // ---------- theme ----------
  function systemLight() { return window.matchMedia && matchMedia('(prefers-color-scheme: light)').matches; }
  function effectiveLight() {
    var t = root.getAttribute('data-theme');
    return t ? t === 'light' : systemLight();
  }
  function swapImages() {
    var light = effectiveLight();
    document.querySelectorAll('img[data-light]').forEach(function (img) {
      if (!img.dataset.dark) img.dataset.dark = img.getAttribute('src');
      var want = light ? img.dataset.light : img.dataset.dark;
      if (img.getAttribute('src') !== want) img.setAttribute('src', want);
    });
    document.querySelectorAll('.theme-toggle').forEach(function (btn) {
      btn.setAttribute('aria-label', light ? 'Switch to dark mode' : 'Switch to light mode');
      if (btn.classList.contains('icon-btn')) btn.title = btn.getAttribute('aria-label');
      btn.querySelector('.sun').style.display = light ? 'none' : '';
      btn.querySelector('.moon').style.display = light ? '' : 'none';
      var t = btn.querySelector('.tt'); if (t) t.textContent = light ? 'Dark mode' : 'Light mode';
    });
  }
  try { var saved = localStorage.getItem(KEY); if (saved === 'light' || saved === 'dark') root.setAttribute('data-theme', saved); } catch (e) { }
  document.querySelectorAll('.theme-toggle').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var next = effectiveLight() ? 'dark' : 'light';
      root.setAttribute('data-theme', next);
      try { localStorage.setItem(KEY, next); } catch (e) { }
      swapImages();
    });
  });
  if (window.matchMedia) {
    var mq = matchMedia('(prefers-color-scheme: light)');
    (mq.addEventListener ? mq.addEventListener.bind(mq, 'change') : mq.addListener.bind(mq))(swapImages);
  }
  swapImages();

  // ---------- hero: three screenshots in a window, turning every few seconds until someone picks one ----------
  (function () {
    var box = document.querySelector('[data-rotator]'); if (!box) return;
    var slides = box.querySelectorAll('.slide'), picks = box.querySelectorAll('.pick');
    var title = box.querySelector('.win-title'), icon = box.querySelector('.win-icon');
    var MS = 6000, cur = 0, timer = null, paused = false;
    var still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    function go(i) {
      cur = (i + slides.length) % slides.length;
      slides.forEach(function (s, j) {
        var on = j === cur; s.classList.toggle('on', on);
        if (on) { s.removeAttribute('aria-hidden'); s.removeAttribute('loading'); } else s.setAttribute('aria-hidden', 'true');
      });
      picks.forEach(function (p, j) { p.setAttribute('aria-pressed', j === cur ? 'true' : 'false'); });
      title.textContent = slides[cur].dataset.title; icon.src = slides[cur].dataset.icon;
    }
    function stop() { clearInterval(timer); timer = null; box.classList.remove('playing'); }
    function play() {
      if (still || paused) return;
      stop(); box.style.setProperty('--slide-ms', MS + 'ms'); box.classList.add('playing');
      timer = setInterval(function () { if (!document.hidden) go(cur + 1); }, MS);
    }
    picks.forEach(function (p, j) { p.addEventListener('click', function () { paused = true; stop(); go(j); }); });
    slides.forEach(function (s) { if (s.loading === 'lazy') s.loading = 'eager'; }); // fetch the others early so the swap is instant
    play();
  })();

  // ---------- tabs + search ----------
  var grid = document.getElementById('grid');
  var cards = Array.prototype.slice.call(grid.querySelectorAll('.card'));
  var tabs = Array.prototype.slice.call(document.querySelectorAll('.tab'));
  var q = document.getElementById('q');
  var empty = document.getElementById('empty');
  var status = document.getElementById('count');
  var cat = 'all';
  function norm(s) { return (s || '').toLowerCase(); }
  function filter() {
    var words = norm(q.value).split(/\s+/).filter(Boolean), shown = 0;
    cards.forEach(function (c) {
      var hay = c.dataset.search;
      var ok = (cat === 'all' || c.dataset.cat === cat) && words.every(function (w) { return hay.indexOf(w) >= 0; });
      c.hidden = !ok; if (ok) shown++;
    });
    empty.hidden = shown > 0;
    status.textContent = shown + (shown === 1 ? ' app' : ' apps');
  }
  function selectTab(t, focus) {
    tabs.forEach(function (x) { var on = x === t; x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1; });
    cat = t.dataset.cat; if (focus) t.focus(); filter();
  }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { selectTab(t); });
    t.addEventListener('keydown', function (e) {
      var j = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? tabs.length - 1 : -1;
      if (j < 0) return; e.preventDefault(); selectTab(tabs[(j + tabs.length) % tabs.length], true);
    });
  });
  q.addEventListener('input', filter);
  // footer links: open the apps on a category tab
  document.querySelectorAll('[data-cat-link]').forEach(function (a) {
    a.addEventListener('click', function () {
      var t = tabs.filter(function (x) { return x.dataset.cat === a.dataset.catLink; })[0];
      if (t) { q.value = ''; selectTab(t); }
    });
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === '/' && document.activeElement === document.body && !dlg.open) { e.preventDefault(); q.focus(); }
  });
  filter();

  // ---------- details dialog ----------
  var dlg = document.getElementById('details');
  var lastFocus = null;
  function el(tag, attrs, kids) {
    var n = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      if (k === 'text') n.textContent = attrs[k]; else if (attrs[k] != null) n.setAttribute(k, attrs[k]);
    });
    (kids || []).forEach(function (c) { if (c) n.appendChild(c); });
    return n;
  }
  function whatsNew(w) { // a short list of points (or one line in older data files)
    if (!Array.isArray(w)) return el('span', { text: w });
    var ul = el('ul'); w.forEach(function (s) { ul.appendChild(el('li', { text: s })); }); return ul;
  }
  var ICON_DL = '<svg viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" d="M8 1a1 1 0 0 1 1 1v6.6l2.3-2.3a1 1 0 1 1 1.4 1.4l-4 4a1 1 0 0 1-1.4 0l-4-4a1 1 0 1 1 1.4-1.4L7 8.6V2a1 1 0 0 1 1-1zM2 13h12a1 1 0 1 1 0 2H2a1 1 0 1 1 0-2z"/></svg>';
  function findApp(id) {
    if (!data) return null;
    for (var i = 0; i < data.apps.length; i++) if (data.apps[i].id === id) return data.apps[i];
    return null;
  }
  function catName(id) {
    for (var i = 0; i < data.categories.length; i++) if (data.categories[i].id === id) return data.categories[i].name;
    return '';
  }
  function show(id, push) {
    var a = findApp(id); if (!a) return false;
    var body = dlg.querySelector('.scroll'); body.innerHTML = '';
    var verEl = el('span', { 'class': 'ver-live', text: 'v' + a.version });
    var close = el('button', { 'class': 'icon-btn close', type: 'button', 'aria-label': 'Close' });
    close.innerHTML = '<svg viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" d="M3.3 3.3a1 1 0 0 1 1.4 0L8 6.6l3.3-3.3a1 1 0 1 1 1.4 1.4L9.4 8l3.3 3.3a1 1 0 0 1-1.4 1.4L8 9.4l-3.3 3.3a1 1 0 0 1-1.4-1.4L6.6 8 3.3 4.7a1 1 0 0 1 0-1.4z"/></svg>';
    close.addEventListener('click', function () { dlg.close(); });
    var sub = el('div', { 'class': 'sub' }, [verEl, document.createTextNode(' · ' + catName(a.category) + ' · released ' + a.released)]);
    var head = el('div', { 'class': 'd-head' }, [el('img', { src: a.icon, alt: '', width: 44, height: 44 }), el('div', null, [el('h2', { id: 'd-title', text: a.name }), sub]), close]);

    // gallery
    var main = el('img', { alt: a.shots[0].alt });
    function setMain(s) {
      main.removeAttribute('data-dark');
      if (s.light) main.setAttribute('data-light', s.light); else main.removeAttribute('data-light');
      main.setAttribute('src', s.src); main.alt = s.alt; swapImages();
    }
    setMain(a.shots[0]);
    var thumbs = el('div', { 'class': 'thumbs', role: 'group', 'aria-label': 'Screenshots' });
    if (a.shots.length > 1) a.shots.forEach(function (s, i) {
      var b = el('button', { type: 'button', 'aria-label': 'Screenshot ' + (i + 1) + ': ' + s.alt, 'aria-current': i === 0 ? 'true' : 'false' },
        [el('img', { src: s.src, alt: '', loading: 'lazy', 'data-light': s.light || null })]);
      b.addEventListener('click', function () {
        thumbs.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-current', x === b ? 'true' : 'false'); });
        setMain(s);
      });
      thumbs.appendChild(b);
    });
    var gallery = el('div', { 'class': 'gallery' }, [el('div', { 'class': 'main' }, [main]), thumbs]);

    // side
    var feats = el('ul', { 'class': 'ticks' }); a.features.forEach(function (f) { feats.appendChild(el('li', { text: f })); });
    var dl = el('a', { 'class': 'btn btn-accent', href: a.download }); dl.innerHTML = ICON_DL; dl.appendChild(document.createTextNode('Download'));
    var src = el('a', { 'class': 'btn btn-source', href: a.source }); src.innerHTML = '<svg viewBox="0 0 16 16" aria-hidden="true"><use href="#i-gh"/></svg>'; src.appendChild(document.createTextNode('Source'));
    var fine = el('p', { 'class': 'fine', text: a.asset ? a.asset + ' - the latest release on GitHub. Or install it with Hallow Setup.' : 'The latest release on GitHub. Or install it with Hallow Setup.' });
    var side = el('div', { 'class': 'd-side' }, [
      el('p', { 'class': 'tag', text: a.tagline }), el('p', { 'class': 'label', text: 'What it does' }), feats,
      el('div', { 'class': 'dl' }, [dl, src]), fine,
      a.note ? el('div', { 'class': 'note', text: a.note }) : null,
      el('div', { 'class': 'new' }, [el('p', { 'class': 'label', text: "What's new" }), whatsNew(a.whatsNew)]),
    ]);
    body.appendChild(head); body.appendChild(el('div', { 'class': 'd-body' }, [gallery, side]));
    swapImages(); // the gallery is in the page now: show its light pictures in light mode
    if (!dlg.open) { lastFocus = document.activeElement; dlg.showModal(); }
    body.scrollTop = 0; close.focus();
    if (push !== false && location.hash !== '#/' + id) history.pushState(null, '', '#/' + id);
    liveVersion(a, verEl);
    return true;
  }
  dlg.addEventListener('close', function () {
    if (location.hash.indexOf('#/') === 0) history.pushState(null, '', location.pathname + location.search);
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  });
  dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); }); // click on the backdrop
  dlg.setAttribute('aria-labelledby', 'd-title');

  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('[data-app]');
    if (!a || e.ctrlKey || e.metaKey || e.shiftKey || e.button !== 0) return;
    if (data && show(a.getAttribute('data-app'))) e.preventDefault();
  });
  function fromHash() {
    var m = /^#\/([a-z]+)$/.exec(location.hash);
    if (m && data) show(m[1], false); else if (dlg.open && !m) dlg.close();
  }
  window.addEventListener('popstate', fromHash);

  // ---------- versions: the data file, refreshed from GitHub when it answers ----------
  var CACHE = 'hallow-rel-', TTL = 3600 * 1000;
  function cmp(a, b) {
    var x = a.split('.').map(Number), y = b.split('.').map(Number);
    for (var i = 0; i < Math.max(x.length, y.length); i++) { var d = (x[i] || 0) - (y[i] || 0); if (d) return d; }
    return 0;
  }
  function applyVersion(a, v, verEl) {
    if (!/^\d+(\.\d+)*$/.test(v) || cmp(v, a.version) <= 0) return;
    a.version = v;
    if (verEl) verEl.textContent = 'v' + v;
    var c = document.querySelector('.card[data-id="' + a.id + '"] .ver'); if (c) c.textContent = 'v' + v;
  }
  function liveVersion(a, verEl) {
    var hit = null;
    try { hit = JSON.parse(localStorage.getItem(CACHE + a.repo) || 'null'); } catch (e) { }
    if (hit && Date.now() - hit.t < TTL) { applyVersion(a, hit.v, verEl); return; }
    if (!window.fetch) return;
    fetch('https://api.github.com/repos/' + data.owner + '/' + a.repo + '/releases/latest', { headers: { Accept: 'application/vnd.github+json' } })
      .then(function (r) { return r.ok ? r.json() : null; })          // rate-limited or offline: keep the data file's version
      .then(function (j) {
        if (!j || !j.tag_name) return;
        var v = String(j.tag_name).replace(/^v/, '');
        try { localStorage.setItem(CACHE + a.repo, JSON.stringify({ v: v, t: Date.now() })); } catch (e) { }
        applyVersion(a, v, verEl);
      })
      .catch(function () { });
  }

  // ---------- load the data file ----------
  if (window.fetch) {
    fetch('data/apps.json').then(function (r) { return r.json(); }).then(function (j) {
      data = j;
      // versions already checked this hour (no network), so the cards stay current without extra API calls
      data.apps.forEach(function (a) {
        try { var hit = JSON.parse(localStorage.getItem(CACHE + a.repo) || 'null'); if (hit && Date.now() - hit.t < TTL) applyVersion(a, hit.v); } catch (e) { }
      });
      fromHash();
    }).catch(function () { });
  }
})();
