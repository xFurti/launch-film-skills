# The films

Kairo and Vano do not exist. The films show six different ways of directing a product, plus the film that presents this repository. Pick the one whose shape fits your idea, not the one whose colours you like.

Each prompt is a starting point for your own product. It is not a transcript of how the example was made: these films took several rounds of feedback, and yours will too.

## Vano

[Play with sound](./vano.mp4) · 9.5 s · [source](../skills/launch-film/starter/launch/Vano.tsx)

**Idea:** four calendars slide on top of each other and one hour stays open. That gap is the button, then the booking in everyone's week, then the slot in the logo. In the soundtrack every busy block is a note, and the free hour is the only silence.

**Use this shape when** the product finds something: a time, a match, a bug, a price.

```text
Use launch-film. My product finds [thing] in [messy data].
Draw the data, let it narrow down until only [thing] is left, and make
that same shape the button, the result and part of the logo.
```

## Rhythm

[Play with sound](./rhythm.mp4) · 10 s · [source](../skills/launch-film/starter/launch/KairoRhythm.tsx)

**Idea:** a subscription is money on a loop, so four subscriptions play one. The forgotten gym is an instrument. Press Cancel and its notes fall out of the picture and out of the music.

**Use this shape when** your product has layers, tracks or things that add up over time.

```text
Use launch-film with the score model. My product is [what it does].
The things that repeat or stack up are [list them]. Each one is an instrument.
The user's action is [action]: I want to see it and hear it at the same moment.
```

## Deposit

[Play with sound](./deposit.mp4) · 6 s · [source](../skills/launch-film/starter/launch/KairoDeposit.tsx)

**Idea:** one button, one consequence. The button lights up in the app, fills the frame, gets pressed, and the money falls in. The film ends at rest, on a balance you can read.

**Use this shape when** the product is about one gesture: pay, send, book, publish.

```text
Use launch-film with the gesture model. The button is [label].
Pressing it causes [effect]. End on the screen that shows the result.
```

## Unlock

[Play with sound](./unlock.mp4) · 5 s · [source](../skills/launch-film/starter/launch/KairoUnlock.tsx)

**Idea:** three payments fill a gauge. The same gauge is then in the app, and reaching the goal opens a card. Two hard cuts, both on the beat, with the same object on each side.

**Use this shape when** something is earned, completed or released.

```text
Use launch-film, directing model B3. The goal is [goal],
it fills up because of [causes], and reaching it opens [reward].
```

## Trace

[Play with sound](./trace.mp4) · 6 s · [source](../skills/launch-film/starter/launch/KairoTrace.tsx)

**Idea:** "Where did it go?" One piece of orange is a button, a flood of colour, a ball, a brush stroke, and finally the spending line that answers the question. It never fades out.

**Use this shape when** the product answers a question.

```text
Use launch-film with the thread model. The question is [question].
One accent-coloured object must become the answer: [chart, symbol, map, wire].
```

## Words

[Play with sound](./words.mp4) · 7 s · [source](../skills/launch-film/starter/launch/KairoWords.tsx)

**Idea:** type only. "Get paid" gathers itself, "See it clearly" comes into focus, "Send it" flies off.

**Use this shape when** you have no good screens yet, or need a short teaser.

```text
Use launch-film with the type-only model. The three verbs of my
product are [verb], [verb], [verb]. Each line has to act out its verb.
```

## The launch film: "Again."

[Play with sound](./launch.mp4) · 24 s · [source](./launch-film/Again.tsx) · [soundtrack](./launch-film/again-sound.py)

**Idea:** the first video is the one everybody has seen, and it is judged on screen: "Cheap. Again." The text cursor swallows it, falls through six real films, and ends as the pen that writes the logo.

**Steal this:** give one small object a job in every scene. Here the red cursor judges, swallows, falls, writes and then waits for you. Each film opens inside an object of the one before: a chart point, a button, a card, a full stop, a clip.

The wall of code is not decoration. Every film on it is painted through its own source.

```bash
bash examples/launch-film/setup.sh my-launch-film
cd my-launch-film && npm install
npx remotion render src/index.ts Again out/launch.mp4
```

## Sound

The cue sheets next to the sources (`kairo-*.cues.json`) hold the frame and the reason of every sound. Two ways to turn them into audio, both run from `skills/launch-film`:

```bash
python3 scripts/audio/event-sound.py starter/launch/kairo-trace.cues.json starter/project/public/sfx trace.wav
```

```bash
python3 scripts/audio/example-vano-sound.py vano.wav
```

The first is the quick one, used for the five Kairo films. The second is the soundtrack of Vano, written by hand with more care. Use it as the pattern for a film you will show.

Then join picture and sound:

```bash
ffmpeg -i picture.mp4 -i trace.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 320k film.mp4
```
