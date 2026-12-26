# themes-claude

A dark theme for the Claude desktop app's Code tab, built around overlanding and Baja racing, with a white pre-runner in every scene.

**Status: first build.** The theme works in the desktop app and can be installed from this repository.

## The scenes

Four night scenes behind the chat:

| Scene | What it shows | State |
| --- | --- | --- |
| Camp After Dark | Desert camp, rooftop tent, campfire and lantern under the stars | In the theme |
| Race Day | The night stage: roof lights blazing and a plume of lit dust | In the theme |
| Roadbook | A map on the tailgate above a road winding across a moonlit valley | In the theme |
| Cockpit | The view from the driver's seat: glowing gauges and headlights on the track | In the theme |

## The theme

The theme is a Claude Code mod named `baja-nights`, in `mod/baja-nights/`. It is dark only and draws in the Claude desktop and mobile apps, not in a terminal.

- **Scenes.** Type `/scene` to step to the next scene, or `/scene camp`, `/scene race`, `/scene roadbook` or `/scene cockpit` to pick one. The "Scene" button above the message box steps too. The choice is remembered for later sessions.
- **Fuel gauge.** The row above the message box shows how much of the context window is left, and turns red at 15%.
- **Trail talk.** While Claude works, the row above the message box and the plain "Working" line show a phrase from the scene, such as "Stoking the fire" or "Shifting to 4H".
- **Sound.** Each scene has a quiet synthesized ambience and a few short cues. It is silent until you press the speaker in the session's title bar.

### Installing it

From a shell:

```
claude plugin install baja-nights --marketplace deathmetal-taxes/themes-claude
```

At the prompt of a terminal session:

```
/plugin install baja-nights --marketplace deathmetal-taxes/themes-claude
```

In the desktop app, click + next to the message box, then Plugins, then Add marketplace with `deathmetal-taxes/themes-claude`, then Add plugin.

The theme then loads in every new session. In a session that is already open, run `/reload-plugins`.

### Checking it

```
claude plugin validate mod/baja-nights
claude plugin test mod/baja-nights
```

## What is here

- `art/src/` holds the source paintings, one folder per scene. A `-clean` copy has small flaws painted out before tracing: stray badge-like marks on the camp truck, and the moon in the roadbook scene, which is redrawn as its own shape. `cockpit-lhd.png` is the cockpit painting mirrored so the steering wheel is on the left.
- `art/out/` holds the traced scenes as SVG, ready to sit behind the chat.
- `art/trace.py` turns a painting into a flat-color SVG with a paint-by-numbers finish.
- `art/overlays.mjs` holds what sits on top of each painting: the stars, the glows and the roadbook moon.
- `mod/baja-nights/` is the theme. `hooks/scenes.ts` is written by `mod/build-scenes.mjs`, which merges each traced scene with its stars and glows into one drawing. Run `node mod/build-scenes.mjs` after retracing a painting.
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
