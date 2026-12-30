// One voice turn: audio in -> transcript -> Nova's reply -> audio out.
const fs = require('node:fs');
const path = require('node:path');

const EL = process.env.ELEVENLABS_BASE_URL || 'https://api.elevenlabs.io/v1';
const AN = process.env.ANTHROPIC_BASE_URL || 'https://api.anthropic.com';
const SYSTEM = fs.readFileSync(path.join(__dirname, 'nova-prompt.txt'), 'utf8');

function key(name) {
  if (!process.env[name]) throw new Error(`${name} is missing. Add it to .env`);
  return process.env[name];
}

async function call(label, url, options) {
  const res = await fetch(url, { ...options, signal: AbortSignal.timeout(60_000) });
  if (!res.ok) throw new Error(`${label} failed (${res.status}): ${(await res.text()).slice(0, 300)}`);
  return res;
}

async function getVoiceIds() {
  if (process.env.VOICE_IDS) return process.env.VOICE_IDS.split(',').map((v) => v.trim()).filter(Boolean);
  const res = await call('Voice list', `${EL}/voices`, { headers: { 'xi-api-key': key('ELEVENLABS_API_KEY') } });
  const { voices } = await res.json();
  if (!voices?.length) throw new Error('No voices on this ElevenLabs account. Set VOICE_IDS in .env');
  return voices.slice(0, 2).map((v) => v.voice_id);
}

async function hear(audio, fileName) {
  const form = new FormData();
  form.append('model_id', 'scribe_v2');
  form.append('file', new Blob([audio]), fileName);
  const res = await call('Speech-to-text', `${EL}/speech-to-text`, {
    method: 'POST', headers: { 'xi-api-key': key('ELEVENLABS_API_KEY') }, body: form,
  });
  return (await res.json()).text;
}

async function think(text) {
  const res = await call('Claude', `${AN}/v1/messages`, {
    method: 'POST',
    headers: { 'x-api-key': key('ANTHROPIC_API_KEY'), 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
    body: JSON.stringify({
      model: 'claude-haiku-5-5', max_tokens: 2000, system: SYSTEM,
      messages: [{ role: 'user', content: text }],
    }),
  });
  const { content } = await res.json();
  return content.filter((b) => b.type === 'text').map((b) => b.text).join(' ').trim();
}

async function speak(text, voiceId) {
  const res = await call('Text-to-speech', `${EL}/text-to-speech/${voiceId}?output_format=mp3_44100_128`, {
    method: 'POST',
    headers: { 'xi-api-key': key('ELEVENLABS_API_KEY'), 'content-type': 'application/json' },
    body: JSON.stringify({ text, model_id: 'eleven_flash_v2_5' }),
  });
  return Buffer.from(await res.arrayBuffer());
}

let voice; // looked up once, so it doesn't count toward response time
async function runTurn(audio, fileName) {
  voice ??= (await getVoiceIds())[0];
  const t0 = performance.now();
  const heard = await hear(audio, fileName);
  const t1 = performance.now();
  if (!heard?.trim()) throw new Error('No speech was heard in the audio');
  const reply = await think(heard);
  const t2 = performance.now();
  const replyAudio = await speak(reply, voice);
  const t3 = performance.now();
  const ms = { hear: t1 - t0, think: t2 - t1, speak: t3 - t2, total: t3 - t0 };
  for (const k in ms) ms[k] = Math.round(ms[k]);
  return { heard, reply, replyAudio, ms };
}

module.exports = { getVoiceIds, speak, runTurn };
