// Custom Promptfoo provider: runs the whole voice loop on one audio file.
const fs = require('node:fs');
const path = require('node:path');
const { runTurn } = require('../src/pipeline.cjs');

module.exports = class NovaVoiceLoop {
  id() { return 'nova-voice-loop'; }
  async callApi(prompt) {
    try {
      const file = prompt.trim();
      const { heard, reply, replyAudio, ms } = await runTurn(fs.readFileSync(file), path.basename(file));
      const dir = path.join(__dirname, '..', 'audio', 'replies');
      fs.mkdirSync(dir, { recursive: true });
      const saved = path.join(dir, `${path.parse(file).name}.mp3`);
      fs.writeFileSync(saved, replyAudio); // listen to these yourself
      return { output: reply, metadata: { heard, ms, saved } };
    } catch (e) {
      return { error: e.message };
    }
  }
};
