const fs=require('node:fs'),path=require('node:path');
const dist=path.join(__dirname,'..','dist');
const src=fs.readFileSync(path.join(__dirname,'review.html'),'utf8');
const data=fs.readFileSync(path.join(dist,'story.js'),'utf8').split('const AXES =')[0];
const font=k=>fs.readFileSync(path.join(dist,'assets',k+'.woff2')).toString('base64');
const terms=['song','brush'].map(k=>fs.readFileSync(path.join(dist,'assets',k+'-license.txt'),'utf8')).join('\n\n');
const html=src.replace('/* LOOKUP_DATA */',()=>data)
  .replace('SONG_DATA',()=>font('song')).replace('BRUSH_DATA',()=>font('brush')).replace('FONT_TERMS',()=>terms);
fs.writeFileSync(path.join(dist,'..','..','我的自传-小传审阅.html'),html);
