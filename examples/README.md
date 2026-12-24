# Five films, one invented app

Kairo does not exist. The films exist to show five different ways of directing the same kind of product. Pick the one whose shape fits your idea, not the one whose colours you like.

Each prompt is a starting point for your own product. It is not a transcript of how the example was made: these films took several rounds of feedback, and yours will too.

## Rhythm

[Play with sound](./rhythm.mp4) · 10 s · [source](../skills/apple-product-video/starter/launch/KairoRhythm.tsx)

**Idea:** a subscription is money on a loop, so four subscriptions play one. The forgotten gym is an instrument. Press Cancel and its notes fall out of the picture and out of the music.

**Use this shape when** your product has layers, tracks or things that add up over time.

```text
Use apple-product-video with the score model. My product is [what it does].
The things that repeat or stack up are [list them]. Each one is an instrument.
The user's action is [action]: I want to see it and hear it at the same moment.
```

## Deposit

[Play with sound](./deposit.mp4) · 6 s · [source](../skills/apple-product-video/starter/launch/KairoDeposit.tsx)

**Idea:** one button, one consequence. The button lights up in the app, fills the frame, gets pressed, and the money falls in. The film ends at rest, on a balance you can read.

**Use this shape when** the product is about one gesture: pay, send, book, publish.

```text
Use apple-product-video with the gesture model. The button is [label].
Pressing it causes [effect]. End on the screen that shows the result.
```

## Unlock

[Play with sound](./unlock.mp4) · 5 s · [source](../skills/apple-product-video/starter/launch/KairoUnlock.tsx)

**Idea:** three payments fill a gauge. The same gauge is then in the app, and reaching the goal opens a card. Two hard cuts, both on the beat, with the same object on each side.

**Use this shape when** something is earned, completed or released.

```text
Use apple-product-video, directing model B3. The goal is [goal],
it fills up because of [causes], and reaching it opens [reward].
```

## Trace

[Play with sound](./trace.mp4) · 6 s · [source](../skills/apple-product-video/starter/launch/KairoTrace.tsx)

**Idea:** "Where did it go?" One piece of orange is a button, a flood of colour, a ball, a brush stroke, and finally the spending line that answers the question. It never fades out.

**Use this shape when** the product answers a question.

```text
Use apple-product-video with the thread model. The question is [question].
One accent-coloured object must become the answer: [chart, symbol, map, wire].
```

## Words

[Play with sound](./words.mp4) · 7 s · [source](../skills/apple-product-video/starter/launch/KairoWords.tsx)

**Idea:** type only. "Get paid" gathers itself, "See it clearly" comes into focus, "Send it" flies off.

**Use this shape when** you have no good screens yet, or need a short teaser.

```text
Use apple-product-video with the type-only model. The three verbs of my
product are [verb], [verb], [verb]. Each line has to act out its verb.
```

## Sound

The cue sheets next to the sources (`kairo-*.cues.json`) hold the frame and the reason of every sound. Two ways to turn them into audio, both run from `skills/apple-product-video`:

```bash
python3 scripts/audio/event-sound.py starter/launch/kairo-trace.cues.json starter/project/public/sfx trace.wav
```

```bash
python3 scripts/audio/example-kairo-unlock-sound.py unlock.wav
```

The first is the quick one, used for the films on this page. The second shows how to write a fuller score by hand, so it sounds different from the Unlock film above.

Then join picture and sound:

```bash
ffmpeg -i picture.mp4 -i trace.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 320k film.mp4
```
