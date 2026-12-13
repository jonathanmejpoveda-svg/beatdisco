# Registros de Chromium

Chromium headless 158.0.8127.0, Node 22.22.3, servidor local del proyecto, `playwright-core` opcional, semilla predeterminada 1. Los scripts usan un contexto de navegador nuevo. La automatización lee el estado/colisiones para planificar, pero no escribe estado de juego ni llama métodos de juego desde `page.evaluate`; actúa con teclado, ratón y botones. Se saltaron las secuencias de apertura/descenso. Estos registros no prueban la campaña original ni todas las salas.

- `campana-mobile-7bd53eb.log`: `PLAY_FULL=1 PLAY_VIEWPORT=mobile`, salida 0, viewport 390×844 con teclado/ratón; el código de juego coincide con `c028087`, que solo cambia el comportamiento del test ante objetos no recogidos.
- `campana-desktop-fallo-7bd53eb.log`: misma versión, viewport 1280×800, salida 1; una aserción del test exigía recoger corazón y no se cumplió. No se ha confirmado por qué no se recogió. El registro no debe ocultarse ni usarse como éxito.
- `campana-desktop-c028087.log`: `PLAY_FULL=1`, salida 0, viewport 1280×800; versión del test que informa si se recogieron los objetos sin exigirlo. En esta ejecución se recogieron ambos.
- `derrota-desktop-48e850b.log`: `PLAY_DEFEAT=1`, salida 0; derrota real, recarga y reinicio.

No se realizó una partida completa con eventos táctiles; la prueba táctil de menú y descenso es independiente (`tools/touch-smoke.mjs`). El smoke anterior `browser-smoke.mjs` sí inyecta estados y es independiente de estos registros.
