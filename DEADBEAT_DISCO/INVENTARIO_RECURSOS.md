# Inventario verificable de recursos

El inventario máquina está en [`data/resource-inventory.json`](data/resource-inventory.json). La unidad es una **referencia incrustada de imagen o fuente**, no un archivo de audio ni una entidad de juego. La fuente es `../index.html`, SHA-256 `4b4bdaca0bda036240c9f072bc77c3235b8019909e970318f4414a8ba86d7993`. Los desplazamientos son unidades UTF-16 de JavaScript, no bytes.

## Resumen de esta auditoría

| Estado | Cantidad y alcance |
|---|---|
| Encontrados | **654 registros**: 641 imágenes indexadas, 6 imágenes Base64 independientes, 4 SVG (uno Base64, tres URL-encoded), 3 fuentes (dos WOFF2 y una TTF). |
| Extraídos | **654** mediante `node tools/extract-assets.js --all`. La salida `assets/extracted/all/` se regenera y está ignorada por Git. El arranque habitual extrae 85 entradas del manifiesto y 16 rutas de apertura (100 índices distintos en conjunto). |
| Integridad | **654** comparados byte a byte con su declaración fuente y decodificados por Chromium; no son 654 validaciones de uso en juego. Hay 653 hashes distintos: el índice 78 y la imagen independiente 4 comparten contenido legítimamente; no se eliminó ninguno. |
| Cargados por el proyecto | **100 índices distintos**, incluyendo recursos precargados que pueden no dibujarse. |
| Integrados estáticamente | **69 registros** tienen una ruta conectada al motor o a la apertura. Incluye caminos condicionales y efectos; no significa que todos se hayan visto en ejecución. |
| Pendientes de integración | **585 registros** no tienen una conexión identificada. Incluye variantes, duplicados y recursos de subsistemas aún no portados; no se supone que todos deban dibujarse simultáneamente. |
| Comparación visual | **60 imágenes** prioritarias se compararon automáticamente por igualdad del hash de los píxeles decodificados de fuente y extracción, y se revisaron en las láminas de `evidence/recursos/`. No incluye comparación de escenas completas ni prueba de anclaje/fotogramas en ejecución. |

Cada entrada registra índice/identificador original, alias, referencia y desplazamiento en HTML, tipo, tamaño, hash, fragmentos, dimensiones, ruta reproducible, identificadores/rutas modulares, uso identificado y estados separados de carga, conexión, comparación y observación. `observedInGame:null` significa «no evaluado por recurso»: las capturas de campaña son evidencia aparte y no se infiere uso de cada entrada solo porque el gestor la precargue. Las categorías recuperadas de la ficha original y los alias ayudan a localizar atlas, fondos, sprites, residentes, enemigos, proyectiles, efectos e interfaz; los registros sin ficha conservan su índice real sin nombre inventado.

La música y los sonidos inspeccionados son código Web Audio, no muestras Base64 detectadas. Se enumeran aparte en `proceduralAudio` con referencias a `dd-cover-audio-24`, `dd-engine-v88` y `dd-opening-24`; su integración y fidelidad siguen siendo parciales. Una búsqueda de referencias `data:` no demuestra que no haya otros recursos externos o generados en tiempo de ejecución.

## Reproducción

```sh
npm run assets -- --all
# Con playwright-core y Chromium disponibles, con el servidor escuchando:
CHROME_PATH=/ruta/a/chromium SMOKE_URL=http://127.0.0.1:3000/ node tools/audit-images.mjs
node tools/resource-inventory.mjs
npm test
npm run check
```

El HTML original no se ejecuta para reconstruir los ficheros. `audit-images.mjs` usa Chromium para decodificar cada imagen/fuente y leer los píxeles; en las 60 prioritarias compara fuente y salida completa, no solo dimensiones o nombre. Los comandos generan capturas que comparan el mismo recurso original y reconstruido, no escenas comparables de los motores original y modular. Las imágenes de salida se mantienen fuera de Git por la convención `assets/extracted/`; los informes y capturas de evidencia sí se conservan.

## Revisión por residente

La columna de imagen describe la selección real del adaptador `resolveBossArt`, que implementa la condición de compatibilidad del último wrapper `Bf`/`DD_WORLD` inspeccionado, no una suposición de que todos los recursos extraídos se usan. `hit` y `death` vuelven a reposo cuando sus anclajes/revisión no coinciden. Los patrones y rasgos proceden del catálogo; fases, IA, director y geometría siguen parciales. Las señales comunes `bossIn` y `bossPhase` son parciales y no están validadas por escucha física.

| Residente | Patrones fuente | Auxiliares / escenario | Fotograma de ataque seleccionado |
|---|---|---|---|
| ANDÉN | fan, burst, ring | 0 · sin zona declarada | boss_00_anden_attack (dedicado) |
| MAGNETA | burst, fan, ring | 4 · sin zona declarada | boss_01_magneta_attack (dedicado) |
| BUFÉ | ring, spiral, burst | 4 · fire | boss_02_bufe_attack (dedicado) |
| EL CAJERO | ring, fan, spiral | 3 · sin zona declarada | boss_03_cajero_idle (fallback) |
| EL POGO | burst, fan, spiral | 5 · sin zona declarada | boss_04_pogo_attack (dedicado) |
| EL OFICIANTE | summon, ring, spiral | 2 · elec | boss_05_oficiante_idle (fallback) |
| EL MATARIFE | spiral, burst, fan | 5 · fire | boss_06_matarife_idle (fallback) |
| EL IMITADOR | fan, ring, burst | 4 · sin zona declarada | boss_07_imitador_idle (fallback) |
| EL TRAIDOR | ring, burst, spiral | 3 · elec | boss_08_traidor_idle (fallback) |
| NÚCLEO FINAL | fan, ring, burst, spiral | 5 · electro/fuego por fase | boss_09_nucleo_idle (fallback) |

Las transiciones de `src/anden.js` y `src/resident-hunters.js` incluyen persecución, distancia, barrido según variante, entrada a descarga/furia y fases de núcleo; `src/boss-patterns.js`, `src/resident-minions.js` y `src/boss-corridor.js` conectan parcialmente patrones, avisos y escenario. Las pruebas controladas no establecen equivalencia temporal ni de todos los ataques. Las láminas comparan los 40 ficheros (reposo, ataque, impacto y derrota), aunque 26 de sus variantes no sean seleccionadas por el wrapper.

## Fase de mapeo y comparación de escenas (47f81dd)

El archivo reproducible `data/source-resource-map.json` complementa, no sustituye, `data/resource-inventory.json`. Se genera con `node tools/map-source-resources.mjs` después de regenerar el inventario; sus offsets corresponden al HTML con continuaciones de línea eliminadas. Extrae referencias a índices, aliases y entradas del manifiesto, y busca menciones literales candidatas en scripts. Las coincidencias no resuelven por sí mismas concatenaciones, referencias indirectas, ni prueban que una rama se ejecute. Las categorías «candidato» tampoco son una clasificación funcional validada. Un alias o una mención no es integración.

| Estado | Cantidad | Alcance |
|---|---:|---|
| Encontrados, extraídos e integridad | 654 | Auditoría previa; 651 imágenes y 3 fuentes |
| Con alguna referencia directa o ficha de manifiesto | 636 | Referencias estáticas; no 636 usos demostrados |
| Con menciones literales candidatas en scripts de ejecución | 285 | No todas se han resuelto funcionalmente |
| Con selector/función original identificada en este mapa | 63 | Subconjunto explícito, incluye estados condicionales y recursos ya conectados previamente |
| Sin función original resuelta en este mapa | 591 | Pendientes de investigación; no significa que el original no los utilice |
| Con ruta modular en manifiesto/apertura | 106 | No equivale a carga real de todas las rutas |
| Con conexión estática modular identificada | 74 | Incluye apertura; no equivale a visibilidad ni fidelidad |
| Sin conexión estática identificada | 580 | No conectar de forma indiscriminada |
| Comparados antes píxel a píxel | 60 | Auditoría anterior, sin equivalencia de escena |

Reproducir la auditoría anterior de recursos requiere `npm run assets -- --all` cuando no esté el directorio ignorado; no es necesario para el arranque normal. `observedInGame:null` sigue indicando que el inventario general no evalúa observación. El nuevo fondo de menú 636, logo y medallón/escudo/cabina del HUB se ven en las capturas de escena; los cuatro índices de marcha del selector se observaron en el HUB al mantener D con teclado (`escenas/comparacion-47f81dd.log`); esa lectura del selector no demuestra por sí sola visibilidad de cada imagen ni validación durante campaña. La función original de las variantes de residentes permanece condicionada por revisión/anclajes; no se han forzado variantes incompatibles.

## Actualización de la fase de mundo (391c780)

Tras resolver alias indirectos hacia `manifest.entries.<id>.src`, `data/source-resource-map.json` recoge **636** registros con referencia/ficha, **286** con menciones candidatas, **78** con selector o función específicamente identificados y **576** sin función específica resuelta. De los **654** registros extraídos y comprobados, **121** cuentan con ruta de manifiesto/apertura y **89** con conexión estática modular identificada; **565** carecen de conexión identificada. Son métricas diferentes, no etapas consecutivas probadas en ejecución; `observedInGame: null` significa sin evaluar, no «no usado». La comparación exacta de píxeles sigue limitada a **60** recursos. La extracción original de la tipografía de menú se contrasta ahora también por bytes en la suite.

Se integraron selectivamente muebles 588–590, 592, 594, 597, 599–600 y decoración/actores 147, 154, 358, 368, 369, 394 para el Refugio; el suelo usa código procedural extraído de la fuente. La portada 636 se usa a pantalla completa. Los cuatro cuadros de marcha están conectados, pero aún no se reproduce la composición armada original. Las capturas de `evidence/fase-mundo/escenas-2996f9f/` muestran la escena modular, no prueban que cada conexión estática sea visible. Las referencias dinámicas, ramas y atlas restantes siguen pendientes: no se ha clasificado funcionalmente todo el conjunto ni se ha conectado indiscriminadamente.

## Fase combate: medallones y terciopelo (actualización `f69b99a`)

El inventario reproducible registra 654 recursos encontrados, extraídos e íntegros; 131 cargables, 99 con conexión estática y 555 sin conexión, 60 comparados por píxeles. El mapa tiene 88 funciones identificadas, 566 sin función específica, 636 referencias/fichas y 286 menciones candidatas. La conexión estática no demuestra visibilidad ni fidelidad, y `observedInGame:null` significa no evaluada automáticamente.

Se recuperaron los nueve medallones `CIRCLE_FLOOR_MEDALLIONS` y el terciopelo condicional. `src/circle-floor.js` integra selección por círculo, proporción, umbral de zona transitable, anillos y terciopelo para Limbo/Avaricia/Herejía. Lujuria usa composición distinta y no se conecta por analogía. El cálculo usa polígono modular, y el brillo es adaptación; material, iluminación y composición completa siguen distintos. Solo Limbo se observó en `evidence/escenas/fase-combate/despues-f69b99a/modular-combate.png`; faltan las otras ocho comprobaciones visuales individuales y parejas equivalentes.

### Lujuria y observación modular posterior

La imagen indexada 554 se mapea a `DDM_LUJURIA_ASSET_DATA.floor` y se integra como `lujuria_reference_floor`: recorte, tinte y condición específicos, no medallón genérico. Inventario: 654 íntegros, 132 cargables, 100 conexiones estáticas, 554 sin conexión; 89 funciones identificadas y 565 sin función. En `fe4063a-2` se inspeccionó una captura natural para cada círculo, incluida Lujuria y sus condiciones visibles. Esto no demuestra fidelidad comparada, iluminación original ni uso en todas las geometrías; el campo `observedInGame:null` sigue siendo el resultado de la auditoría automatizada, no contradice la observación manual documentada.
