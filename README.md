# APEX • MR Car Configurator

[Launch the configurator](https://etsmiltos.github.io/MR-Car-Configurator/) · [Vehicle credits and licenses](CREDITS.md)

Noncommercial Mixed Reality university project. Use a current WebGL browser. All runtime dependencies and models are local. From this directory run `python -m http.server 8080` (Windows also supports `py -m http.server 8080`) or use VS Code Live Server. Visit http://localhost:8080/ instead of opening the file directly. GitHub Pages serves main from the repository root over HTTPS.

## Controls

| In the scene | Keyboard | Result |
| --- | --- | --- |
| Top arrows | 1–6 | Select BMW, Corvette, Mustang, Lamborghini, Nissan or Porsche |
| F or swatch | C | Factory finish or next paint |
| Curved arrows or mouse drag | Left / right | Rotate |
| 360° Auto | Space | Start or stop the turntable |
| Minus / plus | − / + | Scale in 10% steps |
| Reset | R | Restore factory paint, starting angle and size for this car |

Wait for each load to finish. Refresh to restart. The two factory-only models use shared or ambiguous surface materials. The Corvette starts with its panels open. The Nissan has visibly simpler materials. Loads can take several seconds on mobile GPUs.

## Quest 3 test protocol

Open the HTTPS page in the headset browser and grant requested permissions. Supported modes expose Enter VR and Enter AR. Point a controller at the floating panel and press its trigger. Check both hands, text legibility and one action per press. In VR check the platform and six vehicle changes. In AR check passthrough, then look down toward a horizontal surface. When the green ring appears, pull the trigger away from the panel to place or move the car. If hit testing is unavailable the small model stays at its initial position. Tracking is session-local. Exit using the headset system controls and check the studio returns. No persistent anchors or hand gestures. Physical headset testing is pending.

## How it works

1. **index.html** loads the bundled A-Frame engine (including Three.js), camera and lights. **style.css** styles the browser header and entry buttons.
2. **js/main.js** holds selection, rotation and scale. The pivot carries both the normalized vehicle and its contact shadow. The render callback advances rotation with elapsed time. The XR session changes the studio visibility, panel distance and placement scale. Hit poses are measured in the renderer's reference space.
3. **js/cars.js** uses GLTFLoader to read scene.gltf, scene.bin and textures. A bounding box gives the ground level, center and longest horizontal extent. A parent group normalizes length to 4.5 scene units. The artist's original material is retained for Reset. BMW Material_692, Corvette Body_Color, Mustang carpaint (body panels only) and Porsche TwiXeR_992_carPaint.003 have explicit mappings.
4. **js/panel.js** draws labels and swatches to a canvas texture on a camera-relative 3D plane. Both mouse and controller rays intersect it. Texture coordinates select a button, which calls the same action function as a keyboard shortcut.
5. **js/studio.js** builds the circular plinth, procedural reflection panorama, lighting strips and soft contact shadow. The shadow is an approximation. The studio is hidden in AR while reflection lighting remains.

## Progress video

Record a 16:9 desktop window at 1080p. Preload the cars by visiting them once. Start with the BMW, change paint, drag to show the rear, enable auto rotation, change size, reset, then select the Mustang and Porsche. End with the credits link. Include author names, model URLs, licenses and the credits link with your recording. Describe headset features as pending until tested.

![BMW in the desktop configurator](screenshots/BMW.jpg)

### Large binary files

For Ford, Lamborghini and Porsche the original scene.bin is stored in three lossless parts. The loader concatenates them in order using a Blob and remaps only the binary URL. To open one of these models directly in an editor, run the following in its folder on Windows to restore the original file.

    cmd /c copy /b scene.bin.part00+scene.bin.part01+scene.bin.part02 scene.bin
