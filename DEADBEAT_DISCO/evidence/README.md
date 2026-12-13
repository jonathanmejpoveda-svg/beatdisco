# Registros de Chromium

Chromium headless 158.0.8127.0, Node 22.22.3, servidor local del proyecto, `playwright-core` opcional, semilla predeterminada 1. Los scripts usan un contexto de navegador nuevo. La automatización lee el estado/colisiones para planificar, pero no escribe estado de juego ni llama métodos de juego desde `page.evaluate`; actúa con teclado, ratón y botones. Se saltaron las secuencias de apertura/descenso. Estos registros no prueban la campaña original ni todas las salas.

- `campana-mobile-7bd53eb.log`: `PLAY_FULL=1 PLAY_VIEWPORT=mobile`, salida 0, viewport 390×844 con teclado/ratón; el código de juego coincide con `c028087`, que solo cambia el comportamiento del test ante objetos no recogidos.
- `campana-desktop-fallo-7bd53eb.log`: misma versión, viewport 1280×800, salida 1; una aserción del test exigía recoger corazón y no se cumplió. No se ha confirmado por qué no se recogió. El registro no debe ocultarse ni usarse como éxito.
- `campana-desktop-c028087.log`: `PLAY_FULL=1`, salida 0, viewport 1280×800; versión del test que informa si se recogieron los objetos sin exigirlo. En esta ejecución se recogieron ambos.
- `derrota-desktop-48e850b.log`: `PLAY_DEFEAT=1`, salida 0; derrota real, recarga y reinicio.

No se realizó una partida completa con eventos táctiles; la prueba táctil de menú y descenso es independiente (`tools/touch-smoke.mjs`). El smoke anterior `browser-smoke.mjs` sí inyecta estados y es independiente de estos registros.

## Fase de IA y residentes

- `anden-derrota-bot-primero.log`: primer intento de ANDÉN parcial con bot casi inmóvil; salida 1 por derrota real. Ocurrió antes de integrar dancer/speaker y se conserva como fallo.
- `anden-escritorio-7fdb3a4.log`, `anden-mobile-7fdb3a4.log`: salida 0, primer círculo con ANDÉN parcial, versión de juego con mitigación de tanque; teclado/ratón en ambos viewports.
- `speaker-error-seguimiento.log`: intento fallido por continuar navegando hacia la posición anterior de un corazón ya recogido; no fue una victoria. `speaker-escritorio-6e811ca.log`: repetición exitosa con entrada real hasta el speaker de r19; antes del cambio de mitigación de tanque.
- `derrota-dancer-7fdb3a4.log`: salida 0, muerte natural, recarga y reinicio, con IA parcial de dancer.

- `anden-proyectiles-mobile-f260c0c.log`: salida 0, viewport móvil con teclado/ratón; se observaron hasta nueve proyectiles de ANDÉN. `speaker-telemetria-escritorio-f260c0c.log` también termina el combate natural en r19, pero elimina al speaker antes de observar su ráfaga.
- `speaker-rafaga-escritorio-2a24ead.log`: salida 0 en escritorio, observación real de preparación y proyectil de speaker, seguido de victoria; hasta tres proyectiles simultáneos. No usa inyección de estado.


## Continuación de la solicitud de doce entidades

- `residentes-and-speaker-desktop-8364f4a.log`: entradas reales sin escritura de estado; ANDÉN y speaker, incluido aviso y proyectil, seguidos de sus derrotas.
- `residentes-and-mobile-8364f4a.log`: entradas reales con teclado/ratón en viewport móvil; ANDÉN y progreso persistido. No es un ensayo táctil.
- Ambas pruebas usan la implementación de juego de `8364f4a`; el commit posterior `ae8fb9f` solo añade una prueba controlada. Los registros previos fallidos se conservan.
- `residentes-and-speaker-desktop-59deee4.log`, `residentes-and-mobile-59deee4.log`: repetición exitosa sobre el juego con el multiplicador común conectado; se observaron nueve proyectiles del jefe en cada tamaño y ataque de speaker en escritorio. Ambos usan teclado/ratón y no inyectan estados.

## Nueve residentes posteriores a ANDÉN

- `campana-residentes-desktop-71178e0.log`: `PLAY_ALL_RESIDENTS=1`, salida 0, escritorio 1280×800, teclado/ratón y observación de estado sin escribirlo. Diez encuentros específicos, final y recarga. No valida todos los patrones ni la paridad del original.
- `magneta-cajero-desktop-ec7700c.log`: recorrido real exitoso hasta CAJERO; BUFÉ aún era genérico en esa versión intermedia.
- `bufe-derrota-real-340ddc1.log`: primer intento real contra BUFÉ con derrota, salida 1. `bufe-oficiante-desktop-f0f5264.log`: repetición exitosa hasta OFICIANTE tras cambiar la evasión del bot, sin inyectar victoria; POGO aún era genérico en esa versión intermedia.
- `pogo-matarife-desktop-4d2d78d.log`: recorrido exitoso hasta MATARIFE, con barridos observados en POGO y MATARIFE.

## Corredores y audio posteriores a `1a99648`

- `campana-corredor-intento-6f36f81.log`: extracto conservado del primer intento tras los cambios, salida 1. ANDÉN, MAGNETA, BUFÉ y CAJERO quedaron despejados; la prueba se detuvo al comprobar que no había observado un barrido de POGO. El script afirmaba esta cobertura antes de imprimir los estados, por lo que el registro no permite explicar por qué no se observó; no consta derrota del jugador. La repetición espera mediante movimiento real sin disparar hasta observar un barrido, e imprime el resumen antes de exigirlo, sin modificar el estado ni las reglas del juego.
- `campana-corredor-repeticion-00297bb.log`: repetición de escritorio 1280×800, salida 0, los diez residentes derrotados, barridos observados en los cuatro perfiles sweeper y victoria modular conservada tras recargar. Entradas reales sin escritura de estado; se esperó sin disparar a observar cada barrido. Una sola semilla, no prueba paridad, ni tacto ni audio mediante escucha física.

## Paridad final del motor

- `paridad-motor-d4017c4.log`: salida 0, Chromium headless 1280×800, diez encuentros despejados con teclado/ratón sin escritura de estado, observación de barridos y victoria modular tras recarga. El bot espera sin disparar hasta observar barrido en los sweeper. Incluye muestreo rAF por jefe (aprox. 59,9–60 FPS en este sandbox) y máximos observados de proyectiles, acompañantes y zonas; no es un benchmark físico. `performance.memory` devolvió siempre 10.000.000 bytes, valor redondeado/no útil para concluir estabilidad de memoria. Las partículas de derrota nacen tras retirar al jefe y no quedan cubiertas por ese contador. No demuestra paridad ni ausencia de fugas.

## Auditoría del director y huecos posterior a `4e64a23`

- `campana-director-90f2ff4.log`: partida Chromium de escritorio sin escritura de estado: ocho residentes derrotados y derrota natural ante TRAIDOR; salida 1. El audio estaba desactivado en el estado final. Otro navegador de smoke se ejecutó en paralelo durante parte de la partida; no atribuir causalidad ni extraer conclusiones de rendimiento aislado.
- `smoke-controlado-590e449.log`: salida 1 por aserción obsoleta de 37 recursos, cuando el manifiesto ya contiene 77.
- `smoke-controlado-1229002.log`: salida 0 en 1280×800 y 390×844 después de comparar con el manifiesto. El script modifica posiciones, vida, créditos y enemigos explícitamente; no es campaña real ni prueba táctil.
- `campana-director-repeticion-1229002.log`: repetición de escritorio sin escribir estado, salida 0, diez residentes, barridos y victoria modular conservada al recargar. Se esperó para observar barridos; 59,9–60 FPS rAF en Chromium headless en los encuentros registrados, máximo observado 19 proyectiles, dos acompañantes y tres zonas. Heap redondeado e incapaz de demostrar ausencia de fugas; no prueba audio físico, tacto ni paridad.

## Cierre del director: trazas y audio

- `analisis-traidor-db90b59.md` compara los dos registros iniciales y las dos nuevas trazas. El primer fallo histórico conserva causa no determinada.
- `campana-traza-9c3db88.log`: salida 1 y derrota real en TRAIDOR; la traza es compatible con impacto de barrido. `campana-traza-8c172e7.log`: salida 0, diez residentes y victoria persistente, sin escritura de estado. La primera compilación de la fase tenía huella de código distinta de la segunda; no son réplicas deterministas.
- `audio-controlado-provisional.log` falló por omitir el tiempo mínimo antes de saltar la introducción; `audio-controlado-repeticion.log` y `audio-controlado-diagnostico.log` no avanzaron la música; `audio-controlado-diagnostico2.log` identificó `Illegal invocation` al llamar un timer con receptor incorrecto. Se corrigió el enlace y `audio-controlado-reparado.log` pasó: secuenciador en HUB, pausa, reanudación y desconexión al menú. No es escucha física ni validación de mezcla completa. Otro Chromium de campaña corría al mismo tiempo.

- `audio-controlado-senales.log`: prueba controlada adicional de señales `bossIn`/`bossPhase`, generadas por el test; no es un encuentro ni una escucha física. `smoke-actual-de2bed8.log` contiene smoke en dos viewports con estado simulado donde indica.
- `campana-audio-bffef17.log`: salida 0 y victoria persistente sin escritura de estado; audio activado tras recarga, sin error de secuenciador registrado. Arrancó en `bffef17`, pero los archivos servidos cambiaron durante el recorrido: no representa una build fija. Hubo otras pruebas Chromium en paralelo.
- `campana-fija-900752f.log`: campaña real sin escritura de estado sobre copia servida del commit `900752f`, salida 0 y victoria persistente. Audio reactivado tras recarga, sin error de secuenciador registrado; sin escucha física. No se generaron huecos.

## Recuperación funcional posterior

- `campana-reactiva-165070a.log`: campaña real con código fijado `165070a`, salida 0, diez residentes y victoria persistente sin escritura de estado. En parte coincidieron otros Chromium; la traza de huecos se reinició al recargar, corregido en `de5eca4` para recorridos posteriores.
- `huecos-reales-165070a.log`: teclas reales, generación de hueco y estados aviso/activo/retirada, sin escritura de estado; terminó antes de constatar retirada completa.
- `huecos-reales-repeticion-165070a.log`: salida 1 tras 80 s sin seleccionar hueco; no hubo derrota. Se conservan las respuestas y el fallo de aserción: la selección es aleatoria y algunas respuestas aún son no operativas.
- `huecos-reales-prolongado-165070a.log`: salida 0, observó generación, aviso, activación, retirada y eliminación con teclas reales; no prueba una colisión contra el hueco. El script de la repetición es posterior al código servido; no escribe estado del juego.
- `audio-165070a.log`: prueba controlada de secuenciador y señales simuladas; `smoke-165070a.log`: viewports de escritorio y móvil con estado simulado donde indica. No equivalen a escucha física, tacto real ni partida íntegra.
- `audio-soak-de5eca4.log`: 60 s en HUB con audio, entrada real, CDP y GC explícito; registra heap JS, DOM y listeners antes/después, sin escrituras de estado. No mide memoria nativa de audio ni demuestra ausencia de fugas; otra campaña corría simultáneamente.
- `campana-reactiva-de5eca4.log`: repetición sobre código fijado `de5eca4`, salida 0, diez residentes y victoria persistente sin escribir estado. La traza sobrevive recargas: no hubo reacción ni hueco en esta ruta. El sondeo de audio se ejecutó parcialmente en paralelo.

## Integración cruzada

- `cruzada-colision-3f705da.log`: salida 0 con copia fijada `3f705da`, controles reales sin escribir estado; choque observado contra hueco activo en ausencia de sólido detectado, ciclo completo y vida 2. Es un sondeo en campaña, no una campaña completa; coincidió con otros procesos Chromium.
- `cruzada-audio-459c322.log`: salida 0, smoke de audio con señales de jefe simuladas sobre copia fijada; no es escucha física.
- `cruzada-campana-1-3f705da.log` y `cruzada-campana-2-3f705da.log`: salida 0 cada una, build fija `3f705da`, diez residentes y victoria modular conservada al recargar con entradas reales y sin escribir estado. La primera registró la respuesta `SPAWN_LEAD` (todavía sin efecto), la segunda ninguna; ninguna observó anuncios ni huecos.
- `cruzada-campana-3-459c322.log`: salida 0, diez residentes y victoria persistente sobre build fija con las nuevas señales musicales `xi`, sin escribir estado. No hubo respuesta ni hueco registrado.
- `cruzada-campana-4-b4d9184.log`: salida 0, diez residentes y victoria persistente sobre build fija que incluye la corrección de cupos, sin escribir estado. No hubo respuesta ni hueco registrado.
- Las cuatro campañas se solaparon en parte y usan bot y Chromium headless de escritorio; el número de repeticiones no verifica tacto físico, escucha, paridad, ni rendimiento aislado. La prueba de colisión es separada y no debe atribuirse a estas campañas.

## Integridad de recursos y recuperación visual

- `recursos/decodificacion.json`: auditoría reproducible de **654** registros incrustados comparados con la fuente y decodificados por Chromium; 60 comparaciones exactas de píxeles. `atlas-nativo.png`, `atlas.png`, `suelos.png`, `residentes-idle.png`, `residentes-estados.png`, `efectos.png` e `interfaz.png` comparan fuente / extracción, no escenas completas de ambos motores.
- `recursos/campana-bd79eed.log`: salida 0, diez residentes y victoria persistente sin escritura de estado sobre copia fijada `bd79eed`; `recursos/encuentros/` contiene diez capturas naturales. Algunas quedan recortadas o tapadas por interfaz.
- `recursos/campana-0e9e0f0.log`: salida 1, derrota legítima en MATARIFE con efectos integrados; siete capturas en `recursos/encuentros-en-pantalla/`. No se fuerza el resultado.
- `recursos/campana-c621fd5.log`: salida 1, derrota legítima en TRAIDOR con efectos y aros; nueve capturas en `recursos/encuentros-final/`. No se atribuye causa concreta al motor sin pruebas adicionales. No se alcanzó el núcleo en esta repetición.
- `recursos/encuentro-6d945fc.log`: prueba real hasta derrota de ANDÉN, salida 0 sobre archivos de trabajo; `recursos/encuentros-aros/anden.png`. `smoke-*.log` usan estado simulado donde indica el propio guion; no son partidas completas. `pruebas.log` registra suite y check. Varias campañas y smokes se solaparon; no constituyen mediciones de rendimiento aislado.

### Comparaciones de la nueva fase

`escenas/repro-47f81dd/` contiene capturas reproducibles del menú y entrada al HUB, contextos limpios a 1280×800 con controles normales. `escenas/menu-*-baseline.png` y `hub-modular-139e72a.png` son referencias anteriores a las mejoras. `escenas/smoke-2127aed.log` contiene smoke con estado simulado explícito; `escenas/campana-139e72a.log` y `residentes-139e72a/` son encuentro parcial con entradas reales, sin inyección. No confundir con una comparación de combate original/modular ni con campaña completa. El proceso `tools/compare-scenes.mjs` no calcula fidelidad ni sincroniza animaciones.

`escenas/campana-2127aed.log` y `escenas/residentes-2127aed/` registran la campaña completa posterior con controles reales de bot, sin inyección y victoria persistida. TRAIDOR aparece recortado; no son escenas emparejadas con el original. No se observaron huecos en ese recorrido.

## Fase de mundo, actualización `391c780`

- `fase-mundo/escenas-2996f9f/`, `entrada-2996f9f/`, `menu-2996f9f/` y sus logs contienen capturas de igual resolución donde se indica, pero no garantizan sincronización ni equivalencia de situación. Las capturas se inspeccionaron y muestran diferencias importantes. `fase-mundo/smoke-31dfd7d.log` usa simulación donde señala; no es campaña natural.
- `fase-mundo/campana-31dfd7d.log` y `residentes-31dfd7d/`: build fijada `31dfd7d`, campaña completa natural, choque y ciclo de hueco, victoria persistente, diez capturas de residentes. GAP-1 completa ciclo y el choque ocurre contra GAP-2; el conteo de enemigos/proyectiles es por centros en rectángulo envolvente, no una demostración de interacción física. La imagen de TRAIDOR se inspeccionó completa.
- `fase-mundo/campana-2996f9f.log`: derrota legítima durante sondeo, salida 1; `campana-2996f9f-2.log`, `campana-ce0af20.log`, `campana-b0eba4a.log` y `campana-huecos.log`: victorias completas posteriores o anteriores, salida 0, con ciclo y choque observados. Se conserva la traza y no se manipularon salud, posiciones ni resultados. Algunas campañas se solaparon.
- Ninguna de estas capturas proporciona por sí sola comparaciones equivalentes de todas las fases, ataques, derrota, victoria y transiciones del original; véase la matriz para pendientes y límites.

## Fase de combate y escenario

Consultar `escenas/FASE_COMBATE.md` y `escenas/fase-combate/`: comparación antes/después no sincronizada, dos campañas fijadas incompletas (una derrota), prueba controlada de ataque ante hueco, límites y auditoría individual. `smoke-f69b99a.log` usa simulación parcial. No implica paridad.

## Validación de escenario y residentes

`escenas/FASE_VALIDACION.md` distingue tiempos y observaciones de huecos, fixtures, campañas, estado de comparaciones y capturas. Los PNG de encuentro son completos; estados opcionales convertidos a JPEG calidad 94 con antes/después en logs, no aptos para diferencia exacta de píxeles. La victoria `fe4063a-2` no observó huecos; los errores y derrotas se conservan.

- `escenas/fase-validacion/campana-776f8db-2.log`: ciclo generado naturalmente, sondeo dirigido mediante controles y campaña completa persistente en la misma ejecución. `campana-776f8db-3.log`: campaña completa persistente sin ciclos observados. Detalles y límites en `escenas/FASE_VALIDACION.md`.

- `escenas/fase-validacion/campana-776f8db-{4,5}.log`: dos campañas adicionales con generación natural de hueco, sondeo dirigido y victoria persistente; ambas salida 0.

## Paridad visual — comparación aislada y campañas

`escenas/fase-paridad-visual/base-776f8db/` y `despues/` contienen PNG y mediciones de siete fixtures por residente; solo el caso de daño tiene PNG individual. No son capturas de juego real. `residentes*`, `estados*` y `campana-*.log` son ejecuciones reales sin inyectar estado, JPEG con pérdida. Véanse método, estado y límites en `../MATRIZ_PARIDAD_VISUAL.md` y `../MATRIZ_RECURSOS_VISUALES.md`.

`campana-c07ab9c.log` y `residentes-c07ab9c/` son la regresión posterior a la corrección de barra duplicada; sus diez capturas se convirtieron de PNG a JPEG calidad 80. Las capturas de estado `estados*` se recomprimieron con pérdida en dos pasos (calidad 78 y 60), conservando 1280×800; no usar para comparación exacta de píxeles.
