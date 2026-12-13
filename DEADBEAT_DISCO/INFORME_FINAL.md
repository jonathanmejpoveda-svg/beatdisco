# Informe de reconstrucción — estado parcial

## Origen y conservación

La fuente suministrada `../index.html` (build identificada como v8.8.24.1) permanece intacta. La reconstrucción modular anterior a esta continuación quedó registrada en el commit `26fb287`. En el checkout y en las búsquedas realizadas no se encontraron las auditorías ni los tests de fases anteriores mencionados en la solicitud; no se afirma haberlos ejecutado ni preservado. Las ramas disponibles consultadas no aportaron otra versión modular.

## Recuperado y conectado

- Catálogo extraído sin ejecutar el HTML: 100 descriptores `Co`, 121 armas `ja`, 17 perfiles `Is`/`Ft`, seis props `Go`, diez descriptores de residentes `Ye` y variante final `We`. La fuente y su SHA-256 figuran en el JSON. Recuperar datos no significa que los comportamientos se hayan portado.
- Generador/auditoría de grafos v8.6 copiados de la build. Adaptación de `ng`, ajuste v8.6 y anclajes `cg`; las reglas de colisión, puertas, colocación y presentación no son equivalentes completas. El grafo es procedural y depende de semilla.
- Reparado un defecto importante de extracción: 158 de 641 imágenes están divididas en múltiples cadenas. Ahora se concatenan y se validan Base64, cabeceras y finales/tamaños; se incluyen hashes y se resuelven aliases con continuación de línea. `--all` también detecta seis imágenes independientes y dos fuentes WOFF2. El extractor anterior truncaba imágenes; la conclusión anterior de que los dos primeros suelos y una muestra del atlas eran transparentes fue **incorrecta**. Con imágenes completas, Chromium comprobó alfa no nulo en los 512×512 píxeles de cada uno de esos dos suelos y en una muestra de 48×48 del atlas.
- El menú modular permite nueva partida, continuar, pausa y retorno; emplea la ilustración de menú recuperada. La campaña conecta diez texturas de suelo recuperadas con una base procedural recuperada, un sprite de enemigo, transición de salas, cámara, Y-sort, combate sencillo, tres armas y guardado modular independiente. La mezcla visual y las mecánicas son adaptaciones; no se presenta como el render o el comportamiento original.

## Validación realizada en esta continuación

- `npm test`: **31/31** aprobados. Incluye integración lógica de campaña, geometría, grafos, progresión con derrotas simuladas, persistencia, flujo de menú, comparación de imágenes multisegmento contra sus bytes originales, `--all`, fuentes, alias y catálogo de residentes. El recorrido simulado de diez plantas no equivale a una partida completa.
- `npm run check`: sintaxis, JSON, huella, recursos y construcción de diez plantas con la semilla probada.
- Chromium headless real con dos tamaños de ventana (1280×800 y 390×844): carga de 23 recursos, menú, inicio, pausa (tiempo detenido), reanudación, cambio de sala, disparo y derrota de un objetivo colocado por el test, guardado/recarga/continuación, retorno al menú y demo de dos salas con ida y vuelta. Se comprobó que iniciar la demo no borra el guardado de campaña. Sin errores de página ni respuestas HTTP fallidas en ese smoke. El tamaño móvil no simula un dispositivo táctil físico. Se inspeccionaron capturas de menú y Canvas; la captura adicional terminó por timeout al cerrar el navegador después de producirlas.
- La build monolítica cargó documento, canvas y menú en una comprobación anterior; solicita un script residual de Cloudflare que responde 404 local. No se completó una partida ni captura de esa build.

## Pendiente esencial

No están portados íntegramente la IA original, oleadas, residentes y patrones, combate y rasgos de las 121 armas, cuerpo a cuerpo, proyectiles y estados especiales, mejoras, economía y tienda, HUB, objetivos, audio, diálogos, cinemáticas ni progreso/guardados originales. La vida, IA, recompensas, daño, avance, mezcla visual y selección de armas actuales son aproximaciones. El original normaliza `damage/23` antes de aplicar otras fórmulas, mientras que el adaptador usa el valor directo con vidas distintas. Las pruebas no demuestran fidelidad, equilibrio, accesibilidad completa ni una partida humana completa. Este proyecto sigue siendo una **reconstrucción parcial**, no la finalización integral solicitada.

Para ejecutar, controles, recuperación y pruebas, consultar [README.md](README.md).

## Siguiente fase — IA (avance parcial)

Se integró en campaña una adaptación del sprinter basada en las fórmulas base de `iu` y los estados de `eu`, con recursos `enemy_fanatic_*`, persistencia y comprobaciones automatizadas. La vida usa escala ×23 para coexistir con el daño modular aún sin normalizar. La asignación determinista, navegación y contacto son adaptaciones; selección por director, slots, anticipación, variantes, élites, otros tipos y residentes siguen pendientes. No es la IA original completa. En esta fase: `npm test` 34/34 y `npm run check` correctos; el smoke integrado se repetirá al cerrar las fases restantes.

## Siguiente fase — HUB (avance parcial)

Nueva partida empieza en el refugio: forma octogonal y seis posiciones de `buildHubSpace`, punto inicial, grieta al sur, dos líneas originales, entrada a campaña y retorno tras residente con desbloqueo de planta. Se guarda ubicación y planta abierta y se mantienen compatibles los guardados anteriores. La selección directa de la última planta, dibujo, colisiones y retorno inmediato son adaptaciones; faltan selector de círculos, estaciones completas, progresión permanente, narrativa, baliza, invasión, decorado y transiciones originales. `npm test` 36/36, `npm run check` y smoke Chromium en ambos tamaños (incluye HUB → campaña) correctos. El regreso se comprobó con una derrota simulada en test, no con una partida completa.

## Siguiente fase — tienda y progresión (avance parcial)

En la sala de tienda se ofrece una interfaz funcional para dos armas ya conectadas; se usa su coste `ja` y la fórmula de `Dg`, se comprueban créditos, límite de dos, sustitución y stock, y se conserva el inventario en guardado modular. Las partidas nuevas empiezan con M1911; los guardados previos conservan su inventario. El surtido fijo de dos armas y los premios de sala no son el sistema original: faltan el surtido completo, pasivos, progresión permanente, economía y moneda de neón. `npm test` 38/38 y `npm run check` correctos. Chromium comprobó abrir y comprar en una tienda real del grafo con sala y créditos colocados por el test; no se probó ganar esos créditos jugando.

## Siguiente fase — audio (avance parcial)

Se recuperó literalmente el sintetizador procedural de portada de `dd-cover-audio-24` con una herramienta reproducible y se conectó al menú, activación explícita y volumen. Los disparos, compra y daño emplean parámetros de tonos originales, con una mezcla modular adaptada; el motor de música y mezcla de campaña y el resto de eventos no están portados. No se encontraron URIs embebidas `data:audio/` ni `data:video/` al inspeccionar el HTML, lo que no descarta otros métodos o fuentes externas. `npm test` 40/40 y `npm run check` pasaron. Chromium verificó activación de Web Audio, parada de la portada al iniciar y evento de disparo; no se realizó escucha física ni se comprobó calidad sonora.

## Siguiente fase — cinemáticas (avance parcial)

Se recuperó `dd-opening-24`, con 16 recursos originales del mapa portable, introducción de 32 segundos y descenso de 4,6 segundos. El código original se copia con dos cambios concretos para respetar activación/volumen del audio modular; el puente de entrada al HUB/campaña y CSS son adaptaciones. Nueva partida e interacción con la grieta reproducen las secuencias, con salto y pausa de simulación. No están integradas las cinemáticas de `dd-cine-24`, los guiones narrativos del motor ni las transiciones de residente. `npm test` 42/42 y `npm run check` pasaron. Chromium verificó precarga de 16/16, una captura de apertura, salto de intro y descenso en ambos tamaños, y finalización de intro mediante salto de tiempo de depuración; no se ha visto entera en tiempo real.

## Integración global de esta fase

El smoke real recorre menú → intro → HUB (desplazamiento con teclado hasta la grieta) → descenso → campaña → combate → tienda → guardado → residente → HUB → siguiente planta. El objetivo de combate, créditos, cambio a tienda y derrota del residente se preparan desde el test: **no es una partida completa ni prueba de equilibrio o navegación integral**. Las simulaciones validan que el flujo y la persistencia conectados no son demostraciones aisladas. La IA, HUB, tienda y audio siguen siendo parciales; los sistemas esenciales y recursos de otros subsistemas aún no están completamente recuperados. No se han identificado archivos de audio/vídeo Base64 `data:audio/` o `data:video/`; otras asociaciones/recursos no investigados suficientemente siguen sin catalogar, no se declaran inexistentes.

## Continuación de IA — tanque

Además del sprinter se adaptaron las fases `advance`, `windup`, `charge` y `recover` del tanque (`eu`), estadísticas base de `iu` e imágenes `enemy_chef_*`. Mantiene la escala ×23 y la selección determinista de adaptación. Sin sectores, ataque por turnos, director, predicción de velocidad ni variantes originales; dancer, speaker, guardianes y residentes siguen sin su IA original. `npm test` **43/43**, `npm run check` y smoke Chromium en ambos tamaños han pasado después de esta integración.

## Consolidación y partida por entradas — 12 de diciembre de 2026

Auditoría individual y clasificación de la base en [AUDITORIA_JUGABILIDAD.md](AUDITORIA_JUGABILIDAD.md); refleja el estado **antes** de estos cambios. El principal bloqueo observado era económico: 10 CR por sala no alcanzaban para las dos ofertas del primer círculo. El pago adaptado de 10 CR se sustituyó por los valores verificables de `Ep` en `dd-engine-v88`: 18 CR por enemigo normal y 130 por jefe. La recompensa de cámara toma la fórmula `oa`/`na` (110 + 35 × índice de residente; final 300): se asocia al índice de planta y al jefe genérico modular, no a una implementación auténtica de residente. No se han portado recompensas de miniboss/élite, botín, eventos ni la economía completa. Se añadieron pruebas de cobro y persistencia sin duplicación.

La persecución básica, sprinter y tanque usan ahora `src/enemy-navigation.js`, una **adaptación** de los waypoints de `qd`/`Gd`: obstrucción, hasta 16 candidatos, penalización por obstáculo/cambio de lado y caché temporal. Las consultas usan colisiones y aproximaciones de la sala modular, no `rc`, `nc` ni `Fd` originales; no hay garantía de resolver toda geometría o evitar todos los bloqueos. No reemplaza el director, los sectores, la coordinación de ataques, la predicción ni los patrones originales restantes.

**Prueba reproducible sin inyección de estados:** `tools/playthrough.mjs` observa estado, grafo y colisiones en modo lectura y usa entradas de teclado/ratón para actuar. En Chromium headless, en 1280×800 y en viewport 390×844, realizó nueva partida, saltó intro, habló con DJ y barman, entró por la grieta y saltó descenso, cruzó puertas, luchó contra perseguidores/sprinter/tanque, recibió daño (vida 3→2 y evento de audio), reunió 324 CR en seis salas, compró MP-40 por 260, derrotó al jefe genérico, ganó sus recompensas (64→304), regresó al HUB, desbloqueó el círculo II y comprobó inventario/progreso tras recargar y continuar. Se observaron `sprinter:stalk` y `tank:advance`; no se observaron sus ataques completos en este recorrido. No hubo errores de página/consola ni respuestas HTTP fallidas detectadas en esa prueba. La prueba anterior `browser-smoke.mjs` también pasó en ambos tamaños, pero sigue usando estados artificiales y no es la evidencia de partida natural.

**Móvil:** el recorrido completo anterior usa teclado y ratón en viewport móvil; no equivale a jugar completamente en pantalla táctil. Una prueba separada `tools/touch-smoke.mjs` emuló puntero táctil en Chromium (390×844) y comprobó menú, salto de intro, movimiento real desde Y=965 hasta aproximadamente 1297, interacción con grieta y salto de descenso. No se ha probado un dispositivo físico ni una partida completa con controles táctiles. Tampoco hubo escucha física, reproducción íntegra de cinemáticas ni validación de todas las semillas/plantas.

`npm test`: **46/46**, conservados los 43 anteriores; `npm run check`: correcto. El HTML original conserva SHA-256 `4b4bdaca0bda036240c9f072bc77c3235b8019909e970318f4414a8ba86d7993`, idéntico al commit base `22d4708`.

**Límites restantes:** la partida completa probada cubre solo el primer círculo y un jefe adaptado, no la campaña original. Faltan patrones de residentes y otros enemigos, oleadas/director, surtido y mejoras completos, estaciones del HUB, audio de campaña, cinemáticas narrativas, objetivos y sistemas originales. Estas ausencias son el impedimento concreto para declarar finalizada la recuperación integral; consultar las secciones anteriores para el detalle de procedencia. No se afirma que las pruebas demuestren fidelidad o equilibrio general.
