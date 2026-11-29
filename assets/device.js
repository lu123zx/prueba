// Sirve la versión móvil o web según el ancho de pantalla
(function () {
  var p = location.pathname.replace(/\.html$/, '').replace(/\/index$/, '/');
  var isM = p === '/m' || p.indexOf('/m/') === 0;
  var small = window.matchMedia('(max-width: 767px)').matches;
  var rest = location.search + location.hash;
  if (small && !isM) {
    location.replace('/m' + (p === '/' ? '' : p) + rest);
  } else if (!small && isM) {
    var w = p.replace(/^\/m/, '') || '/';
    location.replace(w + rest);
  }
})();
