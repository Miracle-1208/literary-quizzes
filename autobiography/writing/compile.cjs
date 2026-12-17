// 编辑后先执行 node writing/compile.cjs，再更新网页字体，最后执行 node offline.cjs。
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const {folios, sketches} = require('./portraits.cjs');
const small = {}, full = {}, short = {};
const output = path.join(__dirname, '..', 'dist');

for (let i=0;i<3**5;i++) {
  const key=i.toString(3).padStart(5,'0');
  const f=folios[key.slice(0,2)];
  const [heading,opening,inside] = f.person[+key[2]];
  const middle=f.memory[+key[4]];
  const ending=f.edit[+key[3]];
  assert.ok([heading,opening,inside,middle,ending].every(s => s && s.trim()===s),key);
  small[key]={heading, paragraphs:[opening,middle],ending};
  full[key]={heading, paragraphs:[opening,inside,middle],ending};
}
const order = ['anticipation','turn','other','beginning','memory'];
order.forEach((name,i)=>sketches[name].forEach(([heading,intro,body,ending],j)=>{
  short['s'+i+j] = {heading,paragraphs:[intro,body],ending};
}));
for (const table of [small,full,short]) {
  assert.equal(new Set(Object.values(table).map(v=>v.paragraphs.join('')+v.ending)).size,Object.keys(table).length);
}
const js = '// 由 writing/compile.cjs 从已审阅的段落预排成完整小传。修改原稿见 writing/portraits.cjs。\n'+
  [['SMALL_BOOK',small],['FULL_BOOK',full],['SHORT_NOTES',short]].map(([name,table])=>
    'const '+name+' = {\n'+Object.keys(table).sort().map(id=>'  "'+id+'": '+JSON.stringify(table[id])).join(',\n')+'\n};\n'
  ).join('')+fs.readFileSync(path.join(__dirname,'lookup.js'),'utf8');
fs.writeFileSync(path.join(output,'story.js'),js,'utf8');
console.log('Built',Object.keys(small).length,'short,',Object.keys(full).length,'long,',Object.keys(short).length,'partial');
