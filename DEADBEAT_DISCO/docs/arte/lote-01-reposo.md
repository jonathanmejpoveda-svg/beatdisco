# Lote 01 · reposo clásico — vista experimental, no terminado

Base funcional `41f7a97`. Las cinco referencias aprobadas aportadas por el usuario se conservan sin modificar en `art/referencias/`: `modelo-5-vistas.png`, `direccion-a.png`, `direccion-b.png`, `direccion-c.png` y `poses.png`. El original del juego `../index.html` no se ha modificado. Este lote **no es todavía el modelo maestro completo ni ocho dibujos de producción acabados**.

## Entregables y procedencia

- `art/lote-01/idle/idle_00.png` … `idle_07.png`: ocho archivos RGBA de 256×352.
- `assets/production/classic/idle.png`: spritesheet RGBA horizontal de 2048×352.
- `assets/production/classic/idle.json`: celda, 8 fotogramas, 6 fps provisional, pivote (128,334), altura de figura de 319 px y orientación ¾ hacia la derecha.
- `tools/build-classic-idle.py`: genera los archivos anteriores a partir de `art/referencias/poses.png`. La referencia contiene **cuatro poses de reposo**, no ocho cuadros completos. Los fotogramas 00/02/04/06 proceden de ellas; 01/03/05/07 son interpolaciones de flujo óptico, no dibujos originales adicionales. Conserva alfa, normaliza el apoyo del pie y elimina residuos separados. La segunda pose de origen toca el límite superior de la imagen; se desconoce si está recortada. La interpolación introduce suavizado y posibles dobles contornos; **requiere limpieza y aprobación artística**, no debe presentarse como animación definitiva.
- La regeneración usó Python 3.11, NumPy 1.26.4, OpenCV 4.11.0 y Pillow 13.0.0; esas bibliotecas son necesarias para regenerar, **no para ejecutar el juego**. En este entorno, dos ejecuciones dieron los mismos SHA-256. Los PNG generados están incluidos en Git.

## Integración reversible

En el menú, el botón **REPOSO NUEVO: DESACTIVADO** carga la hoja de forma opcional. Al activarlo, el render de reposo usa sus ocho celdas; al caminar, durante la llegada o si falta la hoja, se mantiene el sprite original. La casilla vuelve a desactivada tras recargar. Para revertir durante la sesión: pausa → menú principal → desactivar → continuar. No cambia guardados, controles, colisión (`r=18`) ni mecánicas. El pie se mantiene en la coordenada del jugador; la altura de referencia usa la misma altura de dibujo que el jugador existente. Con movimiento reducido se muestra el primer cuadro.

Implementación: `src/experimental-idle.js` valida metadatos y dimensiones antes de dibujar; `src/renderer.js` consume el recurso solo en reposo; `src/main.js` conecta la opción. Los sprites originales no se sobrescriben. La transición entre reposo nuevo y marcha original cambia de estilo y es intencionadamente provisional.

## Comprobaciones y límites

- `node --test tests/experimental-idle.test.js`: dimensiones, 8 PNG distintos, pivote, secuenciación, movimiento reducido y rechazo de configuración inválida.
- `tools/check-experimental-idle-browser.mjs`: entrada real en Chromium desde menú con la opción activada, las 8 celdas detectadas en Canvas, alfa transparente y pie común, pausa/reanudación, movimiento con sprite original y reversión. La prueba envuelve `drawImage` para observar las llamadas y las delega al Canvas nativo; no escribe estado de juego. También prueba el fallo de carga de la hoja y la continuidad con el original.
- `evidence/arte-lote-01/reposo-juego.png` es una captura real; `detalle-reposo.png` es un recorte ampliado de ella. `reversion-juego.png` muestra el retorno al arte original; `resultado.json` registra la prueba y `hoja-transparencia.png` muestra los ocho cuadros sobre fondo de contraste.
- Se comprobó el menú en tres tamaños emulados y `npm run check`. No se verificó el spritesheet en campaña con combate ni todas las orientaciones del modelo.

## Pendiente antes de cerrar el lote

Redibujar o limpiar manualmente las cuatro interpolaciones, resolver el borde superior y las diferencias entre poses, comprobar continuidad en bucle y validar a escala durante juego. Aún no se han producido cinco vistas individuales del modelo, otros atuendos ni los ciclos completos de caminar, correr, disparar, recargar, ataque, esquiva, daño y muerte. Los requisitos de producción siguen abiertos; los recursos de referencia no son por sí solos spritesheets terminados.
