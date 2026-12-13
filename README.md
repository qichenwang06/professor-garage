# The Professor · TSJ Workshop

[**Open the 3D workshop**](https://qichenwang06.github.io/professor-garage/) &nbsp; · &nbsp; [Illustrated guide](https://qichenwang06.github.io/professor-garage/docs/field-notes.html) &nbsp; · &nbsp; [Compare ten views](https://qichenwang06.github.io/professor-garage/docs/photo-match.html)

[![The gold and teal Professor robot beside the workshop bench, rendered in 3D](previews/Workshop.jpg)](https://qichenwang06.github.io/professor-garage/)

Select **Demo all joints** to see how the Professor moves. Pause the tour to inspect a part, then drag to orbit or pinch to zoom. On a phone, tap **Drives** to open the sliders.

| Explore | What to try |
| --- | --- |
| [Chest](https://qichenwang06.github.io/professor-garage/#Chest) | Follow a chain from the shelf motor up to a moving shoulder plate. |
| [Pinions](https://qichenwang06.github.io/professor-garage/#Pinions) | Turn both inputs equally for roll, or in opposite directions for tilt. |
| [Electronics](https://qichenwang06.github.io/professor-garage/#Electronics) | Look behind the stand and select a board to inspect it. |
| [Photo match](https://qichenwang06.github.io/professor-garage/#match/A032) | Choose **Head** and drag the **Wipe** divider across the jaw to compare the two models. |

**Keyboard** &nbsp; `Space` pauses playback, `C` toggles cutaway, `L` changes lighting, `H` hides controls, `P` opens Photo match and `R` resets the view.

## About this reconstruction

The model follows workshop photographs, video and measurements. The gesture recreates visible poses. Travel limits, hidden clearances and wiring are estimates for the simulation. The [comparison study](https://qichenwang06.github.io/professor-garage/docs/photo-match.html) measures visible alignment in image pixels.

The website ships with renders, interactive meshes and camera data. The original photographs, recordings, scan and editable CAD assemblies are excluded. **Open photos** lets anyone who has a matching full-size workshop JPEG compare it in their browser. The viewer checks the view code and dimensions locally. It does not upload the image.

## Run locally

Use a browser with WebGL. After cloning this repository, run `python3 -m http.server 8000 --bind 127.0.0.1` from the repository root and open [http://127.0.0.1:8000/](http://127.0.0.1:8000/). All runtime files are included. GitHub Pages serves the root of `main` directly.

## Credits

Jesse_M created the mechanical reference assembly and the reference head and Torso Version 3. The adapted shell designs retain their [Attribution–NonCommercial–ShareAlike terms and source credits](assets/JESSE-M-SHELLS-LICENSE.txt). [Three.js and OrbitControls](assets/THREE-LICENSE.txt) are distributed under the MIT license.
