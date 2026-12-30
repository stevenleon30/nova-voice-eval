// Compares groups (clean, noisy, your human recordings) side by side.
const fs = require('node:fs');
const path = require('node:path');
const { wer, missedWords } = require('./wer.cjs');

const load = (n) => {
  const f = path.join(__dirname, '..', 'results', `${n}.json`);
  return fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')).results.results : null;
};
const byGroup = (rows) => Map.groupBy(rows, (r) => r.vars.group);
const pct = (n) => `${(n * 100).toFixed(1)}%`;
const avg = (a) => a.reduce((x, y) => x + y, 0) / a.length;

const hearing = load('hearing');
const loop = load('loop');
if (!hearing && !loop) { console.error('No results yet. Run npm run eval:hearing first.'); process.exit(1); }

if (hearing) {
  console.log('\nHEARING (lower error is better)');
  console.table([...byGroup(hearing)].map(([group, rows]) => {
    const ok = rows.filter((r) => r.response?.output);
    return { group, clips: rows.length, failedCalls: rows.length - ok.length,
      avgWordError: ok.length ? pct(avg(ok.map((r) => wer(r.vars.say, r.response.output)))) : 'n/a',
      clipsMissingKeyWords: ok.filter((r) => missedWords(r.vars.mustHear.split('|'), r.response.output).length).length };
  }));
}
if (loop) {
  console.log('\nRESPONSE TIME');
  console.table([...byGroup(loop)].map(([group, rows]) => {
    const t = rows.map((r) => r.response?.metadata?.ms?.total).filter(Boolean).sort((a, b) => a - b);
    return { group, clips: rows.length, passed: rows.filter((r) => r.success).length,
      medianMs: t[Math.floor((t.length - 1) / 2)] ?? 'n/a', slowestMs: t.at(-1) ?? 'n/a' };
  }));
}
