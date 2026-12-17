// node offline.cjs 生成独立的本地网页，所有资源内嵌。
const {readFileSync,writeFileSync}=require('node:fs');
const {join}=require('node:path');
const get=(p,encoding='utf8')=>readFileSync(join(__dirname,'dist',p),encoding);
let html=get('index.html').replace('<link rel="stylesheet" href="styles.css">',()=>'<style>\n'+get('styles.css')+'\n</style>');
for (const file of ['questions','story','app']) {
  html=html.replace('  <script defer src="'+file+'.js"></script>\n','');
  html=html.replace('</body>',()=>'<script>\n'+get(file+'.js')+'\n</script>\n</body>');
}
html=html.replace(/assets\/[\w-]+\.(woff2|webp)/g,(path,ext)=>{
  const mime = ext==='webp'?'image/webp':'font/woff2';
  return 'data:'+mime+';base64,'+get(path,null).toString('base64');
});
const licenses=['song','brush'].map(font=>get('assets/'+font+'-license.txt')).join('\n\n');
html=html.replace('</body>',()=>'<script type="text/plain" id="font-licenses">'+licenses+'</script></body>');
writeFileSync(join(__dirname,'..','我的自传.html'),html);
