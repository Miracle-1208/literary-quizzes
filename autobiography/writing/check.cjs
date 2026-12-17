const fs=require('node:fs'), path=require('node:path'), assert=require('node:assert/strict');
const load = file=>fs.readFileSync(path.join(__dirname,'..','dist',file),'utf8');
const {SMALL_BOOK,FULL_BOOK,SHORT_NOTES,makePortrait,scorePortrait,QUESTIONS} =
  Function(load('questions.js')+'\n'+load('story.js')+'\nreturn {SMALL_BOOK,FULL_BOOK,SHORT_NOTES,makePortrait,scorePortrait,QUESTIONS}')();

// 独立按审阅稿复算，正号表示该题 A 计入右端，负号表示 B 计入右端。
const axes=[[-1,7,-14,18],[3,-9,-11,16],[2,-8,-15,19],[-4,6,13,-17],[-5,10,12,-20]];
for (const n of [10,20]) {
  const table=n===10?SMALL_BOOK:FULL_BOOK;
  const reached=new Set();
  const answers=new Array(n).fill(0);
  const index=axes.map(ids=>ids.slice(0,n/5));
  for (let sequence=0;sequence < (1<<n);sequence++){
    for (let i=0;i<n;i++) answers[i] = (sequence>>i)&1;
    let expected='';
    for(const ids of index) {
      let score=0;
      for(const id of ids) score += (answers[Math.abs(id)-1]===0 ? 1 : -1) * Math.sign(id);
      expected+=1+Math.sign(score);
    }
    const got=makePortrait(answers);
    if(!got||got!==table[expected]) throw Error('Incorrect lookup at '+n+': '+answers.join('')+' -> '+expected);
    reached.add(got);
  }
  assert.equal(reached.size,243);
  console.log(n+' questions',1<<n,'paths',reached.size,'profiles');
  assert.equal(makePortrait(Array(n).fill(null)),null);
}
// 不完整答卷。穷举十题含跳题的所有组合和二十题每个维度的空缺与方向。
const partiallyReached = new Set();
for (let i=0;i<3**10;i++) {
  const values=i.toString(3).padStart(10,'0').split('').map(c=>c==='2'?null:+c);
  const result=makePortrait(values);
  if (values.every(x=>x===null)) assert.equal(result,null);
  else if (values.includes(null)) {assert.ok(result);partiallyReached.add(result)}
}
for (const axis of axes) {
  for(let k=1;k<81;k++){
    const answers=Array(20).fill(null);
    let x=k;
    for(const v of axis){answers[Math.abs(v)-1]=[null,0,1][x%3];x=Math.floor(x/3);}
    assert.ok(scorePortrait(answers).startsWith('s'));
    assert.ok(makePortrait(answers));
  }
}
assert.equal(partiallyReached.size,15);
const banned=['选项','题目','答题','测点','得分','你选择','打烊','咖啡馆','漫画','校刊','小夏','纸箱','秋千','第一排','校乐队','风铃','巧克力','七点','五分钟','第一次上架','自传里你选'];
for(const entry of [...Object.values(SMALL_BOOK),...Object.values(FULL_BOOK),...Object.values(SHORT_NOTES)]){
  const text=[entry.heading,...entry.paragraphs,entry.ending].join('');
  assert.ok(text.length>70 && !text.includes('undefined'));
  assert.ok(!banned.some(w=>text.includes(w)),entry.heading);
  assert.ok(!QUESTIONS.some(q=>text.includes(q.title)||q.options.some(a=>text.includes(a))),entry.heading);
}
for(const key of Object.keys(SMALL_BOOK)){
  assert.equal(SMALL_BOOK[key].heading,FULL_BOOK[key].heading);
  assert.equal(SMALL_BOOK[key].paragraphs.length,2);
  assert.equal(FULL_BOOK[key].paragraphs.length,3);
  assert.equal(SMALL_BOOK[key].ending,FULL_BOOK[key].ending);
}
console.log('Partial and wording checks passed');
