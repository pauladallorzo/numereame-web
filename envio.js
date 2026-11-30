/* ============================================================
   NUMEREAME · Envío de solicitudes
   Capa separada de la interfaz. La página solo llama a
   NumereameEnvio.enviar(solicitud) y espera una promesa:

     se resuelve  -> el destino CONFIRMÓ que registró esta solicitud
                     (devuelve la respuesta del servidor)
     se rechaza   -> no hay confirmación: la página muestra el error
                     y la persona puede reintentar

   Solicitud (lo que recibe cualquier destino):
     pedido_id   identificador único; se repite en los reintentos
     nombre, nacimiento (DD-MM-AAAA), email, mensaje
     telefono    con código de país, solo + y dígitos (p. ej. +5491112345678)
     moneda      'ARS' | 'EUR'
     informe     'Mapa' | 'Equipaje' | 'Brújula' | 'Ruta' | 'Coordenadas' | 'asesoramiento'
     precio      texto mostrado, p. ej. '66 EUR' (vacío en asesoramiento)
     web         campo trampa anti-spam (vacío si es una persona)

   Para automatizar más adelante (pago, generación y entrega):
   se agrega otro destino en DESTINOS con este mismo contrato.
   La respuesta del servidor puede traer datos extra (por ejemplo
   el enlace a un pago); la página ya recibe la respuesta completa.
   ============================================================ */
(function () {
  'use strict';

  var CFG = window.NUMEREAME_CONFIG.envio;

  function aParametros(solicitud) {
    var p = new URLSearchParams();
    Object.keys(solicitud).forEach(function (k) { p.append(k, solicitud[k] == null ? '' : solicitud[k]); });
    return p;
  }

  // Solo vale como éxito si el servidor confirma ESTA solicitud.
  function verificar(solicitud, res) {
    if (!res || res.ok !== true || res.pedido_id !== solicitud.pedido_id) {
      throw new Error('Respuesta no válida');
    }
    return res;
  }

  var DESTINOS = {

    /* Nada sale de la página. */
    'prueba': function (solicitud) {
      var falla = /[?&]simular=error\b/.test(location.search) || location.hash === '#simular-error';
      return new Promise(function (ok, mal) {
        setTimeout(function () {
          falla ? mal(new Error('Error simulado')) : ok({ ok: true, pedido_id: solicitud.pedido_id, prueba: true });
        }, 700);
      });
    },

    /* Google Apps Script (apps-script/Code.gs). Petición "simple"
       (formulario codificado), sin cabeceras extra: no necesita permisos
       previos del navegador y la respuesta JSON se puede leer. */
    'apps-script': function (solicitud) {
      if (!CFG.url) return Promise.reject(new Error('Falta la URL de envío'));
      var ctrl = window.AbortController ? new AbortController() : null;
      var timer = setTimeout(function () { if (ctrl) ctrl.abort(); }, CFG.esperaMaximaMs);
      return fetch(CFG.url, {
        method: 'POST',
        body: aParametros(solicitud),
        signal: ctrl ? ctrl.signal : undefined,
        credentials: 'omit'
      })
        .then(function (r) {
          if (!r.ok) throw new Error('HTTP ' + r.status);
          return r.json();
        })
        .then(function (res) { return verificar(solicitud, res); })
        .finally(function () { clearTimeout(timer); });
    }
  };

  window.NumereameEnvio = {
    esReal: CFG.modo !== 'prueba',
    enviar: function (solicitud) {
      var destino = DESTINOS[CFG.modo];
      if (!destino) return Promise.reject(new Error('Modo de envío desconocido: ' + CFG.modo));
      return destino(solicitud);
    }
  };
})();
