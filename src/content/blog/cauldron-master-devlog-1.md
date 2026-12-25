---
title: "Cauldron Master — Devlog #1: I Tried to Make Cliffs and Made Grass Walls Instead"
date: 2026-12-25
description: "Teaching Godot 4.8 to generate a 3D arena without trapping the player, accidentally inventing vertical grass, and breaking my own sliders for fun."
author: Thaiminh2022
tags: ["godot", "devlog", "procedural-generation", "shaders", "gamedev"]
---

# Cauldron Master — Devlog #1: I Tried to Make Cliffs and Made Grass Walls Instead

I'm making a 3D horde-survival game in Godot 4.8 called **Cauldron Master**. You spawn at a cauldron, run out across the map collecting materials while a pile of monsters chases you, and sprint back to the cauldron to craft better weapons.

Naturally, before adding a player, a cauldron, or a single monster, I spent all my time fighting the ground.

---

## Step 1: The `super borke` era

Every procedural map generator starts humble. Mine started with a commit I literally named `super borke`, which threw a null error on regenerate and rewarded me with a blinding white rectangle with one suspicious dent in the back:

![Early broken build: untextured white slab](../../assets/cauldron-master-devlog-1/01_super_borke.png)
*Peak level design. 10/10 would walk into the void again.*

A few fixes later I had actual plateaus, ramps, and a softlock checker so you can't accidentally drop into a hole and live there forever. It worked! It just looked like a radioactive lime math textbook:

![Prototype lime checker arena](../../assets/cauldron-master-devlog-1/02_prototype_checker_arena.png)
*Technically playable. Visually illegal.*

---

## Step 2: Vertical grass (not a feature)

Since the map is generated from code, it has no UVs, so slapping a normal texture on it wasn't going to cut it. I grabbed some chunky PSX grass and cobblestone textures and built a shader that projects textures from all three axes and checks how flat a surface is: flat = grass, vertical wall = cobblestone.

I wired the whole thing up, hit save, and got… grass walls. Every single cliff was covered in vertical grass, except for one tiny sad corner of cobblestone on the far edge of the map:

![Smooth normals bug causing grass cliffs](../../assets/cauldron-master-devlog-1/03_smooth_normals_bug.png)
*Spot the one single pixel of cobblestone fighting for its life on the right.*

Turns out Godot smooths lighting normals across shared corners by default. Because every cliff wall was touching a flat grass floor at the top *and* the bottom, Godot averaged them together and convinced my shader that vertical 90-degree cliffs were basically flat ground.

One single line of code later (`set_smooth_group(-1)` to tell Godot to stop smoothing across faces), the cliffs finally remembered they were rocks:

![Fixed triplanar PSX grass tops and cobblestone cliffs](../../assets/cauldron-master-devlog-1/04_triplanar_cobble_cliffs.png)
*One line of code. Honestly kind of insulting how fast that fixed it.*

<details>
<summary><strong>For the shader nerds: how it works + the Godot 4 <code>.gdshader</code> code</strong></summary>

Two quick gotchas if you're building this in Godot 4:
1. `VERTEX` and `NORMAL` inside `fragment()` are in **view space** (relative to the camera), so your textures will slide around when you rotate the camera unless you convert them to world space in `vertex()` with `MODEL_MATRIX` and pass them down via `varying`.
2. Add `source_color, filter_nearest_mipmap, repeat_enable` on your `sampler2D` uniforms so PSX pixels stay crisp, tile infinitely, and don't look washed out.

```glsl
shader_type spatial;

uniform sampler2D top_texture : source_color, filter_nearest_mipmap, repeat_enable;
uniform sampler2D side_texture : source_color, filter_nearest_mipmap, repeat_enable;

uniform float uv_scale : hint_range(0.05, 2.0) = 0.2;
uniform float slope_threshold : hint_range(0.0, 1.0) = 0.5;
uniform float slope_blend : hint_range(0.001, 0.5) = 0.1;
uniform float triplanar_sharpness : hint_range(1.0, 16.0) = 4.0;
uniform float roughness : hint_range(0.0, 1.0) = 0.9;

varying vec3 world_pos;
varying vec3 world_normal;

void vertex() {
	world_pos = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz;
	world_normal = normalize((MODEL_MATRIX * vec4(NORMAL, 0.0)).xyz);
}

vec3 sample_triplanar(sampler2D tex, vec3 pos, vec3 weights) {
	vec3 x_proj = texture(tex, pos.zy * uv_scale).rgb;
	vec3 y_proj = texture(tex, pos.xz * uv_scale).rgb;
	vec3 z_proj = texture(tex, pos.xy * uv_scale).rgb;
	return x_proj * weights.x + y_proj * weights.y + z_proj * weights.z;
}

void fragment() {
	vec3 n = normalize(world_normal);
	vec3 weights = pow(abs(n), vec3(triplanar_sharpness));
	weights /= (weights.x + weights.y + weights.z);

	vec3 top_col = sample_triplanar(top_texture, world_pos, weights);
	vec3 side_col = sample_triplanar(side_texture, world_pos, weights);

	float top_mask = smoothstep(
		slope_threshold - slope_blend,
		slope_threshold + slope_blend,
		n.y
	);

	ALBEDO = mix(side_col, top_col, top_mask);
	ROUGHNESS = roughness;
}
```

</details>

---

## Step 3: Real stairs and cleaning up my spaghetti

At this point I realized two things:
1. My `step_height` slider was doing double duty — raising it made the mountain taller, *and* turned every ramp into a ski jump.
2. My `map.gd` script had quietly grown into a 450-line monster doing four different jobs.

So I split total map height (`max_height`) away from climbable ramp height (`step_height`). Now if a cliff is too tall for one ramp, the generator automatically carves a little staircase with flat landings in between (ramp → flat landing → ramp → top).

I also split `map.gd` into four separate child nodes (`TerrainGenerator`, `RampConnector`, `SoftlockResolver`, `MapMeshBuilder`) with zero dependencies between them, mostly so future-me can tell what's happening without reading 400 lines of code.

<details>
<summary><strong>For the architecture nerds: pipeline layout & multi-step staircase math</strong></summary>

```text
Map (map.gd — thin orchestrator)
├── TerrainGenerator   # builds plateau tiers (Mountain Arena / Ridged Canyons / Noise Plateaus)
├── RampConnector      # carves single-step & multi-step (ramp + flat landing) climbs
├── SoftlockResolver   # BFS reachability + return check against the largest flat plateau
├── MapMeshBuilder     # flat-shaded ArrayMesh (set_smooth_group(-1))
└── MapMesh
```

For any two touching plateau regions with height difference `delta_h`:
- `steps = ceil(delta_h / step_height)`
- `span = 2 * steps - 1` cells carved across the cliff boundary, alternating `Ramp` (even indices) and flat intermediate landing (odd indices).
- Example (`0` → `10` with `step_height = 5`): `0→5 ramp`, `5 flat`, `5→10 ramp`, `10 flat`.

</details>

Here's how the two new terrain modes turned out:

![Mountain Arena with central landmark and outer ridges](../../assets/cauldron-master-devlog-1/05_mountain_arena_staircases.png)
*`Mountain Arena`: one big central peak with lower outer ridges to kite around.*

![Ridged Canyons terrain mode](../../assets/cauldron-master-devlog-1/06_ridged_canyons.png)
*`Ridged Canyons`: longer ridge walls and winding valleys.*

---

## Bonus: Never leave a dev alone with Inspector sliders

I got curious what happens if you turn off smoothing, crank noise frequency way up, and set `max_height` to 55. Turns out you accidentally generate downtown Manhattan made entirely out of cobblestones:

![Intentional slider chaos: cobblestone skyscraper spikes](../../assets/cauldron-master-devlog-1/07_chaos_spikes.png)
*Honestly might keep this as a secret cursed difficulty mode.*
