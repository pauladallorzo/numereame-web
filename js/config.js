/* ============================================================
   NUMEREAME · Configuración
   Único lugar donde se tocan precios, modo de envío y textos
   del formulario. Tarjetas, desplegable y revisión leen de acá.
   ============================================================ */
window.NUMEREAME_CONFIG = {

  /* Catálogo. Precios del prototipo: mantener hasta nueva indicación.
     ars: número entero sin puntos (85500 se muestra "85.500").
     El orden es el del desplegable del formulario. */
  informes: [
    { nombre: 'Mapa',        eur: 77, ars: 85500 },
    { nombre: 'Equipaje',    eur: 55, ars: 65500 },
    { nombre: 'Brújula',     eur: 55, ars: 65500 },
    { nombre: 'Ruta',        eur: 66, ars: 75500 },
    { nombre: 'Coordenadas', eur: 55, ars: 65500 }
  ],

  /* Opción extra del desplegable "Informe de interés" (texto del prototipo). */
  asesoramiento: { valor: 'asesoramiento', texto: 'No estoy segura, quiero asesoramiento' },

  envio: {
    /* 'prueba':      nada sale de la página; se simula el resultado.
                      Con ?simular=error o #simular-error se ve el caso de error.
       'apps-script': envía al Google Apps Script de "url".
       Pasar de 'prueba' solo con la integración aprobada y probada.
       En el futuro se puede sumar otro destino en js/envio.js. */
    modo: 'apps-script',

    /* URL de la aplicación web de Apps Script de Numereame (termina en /exec).
       Guarda en la planilla "Numereame · Pedidos" (Drive de Paula). */
    url: 'https://script.google.com/macros/s/AKfycbw7QJjC6o6KXKAk_cN-fbtTzG0YP_4B1whzeZMJVbzm9A89Uj6MtZ77-ALFAi77KvMI/exec',

    /* Sin respuesta en este tiempo: error y opción de reintentar. */
    esperaMaximaMs: 20000
  },

  textos: {
    /* Confirmación. Título del prototipo. El texto en modo prueba es el
       del prototipo; el del modo real está PENDIENTE de aprobación. */
    confirmacion: {
      titulo: '¡Ya casi te numereaste!',
      textoPrueba: 'Simulación completada. No se enviaron datos ni se generó un pedido.',
      textoReal: 'Recibí tu solicitud. En breve te escribo por WhatsApp para coordinar el pago y la entrega de tu informe.'
    },

    /* En la revisión, cuando no se escribió mensaje (texto del prototipo). */
    sinMensaje: 'Sin mensaje adicional',

    /* ---- Textos nuevos que el prototipo no tenía. PROVISIONALES, a aprobar. ---- */
    enviando: 'Enviando…',
    errorEnvio: 'No se pudo enviar tu solicitud. Tus datos siguen acá: revisá tu conexión y volvé a intentarlo.',
    errores: {
      nombre:          'Falta tu nombre completo, tal como figura en tu documento.',
      nacimiento:      'Falta tu fecha de nacimiento.',
      nacimientoMal:   'Revisá la fecha: tiene que ser real y no puede ser posterior a hoy.',
      email:           'Falta tu email. Ahí te va a llegar el informe.',
      emailMal:        'Ese email parece incompleto. Revisalo.',
      telefono:        'Falta tu teléfono. Es la forma más rápida de escribirte.',
      telefonoMal:     'Escribí tu número con el código de país, por ejemplo +54 o +34.',
      moneda:          'Elegí en qué moneda vas a pagar.',
      informe:         'Elegí un informe, o la opción de asesoramiento.'
    }
  }
};
