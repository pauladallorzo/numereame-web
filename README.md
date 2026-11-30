# Numereame · Web

Implementación de la web de Numereame a partir del prototipo definitivo (`index.html` del paquete "Numereame-entrega"). Reproduce el diseño, los textos y la estructura del prototipo, y suma el funcionamiento real del formulario.

**Estado:** lista para revisar. El formulario está en **modo prueba**: no envía datos.

## Estructura

```
index.html               La página (textos idénticos al prototipo)
css/prototipo.css        CSS aprobado, copiado literal de los 3 bloques <style>
                         del prototipo (+ el estilo de la ventana de revisión,
                         que estaba en línea). No editar.
css/implementacion.css   Ajustes técnicos, comentados uno por uno
js/config.js             Catálogo y precios, modo de envío, textos del formulario
js/envio.js              Envío de solicitudes (capa separada, preparada para crecer)
js/main.js               Funcionamiento de la página
assets/img/              Imágenes, logo e isologo aprobados (originales sin tocar)
                         + versiones .webp optimizadas (completa y de 800 px)
assets/favicon-*.png     Favicon hecho con el isologo
apps-script/Code.gs      Plantilla del receptor de solicitudes (sin instalar)
apps-script/LEEME.md     Cómo instalarlo cuando se apruebe
```

HTML, CSS y JavaScript sin dependencias ni compilación: se sube tal cual a cualquier hosting.

## Qué hace

- **Navegación interna:** Informes, Cómo funciona, Quiero numerearme.
- **Catálogo:** Mapa a ancho completo; Equipaje y Ruta; Brújula y Coordenadas. Desplegables independientes. Abrir uno no estira los vecinos.
- **Precios desde una sola fuente** (`js/config.js`): tarjetas, desplegable y revisión.
- **"Pedir este informe":** preselecciona el informe y lleva al formulario (también después de una confirmación).
- **Moneda:** el desplegable de informes muestra precios en EUR o ARS según la moneda. Cambiarla conserva el informe elegido.
- **Teléfono (WhatsApp)** obligatorio, con código de país. Acepta espacios, guiones, paréntesis y "00" en lugar de "+", y se envía limpio (p. ej. `+5491112345678`). En la planilla queda también el enlace directo al chat de WhatsApp.
- **Validación con mensajes propios** debajo de cada campo:
  - todos obligatorios salvo el mensaje;
  - email completo;
  - teléfono con código de país (8 a 15 dígitos);
  - fecha real, desde 1900 y no futura;
  - nombre que no sea solo espacios.

  El foco va al primer error, y cada mensaje se borra al corregir.
- **Paso 2 – "¿Está todo en orden?":** ventana con todos los datos. "Volver y corregir" conserva lo escrito.
- **Paso 3 – "¡Ya casi te numereaste!":** aparece **solo** si el envío se registró. "Pedir otro informe" empieza de cero.
- **Preguntas frecuentes:** cerradas al inicio, se abren con mouse o teclado, con + y −.

## Envío

- La confirmación aparece solo si el servidor responde que registró **esa** solicitud (`{ok:true, pedido_id}` con el mismo identificador).
- **Si falla** (sin conexión, error del servidor, más de 20 s sin respuesta, respuesta inválida): el error aparece dentro de la ventana de revisión, los datos quedan intactos y se puede reintentar o volver a corregir.
- **Sin duplicados:**
  - mientras envía, los botones quedan bloqueados (y Esc no cierra la ventana);
  - un reintento con los mismos datos usa el mismo `pedido_id`, y el servidor no lo guarda dos veces;
  - si la persona corrige algo, sale como solicitud nueva con los datos correctos.
- Campo trampa invisible contra robots. Sin analítica ni envío de datos a terceros. No se guarda nada en el navegador.

### Modos (`js/config.js` → `envio.modo`)

| Modo | Qué pasa |
|---|---|
| `'prueba'` (actual) | Nada sale de la página. Muestra la confirmación del prototipo. Con `#simular-error` (o `?simular=error`) en la dirección se ve el caso de error. |
| `'apps-script'` | Envía al Google Apps Script de `envio.url`. Oculta solos los avisos de "Prototipo" y quita "Prototipo" del título. |

## Preparada para automatizar

`js/envio.js` separa el envío de la página con un contrato fijo: recibe la solicitud y responde "registrada" o "error". Para sumar pago, generación o entrega automáticos se agrega otro destino en ese archivo (por ejemplo, un servidor que devuelva el enlace de pago) sin tocar el diseño ni `main.js`. La respuesta del servidor ya llega completa a la página. La plantilla de Apps Script guarda una columna **Estado** para seguir cada solicitud.

## Cómo se probó

- **Fidelidad** (antes de sumar el teléfono, que agrega un campo al formulario): posición y tamaño de cada bloque, imagen, campo y desplegable comparados contra el prototipo, en 6 anchos (320 a 1366 px), con desplegables abiertos y cerrados. Es idéntico, salvo 1 px de redondeo en una fila a 1366 px.
- **Funcionamiento:** 57 pruebas automáticas (emulación de iPhone y escritorio), en modo prueba y contra un servidor que imita al Apps Script.
  - Formulario: precios, preselección, validaciones, revisión, Esc, confirmación y "pedir otro".
  - Envío: error 500, respuesta perdida después de registrar, corrección tras un error, toques repetidos, demora excesiva y respuestas inválidas.
- **Accesibilidad (axe-core, WCAG 2 AA):**
  - sin problemas de contraste;
  - los campos ahora tienen etiqueta asociada (en el prototipo, fecha, moneda e informe no la tenían);
  - queda un aviso menor: en "¿Y ahora qué hacés…?" los títulos saltan de h2 a h4. Corregirlo exige tocar el CSS aprobado.
- **Sin desborde horizontal** en ningún ancho.
- **Pendiente:** probar en Safari real (iPhone y iPad). Las pruebas usaron Chrome con emulación.

## Cambios técnicos respecto del prototipo (sin cambio visual)

1. Campos con nombre, etiqueta asociada y autocompletado (nombre, email, fecha de nacimiento).
2. Imágenes en WebP (diferencia imperceptible, PSNR de 37 a 40 dB), con versión de 800 px para pantallas chicas. Los JPG originales quedan como respaldo para navegadores viejos. En móvil la página pasa de 2,6 MB a 0,75 MB de imágenes. Las que están más abajo cargan a medida que se acercan.
3. Favicon cuadrado a partir del isologo.
4. SEO básico: descripción, idioma, datos para compartir en redes. Falta el dominio para la dirección canónica y la imagen de vista previa (comentado en `index.html`).
5. En la revisión, la fecha se muestra como 25/03/1990. El prototipo mostraba el formato técnico 1990-03-25.
6. El texto introductorio de "Bueno, numereate" pasó de `<aside>` a `<div>` (mismo aspecto, mejor estructura).
7. **Cambios pedidos después del prototipo:** campo "Teléfono (WhatsApp)" y, en la ventana de revisión, "Todavía no estás enviando ninguna solicitud." en lugar de "Todavía no estás realizando ningún pago.".
8. **Ajustes aprobados (30/11):** paso 02 sin "por mail" ("Dejame tus datos y te escribo para coordinar el pago…"); en la ventana de revisión, 10 px entre los botones y la frase final, y las líneas de datos más juntas para que la ventana entre completa en un iPhone. Están al final de `css/implementacion.css`.
9. Footer: espacio preparado para los enlaces legales (oculto hasta que existan).

## Pendientes

**Necesitan tu decisión:**
- **Texto de confirmación real.** El título existe ("¡Ya casi te numereaste!"), pero el texto de abajo solo existe en versión simulación.
- **Textos nuevos** que el prototipo no tenía, provisionales, en `js/config.js`: mensajes de validación, error de envío y "Enviando…". En `index.html`: etiqueta "Teléfono (WhatsApp)" y ejemplo "Con código de país, por ejemplo +54 o +34".
- **Footer:** las instrucciones piden logo e isologo. El prototipo solo tiene el isologo. Se respetó el prototipo.
- **"Quiero numerearme":** el del menú lleva al formulario y el de la portada lleva a los informes. Se respetó así.
- "No estoy segura, quiero asesoramiento" en femenino.
- Gift Cards: el texto de la pregunta frecuente está; no hay nada implementado (falta definir cómo funcionan).
- Correo, dominio, Instagram, integración del formulario, textos legales y política de privacidad. El formulario recoge datos personales: antes de publicar hace falta el aviso de privacidad.

**Al publicar:**
- Instalar el Apps Script en una cuenta de Google de Numereame (`apps-script/LEEME.md`).
- `js/config.js`: `modo: 'apps-script'` y la URL.
- Completar el texto de confirmación real.
- Dominio: dirección canónica e imagen para redes en `index.html`; `robots.txt` y `sitemap.xml`.
- Probar en iPhone, iPad y escritorio: un envío real, un error (modo avión) y el reintento.
