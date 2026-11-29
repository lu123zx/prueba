// Navegación y flujos entre las pantallas exportadas de Stitch
(function () {
  var M = location.pathname === '/m' || location.pathname.indexOf('/m/') === 0;
  var base = M ? '/m' : '';
  var R = {
    inicio: base || '/',
    flota: base + '/flota',
    ficha: base + '/ficha',
    cotizar: base + '/cotizar',
    'cotizador-resumen-paso-5': base + '/cotizar',
    exito: base + '/exito',
    contacto: '#contacto',
    'politica-de-privacidad': 'https://figalrentacar.cl/politica-de-privacidad/'
  };
  function go(path) { location.href = path; }

  // Footer como ancla de contacto
  var footer = document.querySelector('footer');
  if (footer && !document.getElementById('contacto')) footer.id = 'contacto';

  // Links con data-path
  document.querySelectorAll('a[data-path]').forEach(function (a) {
    var r = R[a.dataset.path];
    if (!r) return;
    if (a.dataset.path === 'flota' && /Colorado/i.test(a.closest('article') ? a.closest('article').textContent : a.textContent)) r = R.ficha;
    a.setAttribute('href', r);
    if (/^https?:/.test(r)) { a.target = '_blank'; a.rel = 'noopener'; }
  });

  // Links "#" sin destino: deducir por texto o contexto
  document.querySelectorAll('a[href="#"]').forEach(function (a) {
    var t = a.textContent.trim().toLowerCase();
    if (t === 'inicio') a.href = R.inicio;
    else if (t.indexOf('flota') > -1 || t.indexOf('camioneta') === 0) a.href = R.flota;
    else if (t.indexOf('privacidad') > -1) { a.href = R['politica-de-privacidad']; a.target = '_blank'; a.rel = 'noopener'; }
    else if (t.indexOf('términos') > -1) { a.href = R['politica-de-privacidad']; a.target = '_blank'; a.rel = 'noopener'; }
    else if (a.closest('article')) a.href = /Colorado/i.test(a.closest('article').textContent) ? R.ficha : R.flota;
    else if (t.indexOf('cotiz') > -1) a.href = R.cotizar;
  });

  // Formulario del hero (inicio) -> cotizador con datos
  window.handleHeroSubmit = function (e) {
    e.preventDefault();
    var q = new URLSearchParams(new FormData(e.target));
    ['fecha-retiro', 'fecha-devolucion', 'tipo-vehiculo', 'lugar-entrega'].forEach(function (id) {
      var el = document.getElementById(id); if (el && el.value) q.set(id, el.value);
    });
    go(R.cotizar + '?' + q.toString());
  };
  document.querySelectorAll('form').forEach(function (f) {
    var a = f.getAttribute('onsubmit') || '';
    if (a.indexOf('event.preventDefault()') > -1 && a.indexOf('handle') === -1) {
      f.addEventListener('submit', function (e) { e.preventDefault(); go(R.cotizar + '?' + new URLSearchParams(new FormData(f)).toString()); });
    }
  });

  // Ficha: formulario del modal -> página de éxito (sin alert)
  window.handleFormSubmit = function (e) { e.preventDefault(); go(R.exito); };
  if (typeof window.changeHero === 'function') {
    var orig = window.changeHero;
    window.changeHero = function (src, i) {
      var hero = document.getElementById('mainVehicleHero');
      orig(src === 'placeholder' && hero ? hero.src : src, i);
    };
  }

  // Cotizador: tras la animación de envío, ir a éxito
  ['submit-btn', 'btn-submit'].forEach(function (id) {
    var b = document.getElementById(id);
    if (!b) return;
    b.addEventListener('click', function () {
      var terms = document.getElementById('terms-check');
      if (terms && !terms.checked) return;
      setTimeout(function () { go(R.exito); }, 1800);
    });
  });
})();
