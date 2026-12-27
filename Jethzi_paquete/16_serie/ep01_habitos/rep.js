const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1920,height:1080}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:8767/ep.html');await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(1500);
const segs=JSON.parse(fs.readFileSync(__dirname+'/segs_src.json'));const tim=JSON.parse(fs.readFileSync(__dirname+'/timing.json'));
const mouth=fs.existsSync(__dirname+'/mouth.json')?JSON.parse(fs.readFileSync(__dirname+'/mouth.json')):null;
await p.evaluate(([a,b,c])=>setData(a,b,c),[segs,tim,mouth]);
const arg=process.argv[2];const FPS=12;const total=tim[tim.length-1].e;
const list=arg?arg.split(',').map(Number):[...Array(Math.ceil(total*FPS)).keys()].map(i=>i/FPS);
if(!arg){fs.rmSync(__dirname+'/ov',{recursive:true,force:true});fs.mkdirSync(__dirname+'/ov')}
let i=0;for(const t of list){await p.evaluate(t=>render(t),t);await p.waitForTimeout(arg?200:3);
 await p.screenshot({path:__dirname+(arg?`/pv_${t}.png`:`/ov/${String(i).padStart(5,'0')}.png`),omitBackground:true});i++}
console.log('errors',errs,'frames',i,'total',total);await b.close()})();
