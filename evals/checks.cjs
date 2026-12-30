const { wer, missedWords } = require('../scripts/wer.cjs');

const heardText = (output, context) => context.providerResponse?.metadata?.heard ?? output;

module.exports = {
  wordErrorRate(output, context) {
    const rate = wer(context.vars.say, heardText(output, context));
    const max = context.config?.max ?? 0.15;
    return { pass: rate <= max, score: Math.max(0, 1 - rate), reason: `Word error rate ${(rate * 100).toFixed(1)}% (max ${max * 100}%)` };
  },
  keyWords(output, context) {
    const missed = missedWords(context.vars.mustHear.split('|'), heardText(output, context));
    return { pass: !missed.length, score: missed.length ? 0 : 1, reason: missed.length ? `Missed: ${missed.join(', ')}` : 'Heard every key word' };
  },
  responseTime(output, context) {
    const ms = context.providerResponse?.metadata?.ms;
    const max = context.config?.max ?? 6000;
    if (!ms) return { pass: false, score: 0, reason: 'No timing data' };
    return { pass: ms.total <= max, score: ms.total <= max ? 1 : 0, reason: `${ms.total}ms total (hear ${ms.hear}, think ${ms.think}, speak ${ms.speak}), max ${max}ms` };
  },
};
