// Turns data/lines.json into caller clips, plus a noisy copy of each.
// Skips clips that already exist, so you only pay once. Use --force to redo.
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const { getVoiceIds, speak } = require('../src/pipeline.cjs');
const lines = require('../data/lines.json');

const dir = path.join(__dirname, '..', 'audio', 'clips');
const force = process.argv.includes('--force');

(async () => {
  try { execFileSync('ffmpeg', ['-version'], { stdio: 'ignore' }); }
  catch { throw new Error('ffmpeg not found. On Mac: brew install ffmpeg'); }
  fs.mkdirSync(dir, { recursive: true });
  const voices = await getVoiceIds();
  for (const [i, voice] of voices.entries()) {
    for (const line of lines) {
      const clean = path.join(dir, `clean-v${i + 1}__${line.id}.mp3`);
      const noisy = path.join(dir, `noisy-v${i + 1}__${line.id}.mp3`);
      if (force || !fs.existsSync(clean)) fs.writeFileSync(clean, await speak(line.say, voice));
      if (force || !fs.existsSync(noisy)) {
        // Phone-quality sound with steady background noise mixed in
        execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', clean,
          '-f', 'lavfi', '-i', 'anoisesrc=color=pink:amplitude=0.08:seed=7',
          '-filter_complex', '[0:a][1:a]amix=inputs=2:duration=first:normalize=0,highpass=f=300,lowpass=f=3400',
          '-ar', '16000', '-ac', '1', noisy]);
      }
      console.log(`ready: v${i + 1} ${line.id}`);
    }
  }
})().catch((e) => { console.error(e.message); process.exit(1); });
