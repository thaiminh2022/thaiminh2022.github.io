---
title: "Cauldron Master — Devlog #2: I Stole My Own Controller and Accidentally Built a Bunny-Hop Engine"
date: 2026-12-25
description: "Heisting an old Godot character controller, losing an addon to .gitignore, splitting physics into grounded and airborne states, and turning a horde-survival game into a movement shooter."
author: Thaiminh2022
tags: ["godot", "devlog", "character-controller", "bunny-hop", "gamedev"]
---

Last time I spent an unreasonable amount of energy convincing Godot that cliffs are made of rock and not vertical grass. Now I actually have a person standing on the ground.

Well, *mostly* standing. If you hold Space they turn into a caffeinated kangaroo doing 18 m/s across the procedural plateaus.

---

## Step 1: Heisting my own old project

Writing a 3D character controller from scratch is a rite of passage I already suffered through in an earlier project (*Foxy Adventure*). So I did what any responsible solo dev does: I copy-pasted the entire `player/` and `shared/` folders into **Cauldron Master**, immediately felt guilty, and deleted everything this game doesn't need.

Out went the item holder, the save-flag system, the audio emitters, the 3D line drawer, and a handful of stray scripts I forgot why I wrote. What survived was a clean `CharacterBody3D`, a finite state machine, and a pair of `Hitbox`/`Hurtbox` components waiting for monsters that don't exist yet.

![Player spawned onto the procedural map with trimesh collision](../../assets/cauldron-master-devlog-2/01_player_on_map.png)
*Finally have someone to walk around the radioactive lime mountains I built last week.*

There was one tiny catch on the first test run: the procedural map had **no collision mesh**. I hit Play, dropped the player straight through the grass, and watched the world recede upward like a PowerPoint transition. Calling `create_trimesh_collision()` inside `_rebuild_collision()` on `_ready()` and after every `regenerate_map()` fixed that immediately. Turns out floors work better when they are solid.

---

## Step 2: Stats without Inspector soup (and the `.gitignore` ambush)

Instead of hardcoding movement speeds across five state scripts, I moved all the player tunables into a `CharacterStatConfig` resource and wired it up through **YARD** (a Godot registry addon). One `default.tres` preset, one `character_stat_registry.tres`, and a dropdown in the Inspector instead of 400 magic numbers hiding in random nodes.

Then I checked `git status` and realized an entire folder inside YARD was missing.

Godot's default C#/Mono `.gitignore` template has a single innocent line:

```gitignore
data_*/
```

That rule is supposed to ignore Mono export build folders at the repo root. Instead, without a leading slash, it happily swallowed `addons/yard/editor_only/classes/data_table/` — all 38 files of YARD's table editor — in complete silence. No warning, no error, just a haunted addon that only worked on my machine.

One leading slash later (`/data_*/`), all 38 files came back out of hiding.

---

## Step 3: Stairs, coyote time, and accidentally inventing a bhop engine

Once the player could walk around without falling into the void, basic platforming felt fine — until I started tinkering with air movement.

I refactored the big monolithic `PlayerState` into two halves: `GroundedState` (friction, acceleration, snapping *up* stairs) and `AirborneState` (Quake/Source-style air acceleration). On top of that went the usual quality-of-life trio:

- **Coyote time** (0.15s): you can still jump for a beat after walking off a cliff.
- **Jump buffering** (0.15s): pressing jump slightly before landing still triggers on touch.
- **Stair snapping**: up-snapping via `PhysicsServer3D.body_test_motion` plus a forward raycast check so steep cliffs stay cliffs instead of invisible escalators.

Then I added a 0.12-second **bunny-hop landing grace window**. Land on the ground while holding movement, and for 0.12 seconds ground friction politely looks the other way. Jump inside that window and you get a `+1.1 m/s` speed boost, chained up to `18.0 m/s` (more than 2.5× normal walking speed of `7.0 m/s`). Oh, and `auto_bhop` is on by default, so holding Space just chains hops automatically while you air-strafe around the map.

![Chaining bunny hops across the plateau ramps](../../assets/cauldron-master-devlog-2/02_bhop_chaining.png)
*I set out to make a cozy cauldron-crafting game and accidentally built Counter-Strike surf.*

<details>
<summary><strong>For the movement nerds: FSM layout + air-strafe, bhop boost, and stair-snap code</strong></summary>

Here's how the state machine is split now:

```text
nodes/player/
├── player.gd               # CharacterBody3D entry point
├── player_model.gd         # stats, sensors, timers, per-tick update()
├── camera_rig.gd           # top-level orbit cam, step smoothing, FOV/blur
├── input_gatherer.gd       # samples input into an InputPackage
├── input_package.gd        # per-tick snapshot + priority resolver
├── speed_blur.gdshader     # radial edge blur driven by horizontal speed
└── states/
    ├── player_state.gd     # base FSM state, gravity, down-stair snap
    ├── grounded_state.gd   # friction, bhop grace bypass, up-stair snap
    ├── airborne_state.gd   # Quake/Source air acceleration + speed cap
    ├── idle.gd / run.gd    # grounded states
    ├── jump.gd / fall.gd   # airborne states (jump applies bhop boost)
    └── take_damage.gd / dead.gd / no_clip.gd
```

**Air strafing** (`nodes/player/states/airborne_state.gd`) — projects current horizontal velocity onto `wish_dir` and only adds speed up to `air_wish_speed` (`4.5 m/s`), so turning gently in mid-air curves your momentum and builds speed instead of clamping you hard:

```gdscript
class_name AirborneState
extends PlayerState


func apply_air_acceleration(delta: float) -> void:
	var wish_dir := Vector3(_input.move_input.x, 0.0, _input.move_input.y)
	var walk := _player_model.walk_velocity
	if wish_dir.length_squared() > 0.001:
		wish_dir = wish_dir.normalized()
		var current_speed := walk.dot(wish_dir)
		var add_speed := clampf(
				_character_stats.air_wish_speed - current_speed,
				0.0,
				_character_stats.air_acceleration * delta,
		)
		walk += wish_dir * add_speed

	var horiz_speed := walk.length()
	if horiz_speed > _character_stats.max_bhop_speed:
		walk = walk.normalized() * _character_stats.max_bhop_speed

	_player_model.walk_velocity = walk
	_player.velocity.x = walk.x + _player_model.air_carry.x
	_player.velocity.z = walk.z + _player_model.air_carry.z
```

**Chained hop boost** (`nodes/player/states/jump.gd`) — while `bhop_grace_ticks_left > 0`, `GroundedState.apply_movement_control()` skips friction entirely, and jumping immediately turns that preserved momentum into `wish_dir * boosted_speed`:

```gdscript
func _start_jump() -> void:
	if _player_model.bhop_grace_ticks_left > 0 and _input.move_input.length_squared() > 0.001:
		_player_model.bhop_chain_count += 1
		var wish_dir := Vector3(_input.move_input.x, 0.0, _input.move_input.y).normalized()
		var walk_base := _character_stats.move_speed * _player_model.get_sprint_weight()
		var base_speed := maxf(_player_model.walk_velocity.length(), walk_base)
		var boosted_speed := minf(
				base_speed + _character_stats.bhop_speed_boost,
				_character_stats.max_bhop_speed,
		)
		_player_model.walk_velocity = wish_dir * boosted_speed
		_player.velocity.x = _player_model.walk_velocity.x + _player_model.air_carry.x
		_player.velocity.z = _player_model.walk_velocity.z + _player_model.air_carry.z
	_player_model.bhop_grace_ticks_left = 0
	_player.velocity.y = _character_stats.jump_velocity
	_spend_jump()
```

**Up-stair snapping** (`nodes/player/states/grounded_state.gd`) — casts the body forward and down to find a step within `max_step_height` (`0.5 m`), then confirms with `StairAheadCheck` that the landing surface isn't too steep:

```gdscript
func _snap_up_stair_check(delta: float) -> bool:
	if _player.velocity.y > 0.0:
		return false
	if not _player.is_on_floor() and not _player_model.snapped_to_stair_last_frame:
		return false

	var expected_motion := _player.velocity * Vector3(1.0, 0.0, 1.0) * delta
	var translation := expected_motion + Vector3(0.0, _character_stats.max_step_height * 2.0, 0.0)
	var step_position_with_clearance := _player.global_transform.translated(translation)
	var down_check_result := PhysicsTestMotionResult3D.new()

	var success := _run_body_test_motion(
			step_position_with_clearance,
			Vector3(0.0, -_character_stats.max_step_height * 2.0, 0.0),
			down_check_result,
	)
	if success:
		var col := down_check_result.get_collider()
		if col is StaticBody3D or col is CSGShape3D:
			var step_to := step_position_with_clearance.origin + down_check_result.get_travel()
			var step_height := step_to.y - _player.global_position.y
			if step_height > _character_stats.max_step_height or step_height <= 0.01:
				return false

			var down_check_col_point := down_check_result.get_collision_point()
			var feet_y := _player.global_position.y + _feet_offset
			if down_check_col_point.y - feet_y > _character_stats.max_step_height:
				return false

			_stair_ahead_check.global_position = down_check_col_point \
					+ Vector3(0.0, _character_stats.max_step_height, 0.0) \
					+ expected_motion.normalized() * 0.1
			_stair_ahead_check.force_raycast_update()

			if _stair_ahead_check.is_colliding() \
					and not is_surface_too_steep(_stair_ahead_check.get_collision_normal()):
				_player.global_position = step_to
				_player_model.stepped.emit(step_height)
				_player.apply_floor_snap()
				_player.velocity.y = 0.0
				_player_model.snapped_to_stair_last_frame = true
				return true
	return false
```

</details>

---

## Step 4: Making speed actually feel fast

Moving at 18 m/s doesn't hit the same if the camera acts like you're taking a polite stroll.

`CameraRig` runs as a `top_level` orbit rig following the player's interpolated position, so orbiting the camera stays completely detached from the character's yaw and stair snaps get damped smoothly instead of snapping your eyeballs vertically.

Once horizontal speed passes `10.0 m/s` (scaling to full strength at `18.0 m/s`):

- **Dynamic FOV** smoothly opens up by up to `+14°` on top of the `75°` base FOV.
- **Radial speed blur** kicks in around the screen edges while keeping a sharp circle (`clear_radius = 0.18`) in the middle so your character stays readable even when you're flying.

![Dynamic FOV and radial speed blur at high bunny-hop speed](../../assets/cauldron-master-devlog-2/03_speed_fov_blur.png)
*Nothing says "I'm fine, the horde isn't catching me" like mild tunnel vision at 18 m/s.*

<details>
<summary><strong>For the shader nerds: the radial speed-blur <code>.gdshader</code></strong></summary>

`CameraRig` drives the `strength` uniform (0.0 to 0.6 by default) from the same blended speed factor as the FOV boost, and hides the `ColorRect` completely when blur is below `0.001`:

```glsl
shader_type canvas_item;
render_mode unshaded;
// Radial zoom blur from the screen centre for the speed effect (CameraRig drives `strength`).

uniform sampler2D screen_texture : hint_screen_texture, repeat_disable, filter_linear;
// 0 = no blur, 1 = the widest smear; CameraRig clamps it.
uniform highp float strength : hint_range(0.0, 1.0) = 0.0;
// How far (in screen UV) the outermost sample reaches toward the centre at strength 1.
uniform highp float max_reach = 0.12;
// Radius (from the centre, 0 to ~0.7) under which the view stays sharp.
uniform highp float clear_radius = 0.18;

const int SAMPLES = 8;

void fragment() {
	highp vec2 to_center = vec2(0.5) - SCREEN_UV;
	highp float dist = length(to_center);
	// 0 in the middle, 1 toward the corners, so the character stays readable.
	highp float edge = smoothstep(clear_radius, 0.7, dist);
	highp vec2 step_uv = to_center * (strength * max_reach * edge / float(SAMPLES));
	vec3 sum = vec3(0.0);
	for (int i = 0; i < SAMPLES; i++) {
		highp vec2 uv = clamp(SCREEN_UV + step_uv * float(i), vec2(0.0), vec2(1.0));
		sum += textureLod(screen_texture, uv, 0.0).rgb;
	}
	COLOR = vec4(sum / float(SAMPLES), 1.0);
}
```

</details>
