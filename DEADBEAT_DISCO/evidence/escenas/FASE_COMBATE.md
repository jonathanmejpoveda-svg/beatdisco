# Combate, escenario y escenas — auditoría parcial

**No hay paridad.** Las diferencias de escenario, HUD, cámara, comportamiento, escenas y validación individual siguen abiertas. Las capturas tienen resolución 1280×800; los dos motores usan salas, semillas y ritmos distintos. La comparación no puntúa fidelidad ni demuestra situaciones equivalentes.

## Procedimiento y resultados conservados

`tools/compare-combat.mjs` entra desde menú y Refugio mediante teclado/ratón, lee estado para dirigir al bot y toma combate y ataque, sin mutar estado. `fase-combate/comparacion-combate-982b560.log` y cuatro capturas pares son antes del medallón; `comparacion-f69b99a.log` y `despues-f69b99a/` son después. En ambas se alcanzaron los ocho hitos. La escena modular posterior muestra el medallón y terciopelo de Limbo en combate real. La captura original muestra ambientación y suelo distintos, decoración más variada y HUD completo; la modular mantiene objetos repetidos, perímetro, escala de cámara, iluminación, enemigos y HUD diferentes. Es una observación visual parcial, no una validación de composición equivalente, Y-sort ni animación en todos los estados. Los nueve medallones y terciopelo están conectados condicionalmente; solo Limbo se ha observado en esta comparación.

`fase-combate/smoke-f69b99a.log`: escritorio y móvil, salida 0; algunas partes usan estado simulado, no es campaña natural ni validación táctil/audio físico. Las comparaciones pueden solaparse con otros procesos y no miden rendimiento aislado.

`campana-982b560.log`: build fijada `982b560`, con entradas reales y sin escribir estado. Aviso, activo y choque del jugador observados; no se observó el ciclo completo, se detuvo por aserción (salida 1; dos vidas, no hubo derrota al terminar el sondeo). Cuatro entradas y salidas de proyectiles amistosos y cuatro de enemigos en GAP-1. No demuestra que los huecos causen una respuesta física.

`campana-repeticion-982b560.log`: misma build fijada; aviso, activo, salida, retirada y choque observados en GAP-1, con cuatro entradas y salidas de proyectiles amistosos. El sondeo terminó con tres vidas; después el bot perdió en la misma sala r2 (salida 1, cero vidas). No terminó la campaña ni demuestra victoria/persistencia. Se conserva sin atribuir la derrota al motor o al bot sin diagnóstico adicional. La telemetría círculo–rectángulo muestra continuidad entre muestras, no trayectorias completas ni causalidad; desaparecer dentro no es salida.

`campana-f69b99a.log`: archivos de trabajo con composición `f69b99a`, sin inyección; ciclo completo y choque observados, disparo mediante controles y telemetría de cuatro entradas/salidas amistosas y tres enemigas. Dos vidas al terminar el sondeo; derrota posterior en r2, salida 1 y ningún residente alcanzado. No hay campaña completa para esta build ni evidencia de causalidad de los contactos.

`campana-repeticion-f69b99a.log`: nueva partida con controles y sin inyección, ciclo y choque de GAP-1; cuatro entradas/salidas amistosas y cuatro enemigas observadas por muestreo. Al terminar el sondeo queda una vida; muere navegando en r2, salida 1 y ningún residente alcanzado. Se conserva `hueco-repeticion-f69b99a.png`; no se atribuye la derrota a motor o bot sin aislar causa.

## Fuente, pruebas y límites

- `K2/jc.inGap`: contacto estricto círculo–rectángulo y huecos activos; jugador es expulsado al solaparse. La geometría de selección/conectividad modular es adaptación conservadora, no validación de todo el escenario original.
- `bh/sg` y `rc/nc`: las consultas originales de proyectiles y movimiento ordinario consultan sólidos/límites, no huecos. El barrido modular evita atravesar sólidos finos, con fixtures de borde/sólido y paso por hueco; no implementa todos los materiales, destrucción, rebotes ni prueba causalidad en campaña. Navegación modular comparte barrido geométrico; entrada/salida de hueco y obstáculos se prueban controladamente.
- `Eh` consulta huecos activos y zonas peligrosas. Prueba controlada `boss-corridor.test.js`: anillo ya avisado se aplaza con un hueco activo en su corredor y no emite proyectiles. No es observación natural de ese ataque; barridos físicos, invulnerabilidad, navegación y zonas combinadas aún requieren comparación individual de fuente y campañas.
- Las pruebas de ruta segura/peligrosa, expulsión, contacto y ciclo son controladas. El choque observado por controles y la campaña histórica completa con huecos `fase-mundo/campana-31dfd7d.log` no sustituyen la campaña completa de esta build ni prueban todos los casos.

## Matriz de escenas

| Escena | Original / modular | Diferencia concreta y estado |
|---|---|---|
| Menú | `fase-mundo/menu-2996f9f/` | estructura comparada; varias opciones modulares deshabilitadas; pendiente. |
| Refugio | `fase-mundo/escenas-2996f9f/` | disposición, animación e iluminación distintas; pendiente. |
| Campaña / entrada | `fase-mundo/entrada-2996f9f/` | puertas y geometría distintas; no sincronizadas. |
| Combate normal / ataque | `fase-combate/despues-f69b99a/` | medallón Limbo observado; HUD, suelo, cámara y composición difieren; no equivalente. |
| Huecos / zona peligrosa | logs y capturas modulares | no hay pareja original equivalente; validaciones controladas parciales. |
| Especiales y fases | capturas modulares históricas | faltan parejas de ataque, esquiva, habilidades y fases comparables. |
| Daño / derrota | derrota real modular en repetición | falta pareja original comparable, causa no determinada. |
| Victoria / transiciones | campañas históricas modulares | falta pareja original equivalente en victoria, persistencia y transiciones. |

## Residentes: auditoría individual de configuración y sustituciones

Datos de `source-catalog.json`, ejecución compartida `anden.js`, `resident-hunters.js`, `boss-patterns.js` y `boss-art.js`; fuente `su`, `Th`, `Sh`, `du`, `Eh` y envoltura `DD_WORLD`. Patrones/listas son configuración, no prueba de que cada transición o señal se haya observado ni de igualdad temporal. El original comparte umbrales de volley 68 % (70 % núcleo) y berserk 35 %; exposición multiplica daño ×1,5 y auxiliares vivos ×0,65. Hay entrada 1,3 s y aviso/recuperación dependiente de patrón. La protección no es invulnerabilidad absoluta. El modular implementa parcialmente estas reglas y comportamientos, no la IA completa. Todos tienen idle dedicado; hit y muerte usan idle por compatibilidad de anclajes/revisión, con pose/caída procedimental. El HUD, sombras, destellos, estados de movimiento y derrota siguen incompletos. Nueve usan auxiliares, ANDÉN no; los corredores son compartidos, no se ha observado individualmente jefe+hueco en campaña.

| Residente | Clase y patrones configurados | Auxiliares / zonas / particularidad | Arte de ataque compatible | Pendiente particular |
|---|---|---|---|---|
| ANDÉN | hunter: abanico, ráfaga, anillo | 0; aceleración hasta ×1,50 | sí | señales y escalado por tiempo frente al original. |
| MAGNETA | hunter: ráfaga, abanico, anillo | 4; velocidad ×1,22 | sí | entradas, protección y trayectorias de invitados. |
| BUFÉ | pulse: anillo, espiral, ráfaga | 4; fuego cada 6,2 s | sí | colocación, duración y daño de fuego combinados con huecos. |
| CAJERO | hunter: anillo, abanico, espiral | 3; 22 créditos por auxiliar | no: idle transformado | recompensa y comportamiento económico natural. |
| POGO | sweeper: ráfaga, abanico, espiral | 5; aceleración hasta ×1,35 | sí | barrido y cambios de escenario con hueco real. |
| OFICIANTE | pulse: invocación, anillo, espiral | 2; electro cada 6,6 s | no: idle transformado | protección, acólitos y electro individual. |
| MATARIFE | sweeper: espiral, ráfaga, abanico | 5; fuego cada 5,6 s | no: idle transformado | combinación de fuego, barrido, auxiliares y derrota. |
| IMITADOR | hunter: abanico, anillo, ráfaga | 4; aceleración hasta ×1,40 | no: idle transformado | identidad visual y confusión de auxiliares. |
| TRAIDOR | sweeper: anillo, ráfaga, espiral | 3; electro cada 6 s | no: idle transformado | barrido/electro; captura histórica recortada en alguna campaña. |
| NÚCLEO | sweeper: abanico, anillo, ráfaga, espiral | 5; tres fases, electro y fuego | no: idle transformado | secuencia completa, señales, derrota y transición final comparables. |

Las diez capturas de `fase-mundo/residentes-31dfd7d/` son encuentros modulares reales históricos, no parejas con el original ni validación detallada de todas las columnas. La tabla registra una auditoría de código/datos, no paridad individual.
