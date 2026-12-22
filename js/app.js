// Registro del service worker, botón de instalar y aviso de conexión.
(function () {
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('sw.js').catch(function (e) { console.warn('SW no registrado', e); });
    });
  }

  var evento = null;
  var boton = document.getElementById('instalar');
  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    evento = e;
    if (boton) boton.hidden = false;
  });
  if (boton) {
    boton.hidden = true;
    boton.addEventListener('click', function () {
      if (!evento) return;
      evento.prompt();
      evento.userChoice.then(function () { evento = null; boton.hidden = true; });
    });
  }
  window.addEventListener('appinstalled', function () { if (boton) boton.hidden = true; });

  // iOS Safari no dispara beforeinstallprompt: se explica el gesto manual.
  var ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
  var standalone = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  var guia = document.getElementById('guia-ios');
  if (guia && ios && !standalone) guia.hidden = false;

  var estado = document.getElementById('estado');
  function actualizar() {
    if (estado) estado.textContent = navigator.onLine ? '' : 'Sin conexión: mostrando la versión guardada.';
  }
  window.addEventListener('online', actualizar);
  window.addEventListener('offline', actualizar);
  actualizar();
})();
