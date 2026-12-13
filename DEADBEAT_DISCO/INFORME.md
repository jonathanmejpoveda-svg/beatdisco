# Informe de continuación

## Recuperado de la build

- 100 descriptores `Co`, 121 definiciones `ja`, 17 perfiles `Is`/`Ft` y seis props `Go`; fuente y SHA-256 registrados en `data/source-catalog.json`.
- Generador y auditoría de grafos v8.6 copiados de `dd-engine-v88`; algoritmo geométrico `ng` y selección v8.6 adaptados sin los ajustes opcionales `__PW77`.
- Función procedural de materiales v8.4 y atlas pixel de la build. El análisis de píxeles en Chromium confirmó transparencia en las dos imágenes de suelo seleccionadas y en las muestras de suelo del atlas usadas inicialmente; se utiliza el generador procedural recuperado en lugar de atribuir contenido inexistente a esos slots.

## Conectado

Una campaña modular usa los 100 descriptores repartidos por las diez plantas; se generan conexiones con la semilla 1. Hay transición de salas, colisiones, cámara, mapa simplificado, combate básico, tres armas, enemigo perseguidor, créditos, avance al derrotar residentes y guardado separado. Esto es una **adaptación jugable**, no la mecánica original: ver distinciones y sistemas pendientes en README.

## Validación ejecutada

- `npm test`: **27 tests aprobados**; incluye los 14 anteriores, catálogos, huella, comparación literal del generador, grafos para 20 semillas × 10 plantas, construcción de las 100 salas, anclajes de puerta en 10 semillas, push-out en una cuadrícula de perfiles, combate, colisiones, guardado y avance simulado por las diez plantas. El recorrido completo simula derrotas: no es una partida manual completa.
- `npm run check`: sintaxis, JSON, imágenes seleccionadas, IDs, huella de la fuente y construcción de las diez plantas.
- Chromium headless real (1280×800 y 390×844): arranque de campaña, diez imágenes cargadas, cambio de sala con teclado, disparo y derrota de un objetivo colocado por la prueba, guardado y recarga; también conserva la prueba de transición en ambos sentidos de `?demo=1`. No hubo errores de página ni respuestas HTTP fallidas en esas pruebas. Se inspeccionó una captura del Canvas. Las pruebas no cubren manejo táctil en un dispositivo real, todos los combates, jefes ni fidelidad visual.
- La build monolítica se conservó intacta. En la validación anterior cargó documento, canvas y menú y produjo un 404 del script Cloudflare residual; no se completó una partida ni una captura de esa build (superó el tiempo límite de 30 s).

## Pendiente esencial

Los polígonos y la selección de anclajes están conectados, pero la resolución y la transición son aproximadas; no se han portado completamente los sistemas originales de combate, IA, enemigos y jefes, inventario, efectos de las armas, economía, HUB, audio, progresión y cinemáticas. Las 121 definiciones de armas no equivalen a 121 armas funcionales. La campaña actual y sus pruebas no demuestran equivalencia con la build monolítica ni completan la reconstrucción integral solicitada. Las auditorías y tests anteriores mencionados no estaban disponibles para comprobarlos.
