---
title: "Cauldron Master — Devlog #4: Blowing Up My Own Ankles and Climbing Grass by Mistake"
date: 2027-01-01
description: "Rebuilding player movement around a bomb-my-own-heels button, launching myself into orbit, accidentally rock-climbing a gentle grass hill, and convincing cliffs to stop slapping me backwards."
author: Thaiminh2022
tags: ["godot", "devlog", "movement", "wall-climb", "gamedev"]
---

Back in Devlog #2 I bragged about my neat 11-state character controller with stair-snapping and two separate velocity vectors fighting over the wheel.

It was great right up until I wanted explosions to launch me across the map and cliffs to be climbable. Every time I touched one state, three parent classes filed a complaint, and the speed cap kept mugging my knockback like a bouncer at a quiet library. So I burned the whole pile down to five flat states and started testing things the only honest way: by breaking them.

---

## Scenario 1: The "detonate behind my own heels" button

If a horde-survival game has explosions, getting caught in a blast shouldn't just nudge you two inches. It should fling you across four plateaus so you can hold Space on landing and bunny-hop away at 20 m/s like you meant to do it.

To test that without waiting for enemies to exist, I wired up a quick debug overlay and bound **`G`** to spawn an explosion right behind my ankles:

![Player mid-flight after pressing G to trigger a test explosion, flying at 17.37 m/s with radial speed blur](../../assets/cauldron-master-devlog-4/01_explosion_sling_hud.png)
*Pressing G to blow up my own heels is now my primary unit test.*

That felt awesome. Naturally, the very next thing I did was crank the explosion strength slider to `80` just to see what would happen.

What happened is I achieved low Earth orbit:

![Cranking explosion strength to 80 launches the player 47 m/s horizontally and 34 m/s upward high above the entire island](../../assets/cauldron-master-devlog-4/02_explosion_orbit_chaos.png)
*Turned the blast slider up "just a little." The cauldron is now in another zip code.*

---

## Scenario 2: Free-soloing a mildly tilted lawn

Next up: climbing the `2.5m` cobblestone cliffs without having to hunt for a ramp every time a horde corners you.

Instead of doing all the wall detection in invisible math, I bolted two actual raycast sensors directly onto the player — one at chest height, one at forehead height — so I can see and drag them around in the editor.

Then I forgot to tell the chest sensor the difference between a vertical cliff and a gentle `26.5°` grass ramp. I walked up to a hill and my character immediately went into full Spiderman mode:

![Without slope filtering, the player enters wall_climb mode on a gentle 26.5-degree grass ramp with the orange chest ray poking into the lawn](../../assets/cauldron-master-devlog-4/03_ramp_climb_bug.png)
*Forgot to filter out slopes. My character is now bravely mountain-climbing a mildly tilted lawn.*

One slope check later, grass ramps went back to being ramps, and cobblestone cliffs actually worked. Both rays hitting rock means keep climbing:

![Player scaling a 2.5m cobblestone cliff at 13 m/s with both chest and head rays hitting the rock in orange](../../assets/cauldron-master-devlog-4/04_wall_climb_sensors.png)
*Both rays hitting rock = scramble straight up the cliff.*

And the exact split-second the head ray clears the cliff rim while the chest ray is still touching rock, the player automatically pops up and forward onto the plateau instead of stubbing their toes on the edge and falling back down:

![Player at the cliff rim with the chest ray hitting rock in orange and the head ray clearing the top in green, popping onto the grass plateau](../../assets/cauldron-master-devlog-4/05_ledge_pop_sensors.png)
*Orange chest ray, green head ray, clean vault onto the grass.*

---

## Scenario 3: The cliff that kept rejecting me

Once basic climbing felt good, I noticed one annoying thing: pressing Space while climbing kicked me *away* from the wall. What I actually wanted was for tapping Space on a cliff to make me scramble up faster.

So I swapped out the wall-climb bounce for a fast upward surge, hit Play, ran full speed at a cobblestone wall, tapped Space — and immediately got yeeted backwards across the arena anyway:

![Mid-air betrayal: trying to climb-jump a cliff launches the player backwards at 16 m/s while still facing the wall](../../assets/cauldron-master-devlog-4/06_wall_bounce_betrayal.png)
*Tapped Space to scale the cliff faster. The cliff politely declined and mailed me back to the previous plateau.*

Turns out the air state was catching the jump *before* wall-climbing even got a turn — and then doing it a second time the exact moment my climb stamina ran out. Flipping the order so pushing into a wall always climbs up (and never bounces you backwards) finally made the cliffs cooperate.

<details>
<summary><strong>Quick peek under the hood: the two-ray ledge check &amp; the anti-bounce fix</strong></summary>

`WallSensor` uses two `RayCast3D` children (`ChestRay` and `HeadRay` on layer 1) so ledge clearance is literally one boolean:

```gdscript
if chest_ray.is_colliding() and is_climbable_normal(chest_ray.get_collision_normal()):
	has_wall = true
	wall_normal = _flatten_normal(chest_ray.get_collision_normal())
	is_ledge_clear = not head_ray.is_colliding()
```

And in `AirState.check_transition()`, checking `can_grab()` first (and blocking bounce-offs while pushing into the wall) stops the cliff from kicking you away when you tap Space to scramble upward:

```gdscript
var wall := _mfsm.sensors.wall
if wall.can_grab(_mfsm.input.move_dir) and _mfsm.motion.climb_stamina > 0.0:
	return &"wall_climb"
var pushing_into_wall := wall.is_pushing_into_wall(_mfsm.input.move_dir)
if not pushing_into_wall and wall.can_wall_jump() and _mfsm.wants_wall_jump():
	_mfsm.perform_wall_jump(wall.wall_normal)
	return &""
```

</details>
