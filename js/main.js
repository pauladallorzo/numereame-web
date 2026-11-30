/* ============================================================
   NUMEREAME · Funcionamiento de la página
   1. Precios de tarjetas y desplegable desde config.js
   2. "Pedir este informe": preselecciona y lleva al formulario
   3. Validación con mensajes propios
   4. Paso 2: ventana "¿Está todo en orden?" con los datos
   5. Paso 3: confirmación SOLO si el envío se registró.
      Si falla: error en la misma ventana, datos intactos,
      reintento sin duplicar (mismo pedido_id si nada cambió).
   ============================================================ */
(function () {
  'use strict';

  var CFG = window.NUMEREAME_CONFIG;
  var TX = CFG.textos;
  var ENVIO = window.NumereameEnvio;

  var $ = function (id) { return document.getElementById(id); };
  var f = $('form'), m = $('moneda'), s = $('informe');
  var campos = {
    nombre: $('nombre'), nacimiento: $('nacimiento'), email: $('email'), telefono: $('telefono'),
    moneda: m, informe: s, mensaje: $('mensaje')
  };
  var dlg = $('review'), btnEnviar = $('enviar'), btnCorregir = $('corregir');
  var envioError = $('envio-error'), c = $('confirm');
  var textoEnviar = btnEnviar.textContent;
  var enviando = false;
  var ultimoIntento = null;   // { huella, id } de la última solicitud intentada

  /* ---------- 1. Precios ---------- */

  function miles(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }
  function precioEUR(inf) { return inf.eur + ' EUR'; }
  function precioARS(inf) { return '$ ' + miles(inf.ars) + ' ARS'; }
  function buscar(nombre) {
    for (var i = 0; i < CFG.informes.length; i++) if (CFG.informes[i].nombre === nombre) return CFG.informes[i];
    return null;
  }

  Array.prototype.forEach.call(document.querySelectorAll('[data-precio]'), function (el) {
    var inf = buscar(el.getAttribute('data-precio'));
    if (inf) el.textContent = precioEUR(inf) + ' · ' + precioARS(inf);
  });

  function update() {
    var old = s.value;
    s.innerHTML = '<option value="" disabled selected>Elegí una opción</option>';
    CFG.informes.forEach(function (inf) {
      s.add(new Option(inf.nombre +
        (m.value === 'EUR' ? ' · ' + precioEUR(inf) : m.value === 'ARS' ? ' · ' + precioARS(inf) : ''), inf.nombre));
    });
    s.add(new Option(CFG.asesoramiento.texto, CFG.asesoramiento.valor));
    if (old) s.value = old;
  }
  m.addEventListener('change', update);
  update();

  /* ---------- 2. "Pedir este informe" ---------- */

  function choose(n) {
    if (f.hidden) resetForm();
    s.value = n;
    mostrarError(s, '');
    $('pedido').scrollIntoView({ behavior: 'smooth' });
  }
  Array.prototype.forEach.call(document.querySelectorAll('[data-pedir]'), function (b) {
    b.addEventListener('click', function () { choose(b.getAttribute('data-pedir')); });
  });

  /* ---------- 3. Validación ---------- */

  function hoyISO() {
    var d = new Date();
    return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
  }
  campos.nacimiento.setAttribute('min', '1900-01-01');
  campos.nacimiento.setAttribute('max', hoyISO());

  function fechaReal(v) {
    var x = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v);
    if (!x) return false;
    var d = new Date(+x[1], +x[2] - 1, +x[3]);
    return d.getFullYear() === +x[1] && d.getMonth() === +x[2] - 1 && d.getDate() === +x[3] &&
      v >= '1900-01-01' && v <= hoyISO();
  }

  // "+54 9 11 1234-5678" -> "+5491112345678"; "0034..." -> "+34..."
  function telefonoNormalizado(v) {
    var t = v.replace(/[\s().\-\/]/g, '');
    if (t.indexOf('00') === 0) t = '+' + t.slice(2);
    return t;
  }

  var REGLAS = {
    nombre: function (el) {
      el.value = el.value.replace(/\s+/g, ' ').trim();
      return el.value ? '' : TX.errores.nombre;
    },
    nacimiento: function (el) {
      if (el.validity && el.validity.badInput) return TX.errores.nacimientoMal; // fecha a medio escribir
      if (!el.value) return TX.errores.nacimiento;
      return fechaReal(el.value) ? '' : TX.errores.nacimientoMal;
    },
    email: function (el) {
      el.value = el.value.trim();
      if (!el.value) return TX.errores.email;
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(el.value) ? '' : TX.errores.emailMal;
    },
    telefono: function (el) {
      el.value = el.value.trim();
      if (!el.value) return TX.errores.telefono;
      return /^\+\d{8,15}$/.test(telefonoNormalizado(el.value)) ? '' : TX.errores.telefonoMal;
    },
    moneda: function (el) { return el.value ? '' : TX.errores.moneda; },
    informe: function (el) { return el.value ? '' : TX.errores.informe; }
  };

  function mostrarError(el, msg) {
    var p = $('err-' + el.id);
    if (!p) return;
    p.textContent = msg;
    p.hidden = !msg;
    if (msg) el.setAttribute('aria-invalid', 'true'); else el.removeAttribute('aria-invalid');
  }

  function validarTodo() {
    var primero = null;
    Object.keys(REGLAS).forEach(function (k) {
      var msg = REGLAS[k](campos[k]);
      mostrarError(campos[k], msg);
      if (msg && !primero) primero = campos[k];
    });
    if (primero) primero.focus();
    return !primero;
  }

  // Una vez marcado un error, se revisa de nuevo al corregir ese campo.
  Object.keys(REGLAS).forEach(function (k) {
    var el = campos[k];
    var revisar = function () { if (el.getAttribute('aria-invalid') === 'true') mostrarError(el, REGLAS[k](el)); };
    el.addEventListener('change', revisar);
    el.addEventListener('blur', revisar);
    el.addEventListener('input', function () {
      if (el.getAttribute('aria-invalid') === 'true' && k !== 'nombre' && k !== 'email' && k !== 'telefono') revisar();
    });
  });

  /* ---------- 4. Revisión ---------- */

  function fechaLegible(v) { return v.split('-').reverse().join('/'); } // 25/03/1990

  function valorVisible(k) {
    var el = campos[k];
    if (k === 'nacimiento') return fechaLegible(el.value);
    if (el.tagName === 'SELECT') return el.selectedOptions ? el.selectedOptions[0].textContent : el.options[el.selectedIndex].textContent;
    return el.value.trim() || TX.sinMensaje;
  }

  function armarRevision() {
    var out = $('reviewdata');
    out.textContent = '';
    Object.keys(campos).forEach(function (k) {
      // Nombre del campo normal y la respuesta de la persona en negrita.
      var p = document.createElement('p');
      var dato = document.createElement('strong');
      p.textContent = document.querySelector('label[for="' + k + '"]').textContent + ': ';
      dato.textContent = valorVisible(k);
      p.appendChild(dato);
      out.appendChild(p);
    });
  }

  function abrir() {
    envioError.hidden = true;
    if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', '');
  }
  function cerrar() {
    if (dlg.close) dlg.close(); else dlg.removeAttribute('open');
  }

  f.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!validarTodo()) return;
    armarRevision();
    abrir();
  });

  btnCorregir.addEventListener('click', function () { if (!enviando) cerrar(); });
  dlg.addEventListener('cancel', function (e) { if (enviando) e.preventDefault(); }); // Esc durante el envío

  /* ---------- 5. Envío ---------- */

  function nuevoId() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    return 'p-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10);
  }

  function armarSolicitud() {
    var inf = buscar(s.value);
    var datos = {
      nombre: campos.nombre.value,
      nacimiento: campos.nacimiento.value.split('-').reverse().join('-'), // DD-MM-AAAA
      email: campos.email.value,
      telefono: telefonoNormalizado(campos.telefono.value),
      moneda: m.value,
      informe: s.value,
      precio: inf ? (m.value === 'EUR' ? precioEUR(inf) : precioARS(inf)) : '',
      mensaje: campos.mensaje.value.trim(),
      web: $('web').value
    };
    // Mismos datos que el intento anterior -> mismo identificador (el servidor no duplica).
    // Datos corregidos -> solicitud nueva.
    var huella = JSON.stringify(datos);
    if (!ultimoIntento || ultimoIntento.huella !== huella) ultimoIntento = { huella: huella, id: nuevoId() };
    datos.pedido_id = ultimoIntento.id;
    return datos;
  }

  function ocupado(si) {
    enviando = si;
    btnEnviar.disabled = si;
    btnCorregir.disabled = si;
    btnEnviar.textContent = si ? TX.enviando : textoEnviar;
  }

  btnEnviar.addEventListener('click', function () {
    if (enviando) return;               // doble toque
    envioError.hidden = true;
    ocupado(true);
    ENVIO.enviar(armarSolicitud())
      .then(function () {
        ocupado(false);
        cerrar();
        ultimoIntento = null;
        c.querySelector('h3').textContent = TX.confirmacion.titulo;
        c.querySelector('p').textContent = ENVIO.esReal ? TX.confirmacion.textoReal : TX.confirmacion.textoPrueba;
        f.hidden = true;
        c.hidden = false;
        c.querySelector('h3').focus({ preventScroll: true });
        c.scrollIntoView({ behavior: 'smooth', block: 'center' });
      })
      .catch(function () {
        ocupado(false);
        envioError.textContent = TX.errorEnvio;   // los datos siguen en el formulario
        envioError.hidden = false;
      });
  });

  /* ---------- "Pedir otro informe" ---------- */

  function resetForm() {
    f.reset();
    update();
    s.value = '';
    Object.keys(REGLAS).forEach(function (k) { mostrarError(campos[k], ''); });
    ultimoIntento = null;
    f.hidden = false;
    c.hidden = true;
  }
  $('otro').addEventListener('click', resetForm);

  /* ---------- Avisos de prototipo ---------- */
  // Desaparecen solos cuando el envío real está activo.
  if (ENVIO.esReal) {
    Array.prototype.forEach.call(document.querySelectorAll('.solo-prueba'), function (el) { el.hidden = true; });
    document.title = 'Numereame';
  }

  /* ---------- Header que aparece al subir ---------- */
  // Al bajar se esconde; al subir (aunque sea un poco) vuelve a aparecer.
  // Arriba de todo siempre se ve, sin sombra.
  (function () {
    var nav = document.querySelector('body > nav');
    if (!nav) return;
    var ultimo = window.pageYOffset, pendiente = false;
    function actualizar() {
      pendiente = false;
      var y = Math.max(window.pageYOffset, 0);
      var alto = nav.offsetHeight;
      if (y <= alto) {
        nav.classList.remove('nav-oculto', 'nav-flotando');
      } else if (y > ultimo + 4) {
        nav.classList.add('nav-oculto');
      } else if (y < ultimo - 4) {
        nav.classList.remove('nav-oculto');
        nav.classList.add('nav-flotando');
      } else {
        return; // movimiento mínimo: no cambia nada ni actualiza la referencia
      }
      ultimo = y;
    }
    window.addEventListener('scroll', function () {
      if (!pendiente) { pendiente = true; window.requestAnimationFrame(actualizar); }
    }, { passive: true });
  })();

  /* ---------- Cortes de línea prolijos ---------- */
  // Las palabras cortas (el, la, un, te, tu, de, y…) quedan pegadas a la
  // palabra siguiente con un espacio que no corta: nunca quedan solas al
  // final de una línea, en ningún ancho de pantalla.
  var CORTAS = /(^|[\s (¿¡"“])(el|la|los|las|un|una|unos|y|o|e|u|a|de|del|en|que|tu|tus|te|se|ni|con|por|para|lo|al|mi|mis|su|sus|sin)(,?)[ \t\r\n]+/gi;
  Array.prototype.forEach.call(
    document.querySelectorAll('h1, h2, h3, h4, p, summary, small, .quote, .strip, label'),
    function (el) {
      var w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), n;
      while ((n = w.nextNode())) {
        // Se repite hasta que no cambie: cubre cortas seguidas ("de tu", "en una").
        var t = n.data, antes;
        do { antes = t; t = t.replace(CORTAS, '$1$2$3 '); } while (t !== antes);
        if (t !== n.data) n.data = t;
      }
    }
  );
})();
