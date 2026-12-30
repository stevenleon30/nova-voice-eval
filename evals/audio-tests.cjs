// Builds one test per audio file. File names are <group>__<line id>.<ext>
// Drop real recordings in audio/human and they get picked up automatically.
const fs = require('node:fs');
const path = require('node:path');
const lines = require('../data/lines.json');

const root = path.join(__dirname, '..');
module.exports = () => {
  const tests = [];
  for (const folder of ['audio/clips', 'audio/human']) {
    for (const file of fs.readdirSync(path.join(root, folder)).sort()) {
      if (!/\.(mp3|wav|m4a|webm|ogg|flac)$/i.test(file)) continue;
      const [group, id] = path.parse(file).name.split('__');
      const line = lines.find((l) => l.id === id);
      if (!line) throw new Error(`${folder}/${file}: name it <group>__<line id>, using an id from data/lines.json`);
      tests.push({
        description: `${group}: ${id}`,
        vars: { audioFile: path.join(root, folder, file), group, say: line.say, mustHear: line.mustHear.join('|'), expect: line.expect },
      });
    }
  }
  if (!tests.length) throw new Error('No audio found. Run: npm run audio');
  return tests;
};
