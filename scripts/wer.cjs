// Word error rate: (wrong + missing + extra words) / words in the script.
const NUMS = 'zero one two three four five six seven eight nine ten eleven twelve'.split(' ');
const ORDS = { first: '1st', second: '2nd', third: '3rd', fifteenth: '15th' };

// "three PM", "3 p.m." and "3:00 PM" should all count as the same thing.
function normalize(text) {
  return text.toLowerCase()
    .replace(/\b([ap])\.\s?m\b\.?/g, '$1m')
    .replace(/(\d):00\b/g, '$1')
    .replace(/(\d)\s?(am|pm)\b/g, '$1 $2')
    .replace(/(\d)[-:.](?=\d)/g, '$1')
    .replace(/['’]/g, '')
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .split(/\s+/).filter(Boolean)
    .map((w) => (NUMS.includes(w) ? String(NUMS.indexOf(w)) : ORDS[w] || w))
    .join(' ')
    .replace(/\b\d+(?: \d+){1,}\b/g, (run) => run.replace(/ /g, ''));
}

function wer(expected, actual) {
  const a = normalize(expected).split(' ');
  const b = normalize(actual).split(' ').filter(Boolean);
  let row = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) {
      next[j] = a[i - 1] === b[j - 1] ? row[j - 1] : 1 + Math.min(row[j - 1], row[j], next[j - 1]);
    }
    row = next;
  }
  return row[b.length] / a.length;
}

function missedWords(mustHear, actual) {
  const heard = ` ${normalize(actual)} `;
  return mustHear.filter((w) => !heard.includes(` ${normalize(w)} `));
}

module.exports = { normalize, wer, missedWords };
