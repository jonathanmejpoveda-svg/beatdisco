# DEADBEAT DISCO · fase 01 — inventario y dirección artística

## 0. Punto de partida y conservación

- Al llegar a esta petición, HEAD era `c1ab69c`; había trabajo cinematográfico **sin commit** de la petición anterior. Se conservó por separado en `c8a08c2`: punto seguro `ic` aplicado al refugio/destino modular, dos sonidos y dibujo de la llegada modular. No completa `CINE` ni `beginPlunge`.
- Base concreta para el trabajo artístico: **`c8a08c2`**, rama de sesión `arena/8e5754c8-beatdisco`. La plataforma fija la rama: no se creó otra. El commit artístico posterior es separable; ambos estados previos se recuperan consultando esos commits, sin modificar ni borrar el original.
- Fuente monolítica `../../../index.html` (desde esta carpeta): SHA-256 `4b4bdaca0bda036240c9f072bc77c3235b8019909e970318f4414a8ba86d7993`. No se ha alterado. El HTML modular es `../../index.html` desde esta carpeta.
- La campaña modular es **adaptación jugable**, no el original completo. La referencia `/legacy` conserva una build distinta. No se han cambiado mecánicas ni reemplazado sprites, fondos, logo, animaciones o audio en la fase artística.

## 1. Inventario verificable

El fichero grande `../../../index.html` contiene 641 imágenes indexadas; `npm run assets` carga 140 entradas del manifiesto modular y `node tools/extract-assets.js --all` regenera las 641, seis independientes, dos WOFF2 y cinco recursos SVG/TTF. `assets/extracted/` se ignora en Git: la fuente está embebida en el HTML y los archivos son regenerables. El mapa preexistente `data/source-resource-map.json` tiene 654 registros de distinta clase; sus candidatos de uso **no demuestran** integración.

No se localizó un conjunto identificable de **110 imágenes ni 15 clips** en el árbol rastreado o en los archivos físicos inspeccionados fuera de `node_modules` y `.git`; no se puede afirmar que sean los recursos solicitados ni que se hayan revisado. Hay 1.044 PNG/JPG rastreados principalmente como evidencias y fotogramas, no un lote de arte identificado; no se encontró ningún MP4/MOV/WebM/GIF/AVI rastreado ni un vídeo de esos formatos en el árbol físico buscado. Las 641 imágenes extraídas se comprobaron con ImageMagick: no se identificaron WebP multiframe. Hay animaciones programadas y fotogramas individuales; **no equivalen a 15 clips verificados**. Si existen fuera del repositorio, hace falta su ubicación.

### Protagonista y vestuario

El inventario por archivo, índice, dimensiones y SHA está en [`inventario-personaje.csv`](inventario-personaje.csv). Son **70 entradas identificadas**: 56 de ocho conjuntos, seis `player_*`, cinco `protagonist_master` y tres recortes cinematográficos. La ruta `assets/extracted/all/N.webp` del CSV es relativa a `DEADBEAT_DISCO/` y se regenera con `--all`; no es un archivo versionado independiente.

| Fuente | Presencia | Uso modular observado/estático |
|---|---|---|
| `outfits/{apocalypse,fightclub,gunslinger,kitchenriot,original,rapture,shadow,streetart}/` | Siete imágenes por conjunto: `aim`, `death`, `hurt`, `idle`, `roll`, `showcase`, `walk_a` | No conectados al selector o render modular; ver ocho showcases en `evidence/arte-fase-01/atuendos-originales.jpg`. Los nombres no prueban secuencias animadas completas. |
| `player_idle_00`, `player_walk_00..03` | 5 imágenes, 288×512 o 336×512 | Conectadas a `player-animation.js`/`renderer.js`; movimiento con cuatro frames. |
| `player_shoot_00` | 1 imagen, 288×512 | Embebida, no conectada como sprite de disparo modular. |
| `pm_descent_back`, `pm_idle_fid_00`, `pm_walk_00..02` | 5 imágenes | Las dos primeras se usan en `opening-original.js`; las tres de caminar no están conectadas al render modular. |
| Recortes de cara, brazo y cuerpo | 3 imágenes | Apertura Canvas; no son clips. |

La comparación `evidence/arte-fase-01/protagonista-original.jpg` muestra una diferencia real: el sprite de juego es lateral y sin sombrero, mientras las fichas de atuendo y arte de apertura incorporan sombrero y el ankh. No considerar que ya forman un modelo uniforme.

### Pantallas y conexiones modulares

```text
MENÚ PRINCIPAL
├─ JUGAR → apertura DD_OPENING (32 s, saltable) → refugio
├─ CONTINUAR → estado en memoria o guardado modular deadbeat_modular_v1
├─ OPCIONES → foco a controles de audio de la misma pantalla
├─ PERSONALIZAR / PROGRESIÓN / EXTRAS / SALIR → deshabilitados
└─ ABRIR BUILD HTML CONSERVADA → /legacy (otra build)
REFUGIO → grieta [E] → DD_OPENING descenso (4,6 s) → campaña
CAMPAÑA / REFUGIO → Escape / botón II → PAUSA
PAUSA → CONTINUAR / Escape → juego; MENÚ PRINCIPAL → menú → CONTINUAR
CAMPAÑA · sala tienda [E] → ARMAS → cerrar / Escape → juego
```

Referencias: `index.html`, `src/main.js`, `src/flow.js`, `src/campaign.js`. La tienda tiene dos ofertas adaptadas y un selector de sustitución; no es un camerino. En la build `/legacy` existen escenas `play`, `customize`, `progression`, `options`, `extras` y salida; su presencia en la fuente no implica que el modular las haya implementado o probado. El selector de aspecto y persistencia de atuendo **no existen en el modular**; no se activó un botón ficticio.

### Cinemáticas y animaciones

| Elemento | Ubicación | Estado |
|---|---|---|
| Apertura y descenso | `src/opening-original.js`, `data/opening-assets.json` | Funcionan como secuencias Canvas con 16 imágenes recuperadas; inicio/salto conectados. Su integración no es la narración completa del original. |
| `CINE` `intro_turno_001` | `src/source-cine-original.js`, `src/source-cine-tick-original.js` | Doce planos y tick recuperados, **no conectados** al juego. Inicio, pausa, transición, audio y punto seguro de esa secuencia sin validar en vivo. |
| Caída | `src/source-floor-methods-original.js`, `src/source-floor-world-original.js`, `src/source-floor-audio-original.js` | `beginPlunge` recuperado, no conectado; llegada de escalera modular parcial con dibujo/audio parcial. Falta el controlador íntegro y sus dependencias. |
| Jugador | `src/player-animation.js`, `src/renderer.js` | Reposo y cuatro imágenes de marcha; carece del torso/piernas compuestos y de estados originales completos de esquiva, daño, muerte y atuendos. |
| Residentes, partículas y eventos | `src/anden.js`, `src/resident-hunters.js`, `src/visual-effects.js` | Adaptaciones parciales; no equivalen a secuencias originales completas. |

## 2. Dirección visual propuesta — «Club de medianoche»

No reemplazar aún el arte: conservar ilustración y atmósfera de la build; reducir ruido y unificar jerarquía. Base: tinta ciruela `#100916`, papel rosado `#f8edf1`, magenta `#f472b6`, cian `#67e8f9`, oro `#facc15`. El oro identifica acción principal; el cian, foco de teclado; magenta, energía/identidad. Evitar depender solo del color para advertencias o disponibilidad.

- **Interfaz:** panel oscuro semitransparente, tipografía condensada existente para títulos y sistema legible para controles, espaciado estable; foco visible de alto contraste; deshabilitados identificables; no inventar pantallas funcionales. Adaptación móvil con desplazamiento y sin cortar controles.
- **Protagonista:** dibujado 2D, entintado firme, sombras planas con luz de borde discreta magenta/cian. Material de cuero mate; rostro expresivo reconocible incluso sin tatuajes o sombrero. No tratar el concepto como asset jugable.
- **Atuendos:** una misma cabeza, proporción, manos, anclaje de cintura y pies; variación de silueta secundaria, materiales y color. No modificar cajas de colisión, timing ni ventajas.
- **Secundarios:** contraste de masas antes que detalles: portero ancho y sólido, barman legible tras barra, bailarines más ligeros; identidad y paletas propias conservadas. No sustituir originales hasta aprobar comparativas.
- **Cinemáticas:** bordes y acentos de misma familia; color y encuadre deben guiar la lectura y preservar textos/subtítulos y tiempos originales; luz y movimiento reducidos cuando se solicite. La apertura y CINE son sistemas distintos.
- **Animación:** anticipación y lectura de manos/arma; mantener posiciones de pies y anclaje entre fotogramas; documentar duración, pivote, tamaño, transparencias y orden. No alterar sensación, hitboxes ni reglas de juego.

## 3. Diseño maestro propuesto del protagonista

[`protagonista-concepto.png`](protagonista-concepto.png) es una **propuesta generada por IA**, basada visualmente en el sprite de reposo y el showcase originales. No es una hoja de sprites, turnaround ni reemplazo y requiere aprobación humana. Propone:

- **Silueta/proporciones:** adulto de complexión atlética, cabeza pequeña, hombros definidos, piernas largas, botas pesadas; chaleco corto y cadena lateral para lectura a escala. Base orientativa de unas 7½ cabezas; ajustar tras estudiar poses originales, no escalar colisiones.
- **Rostro:** mandíbula angulosa, cejas marcadas y cabello oscuro asimétrico; perforación y ankh cervical como puntos de reconocimiento. El concepto muestra el tatuaje en un brazo y luz en bordes opuestos.
- **Expresiones a producir, aún no dibujadas:** neutral cansado, alerta, media sonrisa irónica, esfuerzo, dolor y determinación. Fijar rasgos y tonos en una hoja de rostro antes de producción.
- **Poses a producir:** frente, perfil, espalda, reposo, cuatro pasos, apuntar, disparar, esquivar, daño, caída, muerte y recuperación. No se afirma que la imagen entregada cubra estas poses.
- **Decisión pendiente:** el sprite original va sin sombrero y los showcases suelen llevarlo. Propuesta: sombrero como accesorio dependiente de atuendo/escena, con cara y pelo reconocibles en ambos casos; confirmar antes de dibujar versiones definitivas. Evitar inventar cambios permanentes de identidad.

## 4. Plan de atuendos

Conservar los ocho originales y sus siete imágenes identificadas. Crear una plantilla común con registro de cabeza/hombros/cintura/pies y escala de arma. Comparar `idle` y `showcase` para cada traje; documentar diferencias y decidir si se reutiliza o sustituye cada imagen **individualmente**, indicando beneficio y referencia. Primero validar uno (`original`) en reposo y marcha; luego las variantes y acciones, sin instalación masiva. Diseñar más adelante un camerino con vista previa, confirmación, cancelación y persistencia versionada, migración de guardado y controles accesibles; hoy ninguna de esas funciones está implementada.

## 5. Primer incremento implementado

En `style.css` se introducen tokens de interfaz y un foco cian visible, contraste de deshabilitados, soporte de desplazamiento en altura reducida y respeto de movimiento reducido. En el `index.html` modular, la etiqueta accesible aclara que OPCIONES lleva al audio. **No se ha sustituido ningún recurso original.** Mejora buscada: localizar foco y estado sin alterar el flujo.

`tools/check-art-menu-browser.mjs` usa teclado y ratón reales con Chromium en 1280×800, 390×844 y 667×375: opciones → audio → volumen, JUGAR, salto de apertura, pausa, reanudar, volver al menú y continuar; sin desbordamiento horizontal ni errores de página. Las capturas y resultados están en `evidence/arte-fase-01/`. Son tamaños emulados, no pruebas de dispositivos físicos, lector de pantalla, gamepad, camerino o persistencia de atuendo. La tienda no se recorrió en esta prueba; su conexión se inventarió por código.

### Orden propuesto para la siguiente entrega

1. Aprobar dirección y resolver el sombrero, anatomía y tatuajes frente a referencias. Completar turnaround y poses del traje base.
2. Prototipar el menú de personalización sin cambiar el render ni guardar una selección inexistente; diseñar estados vacíos y retorno.
3. Implementar selección/persistencia con versión y fallback del guardado; probar teclado, ratón y resoluciones.
4. Integrar un único traje en las poses verificadas; contrastar con original, tiempos y controles. Solo después ampliar los otros siete.
5. Retomar la integración de `CINE`/caída y validar secuencia real antes de proponer sustituciones visuales o una regresión completa de campaña.

> Actualización: en fase 02 se habilita PERSONALIZAR como galería **solo de
> vista previa**, sin equipar ni persistir. El diseño y su validación están en
> [fase-02-protagonista-atuendos.md](fase-02-protagonista-atuendos.md).
