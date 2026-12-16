extends Node3D

## Minimal native entry point for DEADBEAT DISCO.
## Gameplay systems will be migrated in isolated phases; this scene does not embed or
## execute the legacy HTML build.

func _ready() -> void:
	print("DEADBEAT DISCO — Godot runtime initialized.")
