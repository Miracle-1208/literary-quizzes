// 只有选项位置和测点进入这里。不读取题名、题干或选项文字。
const AXES = ['anticipation','turn','other','beginning','memory'];
const AXIS_INDEX = QUESTIONS.map(q => AXES.indexOf(q.theme));
function scorePortrait(answers) {
  const count = [0,0,0,0,0], sum = [0,0,0,0,0];
  for (let n = 0; n < answers.length; n++) {
    const pick = answers[n];
    if (pick !== 0 && pick !== 1) continue;
    const lane = AXIS_INDEX[n];
    count[lane]++;
    sum[lane] += pick === 0 ? QUESTIONS[n].a : 1 - QUESTIONS[n].a;
  }
  const keys = count.map((n,i) => n ? 1 + Math.sign(2 * sum[i] - n) : null);
  if (count.every(n => n >= 2)) return keys.join('');

  // 样本不足以覆盖五项时，只采用证据最充分的一项，先比较有效题数再比较同向程度。
  let best = -1;
  for (let i = 0; i < count.length; i++) {
    if (!count[i]) continue;
    if (best < 0 || count[i] > count[best] || (count[i] === count[best] &&
        Math.abs(2 * sum[i] - count[i]) > Math.abs(2 * sum[best] - count[best]))) best = i;
  }
  return best < 0 ? null : 's' + best + keys[best];
}

function makePortrait(answers) {
  const id = scorePortrait(answers);
  if (id === null) return null;
  return id.startsWith('s') ? SHORT_NOTES[id] : (answers.length === 20 ? FULL_BOOK : SMALL_BOOK)[id];
}
