---
title: "Cauldron Master — Devlog #3: I Flooded My Own Map, Made Dish Soap, and Gave the Ocean Teeth"
date: 2026-12-27
description: "Surrounding a floating dirt slab with a 4000×4000 stylized ocean, accidentally turning the sea into glowing bubble bath, and teaching the abyss to instant-kill bunny-hoppers."
author: Thaiminh2022
tags: ["godot", "devlog", "shaders", "water", "procedural-generation", "gamedev"]
---

Last time I gave the player the ability to bunny-hop at 18 m/s across a procedural arena. Naturally, the very first thing I did was miss a ramp and launch myself off the edge of the map into an infinite grey void.

Turns out a floating chunk of grass and cobblestone feels less like a fantasy arena and more like a diorama someone dropped in a void. So I decided to surround it with an ocean.

---

## Step 1: Flooding the map (and turning a slab into an island)

The setup sounded simple enough: drop a giant `4000×4000` `WaterMesh` plane at `sea_level`, put a flat `SeabedMesh` underneath it at `sea_level - seabed_depth`, and let `Map._setup_ocean()` center both planes on the generated grid so the playfield actually reads as an island.

Then I got curious what happens when you crank `sea_level` up to `9.5`.

![Entire arena flooded with only a few plateau islands poking out](../../assets/cauldron-master-devlog-3/01_flooded_island.png)
*Congratulations, I accidentally built a luxury rooftop infinity pool.*

It was funny for ten seconds, and then I noticed an actual geometry problem hiding underneath the surface: the outer cliffs of the map dropped straight down to nothing. Without a gentle slope below the waterline, the water shader's depth check would jump from 0 to infinity in one pixel — zero shallow turquoise gradient, zero gradual shoreline foam.

So `MapMeshBuilder._add_underwater_bank()` builds a sloped skirt around all four sides of the map, flaring outward by `28.0` units down to the seabed. Now the outer walls sit comfortably below the waves and the shoreline has actual underwater geometry to blend against.

![Clean overview of the procedural island surrounded by stylized ocean](../../assets/cauldron-master-devlog-3/03_island_in_ocean.png)
*Dialing sea_level back down to -0.5 turned the infinity pool into an actual island.*

<details>
<summary><strong>For the map-gen nerds: <code>_setup_ocean()</code> and <code>_add_underwater_bank()</code></strong></summary>

`Map._setup_ocean()` (`nodes/map/map.gd`) centers both planes on the grid so changing `map_width`, `map_length`, or `cell_size` keeps the island centered automatically:

```gdscript
func _setup_ocean() -> void:
	if water_mesh == null:
		water_mesh = get_node_or_null("%WaterMesh")
	if seabed_mesh == null:
		seabed_mesh = get_node_or_null("%SeabedMesh")
	if water_mesh == null or seabed_mesh == null:
		push_warning("WaterMesh or SeabedMesh is missing; skipping Ocean setup.")
		return

	var center := Vector3(
		config.map_width * config.cell_size * 0.5,
		0.0,
		config.map_length * config.cell_size * 0.5,
	)
	water_mesh.position = center + Vector3(0.0, config.sea_level, 0.0)
	seabed_mesh.position = center + Vector3(0.0, config.get_seabed_height(), 0.0)

	var plane_size := Vector2(config.ocean_size, config.ocean_size)
	var water_plane := water_mesh.mesh as PlaneMesh
	if water_plane != null:
		water_plane.size = plane_size
	var seabed_plane := seabed_mesh.mesh as PlaneMesh
	if seabed_plane != null:
		seabed_plane.size = plane_size
```

And `MapMeshBuilder._add_underwater_bank()` (`nodes/map/stages/map_mesh_builder.gd`) adds the flared underwater skirt around the map rim:

```gdscript
func _add_underwater_bank(
	st: SurfaceTool,
	map_w: float,
	map_l: float,
	sea_y: float,
	seabed_y: float,
) -> void:
	var flare: float = 28.0

	var t_nw := Vector3(0.0, sea_y, 0.0)
	var t_ne := Vector3(map_w, sea_y, 0.0)
	var t_se := Vector3(map_w, sea_y, map_l)
	var t_sw := Vector3(0.0, sea_y, map_l)

	var b_nw := Vector3(-flare, seabed_y, -flare)
	var b_ne := Vector3(map_w + flare, seabed_y, -flare)
	var b_se := Vector3(map_w + flare, seabed_y, map_l + flare)
	var b_sw := Vector3(-flare, seabed_y, map_l + flare)

	# North (-Z), South (+Z), West (-X), East (+X) facing outward
	_add_quad(st, t_ne, t_nw, b_nw, b_ne)
	_add_quad(st, t_sw, t_se, b_se, b_sw)
	_add_quad(st, t_nw, t_sw, b_sw, b_nw)
	_add_quad(st, t_se, t_ne, b_ne, b_se)
```

</details>

---

## Step 2: Turning the ocean into radioactive dish soap (and then into actual water)

Next up was the water shader (`nodes/map/water_shader.gdshader`). I wanted something bright and readable from high up on the island: animated wave bands, turquoise shallows fading into deeper blue, shoreline foam pulsing against the cliffs, and a horizon fade so the 4000×4000 plane doesn't end in a harsh rectangle.

Naturally, getting there took the classic solo-dev detour:

1. I started by trying to write the entire water shader myself from scratch.
2. Then I humbled myself and grabbed [Stylized Procedural Water (Zero Textures, Waves, Foam)](https://godotshaders.com/shader/stylized-procedural-water-zero-textures-waves-foam/) from GodotShaders.
3. Then I tried [Cartoon 3D Water](https://godotshaders.com/shader/cartoon-3d-water/) — loved the stepped stylized look, except it didn't check where the water actually touches geometry, so the ocean met the cliffs with zero shoreline foam.
4. So I Frankenstein-merged my own depth-buffer shoreline foam logic into Cartoon 3D Water, swapped its dark ink outlines for luminous caustic shimmer lines, and layered on Fresnel sky reflections and a horizon fade.

Of course, before tuning any of those merged uniforms to look nice, you are legally obligated to crank every foam and shimmer knob to max just to see what happens.

![Ocean completely blown out into glowing white dish soap foam](../../assets/cauldron-master-devlog-3/02_dish_soap_ocean.png)
*I asked for shoreline foam and received a nuclear bubble bath.*

Once my retinas recovered, I dialed the values back to something humans can look at:

- **Dual-octave 3D simplex noise waves** with finite-difference normals so specular highlights and sky reflections ripple across the surface.
- **Depth-buffer blending** comparing the water surface against the geometry behind it (that flared underwater bank paying off immediately) for smooth shallow-to-deep color and alpha.
- **Luminous caustic shimmer lines** along stepped wave ridges instead of harsh dark ink outlines.
- **Fresnel sky reflection** so grazing angles catch a liquid sheen.
- **Pulsing shoreline foam** wrapping around the cliff base with a subtle emissive lift so it reads even from the top of the mountain.
- **Distance & horizon fade** blending distant detail down and melting the outer edge smoothly into the sky.

![Close-up of the cobblestone cliff edge meeting pulsing shoreline foam and caustic shimmer lines](../../assets/cauldron-master-devlog-3/04_shoreline_foam_and_shimmer.png)
*Much better. You can actually tell it's water instead of someone's spilled laundry detergent.*

<details>
<summary><strong>For the shader nerds: depth fade, caustic shimmer, and shoreline foam</strong></summary>

Here's the core fragment logic from `nodes/map/water_shader.gdshader`:

```glsl
	// Scene depth behind the water surface.
	float depth_raw = texture(depth_texture, SCREEN_UV).x;
	vec4 scene_view = INV_PROJECTION_MATRIX * vec4(SCREEN_UV * 2.0 - 1.0, depth_raw, 1.0);
	scene_view.xyz /= scene_view.w;
	vec3 scene_world = (INV_VIEW_MATRIX * vec4(scene_view.xyz, 1.0)).xyz;
	float water_depth = max(world_pos.y - scene_world.y, 0.0);
	float view_gap = max((-scene_view.z) - (-VERTEX.z), 0.0);
	float edge_dist = min(water_depth, view_gap);

	// Real depth-based shallow-to-deep ocean color, modulated gently by stepped wave bands.
	float depth01 = 1.0 - exp(-water_depth / max(depth_fade_distance, 0.001));
	float stepped = getDepth(h_c, steps);
	float color_t = clamp(depth01 - (stepped - 0.5) * surface_pattern_strength * mix(0.25, 1.0, detail_fade), 0.0, 1.0);
	vec3 col = mix(color_shallow.rgb, color_deep.rgb, color_t);
	float alpha = mix(color_shallow.a, color_deep.a, depth01);

	// Luminous caustic/shimmer ridge lines (watery highlight instead of black ink).
	if (shimmer_lines_enabled && detail_fade > 0.01) {
		float delta = shimmer_thickness;
		float n_up    = getDepth(getNoise(xz + vec2(0.0,  delta), t), steps);
		float n_down  = getDepth(getNoise(xz + vec2(0.0, -delta), t), steps);
		float n_left  = getDepth(getNoise(xz + vec2(-delta, 0.0), t), steps);
		float n_right = getDepth(getNoise(xz + vec2( delta, 0.0), t), steps);
		bool is_edge = (n_up != stepped) || (n_down != stepped) || (n_left != stepped) || (n_right != stepped);
		if (is_edge && stepped >= 0.5) {
			float shimmer_mix = shimmer_color.a * detail_fade;
			col = mix(col, shimmer_color.rgb, shimmer_mix);
		}
	}

	// Fresnel sky reflection (gives the surface a real liquid sheen).
	float fresnel = pow(1.0 - clamp(dot(NORMAL, VIEW), 0.0, 1.0), fresnel_power);
	col = mix(col, reflection_color.rgb, fresnel * reflection_strength);
	alpha = mix(alpha, 1.0, fresnel * 0.45);

	// Bold shoreline foam wrapping around cliffs and objects (visible even from atop the island).
	float shore_noise = snoise(vec3(xz * 0.25, t * 0.55)) * 0.5 + 0.5;
	float surge = sin(t * shore_wave_speed + shore_noise * TAU) * shore_wave_amplitude;
	float d_shore = edge_dist + surge;

	float contact_edge = shore_contact_width + (shore_noise - 0.5) * 0.45;
	float contact_mask = 1.0 - smoothstep(contact_edge - 0.12, contact_edge + 0.12, d_shore);
	float band_wave = sin(edge_dist * shore_wave_frequency - t * shore_wave_speed + shore_noise * 3.0);
	float outer_fade = 1.0 - smoothstep(shore_foam_width * 0.55, shore_foam_width, edge_dist);
	float outer_band = smoothstep(0.35, 0.65, band_wave) * outer_fade * smoothstep(0.25, 0.55, shore_noise + outer_fade * 0.4);
	float shore_foam = clamp(max(contact_mask, outer_band), 0.0, 1.0);

	col = mix(col, foam_color.rgb, shore_foam);
	alpha = mix(alpha, foam_color.a, shore_foam);

	// Blend distant ocean smoothly into the sky horizon.
	col = mix(col, horizon_color.rgb, horizon_fade);
	alpha = mix(alpha, 1.0, horizon_fade);
```

</details>

---

## Step 3: Naming my physics layers and giving the ocean teeth

With the island looking like an island, there was still one tiny flaw: you could bunny-hop straight off the cliff into the water and just keep falling forever like a cartoon character who forgot to look down.

Before wiring up a kill zone, I finally stopped memorizing collision layer numbers and named all five 3D physics layers in `project.godot`:

- Layer 1: `world`
- Layer 2: `player`
- Layer 3: `hurts_player`
- Layer 4: `enemy`
- Layer 5: `hurts_enemy`

Then I added a tiny `KillZone` scene extending `Hitbox` (sitting on `hurts_player` so the player's `Hurtbox` catches it automatically) and updated `PlayerState.take_damage()` to skip the usual hit-point decrement and call `kill()` immediately whenever the incoming hitbox is a `KillZone`.

![The player capsule standing at the edge of the grassy cliff staring out over the ocean](../../assets/cauldron-master-devlog-3/05_player_at_cliff_edge.png)
*One wrong bhop away from discovering whether the water is decorative or fatal.*

<details>
<summary><strong>For the combat/FSM nerds: <code>KillZone</code> and <code>PlayerState.take_damage()</code></strong></summary>

`nodes/shared/combat/kill_zone.gd` is literally two lines long because `Hitbox` and `Hurtbox` already do the heavy lifting:

```gdscript
class_name KillZone
extends Hitbox
```

And `nodes/player/states/player_state.gd` checks `hitbox is KillZone` to trigger an instant kill regardless of remaining hits:

```gdscript
func take_damage(hitbox: Hitbox) -> bool:
	if _character_stats.current_hit <= 1 or hitbox is KillZone:
		kill()
		return true
	_character_stats.damage()
	_model.change_state("take_damage")
	return true
```

</details>
