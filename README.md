# Nova Voice Eval

Tests a voice assistant in four layers. Nova is a fictional phone assistant for a dental office.

| Layer | Question | Command | Uses API keys |
|---|---|---|---|
| 1. Brain | Does it say the right thing? | `npm run eval:brain` | Anthropic |
| 2. Hearing | Did it transcribe the caller correctly? | `npm run eval:hearing` | ElevenLabs |
| 3. Full loop | Audio in, right answer out, fast enough? | `npm run eval:loop` | Both |
| 4. UI | Do the mic button and error states work? | `npm run test:ui` | None |

## Setup (Mac)

Needs Node 22.9+ and ffmpeg (`brew install node ffmpeg`).

```bash
npm ci
npx playwright install chromium
cp .env.example .env    # then paste in both keys
npm run audio           # makes 32 caller clips, once
```

Run the four commands above, then `npm run report` to compare groups and `npm run view` to browse results.
Try it live with `npm start` and open http://localhost:3000.

## Add real recordings

Synthetic voices are too clean to trust alone. Record people reading the lines in `data/lines.json` and save them as:

    audio/human/<group>__<line id>.m4a      e.g. audio/human/speaker1__reschedule.m4a

They're picked up automatically and get their own row in the report. Get permission first, and don't commit recordings people haven't agreed to share.

## Add a test

Add an entry to `data/lines.json`, then run `npm run audio`. Existing clips are skipped. If you change a line's wording, run `npm run audio -- --force`.

## Limits

- Pass marks (15% word error, 6 seconds, 90% passing in CI) are starting points. Set your own after a few runs.
- The 90% bar applies to the whole suite, so read any `emergency` failure yourself even when the run is green.
- Response time is measured one full step after another. A streaming agent would feel faster.
- Interruptions aren't covered. That needs a live streaming agent.
- Error rates are per reading of a short script, so a small gap between groups may be noise. Use more lines and speakers before drawing conclusions.
