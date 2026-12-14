# Fase 02 · protagonista y atuendos

## Alcance y fuentes

Base funcional anterior: `bba9cf4` (rama actual, sin cambio de motor). La build monolítica `../../../index.html` conserva SHA-256 `4b4bdaca0bda036240c9f072bc77c3235b8019909e970318f4414a8ba86d7993`. No se modificó. Se revisaron visualmente las siete imágenes de los ocho trajes: láminas `evidence/arte-fase-02/{id}.jpg`, orden **aim, death, hurt, idle, roll, showcase, walk_a**. Son imágenes individuales, no una demostración de animaciones completas. Se usaron exclusivamente bytes recuperados del original para el prototipo; no se ha recoloreado ni sustituido el sprite del juego.

Búsqueda acotada: mapa portable y Base64 de `index.html`, `data/source-resource-map.json`, extracción `--all`, árbol físico del repositorio, nombres de objetos rastreados en `git rev-list --objects --all` y log del HTML. `git log --all -- index.html` desde la raíz solo muestra `22d4708`; el árbol de ese commit contenía `README.md` e `index.html`. No demuestra la inexistencia de recursos fuera de este repositorio o entre objetos sin referencias. No se localizaron de este modo los 15 clips o un conjunto identificado de 110 imágenes.

Además de las 70 entradas de [inventario-personaje.csv](inventario-personaje.csv), se localizaron 13 entradas relacionadas (fondo cinematográfico 75, retrato HUD 157, escena 158 y sprites pixel `player/` 293–302) en [inventario-personaje-adicional.csv](inventario-personaje-adicional.csv). **Los índices 293–302 son imágenes distintas** de los `assets/characters/player_*` 59–64: sus hashes difieren y las primeras representan otro estilo y vestuario pixel; ver `evidence/arte-fase-02/jugador-indices-293-302.jpg`. La relación de esas piezas pixel con el sistema de atuendos y su uso real no están demostrados; no se mezclan automáticamente. `assets/extracted/all/` se regenera con `node tools/extract-assets.js --all` y está excluido de Git.

## Modelo maestro · especificación v1

La decisión para trabajo de diseño es usar como base la silueta del sprite jugable y el [concepto de fase 01](protagonista-concepto.png), manteniendo los originales disponibles. El concepto fue generado con IA: **no es arte aprobado, turnaround ni sprite de producción**; esta especificación no equivale a aprobación humana ni cobertura de animación completa.

- **Silueta:** adulto atlético, hombros definidos y cintura contenida, piernas largas y botas; manos y arma legibles en perfil. Proporción objetivo aproximada de 7–7½ cabezas; no se ha medido sobre todos los originales y no modifica la colisión.
- **Rostro:** cabello oscuro asimétrico, rasgos angulosos, cejas definidas, perforación y tatuaje cervical como marcas de identidad; preservar tatuajes donde la ropa los permita. El sombrero no es rasgo anatómico obligatorio: varias fichas lo incorporan, el sprite jugable no y Shadow lleva capucha.
- **Expresiones a producir:** neutral, alerta, sonrisa irónica, esfuerzo, dolor y determinación; no se dispone de una hoja facial consistente verificada para todas.
- **Base/paleta:** cuero negro/ciruela, camiseta marfil, pantalón oscuro, cadena y botas; luces cian y magenta, oro reservado a acentos de interfaz. La ficha `original/showcase` tiene chaqueta con mangas y sombrero, mientras el sprite de juego y algunas poses muestran chaleco sin mangas; antes de convertir el concepto en producción hay que aprobar esa discrepancia, no ocultarla mediante recoloración.
- **Vistas:** perfil dominante para juego; frente/¾ para showcase y cara; espalda para descenso. Necesarias nuevas vistas comparables de frente, perfil, ¾ y espalda, expresiones y anclajes; no se han dibujado en esta entrega.
- **Poses previstas:** reposo, paso/contacto, carrera, apuntar/disparar, ataque, recarga, esquiva, impacto, muerte y transiciones. La ausencia de imágenes verificadas para una pose no se rellena con sustitutos silenciosos.

### Compatibilidad real con el motor

`src/player-animation.js` selecciona `player_idle_00` o cuatro `player_walk_00..03`, con fase y retroceso basados en velocidad/ángulo de mira. `src/renderer.js` pinta imágenes completas, sin rotación ni inversión por dirección del protagonista: en HUB 86×153 y en campaña 62×110, ancladas desde `(x-w/2,y-h)`. Los tamaños se adaptan al jugador actual; no son pivotes garantizados para los 56 originales. La colisión usa `player.r=18` y no cambia con arte. No hay torso/piernas compuestos, equipo de atuendo, o estados gráficos completos de recarga/esquiva/ataque. Cualquier integración futura necesita anclajes de pie, normalización de caja visual, orientación y pruebas reales; no basta cambiar la ruta de imagen.

## Fichas de los ocho atuendos

Cada conjunto posee los siete nombres de archivo arriba indicados; no implica que comparta píxeles, esqueleto o timing. La propuesta es compartir **contratos y duración** del modelo base solo después de producir y validar secuencias por traje; hoy no hay animaciones de atuendo conectadas. El prototipo permite examinar las siete imágenes individuales.

| ID | Piezas y lectura | Variaciones y revisión pendiente |
|---|---|---|
| `original` | Sombrero de cinta magenta, chaqueta/ chaleco oscuro, camiseta marfil, cadena y botas. | `showcase` con mangas; `hurt`/`roll` muestran brazos expuestos. No decidir silenciosamente cuál es canónico. |
| `apocalypse` | Armadura gris con púas, calaveras y fisuras naranjas; faldones y sombrero. | Mayor volumen de hombros y silueta; comprobar recortes, anclaje y lectura al apuntar. |
| `fightclub` | Torso tatuado, pantalón corto oscuro con rosa, vendas en manos y pies, sombrero. | Descalzo/vendas en varias poses: no aplicar botas de la base. |
| `gunslinger` | Prendas oscuras, cartuchera y detalles de pistolero, sombrero y botas. | El `showcase` lleva abrigo marrón visible, mientras otras poses parecen sin ese abrigo largo. |
| `kitchenriot` | Chaqueta clara de cocina, delantal oscuro, sombrero y calzado oscuro. | `showcase` y poses difieren en distribución de prendas y calzado; comprobar continuidad de delantal. |
| `rapture` | Camisa clara, chaleco y pantalón azul, botas y sombrero. | Detalles de tirantes, mangas y herramienta/cinturón deben conservarse al moverse. |
| `shadow` | Capucha, correas, ropa y faldones oscuros con detalles magenta. | Frente con manga larga y varias poses con brazos expuestos; capucha reemplaza sombrero. |
| `streetart` | Ropa oscura manchada, colores cian/magenta/amarillo, herramientas y sombrero. | Showcase con mangas y bolsillos; varias poses muestran brazos tatuados. No generar manchas mediante recoloración. |

Fichas visuales: [Original](../../evidence/arte-fase-02/original.jpg), [Apocalypse](../../evidence/arte-fase-02/apocalypse.jpg), [Fight Club](../../evidence/arte-fase-02/fightclub.jpg), [Gunslinger](../../evidence/arte-fase-02/gunslinger.jpg), [Kitchen Riot](../../evidence/arte-fase-02/kitchenriot.jpg), [Rapture](../../evidence/arte-fase-02/rapture.jpg), [Shadow](../../evidence/arte-fase-02/shadow.jpg), [Street Art](../../evidence/arte-fase-02/streetart.jpg). Rutas desde esta carpeta.

## Matriz de cobertura

**I** = imagen aislada identificada; **J** = conectado al jugador modular; **P** = pendiente/no verificado. `aim` no demuestra disparo animado, `roll` no demuestra ciclo de esquiva, `hurt`/`death` no prueban transiciones ni eventos; `walk_a` es un único paso.

| Acción | Jugador modular actual | Cada uno de los ocho atuendos | Para integración real |
|---|---|---|---|
| Idle | J, imagen `player_idle_00` | I, `idle` | normalizar pie y escala |
| Caminar | J, cuatro imágenes `player_walk_00..03` | I, `walk_a` | producir/verificar ciclo completo por traje |
| Correr | P: movimiento usa ciclo de marcha | P | definir ciclo y comprobar velocidad sin cambiarla |
| Disparo | P visual: existe `player_shoot_00`, sin conexión | I `aim` (solo postura) | frames, alineación de arma y conexión a evento existente |
| Ataque | P | P | identificar mecánica/eventos antes de crear imágenes |
| Recarga | P | P | no inventar temporización ni mecánica |
| Esquiva | P modular | I `roll` (una pose) | secuencia y disparador original, sin inventar hitboxes |
| Daño | P visual | I `hurt` (una pose) | sincronizar con daño real, no solo destello |
| Muerte | P visual del protagonista | I `death` (una pose) | secuencia y condición de muerte verificadas |
| Transiciones | P | P | anticipación/recuperación con continuidad de anclaje |

Los sprites pixel 293–302 aportan imágenes `boost`, `death`, `hurt`, `idle`, `roll`, `shoot` y cuatro `walk`; su apariencia distinta impide asumir compatibilidad anatómica o de atuendo. No hay prueba de que sean las animaciones finales o clips adicionales.

## Camerino: prototipo y contrato futuro

**Implementado:** `PERSONALIZAR` abre una galería integrada desde el menú modular; selecciona visualmente un conjunto y una de siete imágenes originales, con botón Volver/Escape, foco devuelto y textos de estado. No equipa, persiste, desbloquea ni cambia `CampaignState`; al jugar se mantienen los sprites y mecánicas anteriores. Los 56 originales se extraen al arrancar con `tools/extract-assets.js` a `assets/extracted/outfits/` y se cargan bajo demanda. Una prueba de hashes compara los 56 con el Base64 original. El prototipo muestra nombres de pose para revisión, no botones de acciones jugables.

**Futuro:** estados `cerrado → exploración → previsualización → confirmar/cancelar → cerrado`; separar selección temporal y selección aplicada, verificar disponibilidad con datos reales, añadir persistencia versionada/fallback y migración antes de conectar al jugador. Por ahora no existen datos de desbloqueo ni campo de guardado de atuendo: no se han inventado. Falta demostrar navegación táctil y lector de pantalla físicos, tratamiento de carga, poses ausentes, y adaptar anclajes y ciclos sin cambios de físicas.

## Validación

`tools/check-wardrobe-browser.mjs`: Chromium con teclado/ratón y tres tamaños 1280×800, 390×844 y 667×375, carga de las 56 imágenes en cada uno, cierre con Escape y retorno de foco, comparación de guardado/posición/recurso antes y después, e inicio de partida. No se inyectaron estados del juego. Capturas y resultado en `evidence/arte-fase-02/`. `tests/wardrobe-assets.test.js` compara hashes de las 56 imágenes extraídas con la fuente. No se han probado selección permanente, desbloqueos, animaciones, combate o ciclo completo de campaña con un atuendo equipado: todavía no existen.
