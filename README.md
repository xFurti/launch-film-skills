<h1 align="center">launch-film-skills</h1>

<p align="center">
  <b>Your coding agent directs, animates and scores a launch film for your product.</b><br>
  Everything is code: React for the picture, Python for the sound. No AI-generated footage.
</p>

<p align="center">
  <a href="./examples/launch.mp4"><img src="./assets/launch.webp" alt="A message becomes six drawings, then stills, then a moving film with sound, then the launch-film-skills logo" width="880"></a>
</p>

<p align="center"><sub>This film was made with these skills. <b><a href="./examples/launch.mp4">Play it with sound</a></b>: the music only starts when the agent gets to it.</sub></p>

## Install

```bash
npx skills add xFurti/launch-film-skills
```

Or as a Claude Code plugin:

```text
/plugin marketplace add xFurti/launch-film-skills
/plugin install launch-film-skills@launch-film-skills
```

Then ask for a film:

```text
Use apple-product-video to make a 12-second launch film for my app.
The repo is in this folder. Show me the storyboard first.
```

The agent stops for your approval after the brief, the storyboard and the still frames. Nothing moves until the stills are good.

## Films made with it

Vano and Kairo are invented apps. Every film is in the repository as source, so you can change it and render it again. Click one to play it with sound.

| | |
|:---:|:---:|
| <a href="./examples/vano.mp4"><img src="./assets/vano.webp" alt="Four calendars overlap until one free hour is left, which becomes the logo" width="430"></a><br>**Vano** · the gap is the button, then the logo | <a href="./examples/rhythm.mp4"><img src="./assets/rhythm.webp" alt="Subscriptions drawn as music clips, until the forgotten one is cancelled" width="430"></a><br>**Rhythm** · cancel a subscription, lose its instrument |
| <a href="./examples/deposit.mp4"><img src="./assets/deposit.webp" alt="An Add money button is pressed and coins fall into the app" width="430"></a><br>**Deposit** · one button, one consequence | <a href="./examples/unlock.mp4"><img src="./assets/unlock.webp" alt="A savings gauge fills up and unlocks a card" width="430"></a><br>**Unlock** · a goal is reached, a card opens |
| <a href="./examples/trace.mp4"><img src="./assets/trace.webp" alt="An orange button becomes a ball, a brush stroke and then a spending chart" width="430"></a><br>**Trace** · one shape changes job in every shot | <a href="./examples/words.mp4"><img src="./assets/words.webp" alt="Lines of type act out the verbs they say" width="430"></a><br>**Words** · type only, each line does what it says |

[How each film is built, and a prompt to start from →](./examples/README.md)

## What makes the difference

- **An idea before any effect.** The agent has to say what a stranger understands in the first two seconds, and what has changed by the end.
- **One world, no slides.** Two or three objects live through the whole film. A payment becomes a row in the app, a card becomes the background, then the logo.
- **One loud thing per frame.** Everything else stays quiet.
- **Sound with a visible cause.** Every effect is tied to the frame where something happens on screen.
- **Flat by default.** 3D is for the one or two moments that need weight or light.
- **Checks on the rendered video.** Scripts measure frozen frames, how much of the picture moves, and the loudness of the mix. They catch mistakes; taste is still your job.

## The four skills

| Skill | Use it to |
|---|---|
| [`apple-product-video`](./skills/apple-product-video/SKILL.md) | Make a whole film, from brief to final render |
| [`apple-video-storyboard`](./skills/apple-video-storyboard/SKILL.md) | Get only the plan: brand rules, shots, rhythm, sound brief |
| [`apple-video-remotion`](./skills/apple-video-remotion/SKILL.md) | Write the motion code for shots you already have |
| [`apple-video-audit`](./skills/apple-video-audit/SKILL.md) | Review a film or a project and cut what looks cheap |

The first one contains the modules, scripts and sounds. The other three work alone, and use those tools when it is installed too.

## Render an example yourself

You need Node.js. From a clone of this repository:

```bash
bash skills/apple-product-video/scripts/new-project.sh my-film
cd my-film && npm install
npx remotion render src/index.ts KairoTrace out/trace.mp4
```

This renders the picture. The sound is a separate step, described in [examples](./examples/README.md#sound).

`npx remotion studio src/index.ts` opens the editor. To use your own brand, start from [`brand.ts`](./skills/apple-product-video/starter/launch/brand.ts) and the [module guide](./skills/apple-product-video/starter/launch/README.md).

<details>
<summary><b>What else is in the box</b></summary>

| Tool | What it does | Needs |
|---|---|---|
| [`starter/launch`](./skills/apple-product-video/starter/launch/README.md) | Remotion modules: phone, cards, counters, type moves, cameras, end logos | Node.js |
| [`audio/soundkit.py`](./skills/apple-product-video/scripts/audio/soundkit.py) | Instruments, recorded effects, room and mix for a film's own soundtrack | Python, numpy, scipy, ffmpeg |
| [`audio/event-sound.py`](./skills/apple-product-video/scripts/audio/event-sound.py) | Quick soundtrack from a cue sheet | Python, numpy, scipy |
| [`forensics/motion-check.py`](./skills/apple-product-video/scripts/forensics/motion-check.py) | Finds frozen stretches in a rendered film | Python, numpy, ffmpeg |
| [`audit-remotion.mjs`](./skills/apple-product-video/scripts/audit-remotion.mjs) | Finds linear easing, toy bounces and too many colours in the code | Node.js |
| [`bpm-plan.mjs`](./skills/apple-product-video/scripts/bpm-plan.mjs) | Turns a tempo and a length into a frame grid | Node.js |
| [`blender/studio_kit.py`](./skills/apple-product-video/scripts/blender/studio_kit.py) | Soft studio 3D for the few shots that need it | Blender |
| [`render-master.sh`](./skills/apple-product-video/scripts/render-master.sh) | Final render with real motion blur, about 8 times slower | Node.js, ffmpeg |

</details>

## Good to know

- An agent cannot hear its own mix. It can measure it, so listen before you publish.
- The phone is drawn in CSS. It holds up at normal sizes, not in extreme close-ups.
- Remotion is free for individuals and small companies; larger ones need a [Remotion licence](https://www.remotion.dev/docs/license).

## Credits

The method started from two articles by [Leo (@leomeethewoo)](https://x.com/leomeethewoo): [Make your product videos look expensive](https://x.com/leomeethewoo/status/2103529310208606701) and [How Apple makes their product videos look expensive](https://x.com/leomeethewoo/status/2098032450731720823).

Recorded sounds are CC0 from Freesound, [listed one by one](./skills/apple-product-video/starter/project/public/sfx/CREDITS.md). The fonts are [Inter](https://rsms.me/inter/) and, in the launch film, [JetBrains Mono](https://www.jetbrains.com/lp/mono/), under the SIL Open Font License.

This is an independent project. It is not affiliated with or endorsed by Apple; "Apple" in the skill names describes a style of film.

[MIT](./LICENSE) · [Contributing](./CONTRIBUTING.md)
