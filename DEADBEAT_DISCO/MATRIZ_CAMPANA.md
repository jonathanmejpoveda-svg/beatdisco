# Matriz de contenido y paridad de campaña

Inspección del HTML suministrado `../index.html` (SHA-256 en `data/source-catalog.json`) y de las ramas locales/remotas disponibles: el único origen remoto publicado es `main` en `22d4708`. No se presume que el índice siguiente agote todos los secretos, condiciones o recursos. **Extraído** identifica datos localizados sin atribuirles funcionamiento; las clasificaciones por entidad más abajo distinguen código conectado, parcial, adaptado y pendiente. La mera extracción no se marca como recuperación funcional. Fuentes principales: `dd-engine-v88`, `dd-world-24`, `dd-cine-24`, `dd-opening-24` y `dd-cover-audio-24`. La build intacta permanece en `/legacy`.

| Área | Fuente y datos extraídos | Estado de integración modular | Pendiente / diferencia |
|---|---|---|---|
| Círculos, niveles y salas | `sa` define nueve círculos de 11 niveles y el núcleo de nivel 100; `Co` contiene 100 descriptores distintos. `Zl` define 10 temas musicales. | 100 descriptores y generador de grafo v8.6; nueve plantas de 11 salas más tienda y un núcleo de una sala; datos de círculo/tema asociados a cada sala. | No es una reproducción completa de las reglas por sala, decorado, encuentros, eventos ni orden operativo del original; la tienda y el grafo no equivalen a 100 niveles adicionales. |
| Residentes / jefes | `Ye`, `We`, `ei`, `ai` y `Ao`: diez residentes, tres variantes base y cinco patrones de ataque con sus parámetros. | Los diez residentes tienen lógica parcial conectada: perfiles, fases, patrones, esbirros, escudo, barridos y zonas según sus datos. | No hay paridad completa: director, colisiones, reglas de entorno, efectos, audio y variantes siguen incompletos; vida en escala modular ×23. |
| Enemigos | `iu`/`eu`: dancer, sprinter, tank y speaker; variantes élite y mini, director y refuerzos. | Dancer, sprinter, tank y speaker parciales, navegación aproximada; guardados antiguos pueden conservar perseguidores genéricos. | Élites, mini, guardianes, coordinación por sectores, director, predicción y variantes. Los cuatro tipos siguen siendo parciales. |
| HUB / personajes | `buildHubSpace`, diálogos y conversaciones `NARR_*`, estaciones, grieta y baliza de extracción. | Espacio octogonal, seis estaciones representadas, líneas de DJ/barman, grieta y retorno simplificado con desbloqueo. | Conversaciones, selector, arsenal, arcade, sellos, decoración, invasión, baliza y retorno originales. |
| Armas | `ja`: 121 definiciones; `Dg` usa tres ofertas determinadas por semilla y precio por planta. | M1911, MP-40 y Olympia; dos ofertas fijas, sustitución, stock y guardado. | 118 armas sin comportamiento integrado, surtido original, propiedades y efectos específicos. |
| Pasivos / sinergias | `ho`: 8 pasivos; `go`: 4 sinergias. | Datos recuperados, no adquiribles ni activos. | Elección de botín, condiciones, límites, efectos y sinergias. |
| Objetos y economía | `mu` identifica 11 pickups; `yu`/`xu` y `Ep` definen botín, recogida y pagos. | Pago de 18 por enemigo normal, 130 por jefe y cámara adaptada; créditos y corazón al derrotar un jefe, con escudo parcial y guardado. | Companion de jefe, botín aleatorio, 9 pickups, overdrive, reglas de moneda, botín de sala/élite, interfaz, metaprogreso y economía completa. Posición y representación de los dos objetos son adaptadas. |
| Eventos, secretos, desbloqueos | Rutas de élite, cofres, secretos y narrativa existen en la fuente; `Dl` contiene logros, y `NARR_*` contiene lógica narrativa. | Progreso simplificado: vencer al residente permite volver al HUB y bajar a la siguiente planta. | Eventos, pactos, rutas, secretos, logros, condiciones específicas, requisitos y desbloqueos originales; no se afirma haber enumerado todos. |
| Música / efectos | Sintetizador de portada, secuenciador, `xi`, `Xl`, tonos y temas por círculo. | Secuenciador parcial de campaña, señales de jefe, buses y limitador; tonos y partículas parciales. | Conductor, envolventes, mezclas y eventos completos, voces y escucha física pendientes. |
| Cinemáticas | Introducción y descenso de `dd-opening-24`, código `dd-cine-24` y `CINE_SCENES` del motor. | Introducción y descenso recuperados con puente modular y salto. | Cinemáticas narrativas, residentes y resto de transiciones; no se han visto enteras en tiempo real. |
| Victoria / derrota / guardado | Condiciones de daño `wp`, cámara y retorno `canReturnToHubNow`/`returnToHubFromMilestone`, persistencia original. | Derrota, reinicio, retorno y victoria del núcleo **adaptados**, guardado modular independiente. | Mecánicas originales de final, baliza y guardados originales; no son intercambiables. |


## Integración cruzada — estado actualizado (07a79e8)

Esta tabla actualiza las afirmaciones históricas posteriores. «Integración» significa pruebas controladas salvo que se indique expresamente navegador; no implica paridad. Cuatro campañas adicionales completaron los diez residentes con victoria persistente en Chromium, sobre builds fijadas y sin modificar estado; ninguna observó huecos (el choque se observó en sondeo separado). El smoke de audio utiliza señales simuladas.

| Sistema | Recuperado / integrado | Validación individual y cruzada | Adaptado / pendiente |
|---|---|---|---|
| Director y coordinación | Fórmulas y cupos parciales `Lp/Gp/Up/Cp`; corrección de exención de limpieza a 1–4 enemigos vivos. | Perfiles y slots individuales; grupo de seis y reducción a cuatro en `cross-integration.test.js`. | `Ko/Jo`, oleadas, respuesta de aparición/láser/barrera, sectores y comportamiento específico completos pendientes. La equivalencia de limpieza por grupo vivo es aproximada. |
| Huecos, rutas y combate | Ciclo `jc`, propuesta y corredor de residente; comprobación conservadora de la unión de huecos activos/anunciados. | Pruebas controladas de conectividad conjunta, anillo interrumpido y conservación de proyectiles. Sondeo real `cruzada-colision-3f705da.log`: choque contra hueco activo y ciclo completo mediante teclas, sin escribir estado. | Geometría de sala y comprobación conjunta adaptadas; una colisión no valida todas las rutas, esquivas ni posibles escenarios. No hay bloqueo general de enemigos/proyectiles en llamadas fuente inspeccionadas. |
| Zonas y auxiliares | `ae2` elimina enemigos muertos inmediatamente; adaptador impide su actuación y retira protección antes del impacto de proyectil. | Dos pruebas de orden y prueba simultánea de ocho auxiliares; cancelación de aviso al morir el jefe. | Faltan interacciones específicas y geometría original completa; pruebas controladas, no prueba de todos los residentes. |
| Fases y música | `xi` recuperada para jefe, despeje y descenso; eventos de fase posteriores al cambio y sin tono duplicado del núcleo. | Fases y señal únicas en integración controlada; smoke de audio `cruzada-audio-459c322.log` usa señales simuladas. | Conductor, mezcla y resto de eventos incompletos; falta escucha física y análisis largo de audio nativo. |
| Efectos | Ráfagas parciales `vs`, visuales y algunos tonos recuperados. | Pruebas existentes controladas; campañas observan juego y errores, no equivalencia audiovisual. | Persisten recursos/ramas no conectados; anclajes de sprites y efectos originales pendientes. |
| Derrota, reinicio, persistencia | Guardado modular, limpieza al entrar y cancelación de anuncios. | Pruebas de derrota/reintento previas; cien transiciones controladas sin pago duplicado ni restos. | Guardado y final originales no portados; faltan estrés de sesiones largas y hardware real. |



## Integridad y recuperación de recursos — actualización vigente

Línea base `ee2fe49`: 234 pruebas; extractor activo `tools/extract-assets.js`; HTML original intacto. El inventario detallado y reproducible está en [`INVENTARIO_RECURSOS.md`](INVENTARIO_RECURSOS.md) y `data/resource-inventory.json`. Se encontraron **654 registros incrustados**, se reconstruyeron y decodificaron **654**, con un duplicado legítimo de contenido; **69** están conectados estáticamente al motor o apertura, **585** sin conexión identificada. Son 100 índices precargados y 60 imágenes comparadas por píxel; precarga, comparación o conexión condicional no prueban visibilidad ni paridad.

| Área | Encontrado / extraído / integridad | Conexión y validación | Diferencia pendiente |
|---|---|---|---|
| Atlas y suelos | Atlas 550 y 10 suelos prioritarios: bytes y píxeles coinciden con HTML, atlas 1024×1323. | El atlas y suelos se usan; capas y escala de suelo siguen adaptadas. | Comparación de escenas completas, cámara y geometría originales no terminada. |
| Diez residentes | Sus 40 imágenes idle/attack/hit/death se extraen y comparan píxel a píxel. | Reposo conectado para los diez; ataques dedicados compatibles para ANDÉN, MAGNETA, BUFÉ y POGO; los demás estados usan fallback del wrapper final fuente. Aros de protección/exposición recuperados. | Un recurso alternativo extraído no equivale a animación usada: las fichas sin anclajes/revisión compatibles se descartan en el wrapper original. Faltan movimiento, brillo, timing y comparación visual completa de cada encuentro. |
| Recogibles, proyectiles, efectos | Créditos, corazón, proyectil y perdigón, chispa, plasma y explosión extraídos y comparados. | Nuevas rutas de dibujo conectadas; pruebas controladas. La explosión es condicional y no se ha demostrado visible en juego. | Sombras/glow y sucesos originales completos pendientes; el adaptador no modifica geometría jugable. |
| Música / sonidos / fuentes / interfaz | Código de síntesis y tres fuentes inventariados; no se han supuesto pistas binarias. | Música y señales parciales; sprites de menú y apertura conectados. | No hay escucha física ni paridad de mezcla, ni integración de todos los iconos y fuentes. |


## Identidad específica de cada cámara en la fuente

Los patrones siguientes son datos originales; los cinco están conectados parcialmente a los residentes correspondientes. La implementación no reproduce todas las interacciones con el director y el entorno.

| Círculo / niveles | Residente original | Variante | Patrones declarados | BPM de tema |
|---|---|---|---|---|
| I · Limbo · 1–11 | ANDÉN | hunter | fan, burst, ring | 118 |
| II · Lujuria · 12–22 | MAGNETA | hunter | burst, fan, ring | 126 |
| III · Gula · 23–33 | BUFÉ | pulse | ring, spiral, burst | 132 |
| IV · Avaricia · 34–44 | EL CAJERO | hunter | ring, fan, spiral | 122 |
| V · Ira · 45–55 | EL POGO | sweeper | burst, fan, spiral | 148 |
| VI · Herejía · 56–66 | EL OFICIANTE | pulse | summon, ring, spiral | 138 |
| VII · Violencia · 67–77 | EL MATARIFE | sweeper | spiral, burst, fan | 160 |
| VIII · Fraude · 78–88 | EL IMITADOR | hunter | fan, ring, burst | 168 |
| IX · Traición · 89–99 | EL TRAIDOR | sweeper | ring, burst, spiral | 118 |
| Núcleo final · 100 | NÚCLEO FINAL | sweeper | fan, ring, burst, spiral | 146 |

Los campos adicionales de cada residente (número y frecuencia de esbirros, zonas, escalada y regla) figuran en `data/source-catalog.json`. El listado de patrones no prueba que cada uno sea usado sin condiciones: la selección y los estados reales dependen del motor original.


## Seguimiento solicitado de 12 entidades (fase actual)

**Identificación:** el HTML define **nueve residentes de cámara** en `Ye` y el **NÚCLEO FINAL** en `We` (diez jefes en total). `dancer` y `speaker` son clases de enemigo de `iu`/`eu`, no residentes de cámara ni tienen una habitación de jefe propia. Se incluyen como las dos entidades adicionales solicitadas sin cambiar su identidad. Las habitaciones `r…` son claves del grafo modular; las ubicaciones fuente de cámara son 11, 22, …, 99 y 100 (`$e`, `aa`, `Xe`).

Las columnas distinguen explícitamente las dimensiones pedidas. **Parcial** en pruebas o combate no significa que todos los criterios individuales estén aprobados; las simulaciones inyectan condiciones controladas y no sustituyen una partida real. Los nueve recorridos antiguos por perseguidores genéricos no validan a los nueve jefes originales.

| Entidad / ubicación | Datos originales recuperados | Comportamiento implementado | Recursos integrados | Pruebas individuales aprobadas | Combate real validado | Paridad original |
|---|---|---|---|---|---|---|
| ANDÉN · I / r10 | Parcial: `Ye`, `su`, `sr`, `Th` | Parcial: sin esbirros, entrada, fases y patrones; faltan reglas de entorno/director | Parcial: reposo y ataque HD originales compatibles, entrada y partículas; resto de efectos/audio incompletos | Parcial: `anden.test.js`, condiciones controladas | Parcial: entradas reales, escritorio y viewport móvil | Pendiente |
| MAGNETA · II / r21 | Parcial: `Ye`, `su`, `Sh`, `Th`; 4 esbirros, velocidad ×1,22 | Parcial: hunter, 4 invitados ×1,22 | Parcial: reposo HD original, ataque según anclaje, partículas y señales `Ai`/`Mi`; faltan otros efectos/audio | Parcial: lógica individual y colisiones controladas | Parcial: combate real de campaña en escritorio | Pendiente |
| BUFÉ · III / r32 | Parcial: `Ye`, `su`, `du`, `Th`; fuego y 4 esbirros | Parcial: pulse, anillos y zonas de fuego | Parcial: reposo HD original, ataque según anclaje, partículas y señales `Ai`/`Mi`; faltan otros efectos/audio | Parcial: lógica individual y colisiones controladas | Parcial: combate real de campaña en escritorio | Pendiente |
| EL CAJERO · IV / r43 | Parcial: `Ye`, `su`, `Sh`, `Th`; 3 esbirros y 22 CR por esbirro | Parcial: hunter, esbirros con +22 CR | Parcial: reposo HD original, ataque según anclaje, partículas y señales `Ai`/`Mi`; faltan otros efectos/audio | Parcial: lógica individual y colisiones controladas | Parcial: combate real de campaña en escritorio | Pendiente |
| EL POGO · V / r54 | Parcial: `Ye`, `su`, `sr`, `Th`; barrido y escalada | Parcial: sweeper, barrido y escalada | Parcial: reposo HD original, ataque según anclaje, partículas y señales `Ai`/`Mi`; faltan otros efectos/audio | Parcial: lógica individual y colisiones controladas | Parcial: combate real de campaña en escritorio | Pendiente |
| EL OFICIANTE · VI / r65 | Parcial: `Ye`, `su`, `Sh`, `du`, `Th`; acólitos y electro | Parcial: pulse, invocación y electro | Parcial: reposo HD original, ataque según anclaje, partículas y señales `Ai`/`Mi`; faltan otros efectos/audio | Parcial: lógica individual y colisiones controladas | Parcial: combate real de campaña en escritorio | Pendiente |
| EL MATARIFE · VII / r76 | Parcial: `Ye`, `su`, `du`, `sr`, `Th`; barrido, fuego y 5 esbirros | Parcial: sweeper, barrido y fuego | Parcial: reposo HD original, ataque según anclaje, partículas y señales `Ai`/`Mi`; faltan otros efectos/audio | Parcial: lógica individual y colisiones controladas | Parcial: combate real de campaña en escritorio | Pendiente |
| EL IMITADOR · VIII / r87 | Parcial: `Ye`, `su`, `Sh`, `Th`; protección y escalada | Parcial: hunter, escolta y escalada | Parcial: reposo HD original, ataque según anclaje, partículas y señales `Ai`/`Mi`; faltan otros efectos/audio | Parcial: lógica individual y colisiones controladas | Parcial: combate real de campaña en escritorio | Pendiente |
| EL TRAIDOR · IX / r98 | Parcial: `Ye`, `su`, `du`, `sr`, `Th`; barrido, electro y escalada | Parcial: sweeper, barrido y electro | Parcial: reposo HD original, ataque según anclaje, partículas y señales `Ai`/`Mi`; faltan otros efectos/audio | Parcial: lógica individual y colisiones controladas | Parcial: combate real de campaña en escritorio | Pendiente |
| NÚCLEO FINAL · X / r99 | Parcial: `We`, `su`, `cu`, `du`, `Th`; tres fases | Parcial: tres fases, barrido, zonas e invocación | Parcial: reposo HD original, ataque procedimental por falta de anclaje compatible, partículas y señales `Ai`/`Mi`; faltan otros efectos/audio | Parcial: lógica individual y colisiones controladas | Parcial: combate real de campaña en escritorio | Pendiente |
| DANCER · enemigo, sin cámara fija | Parcial: `iu`, `ou`, `eu` | Parcial: finta y persecución; faltan slots, sectores y separación | Parcial: `enemy_dancer_walk`; faltan estados/sonidos | Parcial: simulaciones de `enemy-ai.test.js` | Parcial: encuentro natural y derrota real; finta no verificada | Pendiente |
| SPEAKER · enemigo, sin cámara fija | Parcial: `iu`, `ou`, `eu`, `Ud`, `Wd` | Parcial: kite, predicción, bloqueo y ráfaga; faltan director y sectores | Parcial: `enemy_drone_walk`/`windup`; efectos/sonidos incompletos | Parcial: predicción, presupuesto y cancelación aislados | Parcial: preparación, proyectiles y derrota real en r19 | Pendiente |

`src/resident-minions.js` conecta avisos `Sh` y reducción de daño a los nueve jefes con esbirros; ANDÉN no los tiene. La resolución de aparición, los límites del director y los efectos son aproximados. ANDÉN y speaker usan los valores de presupuesto por defecto de la fuente, pero el director dinámico y la selección automática de límites táctiles no están integrados. Las fórmulas y literales están en `data/source-catalog.json`; no se afirma que la auditoría de cada sonido, animación o efecto esté terminada.


### Avance posterior: corredor y señales sonoras (paridad aún pendiente)

Los diez residentes emplean ahora una aproximación de `Eh`/`kh`/`dc`: el corredor considera zonas activas y geometría sólida continua; la búsqueda puntúa 32 ángulos y 24 rayos. Es una adaptación a los polígonos y obstáculos modulares, sin el sistema de huecos `jc.inGap` ni director original. `tests/boss-corridor.test.js` comprueba cada residente en condiciones controladas.

Los diez comparten los tonos discretos fuente `Ai` (entrada) y `Mi` (transición de fase / aviso de barrido). `tests/audio.test.js` prueba los parámetros y eventos por residente en simulación controlada; no verifica escucha física. Desde `054ce03` suenan fragmentos originales del secuenciador con un conductor adaptado; incluye las ramas `xi` de entrada/fase; siguen pendientes mezcla completa, impactos, muerte y demás efectos. La auditoría anterior del atlas no inspeccionó el manifiesto posterior `dd-world-24`: sí contiene imágenes HD específicas para los cuatro estados; el wrapper solo usa las compatibles en revisión y anclajes, y el resto tiene fallback procedural. La [repetición real más reciente](evidence/paridad-motor-d4017c4.log) despejó los diez y observó barridos; es una sola ruta de escritorio sin escritura de estado. Ninguna fila cambia a paridad completa.


### Continuación de paridad del motor

| Estado | Significado |
|---|---|
| Original recuperado | Código o datos localizados en el HTML, independientemente de su conexión. |
| Integrado | Conectado al motor modular; puede seguir siendo parcial. |
| Validado | Comprobado por las pruebas o evidencia indicadas, con su alcance. |
| Adaptado | Difiere del original o depende de una infraestructura modular distinta. |
| Pendiente | Sin implementar o sin validación suficiente; no equivale a irrecuperable. |

| Sistema | Original recuperado | Integrado y validado | Diferencias y pendientes |
|---|---|---|---|
| Director y selección | `Th` sí usa una secuencia declarada por residente; la modifica en berserk, invoca en condiciones de núcleo y aplaza por presupuesto y eventos. `sr` reacciona a distancia y fase. | Implementación parcial y tests existentes. | No se ha portado el director general `Gr`, sus eventos/budgets dinámicos, modificadores, huecos ni condiciones completas de encuentro. No reemplazar la secuencia condicional real por una aleatoria inventada. |
| Proyectiles del jugador | `Ih` determina el primer contacto continuo y el bucle busca el más cercano hasta 14 impactos. | `projectileContact` conectado; pruebas controladas de tangencia, orden y no impacto. | Paredes y obstáculos se comprueban por subpasos modulares, no mediante todos los cálculos originales; otras armas y daño elemental siguen pendientes. |
| Zonas de jefes | `du`/`Qs`, alternativa rectangular y `jc`/`ae2` (daño a `Ta`, no a `sr`). | Proyección convexa, alternativa, daño periódico a enemigos, mitigación básica y contador de bajas conectados; pruebas controladas. | Geometría local, validaciones, variantes `lu`, huecos y limpieza global aún incompletos. La proyección rectangular modular no equivale a todo `Qs` para todas las salas. |
| Arte de residentes | Manifiesto HD de `dd-world-24`: 40 imágenes para diez jefes, con anclajes y revisiones solo en algunos estados. | Recursos originales extraíbles reproduciblemente. `resolveBossFrame` selecciona 10 reposos y cuatro ataques compatibles (ANDÉN, MAGNETA, BUFÉ y POGO); los demás usan reposo con pose de ataque. Pruebas de selección controladas por jefe. | Corrección de auditoría anterior: sí existen imágenes HD de impacto/derrota; el wrapper original las descarta al faltar anclajes/revisión compatibles. No se implementó toda la iluminación, silueta de impacto, interpolación de movimiento ni composición original. |
| Partículas y colapso | `vs`, `Ss`, caída y duración de un segundo en wrapper de `f.addBossDeath`. | Partículas de derrota y pose de colapso para los diez; pruebas controladas de caducidad y límite. | Destellos, sacudida, iluminación, otros impactos y orden de profundidad siguen parciales. |
| Audio | `Ai`, `Mi`, `xi`, `Bi`, `Fi`, `Qi`, `Ti` y mezclador del HTML. | Portada, tonos y secuenciador fuente con conductor adaptado; pruebas controladas. | `xi` para otros eventos, mezclador completo, prioridad de voces, reverberación, transiciones completas y escucha física pendientes. |
| Rendimiento | Límites y caducidad de partículas y proyectiles originales localizados en código. | Caducidad de partículas probada en simulación. Telemetría de Chromium descrita por registro, no por promesa de paridad. | Falta perfil prolongado, memoria tras GC, listeners, hardware físico y fugas de todos los subsistemas. |


## Auditoría comparativa actual: cambios y límites

| Sistema | Clasificación | Fuente / diferencia pendiente | Evidencia |
|---|---|---|---|
| Director de combate | Parcial | `Lp`/`Th`/`Mh`/`Os`: presupuesto 22/30, umbral por plataforma, cupo de proyectiles y límite de enemigos por área conectados. Durante jefe, `Up` fuerza BUILD y suspende respuestas generales; `Zr`, `df` y `Da` no están implementados. `Gr` tiene perfil e intenciones parciales y cupos de ataque; las oleadas, respuestas, aparición y finalización originales siguen pendientes. | `90f2ff4`; `tests/encounter-director.test.js`, `tests/boss-patterns.test.js`, simulaciones controladas. |
| Fases y zonas | Parcial | En la fuente `cu` ajusta 1,25 s pero el llamador lo sobrescribe con 1 s para ataques; temporizador de zonas 1,25 s. La evaluación de zonas precede a `sr` incluso en entrada. | `90f2ff4`; prueba controlada de núcleo y `tests/resident-hunters.test.js`. |
| Huecos | Parcial | `jc/K2` comprueba rectángulos activos; corredor `Eh` y colocación `Sh` consultan huecos disponibles. Están conectados ciclo, expulsión y dibujo del recurso original; generación automática por una reacción móvil adaptada, anuncio, revalidación, commit, expulsión y limpieza. | `c95be33`; `tests/stage-gaps.test.js` controlados y `evidence/huecos-reales-165070a.log` con generación y ciclo por entradas reales. |
| Audio musical | Parcial | `Bi`, `Fi`, `Qi`, `Ti` y datos originales conectados mediante conductor adaptado; solo las ramas de jefe de `xi` y ducking están conectadas; resto de `xi`, mezcla `Xl` completa, efectos, voces y director musical completos pendientes; se conectaron buses de efectos/DJ y limitador con parámetros fuente. | `tests/campaign-music.test.js`, `evidence/audio-controlado-reparado.log`; sin escucha física. |
| Efectos y ciclo de vida | Parcial | Imágenes HD/caída/colapso conectados parcialmente; faltan otros efectos, ciclo de escenario, gestión integral de recursos y prueba de memoria tras GC. | `tests/boss-art.test.js`, `tests/visual-effects.test.js`; telemetría headless histórica no demuestra ausencia de fugas. |


## Clasificación independiente del cierre actual

| Sistema | Recuperado del HTML | Integrado | Validado | Adaptado | Pendiente concreto |
|---|---|---|---|---|---|
| Director y patrones | `Up`, `Lp`, `Gp`, `Od`, `Th`, `Sh`, `sr` comparados | Perfiles e intenciones parciales, slots, fases, presupuesto y esbirros | `tests/reactive-director.test.js` y campaña instrumentada | Salas, sensores, respuesta móvil y visibilidad | Oleadas `Ko/Jo`, selección y ejecución completas, láser, conos, desafíos, cobertura y coordinación por sectores. |
| Huecos | `jc/L2`, `D2`, `R2`, `te2`, `ne2`, `K2`, ciclo y expulsión | Generación reactiva, anuncio, revalidación/reintentos, colisión del jugador y ciclo | `tests/stage-gaps.test.js` controlado; `huecos-reales-prolongado-165070a.log` observó ciclo completo con teclas reales; ninguna generación en campaña `de5eca4` | Geometría/hash, reacción móvil y condiciones de oleada aproximadas | Otras respuestas de escenario, peligros/zonas, trampas y medición real de colisión. Los enemigos y proyectiles no se bloquean con el hueco: en la fuente las consultas K2 revisadas se aplican al jugador/corredor/colocación. |
| Música y mezcla | Ritmos, armonías, `Bi`, `Fi`, `Qi`, `Ti` | Secuenciador en HUB/campaña y cambio de capas | `tests/campaign-music.test.js`; `audio-controlado-reparado.log` en HUB | Conductor por estado modular y salida de audio; buses SFX/DJ y limitador | `xi` salvo entrada/fase de jefe, buses `Xl` completos, efectos/envíos, prioridades, transiciones, eventos y escucha física. |
| Efectos de residente | `Ch`, `vs`, `Ss`, 40 estados HD | Avisos/corredor/invocación, colapso y partículas de muerte parciales | `tests/boss-telegraph.test.js`, otros controles y campaña real | Composición de escena y representación de zonas | Cámara, iluminación, impactos, ambientales y composición completa. |
| Ciclo y regresión | `jc.reset`, pausas | Limpieza de huecos por sala, pausa/reanudación y parada de bus musical | Tests Node y audio Chromium controlado | Guardado y navegación modulares | Memoria tras GC, reinicios prolongados, hardware real y tacto. |


<!-- ENTIDADES_GENERADAS -->
## Matriz por entidad y sistema

Estado de implementación, no de mera extracción: **Parcial**, **Adaptado**, **Pendiente**, **Integrado y funcional**, **Recuperado del HTML** (solo código íntegro efectivamente conectado) o **Irrecuperable** si se demuestra. Los literales extraídos pero no conectados se marcan **Pendiente**, aunque se indique su fuente. La existencia de la fuente monolítica no demuestra que su integración sea trivial ni irrecuperable. Generado con `node tools/parity-matrix.js`.

| Entidad | Estado | Referencia original | Límites / diferencia | Evidencia independiente |
|---|---|---|---|---|
| Residente ANDÉN | Parcial | dd-engine-v88: Ye/su, sr, Th, Sh, hunter | `src/anden.js`: entrada, fases, patrones y arte HD compatible; faltan sistemas de entorno | Tests controlados por residente; campaña real: `evidence/campana-director-repeticion-1229002.log` |
| Residente MAGNETA | Parcial | dd-engine-v88: Ye/su, sr, Th, Sh, hunter | `src/resident-hunters.js`: fases, patrones, esbirros y zonas/barrido; arte HD compatible; faltan reglas y efectos originales | Tests controlados por residente; campaña real: `evidence/campana-director-repeticion-1229002.log` |
| Residente BUFÉ | Parcial | dd-engine-v88: Ye/su, sr, Th, Sh, pulse | `src/resident-hunters.js`: fases, patrones, esbirros y zonas/barrido; arte HD compatible; faltan reglas y efectos originales | Tests controlados por residente; campaña real: `evidence/campana-director-repeticion-1229002.log` |
| Residente EL CAJERO | Parcial | dd-engine-v88: Ye/su, sr, Th, Sh, hunter | `src/resident-hunters.js`: fases, patrones, esbirros y zonas/barrido; arte HD compatible; faltan reglas y efectos originales | Tests controlados por residente; campaña real: `evidence/campana-director-repeticion-1229002.log` |
| Residente EL POGO | Parcial | dd-engine-v88: Ye/su, sr, Th, Sh, sweeper | `src/resident-hunters.js`: fases, patrones, esbirros y zonas/barrido; arte HD compatible; faltan reglas y efectos originales | Tests controlados por residente; campaña real: `evidence/campana-director-repeticion-1229002.log` |
| Residente EL OFICIANTE | Parcial | dd-engine-v88: Ye/su, sr, Th, Sh, pulse | `src/resident-hunters.js`: fases, patrones, esbirros y zonas/barrido; arte HD compatible; faltan reglas y efectos originales | Tests controlados por residente; campaña real: `evidence/campana-director-repeticion-1229002.log` |
| Residente EL MATARIFE | Parcial | dd-engine-v88: Ye/su, sr, Th, Sh, sweeper | `src/resident-hunters.js`: fases, patrones, esbirros y zonas/barrido; arte HD compatible; faltan reglas y efectos originales | Tests controlados por residente; campaña real: `evidence/campana-director-repeticion-1229002.log` |
| Residente EL IMITADOR | Parcial | dd-engine-v88: Ye/su, sr, Th, Sh, hunter | `src/resident-hunters.js`: fases, patrones, esbirros y zonas/barrido; arte HD compatible; faltan reglas y efectos originales | Tests controlados por residente; campaña real: `evidence/campana-director-repeticion-1229002.log` |
| Residente EL TRAIDOR | Parcial | dd-engine-v88: Ye/su, sr, Th, Sh, sweeper | `src/resident-hunters.js`: fases, patrones, esbirros y zonas/barrido; arte HD compatible; faltan reglas y efectos originales | Tests controlados por residente; campaña real: `evidence/campana-director-repeticion-1229002.log` |
| Residente NÚCLEO FINAL | Parcial | dd-engine-v88: Ye/We, su, sr, Th, Sh, sweeper | `src/resident-hunters.js`: fases, patrones, esbirros y zonas/barrido; arte HD compatible; faltan reglas y efectos originales | Tests controlados por residente; campaña real: `evidence/campana-director-repeticion-1229002.log` |
| Enemigo dancer | Parcial | dd-engine-v88: iu, ou, eu, lu | Persecución y finta adaptadas; sin sectores ni turnos | Catálogo y/o código; no implica validación funcional |
| Enemigo sprinter | Parcial | dd-engine-v88: iu, ou, eu, lu | Stalk/windup/dash/recover y navegación adaptada | Catálogo y/o código; no implica validación funcional |
| Enemigo tank | Parcial | dd-engine-v88: iu, ou, eu, lu | Advance/windup/charge/recover, mitigación frontal y navegación adaptada | Catálogo y/o código; no implica validación funcional |
| Enemigo speaker | Parcial | dd-engine-v88: iu, ou, eu, lu | Kite, predicción, aviso y ráfaga de tres; faltan sectores y director dinámico | Catálogo y/o código; no implica validación funcional |
| Enemigo elite | Pendiente | dd-engine-v88: iu, ou, eu, lu | Sin multiplicadores ni variantes | Catálogo y/o código; no implica validación funcional |
| Enemigo mini | Pendiente | dd-engine-v88: iu, ou, eu, lu | Sin lógica específica | Catálogo y/o código; no implica validación funcional |
| Enemigo guardian | Pendiente | dd-engine-v88: iu, ou, eu, lu | Sin aura original | Catálogo y/o código; no implica validación funcional |
| Patrón fan | Parcial | dd-engine-v88: Ao, wh, Th, vh, Sh | Conectado a los residentes que lo seleccionan; colisiones, corredor y director aproximados | Tests controlados `tests/boss-patterns.test.js` |
| Patrón ring | Parcial | dd-engine-v88: Ao, wh, Th, vh, Sh | Conectado a los residentes que lo seleccionan; colisiones, corredor y director aproximados | Tests controlados `tests/boss-patterns.test.js` |
| Patrón spiral | Parcial | dd-engine-v88: Ao, wh, Th, vh, Sh | Conectado a los residentes que lo seleccionan; colisiones, corredor y director aproximados | Tests controlados `tests/boss-patterns.test.js` |
| Patrón burst | Parcial | dd-engine-v88: Ao, wh, Th, vh, Sh | Conectado a los residentes que lo seleccionan; colisiones, corredor y director aproximados | Tests controlados `tests/boss-patterns.test.js` |
| Patrón summon | Parcial | dd-engine-v88: Ao, wh, Th, vh, Sh | Conectado a OFICIANTE y NÚCLEO; aparición y navegación adaptadas | Tests controlados `tests/boss-patterns.test.js` |
| Arma M1911 (m1911) | Parcial | dd-engine-v88: ja.m1911, wd; daño 46, cadencia 3.5, coste 0 | Disparo modular y compra parcial; faltan rasgos y normalización completos | Catálogo; prueba jugable solo para armas parciales |
| Arma MP-40 (mp40) | Parcial | dd-engine-v88: ja.mp40, wd; daño 29, cadencia 9, coste 260 | Disparo modular y compra parcial; faltan rasgos y normalización completos | Catálogo; prueba jugable solo para armas parciales |
| Arma OLYMPIA (olympia) | Parcial | dd-engine-v88: ja.olympia, wd; daño 23, cadencia 1.35, coste 360 | Disparo modular y compra parcial; faltan rasgos y normalización completos | Catálogo; prueba jugable solo para armas parciales |
| Arma MAGNUM .357 (magnum) | Pendiente | dd-engine-v88: ja.magnum, wd; daño 82, cadencia 2.4, coste 310 | Literal extraído; arma no jugable | Catálogo; prueba jugable solo para armas parciales |
| Arma THOMPSON (thompson) | Pendiente | dd-engine-v88: ja.thompson, wd; daño 34, cadencia 7.6, coste 420 | Literal extraído; arma no jugable | Catálogo; prueba jugable solo para armas parciales |
| Arma UZI NEÓN (uzi) | Pendiente | dd-engine-v88: ja.uzi, wd; daño 23, cadencia 12.5, coste 390 | Literal extraído; arma no jugable | Catálogo; prueba jugable solo para armas parciales |
| Arma AK-47 (ak47) | Pendiente | dd-engine-v88: ja.ak47, wd; daño 48, cadencia 5.8, coste 500 | Literal extraído; arma no jugable | Catálogo; prueba jugable solo para armas parciales |
| Arma M16 PULSE (m16) | Pendiente | dd-engine-v88: ja.m16, wd; daño 36, cadencia 8, coste 490 | Literal extraído; arma no jugable | Catálogo; prueba jugable solo para armas parciales |
| Arma WINCHESTER (winchester) | Pendiente | dd-engine-v88: ja.winchester, wd; daño 92, cadencia 2.2, coste 460 | Literal extraído; arma no jugable | Catálogo; prueba jugable solo para armas parciales |
| Arma SPAS-12 (spas12) | Pendiente | dd-engine-v88: ja.spas12, wd; daño 20, cadencia 1.8, coste 570 | Literal extraído; arma no jugable | Catálogo; prueba jugable solo para armas parciales |
| Arma M60 DISCO (m60) | Pendiente | dd-engine-v88: ja.m60, wd; daño 39, cadencia 6.8, coste 640 | Literal extraído; arma no jugable | Catálogo; prueba jugable solo para armas parciales |
| Arma LANZA CRYO (cryo) | Pendiente | dd-engine-v88: ja.cryo, wd; daño 62, cadencia 3.7, coste 650 | Literal extraído; arma no jugable | Catálogo; prueba jugable solo para armas parciales |
| Arma CARABINA PLASMA (plasma) | Pendiente | dd-engine-v88: ja.plasma, wd; daño 34, cadencia 2.7, coste 700 | Literal extraído; arma no jugable | Catálogo; prueba jugable solo para armas parciales |
| Arma RICOCHET-9 (ricochet) | Pendiente | dd-engine-v88: ja.ricochet, wd; daño 52, cadencia 4.4, coste 620 | Literal extraído; arma no jugable | Catálogo; prueba jugable solo para armas parciales |
| Arma TRIDENT MK-II (trident) | Pendiente | dd-engine-v88: ja.trident, wd; daño 31, cadencia 3.2, coste 690 | Literal extraído; arma no jugable | Catálogo; prueba jugable solo para armas parciales |
| Arma INFERNO-5 (flamer) | Pendiente | dd-engine-v88: ja.flamer, wd; daño 6, cadencia 11, coste 560 | Literal extraído; arma no jugable | Catálogo; prueba jugable solo para armas parciales |
| Arma RAILGUN (railgun) | Pendiente | dd-engine-v88: ja.railgun, wd; daño 175, cadencia 1.05, coste 790 | Literal extraído; arma no jugable | Catálogo; prueba jugable solo para armas parciales |
| Arma RAY GUN (raygun) | Pendiente | dd-engine-v88: ja.raygun, wd; daño 128, cadencia 1.75, coste 740 | Literal extraído; arma no jugable | Catálogo; prueba jugable solo para armas parciales |
| Arma PISTOLA LÁSER (c003_laser) | Pendiente | dd-engine-v88: ja.c003_laser, wd; daño 47, cadencia 3.37, coste 350 | Literal extraído; arma no jugable | Catálogo; prueba jugable solo para armas parciales |
| Arma NEEDLER ROSA (c005_needler) | Pendiente | dd-engine-v88: ja.c005_needler, wd; daño 47, cadencia 3.33, coste 350 | Literal extraído; arma no jugable | Catálogo; prueba jugable solo para armas parciales |
| Arma MAGNUM LARGA (c007_magnum) | Pendiente | dd-engine-v88: ja.c007_magnum, wd; daño 78, cadencia 2.28, coste 380 | Literal extraído; arma no jugable | Catálogo; prueba jugable solo para armas parciales |
| Arma SILENCIADA NOIR (c008_silenciada) | Pendiente | dd-engine-v88: ja.c008_silenciada, wd; daño 44, cadencia 3.48, coste 350 | Literal extraído; arma no jugable | Catálogo; prueba jugable solo para armas parciales |
| Arma DESERT EAGLE (c009_desert_eagle) | Pendiente | dd-engine-v88: ja.c009_desert_eagle, wd; daño 40, cadencia 3.55, coste 340 | Literal extraído; arma no jugable | Catálogo; prueba jugable solo para armas parciales |
| Arma EXPLOSIVA MK·X (c010_explosiva) | Pendiente | dd-engine-v88: ja.c010_explosiva, wd; daño 43, cadencia 3.18, coste 330 | Literal extraído; arma no jugable | Catálogo; prueba jugable solo para armas parciales |
| Arma VENENO V-11 (c011_de_veneno) | Pendiente | dd-engine-v88: ja.c011_de_veneno, wd; daño 42, cadencia 3.33, coste 330 | Literal extraído; arma no jugable | Catálogo; prueba jugable solo para armas parciales |
| Arma HIELO C-12 (c012_de_hielo) | Pendiente | dd-engine-v88: ja.c012_de_hielo, wd; daño 43, cadencia 3.46, coste 340 | Literal extraído; arma no jugable | Catálogo; prueba jugable solo para armas parciales |
| Arma ESCOPETA CLÁSICA (c013_escopeta) | Pendiente | dd-engine-v88: ja.c013_escopeta, wd; daño 18, cadencia 1.81, coste 530 | Literal extraído; arma no jugable | Catálogo; prueba jugable solo para armas parciales |
| Arma ESCOPETA AUTOMÁTICA (c015_escopeta_automatica) | Pendiente | dd-engine-v88: ja.c015_escopeta_automatica, wd; daño 16, cadencia 3.42, coste 600 | Literal extraído; arma no jugable | Catálogo; prueba jugable solo para armas parciales |
| Arma DE CAÑÓN RECORTADO (c016_de_canon) | Pendiente | dd-engine-v88: ja.c016_de_canon, wd; daño 22, cadencia 1.45, coste 520 | Literal extraído; arma no jugable | Catálogo; prueba jugable solo para armas parciales |
| Arma ESCOPETA DE FUEGO (c017_de_fuego) | Pendiente | dd-engine-v88: ja.c017_de_fuego, wd; daño 19, cadencia 1.69, coste 520 | Literal extraído; arma no jugable | Catálogo; prueba jugable solo para armas parciales |
| Arma ESCOPETA ELÉCTRICA (c019_electrica) | Pendiente | dd-engine-v88: ja.c019_electrica, wd; daño 16, cadencia 3.45, coste 600 | Literal extraído; arma no jugable | Catálogo; prueba jugable solo para armas parciales |
| Arma DOBLE DISCO (c021_doble) | Pendiente | dd-engine-v88: ja.c021_doble, wd; daño 23, cadencia 1.39, coste 520 | Literal extraído; arma no jugable | Catálogo; prueba jugable solo para armas parciales |
| Arma GANCHO DE PISTA (c022_de_gancho) | Pendiente | dd-engine-v88: ja.c022_de_gancho, wd; daño 20, cadencia 1.84, coste 560 | Literal extraído; arma no jugable | Catálogo; prueba jugable solo para armas parciales |
| Arma FLECHETES 23 (c023_flechetes) | Pendiente | dd-engine-v88: ja.c023_flechetes, wd; daño 17, cadencia 3.45, coste 630 | Literal extraído; arma no jugable | Catálogo; prueba jugable solo para armas parciales |
| Arma INCENDIARIA 24 (c024_incendiaria) | Pendiente | dd-engine-v88: ja.c024_incendiaria, wd; daño 19, cadencia 1.82, coste 540 | Literal extraído; arma no jugable | Catálogo; prueba jugable solo para armas parciales |
| Arma FAMAS NEÓN (c028_famas) | Pendiente | dd-engine-v88: ja.c028_famas, wd; daño 36, cadencia 7.14, coste 580 | Literal extraído; arma no jugable | Catálogo; prueba jugable solo para armas parciales |
| Arma SCAR TANGO (c029_scar) | Pendiente | dd-engine-v88: ja.c029_scar, wd; daño 44, cadencia 6.09, coste 590 | Literal extraído; arma no jugable | Catálogo; prueba jugable solo para armas parciales |
| Arma G36 ESPECTRO (c030_g36) | Pendiente | dd-engine-v88: ja.c030_g36, wd; daño 40, cadencia 6.1, coste 570 | Literal extraído; arma no jugable | Catálogo; prueba jugable solo para armas parciales |
| Arma AUG MILONGA (c031_aug) | Pendiente | dd-engine-v88: ja.c031_aug, wd; daño 38, cadencia 7.65, coste 620 | Literal extraído; arma no jugable | Catálogo; prueba jugable solo para armas parciales |
| Arma PULSOS P-33 (c033_pulsos) | Pendiente | dd-engine-v88: ja.c033_pulsos, wd; daño 34, cadencia 7.28, coste 570 | Literal extraído; arma no jugable | Catálogo; prueba jugable solo para armas parciales |
| Arma FUSIL LÁSER (c034_laser) | Pendiente | dd-engine-v88: ja.c034_laser, wd; daño 32, cadencia 7.24, coste 550 | Literal extraído; arma no jugable | Catálogo; prueba jugable solo para armas parciales |
| Arma BULLPUP B-36 (c036_bullpup) | Pendiente | dd-engine-v88: ja.c036_bullpup, wd; daño 36, cadencia 7.27, coste 590 | Literal extraído; arma no jugable | Catálogo; prueba jugable solo para armas parciales |
| Arma MINIGUN GIRADISCOS (c038_minigun) | Pendiente | dd-engine-v88: ja.c038_minigun, wd; daño 20, cadencia 11.46, coste 670 | Literal extraído; arma no jugable | Catálogo; prueba jugable solo para armas parciales |
| Arma LMG NEÓN (c039_lmg_neon) | Pendiente | dd-engine-v88: ja.c039_lmg_neon, wd; daño 34, cadencia 7.89, coste 720 | Literal extraído; arma no jugable | Catálogo; prueba jugable solo para armas parciales |
| Arma PESADO INDUSTRIAL (c040_pesado) | Pendiente | dd-engine-v88: ja.c040_pesado, wd; daño 34, cadencia 7.57, coste 700 | Literal extraído; arma no jugable | Catálogo; prueba jugable solo para armas parciales |
| Arma LANZACOHETES FIESTA (c041_lanzacohetes) | Pendiente | dd-engine-v88: ja.c041_lanzacohetes, wd; daño 137, cadencia 0.95, coste 560 | Literal extraído; arma no jugable | Catálogo; prueba jugable solo para armas parciales |
| Arma LANZAGRANADAS 42 (c042_lanzagranadas) | Pendiente | dd-engine-v88: ja.c042_lanzagranadas, wd; daño 98, cadencia 1.68, coste 600 | Literal extraído; arma no jugable | Catálogo; prueba jugable solo para armas parciales |
| Arma BFG · BOLA FINAL GIGANTE (c044_bfg) | Pendiente | dd-engine-v88: ja.c044_bfg, wd; daño 195, cadencia 0.77, coste 590 | Literal extraído; arma no jugable | Catálogo; prueba jugable solo para armas parciales |
| Arma MORTERO DE CABINA (c045_mortero) | Pendiente | dd-engine-v88: ja.c045_mortero, wd; daño 134, cadencia 1.1, coste 580 | Literal extraído; arma no jugable | Catálogo; prueba jugable solo para armas parciales |
| Arma ROTATORIO R-46 (c046_rotatorio) | Pendiente | dd-engine-v88: ja.c046_rotatorio, wd; daño 20, cadencia 10.92, coste 660 | Literal extraído; arma no jugable | Catálogo; prueba jugable solo para armas parciales |
| Arma ARTILLERÍA PORTÁTIL (c048_artilleria) | Pendiente | dd-engine-v88: ja.c048_artilleria, wd; daño 173, cadencia 0.94, coste 600 | Literal extraído; arma no jugable | Catálogo; prueba jugable solo para armas parciales |
| Arma PLASMA CUTTER (c049_plasma_cutter) | Pendiente | dd-engine-v88: ja.c049_plasma_cutter, wd; daño 31, cadencia 3.55, coste 740 | Literal extraído; arma no jugable | Catálogo; prueba jugable solo para armas parciales |
| Arma RAYO CONTINUO (c050_rayo_continuo) | Pendiente | dd-engine-v88: ja.c050_rayo_continuo, wd; daño 15, cadencia 10.39, coste 550 | Literal extraído; arma no jugable | Catálogo; prueba jugable solo para armas parciales |
| Arma RAYO Tesla (c051_rayo_tesla) | Pendiente | dd-engine-v88: ja.c051_rayo_tesla, wd; daño 42, cadencia 4.76, coste 600 | Literal extraído; arma no jugable | Catálogo; prueba jugable solo para armas parciales |
| Arma CAÑÓN PLASMA (c052_canon_plasma) | Pendiente | dd-engine-v88: ja.c052_canon_plasma, wd; daño 62, cadencia 2.71, coste 560 | Literal extraído; arma no jugable | Catálogo; prueba jugable solo para armas parciales |
| Arma PARTÍCULAS LOCAS (c053_particulas) | Pendiente | dd-engine-v88: ja.c053_particulas, wd; daño 15, cadencia 9.83, coste 540 | Literal extraído; arma no jugable | Catálogo; prueba jugable solo para armas parciales |
| Arma HAZ DE ENERGÍA (c054_haz_de_energia) | Pendiente | dd-engine-v88: ja.c054_haz_de_energia, wd; daño 15, cadencia 9.89, coste 540 | Literal extraído; arma no jugable | Catálogo; prueba jugable solo para armas parciales |
| Arma RAYO EN CADENA (c055_rayo_cadenas) | Pendiente | dd-engine-v88: ja.c055_rayo_cadenas, wd; daño 43, cadencia 4.56, coste 600 | Literal extraído; arma no jugable | Catálogo; prueba jugable solo para armas parciales |
| Arma ORBE DE ENERGÍA (c056_orbe_energia) | Pendiente | dd-engine-v88: ja.c056_orbe_energia, wd; daño 57, cadencia 2.49, coste 540 | Literal extraído; arma no jugable | Catálogo; prueba jugable solo para armas parciales |
| Arma CAÑÓN SÓNICO (c058_canon_sonico) | Pendiente | dd-engine-v88: ja.c058_canon_sonico, wd; daño 22, cadencia 2.9, coste 660 | Literal extraído; arma no jugable | Catálogo; prueba jugable solo para armas parciales |
| Arma PISTOLA TÓXICA (c059_pistola_toxica) | Pendiente | dd-engine-v88: ja.c059_pistola_toxica, wd; daño 48, cadencia 3.32, coste 560 | Literal extraído; arma no jugable | Catálogo; prueba jugable solo para armas parciales |
| Arma LANZA ÁCIDO (c060_lanza_acido) | Pendiente | dd-engine-v88: ja.c060_lanza_acido, wd; daño 7, cadencia 11.18, coste 720 | Literal extraído; arma no jugable | Catálogo; prueba jugable solo para armas parciales |
| Arma FUEGO PRIMIGENIO (c061_fuego) | Pendiente | dd-engine-v88: ja.c061_fuego, wd; daño 43, cadencia 3.77, coste 560 | Literal extraído; arma no jugable | Catálogo; prueba jugable solo para armas parciales |
| Arma HIELO ETERNO (c062_hielo) | Pendiente | dd-engine-v88: ja.c062_hielo, wd; daño 45, cadencia 3.63, coste 560 | Literal extraído; arma no jugable | Catálogo; prueba jugable solo para armas parciales |
| Arma ELÉCTRICA PURA (c063_electrica) | Pendiente | dd-engine-v88: ja.c063_electrica, wd; daño 45, cadencia 3.64, coste 560 | Literal extraído; arma no jugable | Catálogo; prueba jugable solo para armas parciales |
| Arma VENENO REAL (c064_veneno) | Pendiente | dd-engine-v88: ja.c064_veneno, wd; daño 46, cadencia 3.84, coste 570 | Literal extraído; arma no jugable | Catálogo; prueba jugable solo para armas parciales |
| Arma NUBE TÓXICA (c065_nube_toxica) | Pendiente | dd-engine-v88: ja.c065_nube_toxica, wd; daño 7, cadencia 10.95, coste 720 | Literal extraído; arma no jugable | Catálogo; prueba jugable solo para armas parciales |
| Arma METEORITOS (c066_meteoritos) | Pendiente | dd-engine-v88: ja.c066_meteoritos, wd; daño 46, cadencia 3.67, coste 570 | Literal extraído; arma no jugable | Catálogo; prueba jugable solo para armas parciales |
| Arma CONGELACIÓN TOTAL (c067_congelacios) | Pendiente | dd-engine-v88: ja.c067_congelacios, wd; daño 46, cadencia 3.79, coste 570 | Literal extraído; arma no jugable | Catálogo; prueba jugable solo para armas parciales |
| Arma RELÁMPAGOS (c068_relampagos) | Pendiente | dd-engine-v88: ja.c068_relampagos, wd; daño 43, cadencia 3.9, coste 560 | Literal extraído; arma no jugable | Catálogo; prueba jugable solo para armas parciales |
| Arma TORMENTA DISCO (c069_tormenta) | Pendiente | dd-engine-v88: ja.c069_tormenta, wd; daño 46, cadencia 3.63, coste 560 | Literal extraído; arma no jugable | Catálogo; prueba jugable solo para armas parciales |
| Arma ARENA DEL TIEMPO (c070_arena) | Pendiente | dd-engine-v88: ja.c070_arena, wd; daño 44, cadencia 3.93, coste 570 | Literal extraído; arma no jugable | Catálogo; prueba jugable solo para armas parciales |
| Arma GRAVEDAD CERO (c071_gravedad) | Pendiente | dd-engine-v88: ja.c071_gravedad, wd; daño 43, cadencia 3.73, coste 560 | Literal extraído; arma no jugable | Catálogo; prueba jugable solo para armas parciales |
| Arma VACÍO ABSOLUTO (c072_vacio) | Pendiente | dd-engine-v88: ja.c072_vacio, wd; daño 42, cadencia 3.96, coste 560 | Literal extraído; arma no jugable | Catálogo; prueba jugable solo para armas parciales |
| Arma GRAVITY GUN (c073_gravity_gun) | Pendiente | dd-engine-v88: ja.c073_gravity_gun, wd; daño 50, cadencia 2.75, coste 570 | Literal extraído; arma no jugable | Catálogo; prueba jugable solo para armas parciales |
| Arma PORTAL GUN (c074_portal_gun) | Pendiente | dd-engine-v88: ja.c074_portal_gun, wd; daño 48, cadencia 3.33, coste 600 | Literal extraído; arma no jugable | Catálogo; prueba jugable solo para armas parciales |
| Arma DRON DE COMBATE (c075_dron) | Pendiente | dd-engine-v88: ja.c075_dron, wd; daño 32, cadencia 5.03, coste 600 | Literal extraído; arma no jugable | Catálogo; prueba jugable solo para armas parciales |
| Arma TORRETA DE MANO (c076_torreta) | Pendiente | dd-engine-v88: ja.c076_torreta, wd; daño 29, cadencia 7.19, coste 650 | Literal extraído; arma no jugable | Catálogo; prueba jugable solo para armas parciales |
| Arma SATÉLITES BPM (c077_satelites) | Pendiente | dd-engine-v88: ja.c077_satelites, wd; daño 27, cadencia 4.47, coste 690 | Literal extraído; arma no jugable | Catálogo; prueba jugable solo para armas parciales |
| Arma MINA BAILARINA (c078_mina) | Pendiente | dd-engine-v88: ja.c078_mina, wd; daño 86, cadencia 1.69, coste 580 | Literal extraído; arma no jugable | Catálogo; prueba jugable solo para armas parciales |
| Arma TRAMPA LÁSER (c079_trampa_laser) | Pendiente | dd-engine-v88: ja.c079_trampa_laser, wd; daño 33, cadencia 5.52, coste 620 | Literal extraído; arma no jugable | Catálogo; prueba jugable solo para armas parciales |
| Arma ANCLA ESPECTRAL DEV (c080_ancla) | Pendiente | dd-engine-v88: ja.c080_ancla, wd; daño 69, cadencia 2.65, coste 620 | Literal extraído; arma no jugable | Catálogo; prueba jugable solo para armas parciales |
| Arma TELETRANSPORTADOR (c081_teletransportador) | Pendiente | dd-engine-v88: ja.c081_teletransportador, wd; daño 49, cadencia 3.36, coste 600 | Literal extraído; arma no jugable | Catálogo; prueba jugable solo para armas parciales |
| Arma GENERADOR DE PAREDES (c082_generador_de_paredes) | Pendiente | dd-engine-v88: ja.c082_generador_de_paredes, wd; daño 30, cadencia 4.27, coste 700 | Literal extraído; arma no jugable | Catálogo; prueba jugable solo para armas parciales |
| Arma CLONADOR DUAL (c083_clonador) | Pendiente | dd-engine-v88: ja.c083_clonador, wd; daño 23, cadencia 4.81, coste 660 | Literal extraído; arma no jugable | Catálogo; prueba jugable solo para armas parciales |
| Arma ORBES ORBITALES (c084_orbes_orbitales) | Pendiente | dd-engine-v88: ja.c084_orbes_orbitales, wd; daño 25, cadencia 4.21, coste 650 | Literal extraído; arma no jugable | Catálogo; prueba jugable solo para armas parciales |
| Arma ESPADA LÁSER (c085_espada_laser) | Pendiente | dd-engine-v88: ja.c085_espada_laser, wd; daño 101, cadencia 2.45, coste 490 | Literal extraído; arma no jugable | Catálogo; prueba jugable solo para armas parciales |
| Arma KATANA DEL AMANECER (c086_katana) | Pendiente | dd-engine-v88: ja.c086_katana, wd; daño 77, cadencia 3.12, coste 480 | Literal extraído; arma no jugable | Catálogo; prueba jugable solo para armas parciales |
| Arma HACHA DE CONCIERTO (c087_hacha) | Pendiente | dd-engine-v88: ja.c087_hacha, wd; daño 120, cadencia 1.86, coste 470 | Literal extraído; arma no jugable | Catálogo; prueba jugable solo para armas parciales |
| Arma MARTILLO DEL BAJO (c088_martillo) | Pendiente | dd-engine-v88: ja.c088_martillo, wd; daño 156, cadencia 1.53, coste 480 | Literal extraído; arma no jugable | Catálogo; prueba jugable solo para armas parciales |
| Arma GUADAÑA VIOLETA (c089_guadana) | Pendiente | dd-engine-v88: ja.c089_guadana, wd; daño 117, cadencia 1.91, coste 470 | Literal extraído; arma no jugable | Catálogo; prueba jugable solo para armas parciales |
| Arma MANOPLAS DE NEÓN (c090_manoplas) | Pendiente | dd-engine-v88: ja.c090_manoplas, wd; daño 51, cadencia 4.12, coste 450 | Literal extraído; arma no jugable | Catálogo; prueba jugable solo para armas parciales |
| Arma BATE CON CLAVOS (c091_bate) | Pendiente | dd-engine-v88: ja.c091_bate, wd; daño 83, cadencia 2.59, coste 460 | Literal extraído; arma no jugable | Catálogo; prueba jugable solo para armas parciales |
| Arma SIERRA CIRCULAR (c092_sierra_circular) | Pendiente | dd-engine-v88: ja.c092_sierra_circular, wd; daño 36, cadencia 5.4, coste 430 | Literal extraído; arma no jugable | Catálogo; prueba jugable solo para armas parciales |
| Arma CADENA DEL OLVIDO (c093_cadena) | Pendiente | dd-engine-v88: ja.c093_cadena, wd; daño 70, cadencia 2.73, coste 430 | Literal extraído; arma no jugable | Catálogo; prueba jugable solo para armas parciales |
| Arma LANZA DEL DJ (c094_lanza) | Pendiente | dd-engine-v88: ja.c094_lanza, wd; daño 111, cadencia 2.22, coste 490 | Literal extraído; arma no jugable | Catálogo; prueba jugable solo para armas parciales |
| Arma CUCHILLO SOMBRÍO (c095_cuchillo) | Pendiente | dd-engine-v88: ja.c095_cuchillo, wd; daño 56, cadencia 3.72, coste 450 | Literal extraído; arma no jugable | Catálogo; prueba jugable solo para armas parciales |
| Arma ALABARDA REAL (c096_alabarda) | Pendiente | dd-engine-v88: ja.c096_alabarda, wd; daño 118, cadencia 1.74, coste 450 | Literal extraído; arma no jugable | Catálogo; prueba jugable solo para armas parciales |
| Arma THUNDERGUN (c098_thundergun) | Pendiente | dd-engine-v88: ja.c098_thundergun, wd; daño 194, cadencia 0.84, coste 700 | Literal extraído; arma no jugable | Catálogo; prueba jugable solo para armas parciales |
| Arma WUNDERWAFFE DG·DISCO (c099_wunderwaffe) | Pendiente | dd-engine-v88: ja.c099_wunderwaffe, wd; daño 40, cadencia 4.57, coste 720 | Literal extraído; arma no jugable | Catálogo; prueba jugable solo para armas parciales |
| Arma WINTER'S HOWL (c100_winter_u2019s_howl) | Pendiente | dd-engine-v88: ja.c100_winter_u2019s_howl, wd; daño 57, cadencia 2.57, coste 680 | Literal extraído; arma no jugable | Catálogo; prueba jugable solo para armas parciales |
| Arma WAVE GUN (c101_wave_gun) | Pendiente | dd-engine-v88: ja.c101_wave_gun, wd; daño 22, cadencia 2.98, coste 810 | Literal extraído; arma no jugable | Catálogo; prueba jugable solo para armas parciales |
| Arma BASTÓN DE FUEGO (c102_baston_de_fuego) | Pendiente | dd-engine-v88: ja.c102_baston_de_fuego, wd; daño 66, cadencia 2.65, coste 710 | Literal extraído; arma no jugable | Catálogo; prueba jugable solo para armas parciales |
| Arma BASTÓN DE HIELO (c103_baston_de_hielo) | Pendiente | dd-engine-v88: ja.c103_baston_de_hielo, wd; daño 63, cadencia 2.71, coste 710 | Literal extraído; arma no jugable | Catálogo; prueba jugable solo para armas parciales |
| Arma BASTÓN DE RAYO (c104_baston_de_rayo) | Pendiente | dd-engine-v88: ja.c104_baston_de_rayo, wd; daño 68, cadencia 2.72, coste 720 | Literal extraído; arma no jugable | Catálogo; prueba jugable solo para armas parciales |
| Arma BASTÓN DE VIENTO (c105_baston_de_viento) | Pendiente | dd-engine-v88: ja.c105_baston_de_viento, wd; daño 65, cadencia 2.68, coste 710 | Literal extraído; arma no jugable | Catálogo; prueba jugable solo para armas parciales |
| Arma ARCO ANCESTRAL (c106_arco_ancestral) | Pendiente | dd-engine-v88: ja.c106_arco_ancestral, wd; daño 85, cadencia 1.68, coste 680 | Literal extraído; arma no jugable | Catálogo; prueba jugable solo para armas parciales |
| Arma ARCO DEL LOBO (c107_arco_del_lobo) | Pendiente | dd-engine-v88: ja.c107_arco_del_lobo, wd; daño 91, cadencia 1.73, coste 690 | Literal extraído; arma no jugable | Catálogo; prueba jugable solo para armas parciales |
| Arma ARCO DE FUEGO (c108_arco_de_fuego) | Pendiente | dd-engine-v88: ja.c108_arco_de_fuego, wd; daño 85, cadencia 1.78, coste 690 | Literal extraído; arma no jugable | Catálogo; prueba jugable solo para armas parciales |
| Arma ARCO DEL VACÍO (c109_arco_del_vacio) | Pendiente | dd-engine-v88: ja.c109_arco_del_vacio, wd; daño 94, cadencia 1.74, coste 700 | Literal extraído; arma no jugable | Catálogo; prueba jugable solo para armas parciales |
| Arma ARCO DE TORMENTA (c110_arco_de_tormenta) | Pendiente | dd-engine-v88: ja.c110_arco_de_tormenta, wd; daño 94, cadencia 1.76, coste 700 | Literal extraído; arma no jugable | Catálogo; prueba jugable solo para armas parciales |
| Arma DEVORACAOS (c111_devoracaos) | Pendiente | dd-engine-v88: ja.c111_devoracaos, wd; daño 157, cadencia 1.49, coste 780 | Literal extraído; arma no jugable | Catálogo; prueba jugable solo para armas parciales |
| Arma HARVESTER (c112_harvester) | Pendiente | dd-engine-v88: ja.c112_harvester, wd; daño 106, cadencia 2.07, coste 760 | Literal extraído; arma no jugable | Catálogo; prueba jugable solo para armas parciales |
| Arma ESPADA DE ENERGÍA (c113_espada_de_energia) | Pendiente | dd-engine-v88: ja.c113_espada_de_energia, wd; daño 94, cadencia 2.35, coste 760 | Literal extraído; arma no jugable | Catálogo; prueba jugable solo para armas parciales |
| Arma ESPADA DEL CAOS (c114_espada_caos) | Pendiente | dd-engine-v88: ja.c114_espada_caos, wd; daño 175, cadencia 1.59, coste 830 | Literal extraído; arma no jugable | Catálogo; prueba jugable solo para armas parciales |
| Arma LANZA ESPECTRAL (c115_lanza_espectral) | Pendiente | dd-engine-v88: ja.c115_lanza_espectral, wd; daño 109, cadencia 2.25, coste 790 | Literal extraído; arma no jugable | Catálogo; prueba jugable solo para armas parciales |
| Arma ORBE DEL ABISMO (c116_orbe_del_abismo) | Pendiente | dd-engine-v88: ja.c116_orbe_del_abismo, wd; daño 68, cadencia 2.29, coste 690 | Literal extraído; arma no jugable | Catálogo; prueba jugable solo para armas parciales |
| Arma BOMBA FLOTANTE (c117_bomba_flotante) | Pendiente | dd-engine-v88: ja.c117_bomba_flotante, wd; daño 122, cadencia 1.17, coste 680 | Literal extraído; arma no jugable | Catálogo; prueba jugable solo para armas parciales |
| Arma SUMMON INFERNAL (c118_summon_infernal) | Pendiente | dd-engine-v88: ja.c118_summon_infernal, wd; daño 59, cadencia 2.78, coste 700 | Literal extraído; arma no jugable | Catálogo; prueba jugable solo para armas parciales |
| Arma DRAGÓN ESPIRITUAL (c119_dragon_espiritual) | Pendiente | dd-engine-v88: ja.c119_dragon_espiritual, wd; daño 160, cadencia 1.08, coste 710 | Literal extraído; arma no jugable | Catálogo; prueba jugable solo para armas parciales |
| Arma EL DIRECTOR (c120_director) | Pendiente | dd-engine-v88: ja.c120_director, wd; daño 92, cadencia 2.6, coste 780 | Literal extraído; arma no jugable | Catálogo; prueba jugable solo para armas parciales |
| Pasivo AGUJA DE VINILO (needle) | Pendiente | dd-engine-v88: ho.needle, mo | Datos extraídos, efecto no integrado | Catálogo y/o código; no implica validación funcional |
| Pasivo FILTRO DE BAJOS (lowpass) | Pendiente | dd-engine-v88: ho.lowpass, mo | Datos extraídos, efecto no integrado | Catálogo y/o código; no implica validación funcional |
| Pasivo IMÁN DE CABINA (magnet) | Pendiente | dd-engine-v88: ho.magnet, mo | Datos extraídos, efecto no integrado | Catálogo y/o código; no implica validación funcional |
| Pasivo SELLO DEL DJ (pact) | Pendiente | dd-engine-v88: ho.pact, mo | Datos extraídos, efecto no integrado | Catálogo y/o código; no implica validación funcional |
| Pasivo VINILO RETROVISOR (echo) | Pendiente | dd-engine-v88: ho.echo, mo | Datos extraídos, efecto no integrado | Catálogo y/o código; no implica validación funcional |
| Pasivo BOBINA INFERNAL (coil) | Pendiente | dd-engine-v88: ho.coil, mo | Datos extraídos, efecto no integrado | Catálogo y/o código; no implica validación funcional |
| Pasivo PRISMA DE HUMO (prism) | Pendiente | dd-engine-v88: ho.prism, mo | Datos extraídos, efecto no integrado | Catálogo y/o código; no implica validación funcional |
| Pasivo METRÓNOMO NEGRO (tempo) | Pendiente | dd-engine-v88: ho.tempo, mo | Datos extraídos, efecto no integrado | Catálogo y/o código; no implica validación funcional |
| Sinergia ECO FRÍO (coldEcho) | Pendiente | dd-engine-v88: go.coldEcho, mo | Datos extraídos, efecto no integrado | Catálogo y/o código; no implica validación funcional |
| Sinergia CIRCUITO PRISMÁTICO (prismCircuit) | Pendiente | dd-engine-v88: go.prismCircuit, mo | Datos extraídos, efecto no integrado | Catálogo y/o código; no implica validación funcional |
| Sinergia AGUJA VOLTAICA (voltNeedle) | Pendiente | dd-engine-v88: go.voltNeedle, mo | Datos extraídos, efecto no integrado | Catálogo y/o código; no implica validación funcional |
| Sinergia RITMO DE CRISTAL (crystalTempo) | Pendiente | dd-engine-v88: go.crystalTempo, mo | Datos extraídos, efecto no integrado | Catálogo y/o código; no implica validación funcional |
| Logro Verdugo de la pista: primer jefe derrotado (first_boss) | Pendiente | dd-engine-v88: Dl, Nl | Datos extraídos; desbloqueo original no integrado | Catálogo y/o código; no implica validación funcional |
| Logro Superviviente: ronda 10 alcanzada (round10) | Pendiente | dd-engine-v88: Dl, Nl | Datos extraídos; desbloqueo original no integrado | Catálogo y/o código; no implica validación funcional |
| Logro Reggaetón infernal: combo x5 alcanzado (combo5) | Pendiente | dd-engine-v88: Dl, Nl | Datos extraídos; desbloqueo original no integrado | Catálogo y/o código; no implica validación funcional |
| Logro Masacre disco: 50 kills en una partida (kills50) | Pendiente | dd-engine-v88: Dl, Nl | Datos extraídos; desbloqueo original no integrado | Catálogo y/o código; no implica validación funcional |
| Logro Set impecable: ronda superada sin recibir daño (perfect) | Pendiente | dd-engine-v88: Dl, Nl | Datos extraídos; desbloqueo original no integrado | Catálogo y/o código; no implica validación funcional |
| Logro Leyenda de la pista: ronda 20 alcanzada (round20) | Pendiente | dd-engine-v88: Dl, Nl | Datos extraídos; desbloqueo original no integrado | Catálogo y/o código; no implica validación funcional |
| Modificador PISTA ACELERADA (accelerated) | Pendiente | dd-engine-v88: Ji, pu | Datos extraídos; activación y efectos no integrados | Catálogo y/o código; no implica validación funcional |
| Modificador SANGRE EN LA PISTA (blood) | Pendiente | dd-engine-v88: Ji, pu | Datos extraídos; activación y efectos no integrados | Catálogo y/o código; no implica validación funcional |
| Modificador FIESTA DE TANQUES (tank-party) | Pendiente | dd-engine-v88: Ji, pu | Datos extraídos; activación y efectos no integrados | Catálogo y/o código; no implica validación funcional |
| Modificador FRENESÍ (frenzy) | Pendiente | dd-engine-v88: Ji, pu | Datos extraídos; activación y efectos no integrados | Catálogo y/o código; no implica validación funcional |
| Modificador CAZA DE SPRINTERS (sprinters) | Pendiente | dd-engine-v88: Ji, pu | Datos extraídos; activación y efectos no integrados | Catálogo y/o código; no implica validación funcional |
| Modificador CLUB DE ÉLITE (elite-club) | Pendiente | dd-engine-v88: Ji, pu | Datos extraídos; activación y efectos no integrados | Catálogo y/o código; no implica validación funcional |
| Modificador PISTA CALIENTE (hot-floor) | Pendiente | dd-engine-v88: Ji, pu | Datos extraídos; activación y efectos no integrados | Catálogo y/o código; no implica validación funcional |
| Modificador PISTA PEGAJOSA (sticky-floor) | Pendiente | dd-engine-v88: Ji, pu | Datos extraídos; activación y efectos no integrados | Catálogo y/o código; no implica validación funcional |
| Objeto damageUp | Pendiente | dd-engine-v88: mu.damageUp, yu, xu | Datos extraídos, efecto no integrado | Catálogo y/o código; no implica validación funcional |
| Objeto fireUp | Pendiente | dd-engine-v88: mu.fireUp, yu, xu | Datos extraídos, efecto no integrado | Catálogo y/o código; no implica validación funcional |
| Objeto speedUp | Pendiente | dd-engine-v88: mu.speedUp, yu, xu | Datos extraídos, efecto no integrado | Catálogo y/o código; no implica validación funcional |
| Objeto heart | Parcial | dd-engine-v88: mu.heart, yu, xu | Recogida y persistencia adaptadas; faltan reglas de desbordamiento | Catálogo y/o código; no implica validación funcional |
| Objeto turret | Pendiente | dd-engine-v88: mu.turret, yu, xu | Datos extraídos, efecto no integrado | Catálogo y/o código; no implica validación funcional |
| Objeto companion | Pendiente | dd-engine-v88: mu.companion, yu, xu | Datos extraídos, efecto no integrado | Catálogo y/o código; no implica validación funcional |
| Objeto mutation | Pendiente | dd-engine-v88: mu.mutation, yu, xu | Datos extraídos, efecto no integrado | Catálogo y/o código; no implica validación funcional |
| Objeto credits | Parcial | dd-engine-v88: mu.credits, yu, xu | Recogida y persistencia adaptadas; faltan reglas de desbordamiento | Catálogo y/o código; no implica validación funcional |
| Objeto bomb | Pendiente | dd-engine-v88: mu.bomb, yu, xu | Datos extraídos, efecto no integrado | Catálogo y/o código; no implica validación funcional |
| Objeto boost | Pendiente | dd-engine-v88: mu.boost, yu, xu | Datos extraídos, efecto no integrado | Catálogo y/o código; no implica validación funcional |
| Objeto shield | Pendiente | dd-engine-v88: mu.shield, yu, xu | Datos extraídos, efecto no integrado | Catálogo y/o código; no implica validación funcional |
| Navegación enemiga | Adaptado | dd-engine-v88: qd, Gd, rc, nc, Fd | Waypoints parciales sobre colisiones modulares | Catálogo y/o código; no implica validación funcional |
| Sistema de daño | Parcial | dd-engine-v88: wp, wd, lu, wa/Ia | Escalas y reglas del motor incompletas | Catálogo y/o código; no implica validación funcional |
| Catálogo/tienda | Parcial | dd-engine-v88: ja, Dg, Jh, Xh | Dos ofertas fijas, stock y dos armas | Catálogo y/o código; no implica validación funcional |
| Escudo | Parcial | dd-engine-v88: wp, xu | Absorción parcial y guardado | Catálogo y/o código; no implica validación funcional |
| HUB y residentes | Parcial | dd-engine-v88: buildHubSpace, NARR_* | Grieta, dos líneas y retorno adaptado | Catálogo y/o código; no implica validación funcional |
| Eventos y secretos | Pendiente | dd-engine-v88: Xt, $o, NARR_*, Dl | Faltan condiciones y efectos | Catálogo y/o código; no implica validación funcional |
| Apertura y descenso | Parcial | dd-engine-v88: dd-opening-24 | Código conectado con puente de audio y flujo adaptado | Catálogo y/o código; no implica validación funcional |
| Cinemáticas narrativas | Pendiente | dd-engine-v88: dd-cine-24, CINE_SCENES | Sin conexión modular | Catálogo y/o código; no implica validación funcional |
| Audio | Parcial | dd-engine-v88: dd-cover-audio-24, di, Bi, Fi, Qi, Ti, Ai, Mi, xi | Secuenciador fuente con conductor adaptado; xi parcial, falta mezcla Xl completa y escucha física | Catálogo y/o código; no implica validación funcional |
| Victoria, derrota, guardado | Adaptado | dd-engine-v88: wp, Ep, na, returnToHubFromMilestone | Guardado modular independiente; paridad pendiente | Catálogo y/o código; no implica validación funcional |

## Comparación de escenas y campaña de esta fase (47f81dd)

- Capturas reproducibles de menú y entrada al HUB: `evidence/escenas/repro-47f81dd/`, `tools/compare-scenes.mjs`. Ambas ventanas usan 1280×800 y contextos limpios; el original entra directamente al Refugio, el modular inicia partida y omite su intro. No son imágenes temporalmente sincronizadas ni pruebas de combate.
- Menú: se corrigió la ilustración final (índice 636, no el antiguo fondo 88) y el logotipo. Continúan diferencias de encuadre a pantalla completa, tamaño/estilo/orden y número de opciones; las funciones de personalización, progresión, extras y sus transiciones no están reconstruidas.
- HUB: antes se mostraba solo una pequeña zona vacía. Se amplió la cámara y se incorporaron medallón, escudo y cabina originales. Persisten suelo, iluminación, mobiliario, objetos de estaciones, etiquetas, HUD, minimapa, escala de los personajes, posición de entrada y disposición; la cámara modular no es una reproducción completa de la original. No se han validado transiciones, colisiones y profundidad de todos los elementos visuales de la escena original.
- Marcha: el selector modular avanza cuatro imágenes con tasa y orden hacia atrás basados en la fuente. Es una adaptación de imágenes completas; faltan torso/piernas compuestos, sectores de mira, armas, mezcla de estado, dimensiones y anclajes exactos, esquiva, daño y muerte. El Refugio original usa además otra selección de atuendo. Los cuatro índices del selector modular se observaron con D en el HUB; no se comprobó por separado la visibilidad de cada imagen.
- Campaña con entradas reales `evidence/escenas/campana-139e72a.log`: ANDÉN vencido, compra, retorno al HUB y recarga, sin escribir estado de juego; no es una campaña completa y usó código anterior al zoom/decoración HUB de `2127aed`. No se observó hueco en esta prueba. Las victorias/derrotas de fases anteriores se conservan sin reinterpretar.
- Quedan pendientes comparaciones equivalentes de inicio de campaña, enemigos, diez residentes y sus ataques/estados, huecos, fases, daño, derrota, victoria, menús y transiciones. No se ha demostrado paridad de escenas.
- Campaña completa posterior, código `2127aed`: `evidence/escenas/campana-2127aed.log` terminó con código 0, diez residentes, victoria modular y guardado de victoria tras recarga. Es un bot con teclado/ratón en Chromium headless, sin escritura de estado de juego; no valida tacto físico ni fidelidad al original. No se observó ningún hueco en esta ejecución. Hay diez capturas naturales en `residentes-2127aed/`; la de TRAIDOR corta parte superior del personaje y no sirve para validar su silueta completa, la de NÚCLEO sí muestra al residente completo. Estas no tienen contraparte original equivalente.

## Fase de mundo: evidencia y límites (391c780)

| Ámbito | Recuperado y comprobado | Pendiente o diferencia |
|---|---|---|
| Menú | Portada 636 a pantalla completa, Barlow local, seis rótulos y navegación por teclado; regresión escritorio y móvil sin errores de consola en `fase-mundo/menu-2996f9f.log`. | Personalizar, Progresión, Extras y Salir están deshabilitados; Opciones solo enfoca audio. Composición, luz, tipografía, transiciones y estados no son aún equivalentes. |
| Refugio | Suelo procedural fuente, muebles, huellas de colisión, orden de profundidad, decoración y actores aproximados; capturas en `fase-mundo/escenas-2996f9f/`. | Persisten diferencias visibles de iluminación, cámara, posiciones, escala, estaciones, HUD, comportamiento y animación. No se han cotejado todas las interacciones. |
| Marcha | Orden 0–3 y retroceso basados en fuente; reloj por desplazamiento efectivo y detención contra pared. El selector recorrió 0–3 con teclado, y existen pruebas unitarias. | Selector observado no garantiza visibilidad de cada cuadro ni fidelidad de anclajes; faltan torso/piernas, arma, mira, esquiva y estados originales. |
| Huecos | En campañas completas con controles de bot y sin escritura de estado se observaron generación, aviso, activación, salida, retirada y choque: `campana-huecos.log`, `campana-b0eba4a.log`, `campana-ce0af20.log`, `campana-2996f9f-2.log` y `campana-31dfd7d.log`, todas con salida 0 y victoria persistente. | No demuestra todas las rutas ni comportamiento de proyectiles. Regla IRA y director aún parciales; protección de conectividad es adaptación. El recorrido fallido `campana-2996f9f.log` se conserva. |
| Enemigos y proyectiles en huecos | En `31dfd7d`, 667 fotogramas muestreados con hueco activo; 91 con algún centro enemigo dentro de su rectángulo envolvente, cero con centros de proyectiles aliados u hostiles. | Es conteo geométrico de solo lectura, no prueba de trayectoria, caída o colisión de entidades; cero observaciones no demuestra comportamiento. En `2996f9f-2` fueron 521/0/0/0. |
| Campaña y residentes | `31dfd7d` completa los diez círculos, persiste victoria tras recarga y deja diez capturas naturales en `residentes-31dfd7d/`. TRAIDOR se ve completo en la captura inspeccionada. | Chromium headless con bot, no tacto ni audio físico; capturas sin contrapartes originales equivalentes ni cobertura completa de ataques, daño, fases y transiciones. |
| Comparaciones | `tools/compare-scenes.mjs`, `tools/compare-entry.mjs` y `tools/menu-regression.mjs`, con capturas y logs de `fase-mundo/`; smoke escritorio/móvil `smoke-31dfd7d.log`. | Menú y entrada Refugio se obtienen por rutas distintas y sin sincronización temporal; entrada de campaña tampoco es una situación equivalente. El smoke utiliza simulación donde señala. No hay comparaciones completas de combate/huecos, especiales, derrota, victoria o transiciones. |

En `campana-31dfd7d.log`, GAP-1 apareció en (290,770), con aviso configurado de 2,2 s y vida de 11,49 s; la traza registra aviso, activo, salida y desaparición. El choque medido sin sólido delante fue contra GAP-2, no GAP-1. El bot terminó el sondeo con dos vidas y venció después; no se escribió estado. Se ejecutaron campañas solapadas. La prueba fallida anterior terminó en derrota durante el sondeo y salida 1; no se reinterpretó como victoria.

## Fase combate, escenario y escenas

La matriz de escenas, auditoría individual de diez residentes, fuentes y límites se mantienen en [`evidence/escenas/FASE_COMBATE.md`](evidence/escenas/FASE_COMBATE.md). Las dos campañas fijadas `982b560` terminaron sin campaña completa: una por ciclo no observado y otra por derrota posterior al ciclo. Campañas históricas completas con huecos y persistencia siguen siendo evidencia de sus builds, no de la build nueva. Ataque de jefe con hueco activo se comprobó solo mediante prueba controlada. Las comparaciones de combate y ataque no están sincronizadas ni tienen semilla o sala idéntica. No hay paridad.

Las dos campañas de trabajo `f69b99a` terminaron también en derrota en r2 después de observar ciclo y choque. No hay victoria completa validada para esta revisión.

## Validación de escenario y residentes

Véase [`evidence/escenas/FASE_VALIDACION.md`](evidence/escenas/FASE_VALIDACION.md) para cronología de cada transición, matriz de interacción controlada/natural, campañas y estados por residente. `fe4063a-2` completó diez residentes y persistió victoria, **sin huecos observados**; `fe4063a-1` observó ciclo/choque en GAP-1 pero falló al salir tras CAJERO por causa no determinada. No combinar ambas ejecuciones como si una sola hubiera demostrado todos los requisitos.

`776f8db-1` observó también entrada posterior del jugador en la huella recuperada mediante teclas, pero murió durante la comprobación; no completó la campaña.

Actualización `776f8db`: `campana-776f8db-2.log` completó en la misma ejecución un ciclo generado naturalmente, choque con controles dirigidos, diez residentes y persistencia tras recarga; salida 0. `campana-776f8db-3.log` también completó la campaña, pero no observó huecos. Las repeticiones `776f8db-4` y `776f8db-5` también completaron ciclo natural, choque dirigido y victoria persistente; en total son tres campañas completas con ciclo, con sondeo dirigido. Véase la cronología y límites en `evidence/escenas/FASE_VALIDACION.md`.
