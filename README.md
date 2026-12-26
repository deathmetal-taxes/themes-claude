# themes-claude

A dark theme for the Claude desktop app's Code tab, built around overlanding and Baja racing, with a white pre-runner in every scene.

**Status: work in progress.** All four scenes are painted, traced and previewed. The theme itself (the mod you install) is not built yet.

## The plan

Four night scenes behind the chat, switched with a slash command or a button by the prompt:

| Scene | What it shows | State |
| --- | --- | --- |
| Camp After Dark | Desert camp, rooftop tent, campfire and lantern under the stars | Painted and traced |
| Race Day | The night stage: roof lights blazing and a plume of lit dust | Painted and traced |
| Roadbook | A map on the tailgate above a road winding across a moonlit valley | Painted and traced |
| Cockpit | The view from the driver's seat: glowing gauges and headlights on the track | Painted and traced |

Extras planned for every scene: a fuel-gauge readout for context left, trail-talk status words, and quiet synthesized sound.

## What is here

- `art/src/` holds the source paintings, one folder per scene. A `-clean` copy has small flaws painted out before tracing: stray badge-like marks on the camp truck, and the moon in the roadbook scene, which is redrawn as its own shape. `cockpit-lhd.png` is the cockpit painting mirrored so the steering wheel is on the left.
- `art/out/` holds the traced scenes as SVG, ready to sit behind the chat.
- `art/trace.py` turns a painting into a flat-color SVG with a paint-by-numbers finish.
- `canvas/` holds the preview boards: the four early concepts in light and dark (`build.mjs`) and the four traced scenes behind a sample chat (`build-traced.mjs`).

## Tracing a painting

Needs Python with `opencv-python` and `numpy`.

```
python art/trace.py art/src/camp/camp-clean.png art/out/camp.svg --colors 26 --budget 98000 --roi 0.53,0.38,0.92,0.9 --calm 11 --par "xMaxYMid slice"
python art/trace.py art/src/race/race.png art/out/race.svg --colors 26 --budget 98000 --roi 0.50,0.50,0.86,0.86 --calm 17 --par "xMaxYMid slice"
python art/trace.py art/src/roadbook/roadbook-clean.png art/out/roadbook.svg --colors 26 --budget 98000 --roi 0.57,0.35,0.97,0.87 --calm 13 --par "xMaxYMid slice"
python art/trace.py art/src/cockpit/cockpit-lhd.png art/out/cockpit.svg --colors 26 --budget 98000 --roi 0.45,0.71,0.76,0.91 --calm 7 --par "xMidYMid slice"
```

- `--roi` is the box around the subject (the truck, or the gauges), as fractions of the picture. It stays sharp and gets a larger share of the colors.
- `--calm` smooths everything outside that box, which removes painted stars and grain. Stars are added back as their own moving layer.
- `--par` says which part of the picture stays in view when the window is narrow. The truck scenes keep their right side, and the cockpit keeps its middle.
- `--budget` is the size limit in characters. The app leaves out a scene that is too long, so the tracer loosens its detail until the scene fits.

## Credits

The look is inspired by [Nocturnes](https://github.com/Cozyuwu/nocturnes) by Cozyuwu: full night paintings traced into flat shapes, with scenes you can switch between. Only the approach is borrowed. No Nocturnes code or artwork is used here.

The paintings were generated with Canva's image generator. The truck is a generic design and carries no maker's logos or lettering.

No license has been chosen for this repository yet.
