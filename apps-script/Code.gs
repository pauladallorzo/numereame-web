/* ============================================================
   NUMEREAME · Receptor de solicitudes (Google Apps Script)

   Recibe el formulario de numereame.com y guarda cada pedido
   como una fila nueva en la planilla donde está instalado.

   - Solo AGREGA filas: desde la web nadie puede leer la planilla.
   - No guarda dos veces el mismo pedido (reintentos).
   - Ignora a los robots (campo trampa "web").
   - Opcional: te avisa por mail de cada pedido nuevo.

   Instalado como Aplicación web (Ejecutar como: Yo; acceso: Cualquier
   usuario). Al cambiar el código: Implementar > Gestionar
   implementaciones > lápiz > Nueva versión > Implementar.
   ============================================================ */

/* Nombre de la pestaña donde se guardan los pedidos. */
var HOJA = 'Pedidos';

/* true = te llega un mail por cada pedido nuevo
   (a la misma cuenta de Google donde está la planilla). */
var AVISAR_POR_MAIL = true;

var COLUMNAS = [
  'Fecha', 'Estado', 'Nombre', 'Nacimiento', 'Email', 'Teléfono',
  'WhatsApp', 'Informe', 'Moneda', 'Precio', 'Mensaje', 'Pedido ID'
];

function doPost(e) {
  var p = (e && e.parameter) || {};
  var id = limpiar(p.pedido_id, 64);

  // Robot: el campo trampa vino lleno. Respondemos "ok" sin guardar.
  if (p.web) return responder({ ok: true, pedido_id: id });

  if (!id || !p.nombre || !p.email) {
    return responder({ ok: false, error: 'Faltan datos' });
  }

  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var hoja = obtenerHoja();

    // Reintento del mismo pedido: no lo guardamos de nuevo.
    var ultima = hoja.getLastRow();
    if (ultima > 1) {
      var colId = COLUMNAS.indexOf('Pedido ID') + 1;
      var ids = hoja.getRange(2, colId, ultima - 1, 1).getValues();
      for (var i = 0; i < ids.length; i++) {
        if (String(ids[i][0]) === id) return responder({ ok: true, pedido_id: id, repetido: true });
      }
    }

    var telefono = limpiar(p.telefono, 20).replace(/[^\d+]/g, '');
    var whatsapp = telefono ? 'https://wa.me/' + telefono.replace('+', '') : '';

    var fila = [
      new Date(),
      'Nuevo',
      limpiar(p.nombre, 200),
      // El apóstrofo hace que la planilla lo guarde como texto
      // (si no, convierte la fecha o le saca el + al teléfono).
      "'" + limpiar(p.nacimiento, 20),
      limpiar(p.email, 200),
      telefono ? "'" + telefono : '',
      whatsapp,
      limpiar(p.informe, 50),
      limpiar(p.moneda, 10),
      limpiar(p.precio, 30),
      limpiar(p.mensaje, 3000),
      id
    ];
    hoja.appendRow(fila);

    if (AVISAR_POR_MAIL) avisar(fila);

    return responder({ ok: true, pedido_id: id });
  } finally {
    lock.releaseLock();
  }
}

/* Abrir la URL en el navegador solo muestra esto (no expone datos). */
function doGet() {
  return ContentService.createTextOutput('Numereame: receptor de solicitudes activo.');
}

/* La planilla: si el script está dentro de una planilla, usa esa.
   Si es un script suelto, la primera vez crea "Numereame · Pedidos"
   en tu Drive y recuerda cuál es. */
function obtenerLibro() {
  var props = PropertiesService.getScriptProperties();
  var id = props.getProperty('PLANILLA_ID');
  if (id) return SpreadsheetApp.openById(id);
  var activa = SpreadsheetApp.getActiveSpreadsheet();
  if (activa) return activa;
  var nueva = SpreadsheetApp.create('Numereame · Pedidos');
  props.setProperty('PLANILLA_ID', nueva.getId());
  return nueva;
}

function obtenerHoja() {
  var libro = obtenerLibro();
  var hoja = libro.getSheetByName(HOJA);
  if (!hoja) {
    hoja = libro.insertSheet(HOJA);
    hoja.appendRow(COLUMNAS);
    hoja.setFrozenRows(1);
    hoja.getRange(1, 1, 1, COLUMNAS.length).setFontWeight('bold');
  }
  return hoja;
}

function avisar(fila) {
  try {
    var yo = Session.getEffectiveUser().getEmail();
    if (!yo) return;
    var asunto = 'Numereame · Nuevo pedido: ' + fila[7] + ' · ' + fila[2];
    var cuerpo = [
      'Nombre: ' + fila[2],
      'Nacimiento: ' + String(fila[3]).replace(/^'/, ''),
      'Email: ' + fila[4],
      'Teléfono: ' + String(fila[5]).replace(/^'/, ''),
      'WhatsApp: ' + fila[6],
      'Informe: ' + fila[7],
      'Moneda / precio: ' + fila[8] + ' ' + fila[9],
      'Mensaje: ' + (fila[10] || '-'),
      '',
      'Planilla: ' + obtenerLibro().getUrl()
    ].join('\n');
    MailApp.sendEmail(yo, asunto, cuerpo);
  } catch (err) {
    // Si el mail falla, el pedido igual quedó guardado.
  }
}

/* Evita fórmulas inyectadas (texto que empiece con = + - @) y recorta largos. */
function limpiar(valor, max) {
  var s = String(valor == null ? '' : valor).trim().slice(0, max || 500);
  if (/^[=+\-@]/.test(s) && !/^\+\d/.test(s)) s = "'" + s;
  return s;
}

function responder(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

/* Para probar desde el editor: Ejecutar > probar. Agrega una fila de prueba. */
function probar() {
  var r = doPost({ parameter: {
    pedido_id: 'prueba-' + Date.now(), nombre: 'Prueba', nacimiento: '01-01-1990',
    email: 'prueba@ejemplo.com', telefono: '+5491100000000', moneda: 'ARS',
    informe: 'Mapa', precio: '85.500 ARS', mensaje: 'Fila de prueba, se puede borrar.'
  }});
  Logger.log(r.getContent());
  Logger.log('Planilla de pedidos: ' + obtenerLibro().getUrl());
}
