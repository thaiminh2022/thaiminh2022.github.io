---
title: "Cauldron Master — Devlog #3: Draining the Ocean and Frankenstein-ing a Water Shader"
date: 2026-12-27
description: "Giving a floating dirt slab a seabed and a flared underwater bank, then walking through three water shaders before merging Cartoon 3D Water with depth-based shoreline foam."
author: Thaiminh2022
tags: ["godot", "devlog", "shaders", "water", "procedural-generation", "gamedev"]
---

A floating chunk of grass and cobblestone feels less like a fantasy arena and more like a diorama someone dropped in a grey void. So this time I surrounded the map with a `4000×4000` ocean — and spent most of my time figuring out what goes *under* the water and which shader actually looks right on top of it.

---

## Step 1: Draining the ocean to see the seabed and underwater bank

Before worrying about shaders, there's a boring geometry problem: if the map's outer cliffs drop straight down into nothing, any water shader that checks scene depth jumps from `0` to `∞` in a single pixel. That leaves you with zero shallow turquoise gradient and zero gradual shoreline foam.

So I added two pieces of underwater geometry:

- A flat `4000×4000` **`SeabedMesh`** textured with dirt, sitting underneath the ocean at `sea_level - seabed_depth` and centered dynamically by `Map._setup_ocean()`.
- A sloped **underwater bank** (`MapMeshBuilder._add_underwater_bank()`) flaring outward by `28.0` units around all four sides of the map down to the seabed.

Here's what the map looks like with `WaterMesh` hidden so you can actually see the `SeabedMesh` and the flared bank sloping down from the cobblestone cliffs:

![Drained ocean showing the dirt SeabedMesh and the 28-unit flared underwater bank sloping down from the cliffs](../../assets/cauldron-master-devlog-3/01_seabed_and_underwater_bank.png)
*Drained the whole ocean just to prove the seabed and the 28-unit underwater bank actually exist. (Yes, the triplanar grass shader still thinks the underwater slope is a lawn.)*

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

## Step 2: Three water shaders from the exact same cliff

With the underwater bank in place, I needed a water shader (`nodes/map/water_shader.gdshader`) that actually matched the chunky PSX grass and cobblestone cliffs. All three comparison shots below are taken from the **exact same camera angle** so you can see how each step changed the look.

### Attempt 1 & 2: Writing it myself, then Stylized Procedural Water

I started by trying to write the whole water shader from scratch. After wrestling with it for a bit, I humbled myself and tried [Stylized Procedural Water (Zero Textures, Waves, Foam)](https://godotshaders.com/shader/stylized-procedural-water-zero-textures-waves-foam/) from GodotShaders.

It's a clean zero-texture shader — smooth layered noise waves, soft shallow-to-deep color blending, and a glossy Fresnel sheen. The catch for this game is that it looks a little too *soft and cloudy* right next to crisp, flat-shaded cobblestone cliffs:

![Smooth procedural teal water meeting the cobblestone cliff with no sharp bands or shoreline wrap](../../assets/cauldron-master-devlog-3/02_shader_stylized_procedural.png)
*Smooth, zero-texture procedural water — nice on its own, a little too misty next to chunky PSX cliffs.*

### Attempt 3: Cartoon 3D Water (great bands, no shoreline)

Next I tried [Cartoon 3D Water](https://godotshaders.com/shader/cartoon-3d-water/) from GodotShaders. Instantly closer to the vibe I wanted: crisp stepped 3D simplex noise bands that play way nicer with low-poly cliffs.

The problem was right at the water's edge — Cartoon 3D Water doesn't check where it touches geometry, so there's no depth-based shoreline foam wrapping around the island, and the dark ink outlines felt way too heavy across an entire ocean:

![Stepped cel-shaded blue cartoon water with dark black ink outlines and no shoreline foam](../../assets/cauldron-master-devlog-3/03_shader_cartoon_no_shoreline.png)
*Stepped Cartoon 3D Water style with dark ink outlines — awesome bands, but the water just slices straight into the cliff with no shoreline.*

### Today's merged shader: Cartoon 3D Water + my own shoreline foam

Instead of starting over a fourth time, I Frankenstein-merged the pieces I liked into `nodes/map/water_shader.gdshader`:

- **Kept from Cartoon 3D Water:** dual-octave 3D simplex noise (`snoise`) quantized with `getDepth(n, steps)` for crisp stylized wave bands.
- **Merged in from my own shader:** scene depth-buffer checks (`water_depth` and `view_gap`) feeding an exponential shallow-to-deep turquoise gradient over the 28-unit underwater bank, plus pulsing animated **shoreline foam** with a subtle emissive lift so it stays readable from high up.
- **Swapped the dark outlines:** replaced heavy black ink lines with thin, bright **caustic shimmer lines** along stepped wave ridges.
- **Liquid finish:** added finite-difference normals so specular light ripples across the surface, Fresnel sky reflections at grazing angles, and distance/horizon fade so the `4000×4000` plane melts smoothly into the sky.

![Merged water shader from the same angle showing turquoise shallow gradient, pulsing white shoreline foam, and luminous caustic shimmer lines](../../assets/cauldron-master-devlog-3/04_merged_shoreline_closeup.png)
*Same cliff, same camera angle: depth-based turquoise shallows, pulsing shoreline foam, and bright shimmer lines instead of black ink.*

And pulled back to show the full island:

![Wide overview of the procedural island surrounded by the merged stylized ocean fading into the sky horizon](../../assets/cauldron-master-devlog-3/05_island_ocean_overview.png)
*From floating dirt slab to an actual island surrounded by water fading into the horizon.*

<details>
<summary><strong>For the shader nerds: the merged fragment logic (<code>nodes/map/water_shader.gdshader</code>)</strong></summary>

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

	// Luminous caustic/shimmer ridge lines (replaces Cartoon 3D Water's dark ink outlines).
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

	// Bold shoreline foam wrapping around cliffs and objects.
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
