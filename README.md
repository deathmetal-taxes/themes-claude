# themes-claude

A dark theme for the Claude desktop app's Code tab, built around overlanding and Baja racing, with a white pre-runner in every scene.

**Status: work in progress.** The first scene is drawn and previewed. The theme itself (the mod you install) is not built yet.

## The plan

Four night scenes behind the chat, switched with a slash command or a button by the prompt:

| Scene | What it shows | State |
| --- | --- | --- |
| Camp After Dark | Desert camp, rooftop tent, campfire and lantern under the stars | Painted and traced |
| Race Day | The night stage, dust and a light bar | Not started |
| Roadbook | Topo map, route and waypoints | Not started |
| Cockpit | Instrument cluster and tach | Not started |

Extras planned for every scene: a fuel-gauge readout for context left, trail-talk status words, and quiet synthesized sound.

## What is here

- `art/src/` holds the source paintings. `camp/camp.png` is the original and `camp/camp-clean.png` has two stray badge-like marks painted out.
- `art/out/` holds the traced scenes as SVG, ready to sit behind the chat.
- `art/trace.py` turns a painting into a flat-color SVG with a paint-by-numbers finish.
- `canvas/` holds the preview boards: the four early concepts in light and dark (`build.mjs`) and the traced Camp After Dark scene behind a sample chat (`build-traced.mjs`).

## Tracing a painting

Needs Python with `opencv-python` and `numpy`.

```
python art/trace.py art/src/camp/camp-clean.png art/out/camp.svg --colors 26 --width 960 --budget 98000 --roi 0.53,0.38,0.92,0.9 --calm 11 --par "xMaxYMid slice"
```

- `--roi` is the box around the truck and camp, as fractions of the picture. It stays sharp and gets a larger share of the colors.
- `--calm` smooths everything outside that box, which removes painted stars and grain. Stars are added back as their own moving layer.
- `--budget` is the size limit in characters. The app leaves out a scene that is too long, so the tracer loosens its detail until the scene fits.

## Credits

The look is inspired by [Nocturnes](https://github.com/Cozyuwu/nocturnes) by Cozyuwu: full night paintings traced into flat shapes, with scenes you can switch between. Only the approach is borrowed. No Nocturnes code or artwork is used here.

The paintings were generated with Canva's image generator. The truck is a generic design and carries no maker's logos or lettering.

No license has been chosen for this repository yet.
