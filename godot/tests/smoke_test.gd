extends SceneTree

func _initialize() -> void:
	var failures: Array[String] = []
	var main_scene := "res://scenes/main.tscn"
	var main_script := "res://scripts/main.gd"
	if not FileAccess.file_exists("res://project.godot"):
		failures.append("No se encuentra project.godot")
	if not ResourceLoader.exists(main_scene):
		failures.append("No se encuentra la escena principal: " + main_scene)
	if not ResourceLoader.exists(main_script):
		failures.append("No se encuentra el controlador principal: " + main_script)
	if failures.is_empty():
		print("[SMOKE] OK — configuración, escena principal y script encontrados.")
		quit(0)
	else:
		for failure in failures:
			push_error("[SMOKE] " + failure)
		quit(1)
