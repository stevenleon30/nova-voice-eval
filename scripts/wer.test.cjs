const test = require('node:test');
const assert = require('node:assert/strict');
const { wer, missedWords } = require('./wer.cjs');

test('same words written differently score zero', () => {
  assert.equal(wer('Thursday at three PM.', 'Thursday at 3:00 p.m.'), 0);
  assert.equal(wer('five five five, zero one four two?', '555-0142'), 0);
  assert.equal(wer('Friday the fifteenth', 'Friday the 15th.'), 0);
});
test('one wrong word out of three', () => {
  assert.equal(wer('cancel my subscription', 'cancel my prescription'), 1 / 3);
});
test('silence scores 100 percent', () => assert.equal(wer('hello there', ''), 1));
test('extra words count', () => assert.equal(wer('hello there', 'oh hello there'), 0.5));
test('critical words', () => {
  assert.deepEqual(missedWords(['tuesday', '3'], 'Tuesday at 3 PM'), []);
  assert.deepEqual(missedWords(['tuesday', '3'], 'Thursday at 30'), ['tuesday', '3']);
});
