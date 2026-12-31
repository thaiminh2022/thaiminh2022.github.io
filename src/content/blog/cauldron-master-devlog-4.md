---
title: "Cauldron Master — Devlog #4: Burning Down My Own FSM, Explosion Slings, and Sensors That Climb Cliffs"
date: 2027-01-01
description: "Deleting an 11-state movement hierarchy, fixing Quake air-strafing so explosions actually sling you 20 meters, replacing manual raycast boilerplate with scene-driven Godot Sensors, and fixing the bug where climbing jumped me off the cliff."
author: Thaiminh2022
tags: ["godot", "devlog", "fsm", "sensors", "wall-climb", "gamedev"]
---

Remember Devlog #2, where I proudly showed off a neat 11-state character controller with stair-snapping, `Model`, `StatesContainer`, `TransitionData`, and two separate velocity vectors fighting for custody of `CharacterBody3D.velocity`?

Yeah. I set almost all of it on fire.

---

## Step 1: Flattening an 11-state hierarchy down to 5 flat nodes

The old controller worked fine for walking around, right up until I tried to add two mechanics this game actually needs: **20-meter explosion launches** and **climbing 2.5m cobblestone cliffs**.

Every time I touched one state, three parent classes had opinions about it. `GroundedState` had 50 lines of `body_test_motion` stair-snapping for a game with zero stairs and giant 26.5° ramps. `walk_velocity` and `air_carry` were constantly overwriting `CharacterBody3D.velocity`, which meant any knockback or explosion immediately got mugged by a hard `max_bhop_speed` clamp on the very next frame.

So I tore the inheritance pyramid down to a flat **Component-MVC** layout and one rule I am no longer allowed to break:

> **`CharacterBody3D.velocity` is the single source of truth.**

Everything else went straight in the bin. Out went `PlayerState`, `GroundedState`, `AirborneState`, `Idle`, `Run`, `Jump`, `Fall`, `TakeDamage`, `StatesContainer`, `TransitionData`, and `InputPackage`. What's left is a flat 5-state `MovementFSM` (`Ground`, `Air`, `WallClimb`, `NoClip`, `Dead`), a typed `PlayerInput` snapshot, a decoupled `Health` component that enemies can eventually reuse, and YARD configs split cleanly into `MovementConfig` + `HealthConfig`.

<details>
<summary><strong>For the architecture nerds: the new Component-MVC + Sensors tree</strong></summary>

```text
CONTROLLER               MODEL (PlayerModel — pure Node)                   VIEW
----------               -------------------------------                   ----
InputGatherer            ├── PlayerStats (YARD preset + runtime mods)      %Visual (PlayerView)
  └─ PlayerInput ───────▶├── Health (HP, regen, i-frames)                   • rotates mesh
                         ├── Inventory (Materials / Items)                  • plays anims
                         └── MovementFSM (flat FSM, 5 states)
                               ├── MotionData (timers & stamina)           CameraRig
                               ├── GroundState  (extends FSMState)          • orbit, FOV, blur
                               ├── AirState     (extends FSMState)
                               ├── WallClimbState (extends FSMState)       DebugHUD
                               ├── NoClipState  (extends FSMState)          • live telemetry
                               └── DeadState    (extends FSMState)          • [G] test blast

Sensors (PlayerSensors — Node3D moving with Player)
  ├── GroundSensor ─────▶ wraps is_on_floor(), owns coyote & bhop_grace, emits landed()
  ├── WallSensor ───────▶ ChestRay + HeadRay (RayCast3D) → has_wall, is_ledge_clear, wall_normal
  ├── Hurtbox ──────────▶ Health.take_damage(hitbox)
  └── PickupZone ───────▶ emits item_detected(item) → PlayerModel adds to Inventory
```

</details>

---

## Step 2: Real Quake air-strafing and a dedicated "blast myself" key

To make both bunny-hopping and explosions feel right without special-casing half the physics engine, I swapped out the hard speed cap for real Quake/Source dot-product acceleration in `MovementMath.accelerate_quake()`.

Instead of clamping total horizontal speed, it only projects your current horizontal velocity onto `wish_dir` and adds speed up to `wish_speed` along that axis. If you're air-strafing sideways, `horiz.dot(wish_dir)` stays near zero so you smoothly curve and gain speed. If an explosion flings you forward at `20+ m/s`, `wish_speed - current_speed` is negative, so the math leaves your blast momentum completely untouched while still letting you steer mid-air.

To tune it without guessing, I added a `DebugHUD` (`F3` to toggle) and bound `G` to detonate a test explosion right behind the player's heels. Now the whole movement loop is testable with one button: press `G`, get launched 20 meters across four plateau cells, hold Space as you touch down, and keep carrying that speed across the map.

![Player mid-flight after pressing G to trigger a test explosion, with DebugHUD showing 17.37 m/s horizontal speed and radial speed blur](../../assets/cauldron-master-devlog-4/01_explosion_sling_hud.png)
*Pressing G to detonate a bomb behind my own ankles is now my primary unit test.*

<details>
<summary><strong>For the physics nerds: <code>MovementMath.accelerate_quake()</code> and <code>apply_explosion()</code></strong></summary>

`MovementMath.accelerate_quake()` (`nodes/player/movement/movement_math.gd`) — no total horizontal speed cap, so both air-strafing and blasts carry naturally:

```gdscript
static func accelerate_quake(
		velocity: Vector3,
		wish_dir: Vector3,
		wish_speed: float,
		accel: float,
		delta: float,
) -> Vector3:
	if wish_dir.length_squared() < 0.01:
		return velocity
	wish_dir = wish_dir.normalized()

	var horiz := Vector3(velocity.x, 0.0, velocity.z)
	var speed := horiz.dot(wish_dir)
	var added_speed := wish_speed - speed
	if added_speed <= 0.0:
		return velocity
	var acceleration := minf(accel * wish_speed * delta, added_speed)
	return velocity + wish_dir * acceleration
```

And `MovementFSM.apply_explosion()` (`nodes/player/movement/movement_fsm.gd`) computes falloff from body center (using `config.body_height * 0.5`) and uses `maxf` on upward impulses so falling downward never eats an upward blast:

```gdscript
func apply_explosion(
		origin: Vector3,
		strength: float,
		radius: float,
		upward_lift: float = 0.45,
) -> void:
	if radius <= 0.0:
		return

	var center := character.global_position + Vector3(0.0, config.body_height * 0.5, 0.0)
	var offset := Vector3(center.x - origin.x, 0.0, center.z - origin.z)
	if offset.length_squared() <= 0.001:
		offset = Vector3.BACK
	var dist := center.distance_to(origin)
	if dist > radius:
		return

	var falloff := clampf(1.0 - dist / radius, 0.25, 1.0)
	var launch_dir := offset.normalized() + Vector3.UP * upward_lift
	apply_impulse(launch_dir.normalized() * strength * falloff, true)
```

</details>

---

## Step 3: Deleting `WallProbe` and letting Godot's Sensors do the work

When I started on wall climbing, my first draft was a pure-code helper called `WallProbe` that planned to build `PhysicsRayQueryParameters3D` objects by hand, query `direct_space_state.intersect_ray()`, and drag `wall_chest_height`, `wall_head_height`, and `wall_probe_distance` out of `MovementConfig`. Meanwhile, `MovementFSM` was also babysitting `_was_grounded`, `_last_air_vy`, and seven countdown timers.

Then I looked at `player.tscn` and noticed I already had a `Sensors` node sitting right there holding `Hurtbox` and `PickupZone`.

So I deleted `WallProbe` and moved movement sensing into the scene tree under `Player/Sensors`:

- **`WallSensor` (`Node3D`)** owns two actual `RayCast3D` child nodes (`ChestRay` at `y = 0.9` and `HeadRay` at `y = 1.7`) on collision layer 1 (`world`). You can drag their heights and reach directly in the 3D editor, inspect them live with *Visible Collision Shapes*, and never write another `PhysicsRayQueryParameters3D` again.
- **`GroundSensor` (`Node`)** wraps `CharacterBody3D.is_on_floor()`, tracks coyote and bunny-hop grace timers, and emits `landed(impact_speed)` so `MovementFSM` automatically refills `climb_stamina` on touchdown.

Slope filtering is a one-liner: any surface where `absf(normal.y) > 0.25` is rejected, so `26.5°` map ramps (`normal.y ≈ 0.89`) never trigger wall climbing. When `ChestRay` hits a vertical cliff and `HeadRay` also hits the cliff, you climb:

![Player climbing a 2.5m cobblestone cliff with both ChestRay and HeadRay hitting the wall in orange and DebugHUD showing Wall: true and Y: 13.00 m/s](../../assets/cauldron-master-devlog-4/02_wall_climb_sensors.png)
*Both rays hitting rock = climb. Also showing the 13 m/s jump-surge up the cliff face.*

The second `HeadRay` clears the top of the `2.5m` cliff while `ChestRay` is still touching rock, `WallSensor.is_ledge_clear` flips to `true` and pops the player cleanly up and forward onto the plateau instead of snagging their toes on the rim:

![Player at the top of the cobblestone cliff with ChestRay hitting in orange and HeadRay clearing in green while popping onto the grass plateau](../../assets/cauldron-master-devlog-4/03_ledge_pop_sensors.png)
*Orange chest ray, green head ray, instant ledge pop onto the grass.*

<details>
<summary><strong>For the Godot nerds: <code>WallSensor.update()</code> and the 63-line <code>WallClimbState</code></strong></summary>

`WallSensor` (`nodes/player/sensors/wall_sensor.gd`) rotates around Y to aim along `move_dir` (or locks onto `-wall_normal` while climbing so stray sideways input doesn't lose the cliff face):

```gdscript
func update(aim_dir: Vector3, delta: float) -> void:
	wall_coyote_timer = maxf(0.0, wall_coyote_timer - delta)
	regrab_lock_timer = maxf(0.0, regrab_lock_timer - delta)

	var dir := _resolve_aim_direction(aim_dir)
	if dir.length_squared() > 0.001:
		rotation.y = atan2(-dir.x, -dir.z)

	if chest_ray == null or head_ray == null:
		return

	chest_ray.force_raycast_update()
	head_ray.force_raycast_update()

	if chest_ray.is_colliding() and is_climbable_normal(chest_ray.get_collision_normal()):
		has_wall = true
		wall_normal = _flatten_normal(chest_ray.get_collision_normal())
		is_ledge_clear = not head_ray.is_colliding()
		wall_coyote_timer = _config.wall_coyote_time
		if _is_locked:
			_locked_normal = wall_normal
	else:
		has_wall = false
		is_ledge_clear = false
		if not _is_locked and _body != null and _body.is_on_wall():
			var body_normal := _body.get_wall_normal()
			if is_climbable_normal(body_normal):
				wall_normal = _flatten_normal(body_normal)
				wall_coyote_timer = _config.wall_coyote_time
		if wall_coyote_timer <= 0.0:
			wall_normal = Vector3.ZERO
```

With all raycasting, slope filtering, and wall-locking tucked into `WallSensor`, `WallClimbState` (`nodes/player/movement/states/wall_climb_state.gd`) stays dead simple to read:

```gdscript
func check_transition() -> StringName:
	var wall := _mfsm.sensors.wall
	if wall.is_ledge_clear:
		_mfsm.perform_ledge_pop(wall.wall_normal)
		return &"air"
	var lost_wall := not wall.has_wall or not wall.is_pushing_into_wall(_mfsm.input.move_dir)
	if lost_wall or _mfsm.motion.climb_stamina <= 0.0:
		return &"air"
	return &""


func _physics_update(delta: float) -> void:
	var body := _mfsm.character
	var cfg := _mfsm.config
	var wall := _mfsm.sensors.wall
	_mfsm.motion.climb_stamina = maxf(0.0, _mfsm.motion.climb_stamina - delta)

	if _mfsm.wants_wall_jump():
		_mfsm.perform_wall_climb_jump()
	else:
		body.velocity.y = move_toward(
				body.velocity.y,
				cfg.wall_climb_speed,
				cfg.deceleration * delta,
		)

	var normal := Vector3(wall.wall_normal.x, 0.0, wall.wall_normal.z)
	if normal.length_squared() > 0.001:
		normal = normal.normalized()
		var move_dir := Vector3(_mfsm.input.move_dir.x, 0.0, _mfsm.input.move_dir.z)
		var lateral := move_dir - normal * move_dir.dot(normal)
		var hug := -normal * WALL_HUG_SPEED
		var strafe := lateral * (cfg.wall_climb_speed * LATERAL_CLIMB_SCALE)
		body.velocity.x = hug.x + strafe.x
		body.velocity.z = hug.z + strafe.z
	body.move_and_slide()
```

</details>

---

## Step 4: The bug where jumping up a cliff kept kicking me off it

Once climbing worked, bouncing backwards off a cliff whenever I hit Space felt way worse than just scaling the wall faster. So I changed `WallClimbState` so pressing Jump while climbing triggers an upward `wall_climb_jump_speed` surge (`13.0 m/s` decaying smoothly back down to `7.0 m/s`) instead of kicking away.

I hit Play, ran at a cliff, tapped Space to climb faster — and immediately got yeeted backwards across the arena anyway.

Turns out `AirState.check_transition()` was checking `wall.can_wall_jump()` **before** `wall.can_grab()`. So:

1. Pressing Jump while pushing into a wall from the air fired the mid-air wall kick-off before `WallClimbState` ever got a turn.
2. The second my `1.0s` climb stamina ran out and dropped me back into `AirState`, my next Space tap hit `AirState`'s bounce-off *again* and flung me off the cliff.

Two tiny fixes cured it: check `wall.can_grab()` first in `AirState`, and block mid-air bounce-offs whenever `wall.is_pushing_into_wall(move_dir)` is true. Pushing into a cliff and tapping Space now rockets straight up the wall; letting go or pressing sideways still lets you kick off cleanly when you actually mean to.

I also locked the whole movement and sensor pipeline behind a 63-assertion headless physics test suite (`tests/test_movement_sensors.gd`) — testing Quake accel, ramp rejection, climb-jump surges, ledge pops, steer-lock, and landing stamina refills — so the next time I get tempted to "just tweak one jump check", Godot will tell me immediately if I broke it.
