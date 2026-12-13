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
