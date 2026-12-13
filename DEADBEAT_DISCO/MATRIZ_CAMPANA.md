# Matriz de contenido y paridad de campaña

Inspección del HTML suministrado `../index.html` (SHA-256 en `data/source-catalog.json`) y de las ramas locales/remotas disponibles: el único origen remoto publicado es `main` en `22d4708`. No se presume que el índice siguiente agote todos los secretos, condiciones o recursos. **Recuperado** significa dato o código extraído; **integrado** no significa que las reglas completas estén portadas. Fuentes principales: `dd-engine-v88`, `dd-world-24`, `dd-cine-24`, `dd-opening-24` y `dd-cover-audio-24`. La build intacta permanece en `/legacy`.

| Área | Recuperado del original | Estado de integración modular | Pendiente / diferencia |
|---|---|---|---|
| Círculos, niveles y salas | `sa` define nueve círculos de 11 niveles y el núcleo de nivel 100; `Co` contiene 100 descriptores distintos. `Zl` define 10 temas musicales. | 100 descriptores y generador de grafo v8.6; nueve plantas de 11 salas más tienda y un núcleo de una sala; datos de círculo/tema asociados a cada sala. | No es una reproducción completa de las reglas por sala, decorado, encuentros, eventos ni orden operativo del original; la tienda y el grafo no equivalen a 100 niveles adicionales. |
| Residentes / jefes | `Ye`, `We`, `ei`, `ai` y `Ao`: diez residentes, tres variantes base y cinco patrones de ataque con sus parámetros. | Metadatos de residente asociados a la cámara; un perseguidor genérico, expresamente marcado como **combate adaptado**, por cada cámara. | No están implementados sus patrones, escudos, esbirros, zonas, fases, animaciones, reglas propias o núcleo original. El mismo comportamiento genérico no representa esos combates. |
| Enemigos | `iu`/`eu`: dancer, sprinter, tank y speaker; variantes élite y mini, director y refuerzos. | Sprinter y tank parciales, navegación aproximada y perseguidor genérico. | Dancer/speaker originales, élites, mini, coordinación por sectores, director, proyectiles y variantes. |
| HUB / personajes | `buildHubSpace`, diálogos y conversaciones `NARR_*`, estaciones, grieta y baliza de extracción. | Espacio octogonal, seis estaciones representadas, líneas de DJ/barman, grieta y retorno simplificado con desbloqueo. | Conversaciones, selector, arsenal, arcade, sellos, decoración, invasión, baliza y retorno originales. |
| Armas | `ja`: 121 definiciones; `Dg` usa tres ofertas determinadas por semilla y precio por planta. | M1911, MP-40 y Olympia; dos ofertas fijas, sustitución, stock y guardado. | 118 armas sin comportamiento integrado, surtido original, propiedades y efectos específicos. |
| Pasivos / sinergias | `ho`: 8 pasivos; `go`: 4 sinergias. | Datos recuperados, no adquiribles ni activos. | Elección de botín, condiciones, límites, efectos y sinergias. |
| Objetos y economía | `mu` identifica 11 pickups; `yu`/`xu` y `Ep` definen botín, recogida y pagos. | Pago de 18 por enemigo normal, 130 por jefe y cámara adaptada; créditos y corazón al derrotar un jefe, con escudo parcial y guardado. | Companion de jefe, botín aleatorio, 9 pickups, overdrive, reglas de moneda, botín de sala/élite, interfaz, metaprogreso y economía completa. Posición y representación de los dos objetos son adaptadas. |
| Eventos, secretos, desbloqueos | Rutas de élite, cofres, secretos y narrativa existen en la fuente; `Dl` contiene logros, y `NARR_*` contiene lógica narrativa. | Progreso simplificado: vencer al jefe genérico permite volver al HUB y bajar a la siguiente planta. | Eventos, pactos, rutas, secretos, logros, condiciones específicas, requisitos y desbloqueos originales; no se afirma haber enumerado todos. |
| Música / efectos | Sintetizador de portada, tonos y temas/ritmos por círculo. | Portada y tonos de disparo/compra/daño, activación y volumen. | Mezcla, música generativa por círculo, voces y demás efectos; no hay escucha física verificada. |
| Cinemáticas | Introducción y descenso de `dd-opening-24`, código `dd-cine-24` y `CINE_SCENES` del motor. | Introducción y descenso recuperados con puente modular y salto. | Cinemáticas narrativas, residentes y resto de transiciones; no se han visto enteras en tiempo real. |
| Victoria / derrota / guardado | Condiciones de daño `wp`, cámara y retorno `canReturnToHubNow`/`returnToHubFromMilestone`, persistencia original. | Derrota, reinicio, retorno y victoria del núcleo **adaptados**, guardado modular independiente. | Mecánicas originales de final, baliza y guardados originales; no son intercambiables. |

## Identidad específica de cada cámara en la fuente

Los patrones que siguen son **datos originales no implementados**, no resultados de combate verificados. Se listan para impedir confundir el jefe genérico con el residente correspondiente.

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
