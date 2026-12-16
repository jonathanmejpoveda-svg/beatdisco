# DEADBEAT DISCO — Godot

Proyecto nativo Godot 4.6.1, GDScript y renderizador Compatibility. El juego HTML original y la reconstrucción modular permanecen fuera de esta carpeta y no se modifican.

## Abrir

Abre este proyecto desde Godot Project Manager seleccionando este directorio (el que contiene `project.godot`).

## DEADBEAT AUTO DEV

El plugin añade dos acciones en el menú **Proyecto**:

- **DEADBEAT AUTO DEV / Validar proyecto**: ejecuta Godot en modo headless/editor para importar y validar recursos y configuración.
- **DEADBEAT AUTO DEV / Prueba rápida**: ejecuta `tests/smoke_test.gd` sin abrir una ventana.

También se pueden ejecutar desde PowerShell, situándose en esta carpeta:

```powershell
godot --headless --editor --path . --quit
godot --headless --path . --script res://tests/smoke_test.gd
```

Si el ejecutable no está en PATH, sustituye `godot` por la ruta completa de `Godot_v4.6.1-stable_win64_console.exe` (o el nombre real de tu ejecutable de consola).

## Seguridad y flujo de trabajo

- Trabajar en la rama `godot/migration-foundation`, nunca directamente en `main`.
- El plugin solo ejecuta validaciones y pruebas locales; no ejecuta comandos de shell arbitrarios, no accede a credenciales y no modifica el HTML.
- Los cambios de IA deben revisarse y probarse antes de incorporarlos.
- No se declara migrado ningún sistema del juego hasta que exista implementación nativa y pruebas específicas.
- Los archivos generados por Godot se excluyen mediante `.gitignore`.

## Estado

Esta es la infraestructura inicial: proyecto, escena de entrada, plugin y smoke test. No contiene todavía la jugabilidad ni los recursos migrados.
