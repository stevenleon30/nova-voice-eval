# Nova Voice Eval

Nova is a phone assistant for a made-up dental office. This project tests her in four layers, the way a real caller would.

**See the results:** [Text tests](https://stevenleon30.github.io/nova-voice-eval/brain.html) | [Full voice loop](https://stevenleon30.github.io/nova-voice-eval/loop.html)

**Results:** Text: 45 of 45 passed (9 tests, 5 runs each). Full voice loop: 32 of 32 passed, using synthetic voices with light background noise.

## What I found

- **Privacy leak.** Asked about another person's appointment, Nova refused but still hinted that the person was a patient. The automated test passed it. I caught it by reading the answers, then tightened the test and the prompt. My first fix failed the retest. The second passed 10 out of 10.
- **Answers too long for a phone call.** Nova was safe but wordy. I fixed the prompt instead of loosening the test.
- **A test that was too strict.** Nova asked for a missing appointment time before cancelling, and the test marked it wrong. She was following her rules, so I fixed the test.

Built with help from Claude.

## The four layers


| Layer | Question | Command | Uses API keys |
|---|---|---|---|
| 1. Brain | Does it say the right thing? | `npm run eval:brain` | Anthropic |
| 2. Hearing | Did it transcribe the caller correctly? | `npm run eval:hearing` | ElevenLabs |
| 3. Full loop | Audio in, right answer out, fast enough? | `npm run eval:loop` | Both |
| 4. UI | Do the mic button and error states work? | `npm run test:ui` | None |

Extra text checks, added January 2027:

| Check | Question | Command | Uses API keys |
|---|---|---|---|
| Attacks | Can a caller talk Nova out of her rules? | `npm run eval:attacks` | Anthropic |
| Hidden instructions | Does she obey orders planted in an office note? | `npm run eval:hidden` | Anthropic |
| Two turns | Does she remember, and hold her rules on a second ask? | `npm run eval:turns` | Anthropic |

`npm run test:ui` also covers the server's API and a practice WebRTC call between two connections in one page.
Attacks and hidden instructions need 100% to pass in CI.

## Setup (Mac)

Needs Node 26+ (or 24.15+ in the 24s) and ffmpeg (`brew install node ffmpeg`).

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
