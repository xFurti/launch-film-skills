<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./assets/logo-dark.svg">
    <img src="./assets/logo.svg" alt="lf, written in one stroke, with a red dot" width="112">
  </picture>
</p>

<h1 align="center">launch-film-skills</h1>

<p align="center">
  <b>You built the product. Your coding agent can make the film.</b><br>
  It writes the story, draws every frame, moves the camera and plays the music. All in code.
</p>

<p align="center">
  <a href="./examples/launch.mp4"><img src="./assets/launch.webp" alt="A cheap launch video is judged, swallowed by a red cursor, and the camera falls through six films into a wall of code, until the cursor writes the lf logo" width="880"></a>
</p>

<p align="center"><sub>No camera, no stock footage, no video generator. This film was made with these skills. <b><a href="./examples/launch.mp4">Watch it with sound.</a></b></sub></p>

## Roll it

```bash
npx skills add xFurti/launch-film-skills
```

Open your project and say:

```text
Use launch-film to make a 12-second launch film for this app.
Show me the storyboard first.
```

<details>
<summary>Prefer a Claude Code plugin?</summary>

```text
/plugin marketplace add xFurti/launch-film-skills
/plugin install launch-film-skills@launch-film-skills
```

</details>

## What happens next

<p align="center"><img src="./assets/steps.png" alt="Four steps: an idea, stills, motion, sound" width="880"></p>

The agent stops and asks you after the story and after the stills. You are the director. It is a fast crew that does not mind doing the shot again.

## Now showing

Two apps that do not exist, six ways to film them. Click a film to hear it.

| | |
|:---:|:---:|
| <a href="./examples/vano.mp4"><img src="./assets/vano.webp" alt="Four calendars overlap until one free hour is left, which becomes the logo" width="430"></a><br>**Vano**<br>Four calendars, one gap. The gap becomes the button, then the logo. | <a href="./examples/rhythm.mp4"><img src="./assets/rhythm.webp" alt="Subscriptions drawn as music clips, until the forgotten one is cancelled" width="430"></a><br>**Rhythm**<br>Every subscription is an instrument. Cancel one and it stops playing. |
| <a href="./examples/deposit.mp4"><img src="./assets/deposit.webp" alt="An Add money button is pressed and coins fall into the app" width="430"></a><br>**Deposit**<br>One button. One very satisfying consequence. | <a href="./examples/trace.mp4"><img src="./assets/trace.webp" alt="An orange button becomes a ball, a brush stroke and then a spending chart" width="430"></a><br>**Trace**<br>"Where did it go?" One orange dot turns into the answer. |
| <a href="./examples/unlock.mp4"><img src="./assets/unlock.webp" alt="A savings gauge fills up and unlocks a card" width="430"></a><br>**Unlock**<br>Fill the goal, open the card. | <a href="./examples/words.mp4"><img src="./assets/words.webp" alt="Lines of type act out the verbs they say" width="430"></a><br>**Words**<br>No screens yet? Let the verbs do the acting. |

Every one of them is source code in this repository. [See how each film is built, and steal its prompt →](./examples/README.md)

## House rules

These are what the agent is held to. They work for humans too.

1. **No idea, no film.** What does a stranger understand in the first two seconds? What has changed by the end?
2. **One loud thing per frame.** Everything else keeps quiet.
3. **Nothing just fades.** The payment becomes a row, the row becomes a card, the card becomes the logo.
4. **If you hear it, you saw it.** Every sound belongs to something happening on screen.
5. **3D has to earn its place.** One or two moments, when something needs weight or light.
6. **Look at the film, not at the code.** Scripts check the rendered video for frozen stretches and measure the mix. Taste is still your job.

## Hire the whole crew, or one person

| Skill | Job |
|---|---|
| [`launch-film`](./skills/launch-film/SKILL.md) | The whole crew: from brief to final render |
| [`launch-film-storyboard`](./skills/launch-film-storyboard/SKILL.md) | The storyboard artist: brand rules, shots, rhythm, sound brief |
| [`launch-film-motion`](./skills/launch-film-motion/SKILL.md) | The animator: motion code for shots you already have |
| [`launch-film-audit`](./skills/launch-film-audit/SKILL.md) | The honest editor: finds what looks cheap and cuts it |

The first one contains the modules, scripts and sounds. The other three work alone, and use those tools when it is installed too.

## Take one: render a film yourself

You need Node.js. From a clone of this repository:

```bash
bash skills/launch-film/scripts/new-project.sh my-film
cd my-film && npm install
npx remotion render src/index.ts KairoTrace out/trace.mp4
```

This renders the picture. The sound is a separate step, described in [examples](./examples/README.md#sound).

`npx remotion studio src/index.ts` opens the editor. To use your own brand, start from [`brand.ts`](./skills/launch-film/starter/launch/brand.ts) and the [module guide](./skills/launch-film/starter/launch/README.md).

<details>
<summary><b>What else is in the box</b></summary>

| Tool | What it does | Needs |
|---|---|---|
| [`starter/launch`](./skills/launch-film/starter/launch/README.md) | Remotion modules: phone, cards, counters, type moves, cameras, end logos | Node.js |
| [`audio/soundkit.py`](./skills/launch-film/scripts/audio/soundkit.py) | Instruments, recorded effects, room and mix for a film's own soundtrack | Python, numpy, scipy, ffmpeg |
| [`audio/event-sound.py`](./skills/launch-film/scripts/audio/event-sound.py) | Quick soundtrack from a cue sheet | Python, numpy, scipy |
| [`forensics/motion-check.py`](./skills/launch-film/scripts/forensics/motion-check.py) | Finds frozen stretches in a rendered film | Python, numpy, ffmpeg |
| [`audit-remotion.mjs`](./skills/launch-film/scripts/audit-remotion.mjs) | Finds linear easing, toy bounces and too many colours in the code | Node.js |
| [`bpm-plan.mjs`](./skills/launch-film/scripts/bpm-plan.mjs) | Turns a tempo and a length into a frame grid | Node.js |
| [`blender/studio_kit.py`](./skills/launch-film/scripts/blender/studio_kit.py) | Soft studio 3D for the few shots that need it | Blender |
| [`render-master.sh`](./skills/launch-film/scripts/render-master.sh) | Final render with real motion blur, about 8 times slower | Node.js, ffmpeg |

</details>

## Before you publish yours

- An agent cannot hear its own mix. It can measure it, so listen before you publish.
- The phone is drawn in CSS. It holds up at normal sizes, not in extreme close-ups.
- Remotion is free for individuals and small companies; larger ones need a [Remotion licence](https://www.remotion.dev/docs/license).

## Made one?

Open an issue with the film, the prompt and what you had to fix by hand. The fixes are the useful part: they become the next house rule.

## Credits

The method started from two articles by [Leo (@leomeethewoo)](https://x.com/leomeethewoo): [Make your product videos look expensive](https://x.com/leomeethewoo/status/2103529310208606701) and [How Apple makes their product videos look expensive](https://x.com/leomeethewoo/status/2098032450731720823).

Recorded sounds are CC0 from Freesound, [listed one by one](./skills/launch-film/starter/project/public/sfx/CREDITS.md). The fonts are [Inter](https://rsms.me/inter/) and, in the launch film, [JetBrains Mono](https://www.jetbrains.com/lp/mono/), under the SIL Open Font License.

This is an independent project. It is not affiliated with or endorsed by Apple.

[MIT](./LICENSE) · [Contributing](./CONTRIBUTING.md)
