# The Professor · TSJ Workshop

[**Open the 3D workshop**](https://qichenwang06.github.io/professor-garage/) &nbsp; · &nbsp; [Illustrated guide](https://qichenwang06.github.io/professor-garage/docs/field-notes.html) &nbsp; · &nbsp; [Original ten views](https://qichenwang06.github.io/professor-garage/docs/photo-match.html)

[![The gold and teal Professor robot beside the workshop bench, rendered in 3D](previews/Workshop.jpg)](https://qichenwang06.github.io/professor-garage/)

## Move the four waist servos

[**Drive the waist**](https://qichenwang06.github.io/professor-garage/#Waist&drives) · [See the offset crank](https://qichenwang06.github.io/professor-garage/#SideLink&waist-left-side&drives) · [Compare 16 trials](https://qichenwang06.github.io/professor-garage/docs/drive-test.html#compare)

| In the Waist tab | What to watch |
| --- | --- |
| Pitch · upper 18 and 20 | The ends of the short servo arms move the silver rods. Both side plates pivot on the lower hinge. |
| Roll · lower 17 and 19 | The two round horns pull against fixed base studs. Both sides support the leaning cradle. |
| Test one | An unpowered partner has zero motor torque. Holding resists the motion up to the estimated limit. |
| Load | Add a spring or lock either axis where it is. Compare the requested and actual lean. |

[![Off-center crank and silver rod on the upper left drive](previews/UpperLink.jpg)](https://qichenwang06.github.io/professor-garage/#SideLink&drives)

**Try the same command twice.** Start drive 18 at +18° against the test spring, first with drive 20 [unpowered](https://qichenwang06.github.io/professor-garage/#SideLink&drives&trial18&spring), then [holding](https://qichenwang06.github.io/professor-garage/#SideLink&drives&trial18&spring&hold). At one simulated second, forward lean in the reference runs was 4.20° and 0.84°. The bars on the comparison page show recorded results. The Garage integrates each run live.

The Garage uses MuJoCo 4.2.0 in a local browser worker. One 0.5 ms step advances the 20 torque-controlled outputs, rigid links, 84 rollers and 454 exposed gear and sprocket teeth. The speed indicator shows simulated seconds per real second. Slow machines keep all contacts. The photo comparison tool pauses the solver while it matches a still view.

## Move the shoulders and neck

[Rotate the arm](https://qichenwang06.github.io/professor-garage/#Pinions&drives&inspection&rotate) · [Raise and lower it](https://qichenwang06.github.io/professor-garage/#Pinions&drives&inspection&raise) · [See the neck lean servo](https://qichenwang06.github.io/professor-garage/#Lean&neck-lean&drives&inspection) · [Replay the lean](https://qichenwang06.github.io/professor-garage/#Lean&drives&servos&inspection&replay)

**Arms** has two controls for each shoulder pair. **Rotate arm** turns the pinions together. **Raise / lower** turns them in opposite directions. Watch the two gold markers on the actual input gears. The numbers measure position from Home, with clockwise positive when looking into the shoulder from outside.

| From Home | Pinion 1 | Pinion 2 | Result |
| --- | ---: | ---: | --- |
| Rotate arm +24° | +24° | +24° | Ideal rotation is 24°. |
| Raise / lower +12° | +24° | −24° | Ideal outward lift is 12°. |

The controller requests equal increments on both pinions. A shaft fault or a synchronization error brakes the pair. If either reaches its limit, both stop. A change that needs both rotation and lift runs in two paired steps. You can inspect either pinion separately. Each one opens the same paired controls.

**Head → Lean** opens the green tube. Try **Individual servos → Neck lean**, then change **Neck turn**. The lower motor turns the head and rides with the tube as it leans. The shoulder axle stays on the white posts behind the bracket. The internal mount, shaft connection and ±8° range are estimates. The animation runs entirely in the browser and sends no commands to the robot.

[![The two pinions at +24° and −24°](previews/PairedShoulder.jpg)](https://qichenwang06.github.io/professor-garage/#Pinions&drives&inspection&raise)

## Follow the neck drive

[**Look along the axle**](https://qichenwang06.github.io/professor-garage/docs/chest-review.html#section) · [**Compare 16 fitted views**](https://qichenwang06.github.io/professor-garage/docs/chest-review.html) · [**Orbit the side plate**](https://qichenwang06.github.io/professor-garage/#Bracket&drives&inspection&replay)

The black servo bracket moves with the green drum. The shoulder axle runs behind the bracket through two white posts. Open [Drive](https://qichenwang06.github.io/professor-garage/#NeckDrive&drives&inspection&replay) to follow the collar and lower coupling as they turn. Open [Axle](https://qichenwang06.github.io/professor-garage/#Axle&drives&inspection&replay) to see the drum move relative to the fixed collars. Use **Head pose → Neck lean** to scrub the arc manually.

The two replays follow the timing of 260 frames of workshop footage. A hand moved the neck in the second sequence. The pivot position, travel and hidden transmission are estimates. Distances in the interactive section describe the model.

## Look inside the head

[**Open the left ear**](https://qichenwang06.github.io/professor-garage/#Ear&drives) · [**Look up at the neck**](https://qichenwang06.github.io/professor-garage/#Neck&drives) · [**Compare 22 views**](https://qichenwang06.github.io/professor-garage/docs/head-review.html)

Try [the rear shell](https://qichenwang06.github.io/professor-garage/#match/5316), [the exposed pivot](https://qichenwang06.github.io/professor-garage/#match/5318) and [the green neck sleeve](https://qichenwang06.github.io/professor-garage/#match/5330). Drag the **Wipe** divider to see how the geometry changed. Both models use the same fitted view, including camera roll and cover selection. In the main scene, **Ear covers** removes either housing or both.

[**Open the moving head**](https://qichenwang06.github.io/professor-garage/#Linkage&head-a&drives) · [**Reveal all 20 actuators**](https://qichenwang06.github.io/professor-garage/#Front&actuators)

Play **Nod** under **Head pose**. Switch to **Individual servos** to hold the angle, then move **Head A**. Its disc turns while B holds. The two silver rods keep the same length as the deck tips. On a phone, tap **Drives** to open the controls.

[![A gold servo and a teal disc, link and central pivot shown through the cutaway head](previews/HeadLinkage.jpg)](https://qichenwang06.github.io/professor-garage/#Linkage&head-a&servos&drives)

Toggle **Actuators**, then pick a motor through the covers or from the list. Gold identifies the motor, teal follows the drive and pale blue shows parts it carries. The 20 modeled positions include six per arm, two in the head, two in the neck and four at the waist. The waist traces are provisional and stay still. The model moves independently of the physical robot.

Select **Arm tour** to inspect both arms. Pause, drag to orbit and pinch to zoom.

| Explore | What to try |
| --- | --- |
| [Chest](https://qichenwang06.github.io/professor-garage/#Chest) | Follow a chain from the shelf motor up to a moving shoulder plate. |
| [Pinions](https://qichenwang06.github.io/professor-garage/#Pinions) | Try **Rotate arm** or **Raise / lower** and follow the two gear markers. |
| [Electronics](https://qichenwang06.github.io/professor-garage/#Electronics) | Look behind the stand and select a board to inspect it. |
| [Photo match](https://qichenwang06.github.io/professor-garage/#match/A032) | Choose **Head** and drag the **Wipe** divider across the jaw to compare the two models. |

**Keyboard** &nbsp; `A` reveals the actuators, `Space` pauses playback, `C` toggles cutaway, `L` changes lighting, `H` hides controls, `P` opens Photo match and `R` resets the view.

## About this reconstruction

The model follows workshop photographs, video and measurements. The gesture recreates visible poses. The open head was moved by hand. Both drive signs, the rod dimensions and the connection to the lower neck drive are estimates. Travel limits, hidden clearances and wiring are estimates for the simulation. The [comparison study](https://qichenwang06.github.io/professor-garage/docs/photo-match.html) measures visible alignment in image pixels.

The website ships with renders, interactive meshes and camera data. The original photographs, recordings, scan and editable CAD assemblies are excluded. **Open photos** can match a local JPEG or PNG to its view code and dimensions. Images stay in the browser tab.

## Run locally

Use a modern browser with WebGL and WebAssembly. Open the downloaded index.html directly to run offline. No login, Python package or separate physics installation is needed for this view. After cloning this repository, run `python3 -m http.server 8000 --bind 127.0.0.1` from the repository root and open [http://127.0.0.1:8000/](http://127.0.0.1:8000/). All runtime files are included. GitHub Pages serves the root of `main` directly.

The simulation has no hardware output. Motor caps, speed, inertia, linkage dimensions and the enclosed neck coupling are estimates. The exposed teeth collide in the dynamics model. Shell and wire clearances have separate sample checks. Use the results to study motion and control. Real loads, impact forces and safe travel need physical measurements.

## Credits

Jesse_M created the mechanical reference assembly and the reference head and Torso Version 3. The adapted shell designs retain their [Attribution–NonCommercial–ShareAlike terms and source credits](assets/JESSE-M-SHELLS-LICENSE.txt). [Three.js and OrbitControls](assets/THREE-LICENSE.txt) are distributed under the MIT license.

[MuJoCo](https://github.com/google-deepmind/mujoco) is distributed under the [Apache 2.0 license](assets/dynamics/LICENSE) with [third-party notices](assets/dynamics/LICENSES_THIRD_PARTY.md). The packaged browser build uses the official single-threaded WebAssembly binary. JavaScript bindings were adapted for offline use and a content policy that prohibits JavaScript evaluation from strings.
