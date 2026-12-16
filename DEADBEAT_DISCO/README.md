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
- **R** tras morir o completar el núcleo devuelve al refugio manteniendo el progreso desbloqueado.

## Recuperación y procedencia

`npm run recover` analiza literales de `dd-engine-v88` **sin ejecutar el HTML** y regenera `data/source-catalog.json`, con la huella SHA-256 de la fuente:

- `Co`: 100 descriptores de sala, con sus nombres, categorías, posiciones `p`, decoración y demás campos originales sin reinterpretar.
- `ja`: 121 definiciones de armas completas como datos; solo tres están conectadas al combate adaptado, y no se han implementado sus rasgos especiales.
- `Is` y `Ft`: 17 perfiles geométricos; `Go`: seis definiciones de props. `Ye` y `We`: diez descriptores de residentes; sus patrones tienen integración parcial en campaña.
- `src/dungeon.js` conserva literalmente el algoritmo autónomo de generación y auditoría de grafos v8.6 de la build. Para cada semilla genera las nueve plantas de 11 salas de campaña más tienda y una planta final de núcleo. No existe una conexión fija universal entre las 100 salas: el grafo depende de la semilla.
- `src/source-geometry.js` adapta `ng` y el ajuste del generador v8.6 para obtener perfil, puntos y dimensiones con `__PW77` desactivado. Los polígonos alimentan `RoomBoundary`, el recorte del suelo y la selección de puertas mediante un puerto de `cg`; la transición utiliza proximidad y dirección hacia fuera. Las posiciones `p` se escalan según la relación 910×630 encontrada en la fuente y se filtran cerca de cuatro puntos cardinales. Las reglas originales de colocación, validación y física son más complejas; no se afirma equivalencia exacta.
- La extracción concatena todos los fragmentos Base64 de cada asignación y valida firmas, tamaños y huellas. De las 641 imágenes indexadas, 158 tienen más de un fragmento. Una versión anterior del extractor solo tomaba el primero: la afirmación anterior de transparencia era errónea. Las imágenes íntegras de suelo 00 y 01 tienen todos sus píxeles con alfa no nulo, y una muestra del atlas 550 también. Los diez suelos por círculo se aplican sobre la base procedural recuperada de `src/materials.js`; esta mezcla es una **aproximación**, no una copia exacta de la composición original. El atlas 550 también se usa para sprites.

## Implementación y limitaciones

`src/campaign.js` conecta catálogos, grafo, salas, cámara, movimiento, disparos, enemigos, créditos, avance de planta y guardado. Dancer, sprinter, tanque y speaker tienen adaptaciones parciales de sus estados originales; las oleadas, valores de vida, daño de contacto, premios, composición de tienda, condiciones de avance y combate de residente son **adaptaciones**. El disparo usa campos de daño, cadencia, velocidad, proyectiles, alcance (`life`) y rebotes (`bounces`) recuperados del catálogo; la escala de daño sigue siendo adaptada: la build original aplica `damage/23` antes de otras fórmulas, aquí se usa `damage` directamente con vidas aproximadas. Las 121 armas del catálogo son seleccionables/usables en la adaptación (arsenal del HUB y cabina de planta), con límite de dos armas equipadas; no se han portado todas las fórmulas, pasivos, mejoras ni economía completa de la build. Los diez residentes tienen patrones conectados parcialmente; faltan reglas originales de sus encuentros, combate cuerpo a cuerpo completo, estados especiales, animaciones completas, música de campaña y mezcla completa, moneda permanente, objetivos, pactos, diálogos completos y parte de las cinemáticas internas.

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

### Refugio / HUB (reconstrucción fase HUB 01)

Nueva partida comienza en `THE LAST AFTERPARTY` (hub `hub_afterparty`, contorno octogonal conservado, spawn central). El HUB se reconstruyó como espacio físico explorable (dirección: fusión industrial + discoteca infernal) con zonas conectadas:

- **A Núcleo central**: spawn y orientación, medallón/crest y zona de paso.
- **B Arsenal de Caronte** (`arsenal`): mostrador físico + panel de arsenal existente (catálogo completo, compra/reequipación, arma equipada, créditos). Sin duplicar economía.
- **C La Cabina / Barra** (`cabina`, `bar`): cabina con ofertas sembradas (compra/sustitución con el sistema de tienda existente) y barra de Caronte Jr. (cura por 50 CR, interacción existente).
- **D Grieta** (`lift`): estructura física sur con pórtico/energía; abre selector de círculos desbloqueados y lanza descenso a campaña (sistema existente).
- **E DJ / Virgilio** (`dj`): cabina física con interacción de diálogo existente.
- **F Arcade** (`arcade`): zona física de récords.
- **G Progresión / Sellos** (`seals`): abre el panel de progresión existente (fichas, mejoras permanentes, récords, sellos/estadísticas/campaña) sin duplicar datos.

**Interacciones:** proximidad + `[E]` / toque (data-action interact); indicador contextual por estación; compras usan créditos/sistemas existentes; progreso se conserva al entrar/salir del HUB. El selector de círculos usa el desbloqueo real (`unlockedFloor`).

**Persistencia/compatibilidad:** no se cambió el formato de guardado (campos nuevos previos ya eran aditivos); las partidas antiguas mantienen armas/créditos/círculos/progreso. La posición/estado en HUB se guarda en `deadbeat_modular_v1`.

**Herramienta de ajuste:** `tools/hub-editor.html` (abrir con el servidor) permite arrastrar/editar zonas, props, estaciones y luces y exportar JSON para aplicar en `src/hub.js` sin reescribir el motor.

**Limitaciones reales del HUB:** no hay cinemática interna nueva del HUB; diálogos son los existentes/adaptados; el "invasión/extracción con baliza" original no está portada; la ambientación es procedural + assets recuperados (no composición 1:1 del original); no se reconstruyeron niveles de campaña.

### Cabina y arsenal (adaptación)

En una sala `LA CABINA`, **E** abre una tienda con ofertas seleccionadas por planta a partir del catálogo completo (incluyendo MP-40 y Olympia) y precio `min(1100, coste + 25*planta)`. En el HUB, la estación **ARSENAL DE CARONTE** abre el catálogo completo para comprar o reequipar armas ya obtenidas. El límite es de dos armas equipadas, con sustitución explícita; créditos, armas propias y compras de planta se guardan en el progreso modular. Guardados antiguos conservan sus armas previas. La selección/economía sigue siendo una adaptación: no se han portado pasivos, mejoras, moneda permanente ni toda la economía de la build.

### Audio recuperado parcialmente

El botón **Activar audio** (menú o pausa) requiere una interacción del usuario. El volumen se ajusta durante la sesión. La música procedural de portada se copia literalmente de `dd-cover-audio-24`; `npm run recover:audio` la regenera. Se detiene al empezar la partida. Disparos (según `sound` del arma), compra y daño usan los tonos y envolventes documentados en `wd`, `di`, `hi` y `pi`, con una mezcla modular propia. La fuente no contiene URIs `data:audio/` o `data:video/`; el código analizado sintetiza esos sonidos. Música de campaña/HUB, mezcla completa, voces y restantes asociaciones no están portadas. El test de Chromium verifica activación y eventos, no calidad audible ni salida física de audio.

### Secuencias de apertura y descenso

`dd-opening-24` se recupera con `npm run recover:opening`; solo se adapta el puente de activación/volumen de audio para respetar los controles modulares. Los 16 recursos de la secuencia se recuperan del mapa portable mediante `npm run assets`; el servidor de este proyecto sirve sus rutas originales. Nueva partida reproduce la introducción de 32 segundos y la grieta reproduce el descenso de 4,6 segundos antes de entrar en campaña. Espacio o clic permiten saltarlas tras 0,4 segundos. El tiempo de juego se detiene durante la secuencia. La conexión con el HUB modular es una adaptación; `dd-cine-24`, cinemáticas narrativas internas, residentes y transiciones restantes no están portadas.

### HUB 02 — escala, cámara y redistribución espacial

Segunda pasada sobre el HUB físico existente; conserva sus IDs, sistemas e interacciones (no se cambió economía, armas, progreso ni el formato de guardado). Área de juego ampliada de 2500×1860 a **3550×2600**, con props/stations redistribuidos sobre la composición original; la pista central queda despejada, el arco de la Grieta se desplazó hacia el sur y las columnas de los pasillos Este/Oeste se recolocaron para abrir circulación. El punto seguro de entrada ahora usa el spawn del HUB actualizado.

La cámara de juego del HUB pasa a `h/900` (limitada a 0,72–0,94), mantiene seguimiento del jugador y límites del mundo; la tecla **O** alterna el encuadre general del mapa. Al acercarse a Virgilio, un offset suave muestra el escenario sin tapar al jugador. El candelabro/disco se dibuja antes que los actores para que no oculte personajes ni avisos. El HUD y las interacciones existentes siguen igual.

**Validación visual real:** capturas del Canvas en Chromium a 1280×800; se entró al HUB jugable y se recorrieron las zonas con eventos WASD reales, sin teletransportar ni inyectar posición/estado. Ver `evidence/hub-02/README.md` para las diez capturas, el registro de verificaciones y la comparación con `evidence/escenas/fase-dinamica/escenas/hub-modular.jpg` (captura HUB 01).

- Vista general: `evidence/hub-02/01-hub-overview.png` (tecla O)
- Núcleo central: `evidence/hub-02/02-central-core.png`
- DJ/Virgilio: `evidence/hub-02/03-dj.png`
- Arsenal: `evidence/hub-02/04-arsenal.png`
- Cabina: `evidence/hub-02/05-cabina.png`
- Progresión/sellos: `evidence/hub-02/06-seals.png`
- Grieta: `evidence/hub-02/07-lift.png`
- Arcade: `evidence/hub-02/08-arcade.png`
- Escala jugador/arquitectura: `evidence/hub-02/09-player-scale.png`
- Barra: `evidence/hub-02/10-bar.png`

Se verificó navegación a las siete funciones, incluidas la Barra y la Grieta sin descender. DJ respondió con diálogo; Arsenal y Cabina abrieron sus paneles; Arcade y Progresión respondieron. La Barra se dejó sin activar para no cambiar salud/créditos. No se compró ni alteró economía, armas, guardado o progreso.

### Fase Level Design 01 — Biblioteca de 20 salas (Piso 1)

Se definieron 20 salas artesanales únicas del Piso 1 (`src/floor1-rooms.js`) con ficha completa (identidad, arquitectura, conexiones, gameplay, presentación, rendimiento) y compilación al motor existente (`src/room-library.js`). No se ha integrado la selección aleatoria de 10 salas ni el generador completo de campaña; la estructura queda preparada para esa fase.

- Galería visual/estructural (20 salas): abrir `http://localhost:3000/tools/rooms-gallery.html`
- Editor/inspección por sala (arrastrar props/spawn, exportar JSON): `http://localhost:3000/tools/room-editor.html`
- Preview jugable de una sala (movimiento + combate real del motor): `http://localhost:3000/index.html?room=f1_reception` (cambiar el id).

IDs: `f1_reception`, `f1_machinery_nave`, `f1_column_gallery`, `f1_pressure_chamber`, `f1_loading_patio`, `f1_catwalk`, `f1_workshop`, `f1_archive`, `f1_generator`, `f1_interchange`, `f1_arena`, `f1_ambush`, `f1_cooling`, `f1_electrical`, `f1_waste`, `f1_ritual`, `f1_reward`, `f1_surveillance`, `f1_transition`, `f1_guardian`.

Validación: `node --test tests/floor1-rooms.test.js` (estructura, compilación, contornos/spawn, puertas, movimiento dentro de límite, smoke de combate/preview).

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
