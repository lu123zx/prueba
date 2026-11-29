// Selector ES | EN | FR: traduce los textos de la página y recuerda la elección
(function () {
  var D = window.FIGAL_I18N || {};
  var LANGS = ['es', 'en', 'fr'];
  var IDX = { en: 0, fr: 1 };
  var ATTRS = ['placeholder', 'aria-label', 'title'];
  var orig = new WeakMap();   // nodo de texto -> texto original en español
  var written = new WeakMap(); // nodo de texto -> último valor que escribimos nosotros
  var L = pick();

  function pick() {
    var q = new URLSearchParams(location.search).get('lang');
    if (LANGS.indexOf(q) > -1) return q;
    try { var s = localStorage.getItem('figal-lang'); if (LANGS.indexOf(s) > -1) return s; } catch (e) {}
    var n = (navigator.language || 'es').slice(0, 2);
    return LANGS.indexOf(n) > -1 ? n : 'es';
  }
  function norm(s) { return s.replace(/\s+/g, ' ').trim(); }
  function tr(es) {
    if (L === 'es') return null;
    var k = norm(es), t = D[k];
    return t ? t[IDX[L]] : null;
  }
  function skip(el) {
    for (; el && el !== document.body; el = el.parentElement) {
      var tag = el.tagName;
      if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'NOSCRIPT') return true;
      if (el.classList && (el.classList.contains('material-symbols-outlined') || el.hasAttribute('data-lang-switch'))) return true;
    }
    return false;
  }
  function doText(n) {
    if (!n.nodeValue || !/[A-Za-zÁÉÍÓÚáéíóúñÑ]/.test(n.nodeValue) || skip(n.parentElement)) return;
    if (!orig.has(n) || written.get(n) !== n.nodeValue) orig.set(n, n.nodeValue);
    var es = orig.get(n), t = tr(es), out = es;
    if (t) { var m = es.match(/^(\s*)[\s\S]*?(\s*)$/); out = m[1] + t + m[2]; }
    if (n.nodeValue !== out) { written.set(n, out); n.nodeValue = out; } else written.set(n, out);
  }
  function doAttrs(el) {
    if (skip(el)) return;
    ATTRS.forEach(function (a) {
      if (!el.hasAttribute(a)) return;
      var key = 'data-es-' + a;
      if (!el.hasAttribute(key) || el.getAttribute('data-w-' + a) !== el.getAttribute(a)) el.setAttribute(key, el.getAttribute(a));
      var es = el.getAttribute(key), t = tr(es) || es;
      el.setAttribute('data-w-' + a, t);
      if (el.getAttribute(a) !== t) el.setAttribute(a, t);
    });
  }
  function walk(root) {
    if (root.nodeType === 3) return doText(root);
    if (root.nodeType !== 1) return;
    doAttrs(root);
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
    var n;
    while ((n = w.nextNode())) n.nodeType === 3 ? doText(n) : doAttrs(n);
  }

  // Selector unificado ES | EN | FR en todas las pantallas
  function buildSwitches() {
    var boxes = [];
    document.querySelectorAll('span').forEach(function (s) {
      if (s.textContent.trim() !== 'ES' || !s.parentElement) return;
      var p = s.parentElement;
      var kids = Array.prototype.map.call(p.children, function (c) { return c.textContent.trim(); });
      if (kids.indexOf('EN') > -1 && boxes.indexOf(p) === -1) boxes.push(p);
    });
    boxes.forEach(function (p) {
      p.setAttribute('data-lang-switch', '');
      p.setAttribute('role', 'group');
      p.setAttribute('aria-label', 'Idioma / Language / Langue');
      p.innerHTML = '';
      LANGS.forEach(function (l, i) {
        if (i) { var sep = document.createElement('span'); sep.textContent = '|'; sep.style.opacity = '.35'; sep.setAttribute('aria-hidden', 'true'); p.appendChild(sep); }
        var b = document.createElement('button');
        b.type = 'button'; b.textContent = l.toUpperCase(); b.dataset.l = l; b.lang = l;
        b.style.cssText = 'background:none;border:0;padding:4px 6px;cursor:pointer;font:inherit;min-height:32px;';
        b.addEventListener('click', function () { set(l); });
        p.appendChild(b);
      });
    });
    paintSwitches();
  }
  function paintSwitches() {
    document.querySelectorAll('[data-lang-switch] button').forEach(function (b) {
      var on = b.dataset.l === L;
      b.setAttribute('aria-pressed', on);
      b.style.color = on ? '#C7123F' : '';
      b.style.fontWeight = on ? '700' : '500';
      b.style.opacity = on ? '1' : '.7';
    });
  }
  function set(l) {
    L = l;
    try { localStorage.setItem('figal-lang', l); } catch (e) {}
    document.documentElement.lang = l;
    walk(document.body);
    paintSwitches();
  }

  buildSwitches();
  set(L);
  new MutationObserver(function (ms) {
    if (L === 'es') return;
    ms.forEach(function (m) {
      if (m.type === 'characterData') doText(m.target);
      else if (m.type === 'attributes') doAttrs(m.target);
      else m.addedNodes.forEach(walk);
    });
  }).observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS });
})();
