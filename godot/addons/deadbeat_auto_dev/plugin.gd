@tool
extends EditorPlugin

const VALIDATE_ARGS := PackedStringArray(["--headless", "--editor", "--quit"])
const SMOKE_ARGS := PackedStringArray(["--headless", "--script", "res://tests/smoke_test.gd"])

func _enter_tree() -> void:
	add_tool_menu_item("DEADBEAT AUTO DEV / Validar proyecto", _run_validation)
	add_tool_menu_item("DEADBEAT AUTO DEV / Prueba rápida", _run_smoke_test)

func _exit_tree() -> void:
	remove_tool_menu_item("DEADBEAT AUTO DEV / Validar proyecto")
	remove_tool_menu_item("DEADBEAT AUTO DEV / Prueba rápida")

func _run_validation() -> void:
	_run_godot(VALIDATE_ARGS, "Validación del proyecto")

func _run_smoke_test() -> void:
	_run_godot(SMOKE_ARGS, "Prueba rápida")

func _run_godot(extra_args: PackedStringArray, task_name: String) -> void:
	var executable := OS.get_executable_path()
	var project_path := ProjectSettings.globalize_path("res://")
	var args := PackedStringArray(["--path", project_path])
	args.append_array(extra_args)
	var output: Array = []
	print("[DEADBEAT AUTO DEV] Iniciando: ", task_name)
	var exit_code := OS.execute(executable, args, output, true)
	for line in output:
		print(str(line))
	if exit_code == 0:
		print("[DEADBEAT AUTO DEV] Correcto: ", task_name)
	else:
		push_error("[DEADBEAT AUTO DEV] Falló: %s (código %d)" % [task_name, exit_code])
