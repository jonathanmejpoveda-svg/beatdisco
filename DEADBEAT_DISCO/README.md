# DEADBEAT DISCO — reconstrucción modular

El proyecto arranca una **campaña adaptada**, no una migración completa ni una reproducción fiel del juego. La build monolítica suministrada sigue intacta en `../index.html`; se desconoce si es la versión primigenia. El directorio modular, los tests originales de las fases 1 y 2 y las auditorías enumeradas en la primera solicitud no estaban en esta rama. La búsqueda por nombre en el Drive conectado no los encontró.

## Ejecución

Node.js 18 o superior. No hay dependencias obligatorias de instalación para el juego o los tests. Conservar `../index.html` junto a este directorio: al arrancar se extraen de él las imágenes utilizadas.

```sh
cd DEADBEAT_DISCO
npm start
# http://localhost:3000
```

- En el menú, **Nueva partida** borra el guardado modular anterior; **Continuar** lo restaura o reanuda la partida en memoria. **Esc** o el botón `Ⅱ` pausa; desde pausa se puede reanudar o volver al menú.
- **WASD/flechas**: moverse; cruzar las puertas para ir a otra sala. Las puertas se bloquean mientras haya enemigos.
- **Ratón**: apuntar y mantener pulsado para disparar; **espacio**: disparar automáticamente hacia el enemigo más cercano si no se ha apuntado con el ratón. **Q** cambia entre armas equipadas; **E** abre estaciones, compra en la cabina y permite regresar al HUB después de derrotar al residente. **R** reinicia tras morir o completar el núcleo.
- Los botones táctiles aparecen en dispositivos de puntero grueso. El mapa muestra el grafo entero y sus tipos, no el sistema de descubrimiento original.
- Un guardado independiente `deadbeat_modular_v1` almacena planta, sala, posición, enemigos y progreso en `localStorage`, aproximadamente una vez por segundo. No toca ni importa los guardados de la build conservada. El último intervalo puede perderse al cerrar bruscamente o si el navegador suspende el bucle; si el almacenamiento no está disponible no se guarda. Para empezar desde cero, usar Nueva partida.
- `?demo=1` conserva la demostración anterior de dos salas y no lee ni borra el guardado de campaña. El enlace «Abrir build HTML conservada» sirve la build monolítica en `/legacy`. Esta contiene un script inyectado al final que solicita `/cdn-cgi/challenge-platform/scripts/jsd/main.js` (404 en el servidor local); no se ha alterado la fuente.

## Recuperación y procedencia

`npm run recover` analiza literales de `dd-engine-v88` **sin ejecutar el HTML** y regenera `data/source-catalog.json`, con la huella SHA-256 de la fuente:

- `Co`: 100 descriptores de sala, con sus nombres, categorías, posiciones `p`, decoración y demás campos originales sin reinterpretar.
- `ja`: 121 definiciones de armas completas como datos; solo tres están conectadas al combate adaptado, y no se han implementado sus rasgos especiales.
- `Is` y `Ft`: 17 perfiles geométricos; `Go`: seis definiciones de props. `Ye` y `We`: diez descriptores de residentes; sus patrones tienen integración parcial en campaña.
- `src/dungeon.js` conserva literalmente el algoritmo autónomo de generación y auditoría de grafos v8.6 de la build. Para cada semilla genera las nueve plantas de 11 salas de campaña más tienda y una planta final de núcleo. No existe una conexión fija universal entre las 100 salas: el grafo depende de la semilla.
- `src/source-geometry.js` adapta `ng` y el ajuste del generador v8.6 para obtener perfil, puntos y dimensiones con `__PW77` desactivado. Los polígonos alimentan `RoomBoundary`, el recorte del suelo y la selección de puertas mediante un puerto de `cg`; la transición utiliza proximidad y dirección hacia fuera. Las posiciones `p` se escalan según la relación 910×630 encontrada en la fuente y se filtran cerca de cuatro puntos cardinales. Las reglas originales de colocación, validación y física son más complejas; no se afirma equivalencia exacta.
- La extracción concatena todos los fragmentos Base64 de cada asignación y valida firmas, tamaños y huellas. De las 641 imágenes indexadas, 158 tienen más de un fragmento. Una versión anterior del extractor solo tomaba el primero: la afirmación anterior de transparencia era errónea. Las imágenes íntegras de suelo 00 y 01 tienen todos sus píxeles con alfa no nulo, y una muestra del atlas 550 también. Los diez suelos por círculo se aplican sobre la base procedural recuperada de `src/materials.js`; esta mezcla es una **aproximación**, no una copia exacta de la composición original. El atlas 550 también se usa para sprites.

## Implementación y limitaciones

`src/campaign.js` conecta catálogos, grafo, salas, cámara, movimiento, disparos, enemigos, créditos, avance de planta y guardado. Dancer, sprinter, tanque y speaker tienen adaptaciones parciales de sus estados originales; las oleadas, valores de vida, daño de contacto, premios, composición de tienda, condiciones de avance y combate de residente son **adaptaciones**. El disparo usa campos de daño, cadencia, velocidad y número de proyectiles recuperados, pero la escala de daño es adaptada: la build original aplica `damage/23` antes de otras fórmulas; aquí se usa `damage` directamente con vidas aproximadas. Tampoco reproduce todas las fórmulas, mejoras ni efectos. Las 121 armas están en datos, no son 121 armas jugables. Los diez residentes tienen patrones conectados parcialmente; faltan reglas originales de sus encuentros, combate cuerpo a cuerpo, estados especiales, animaciones completas, música de campaña y mezcla completa, economía, tienda completa, objetivos, pactos, diálogos completos, resto de cinemáticas, HUB completo o guardados de la build.

El render sigue siendo Canvas 2D con Y-sort, sprites y materiales recuperados, cámara y sombras aproximadas. No reproduce toda la composición ni iluminación. El contorno de sala admite polígonos cóncavos y convexos con resolución por candidatos; los props usan círculos y rectángulos alineados. Los anclajes de puerta siguen la selección de aristas de la fuente, pero sus representaciones visuales y transición son aproximadas. Hay huecos de funcionalidad geométrica: no hay SAT polígono-polígono, resolución dinámica general ni detección continua exacta. El generador de grafo está recuperado, pero la generación integral y validación de geometría y colocación del juego no lo están. El proyecto no es independiente del HTML padre para extraer las imágenes.

## Pruebas

```sh
npm test
npm run check
node tools/extract-assets.js --all
node tools/extract-structures.js
```

Los archivos generados se guardan en `assets/extracted/`, excluido de Git. `--all` extrae las 641 imágenes indexadas completas, seis imágenes independientes detectadas y dos fuentes WOFF2, con hashes y alias portables en `assets/extracted/all/index.json`; no garantiza recuperar todas las animaciones, relaciones o recursos de la build. `npm run check` comprueba sintaxis, JSON, manifiesto, huella de la fuente y construcción de las diez plantas con semilla 1.

Smoke opcional de Chromium, con el servidor en marcha y un ejecutable Chromium ya instalado:

```sh
npm install --no-save --no-package-lock playwright-core
CHROME_PATH=/ruta/a/chromium node tools/browser-smoke.mjs
```

Ver `INFORME_FINAL.md` para resultados y límites de validación. El smoke headless no sustituye una partida completa, validación táctil real ni una comparación visual con la build fuente.

### IA recuperada parcialmente (siguiente fase)

`src/enemy-ai.js` conserva las fórmulas base y probabilidades estándar de `iu` para los cuatro tipos. En campaña se usa esa elección, con una semilla determinista de adaptación y sin el director ni el filtro por planta original, para seleccionar los cuatro tipos, con comportamientos parciales. El sprinter usa radio/velocidad y vida base originales (vida multiplicada por 23 para compensar la escala actual de armas), y una adaptación de las fases `stalk`, `windup`, `dash` y `recover` de `eu`. El tanque incorpora las fases `advance`, `windup`, `charge` y `recover` con estadísticas base en la misma escala. Ambos usan las imágenes originales `fanatic` y `chef`. Se simplificaron navegación, selección de turnos, predicción y colisión; no se portaron élites, guardianes, variantes ni director; dancer y speaker siguen siendo parciales. La composición y número de enemigos por sala siguen siendo aproximados.

### Refugio integrado parcialmente

Nueva partida comienza en `THE LAST AFTERPARTY`: el contorno octogonal, punto de aparición y seis estaciones usan coordenadas de `buildHubSpace`. Acércate a la grieta sur y pulsa **E** para entrar; tras despejar al residente pulsa **E** para volver y abrir la planta siguiente. La grieta accede directamente a la última planta abierta (el selector original aún no está portado). Se conservan los guardados anteriores sin refugio y se guarda ubicación y desbloqueo en los nuevos. Dos personajes muestran líneas originales; el resto de estaciones indica explícitamente que su interacción está pendiente. No están portados el decorado completo, diálogo narrativo, invasión, selector, animación de transición ni extracción con baliza originales; la colocación visual de las imágenes y el retorno son adaptaciones.

### Cabina de campaña (parcial)

En una sala `LA CABINA`, **E** abre una tienda con M1911 inicial y ofertas de MP-40 y Olympia (las únicas otras armas actualmente conectadas). El coste sigue `min(1100, ja[id].cost + 25*floor)` de `Dg`; el límite de dos armas, sustitución explícita, créditos y artículos vendidos se guardan en el progreso modular. Guardados antiguos conservan sus tres armas previas. El surtido fijo de dos armas, interfaz, premios de sala y combate son adaptaciones: no se han portado la selección de surtido, pasivos, mejoras, moneda permanente ni toda la economía y tienda de la build.

### Audio recuperado parcialmente

El botón **Activar audio** (menú o pausa) requiere una interacción del usuario. El volumen se ajusta durante la sesión. La música procedural de portada se copia literalmente de `dd-cover-audio-24`; `npm run recover:audio` la regenera. Se detiene al empezar la partida. Disparos (según `sound` del arma), compra y daño usan los tonos y envolventes documentados en `wd`, `di`, `hi` y `pi`, con una mezcla modular propia. La fuente no contiene URIs `data:audio/` o `data:video/`; el código analizado sintetiza esos sonidos. Música de campaña/HUB, mezcla completa, voces y restantes asociaciones no están portadas. El test de Chromium verifica activación y eventos, no calidad audible ni salida física de audio.

### Secuencias de apertura y descenso

`dd-opening-24` se recupera con `npm run recover:opening`; solo se adapta el puente de activación/volumen de audio para respetar los controles modulares. Los 16 recursos de la secuencia se recuperan del mapa portable mediante `npm run assets`; el servidor de este proyecto sirve sus rutas originales. Nueva partida reproduce la introducción de 32 segundos y la grieta reproduce el descenso de 4,6 segundos antes de entrar en campaña. Espacio o clic permiten saltarlas tras 0,4 segundos. El tiempo de juego se detiene durante la secuencia. La conexión con el HUB modular es una adaptación; `dd-cine-24`, cinemáticas narrativas internas, residentes y transiciones restantes no están portadas.

### Prueba automatizada con entradas reales

La prueba opcional `tools/playthrough.mjs` usa Chromium/Playwright Core y **solo lee** el estado para planificar y verificar: actúa mediante teclado y clics, sin escribir variables del juego. Parte de un contexto limpio con la semilla predeterminada; recorre la primera planta, compra, derrota al jefe adaptado, vuelve al HUB y recarga. Requiere instalar `playwright-core` sin guardarlo como dependencia del proyecto y disponer de Chromium:

```sh
npm install --no-save --no-package-lock playwright-core
npm start # en otra terminal
CHROME_PATH=/ruta/a/chromium node tools/playthrough.mjs
PLAY_VIEWPORT=mobile CHROME_PATH=/ruta/a/chromium node tools/playthrough.mjs
CHROME_PATH=/ruta/a/chromium node tools/touch-smoke.mjs
```

`SMOKE_URL` permite cambiar el servidor (predeterminado `http://127.0.0.1:3000/`). En el recorrido móvil se usan teclado y ratón con viewport de 390×844; la prueba independiente `touch-smoke` emula pantalla táctil y cubre menú, salto de secuencias, desplazamiento e interacción hasta el descenso, no la partida completa en táctil. `browser-smoke.mjs` sigue siendo otra prueba útil pero prepara algunos estados artificialmente.

Para intentar **todos los círculos adaptados** con entradas reales, usar `PLAY_FULL=1 CHROME_PATH=/ruta/a/chromium node tools/playthrough.mjs` (añadir `PLAY_VIEWPORT=mobile` para viewport móvil). Para comprobar derrota y reinicio por entradas reales: `PLAY_DEFEAT=1 CHROME_PATH=/ruta/a/chromium node tools/playthrough.mjs`. Ambos parten de un contexto nuevo; no importan guardados ni inyectan estado. Completar el recorrido modular no demuestra paridad con los jefes ni demás sistemas originales: consultar [MATRIZ_CAMPANA.md](MATRIZ_CAMPANA.md).

### Residentes de campaña (implementación parcial)

Los diez residentes tienen encuentros específicos conectados; `src/resident-hunters.js` y `src/anden.js` adaptan fases, patrones, esbirros, barridos y zonas del HTML. Esto **no es paridad completa**: faltan reglas del director, colisiones y zonas originales, variantes enemigas, efectos y sonidos. Para el recorrido real de los diez con Chromium: `PLAY_ALL_RESIDENTS=1 CHROME_PATH=/ruta/a/chromium node tools/playthrough.mjs`. Usa teclado/ratón y no inyecta estados de victoria; requiere `playwright-core`. Ver [matriz](MATRIZ_CAMPANA.md) e [informe](INFORME_FINAL.md).

### Camerino visual (fase 02)

Desde el menú principal, **PERSONALIZAR** abre una galería de los ocho atuendos
originales y sus siete imágenes recuperadas. Es solo una vista previa: no equipa,
no guarda la elección y no atribuye desbloqueos o progresión. **Volver** o
**Escape** regresa al menú. Los 56 archivos se regeneran desde el HTML
conservado mediante `npm run assets` y se cargan únicamente al abrir la galería;
no se han cambiado los sprites ni las mecánicas del jugador. Consultar
[`docs/arte/fase-02-protagonista-atuendos.md`](docs/arte/fase-02-protagonista-atuendos.md)
para las fichas, discrepancias entre poses, matriz y límites de integración.

### Reposo clásico experimental

El menú permite activar **REPOSO NUEVO** como vista de prueba reversible. Solo
cambia el dibujo en reposo; al caminar sigue el sprite original, no cambia el
guardado y vuelve a desactivarse al recargar. Las cuatro poses aportadas y sus
cuatro interpolaciones aún precisan limpieza; no son arte final aprobado.
Rutas, limitaciones y prueba de navegador: [lote 01](docs/arte/lote-01-reposo.md).
