/* Jethzi · alertas de Twitch (StreamElements, widget personalizado)
   Seguir, suscripción, bits y raid: animación en pixel art a 12 fps, sonido sintetizado y recuadro de texto. */
const IMG={mariposa:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABIAAAASCAYAAABWzo5XAAABg0lEQVR4AXSSsUoDYRCEN39jIURQTxEUFFsRa19AIT6QvfgC4gPY5glsrEVSiVFLFU2jUSEntmq+JfOzd14Cc7s7Mzu5u/+Shd/i/NIvEBV7OM1UACfkIIThx6sBeoCpqeIB0vB5EMTT4619l0M4D8Pow/iCPi4VHi870hINBMY6Yljso49dMtLN9aWVozJrva4ZENEUgH53XriFXTL80ZyZXB76ZmAy/is8EjqIYg4iGeHqcGBHp538vuAEQujl0Q5cehl8UR0Ixz8z1ns+81mLDLHHc9E/gXaQkToHez7oQph6arGwTKmg7iEjvX++tbZ3dhuN6xtbmVdfD2GXDH9HNBDtubaBlbVNm20X/t0oidODQ8MD2GEXjwfxHXCEECC+D+aIqLHDLroH0YB421rgTtCAOProZa4EQWBode9pG4GGpy7mII5Q4mh/1VvuQKdGDymNPu54EC+MI4xC079GDi877BLqQTQQCJyEwJHDo9OLp+KVhp6DGBDqmMbjQxP+AAAA//8VAosKAAAABklEQVQDAN42GjTBljKIAAAAAElFTkSuQmCC',mariposita:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABIAAAASCAYAAABWzo5XAAABLElEQVR4AdTRsUpDQRAF0I2tYKFGsRAUOxGx9gcstPfj/AI/w8ZaRGwVtNGo4BNtY87AhH3vJWBhk5C7M3vvnUtms1T+6bNgQeurG+N68+691lqrMdZgdO9WHOAT0yDC48NdgdH7S0kw0tTkeCB5WgQhbm+u3QPfzSiqw3Bda82MWXoEaaD5bJTAz8VV1PoQMri8D6r2IlpBiDSMz/eLQRxkj08PPhFBbx+vg8Oj4/L0/BV8bRyubQaXR2q8ZszSIkiDOD07KcSt7b2yvDIsO7sHpIAeR+PhNRPi5JgGTfr4+jdyjXxoQvY0HlyNXpCfDgYgzXqgQfJZe0F2J84yJ5cevkQryM529wbgXdKoxwEPb2pqKwjB0MUsHlejF1SL2QvOfl79U9C84Zr/BQAA///iwIxaAAAABklEQVQDANEfyyVc+osdAAAAAElFTkSuQmCC',loto:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABwAAAAcCAYAAAByDd+UAAACcUlEQVR4AbyTPWsUYRSF725jFySIBFlZbIU0NgYsbMRSEcQU+gsULUQw/8DFH+AXVmJlJUJQRAULMZXIEkVsJLqCRo1hCeSjyCbPy56XOx87OzNFFs7eM/eee87OvLNN2+NP7cBfg81Bnd9aO7BOGDu1A6ca+xoYVEXtwKpB0tcKPDB5cABkUqVmAse9DAT9WfxqPx6/Mvi4sLRfJrDobAggbOPj95BTJjTtlwkMTsMvAoY0FoXFRork7XjJyEAWuRuqwB35ZfhS50l4tNJoh1keRgYi5m4IwYTrIqBBy06RrjBQi5hgpmvV7d5KoMzQhIsxX6UCvUe3P23C4sRJPyrFKwU+fTdt7dkt+z+7HvFsqVpoDEz/X/i5PDIAJ2xhrme31pbt+v7zAc/X/hk9ZmjQAnga8o+B+r/obfMLmJxpv7WZTsvm5z/Z1v1rAXB6zND4nbSP/GMgYkS8AAI9D4yP3101D3peA9c+FU96QiJQTdVma1I01gcXp8yj9/lbnEHydugLicC/K8uNw5dOaRZqkcG4MLzwDEbDr0TgsGechwfGQHOqrltHjxgc+B04ujQSgXre7bkLCR2mNDD11XNp6AF5yJMeiIEMrry5YYDDTj9KGSqUZUEzXbOLB14A7ziD0GAAB51DLyjGIoQQAM8DM8BMO/KghzcZ8Cbk2J3T9v5LN4Gz/dvhLBFxBwAOrs68NgAHzACcs2M37UcGWU3eog+XX6LN4NzEQ/MgBKAHJx7dDMFeA88Y7TbQkxXOEELjd7dvZbC7b+xQy+jxlj4Eskjj570F86BfB94Djrd8YiANBh6I84BG+lFzNAJaYQcAAP//uQkFGAAAAAZJREFUAwCqourRGw3iJQAAAABJRU5ErkJggg=='};
const OJO={"r": ["#C9A8FF", "#A77BFF", "#5B3FA8"], "i": ["#B8FFF6", "#6FF3E3", "#24A8B8"], "p": "#2A0F4A", "g": "#E8FFF9"};
const TEYE=['..aaaa..','.bGiiib.','bmmppmmb','.bddddb.','..cccc..'];
let CFG={volumen:.8,duracion:5,maxMariposas:40,raidMin:1,seguir1:'✦ Nueva mariposa ✦',seguir2:'{nombre} ahora sigue el refugio',sub1:'El tercer ojo se abre',sub2:'{nombre} se une al refugio',subMeses:'{nombre} se queda · {cantidad} meses',regalo2:'{remitente} le regala una sub a {nombre}',regaloVarias:'{nombre} regala {cantidad} subs',bits1:'Lluvia de polvo de loto',bits2:'{nombre} soltó {cantidad} bits',raid1:'¡Raid!',raid2:'{nombre} llega con {cantidad} almas'};
const cv=document.getElementById('cielo'),c=cv.getContext('2d');c.imageSmoothingEnabled=false;
const rgb=h=>{const n=parseInt(h.slice(1),16);return[n>>16,n>>8&255,n&255]};
const rng=s=>()=>(s=(s*1664525+1013904223)>>>0)/4294967296;
const cargar=src=>new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.src=src});
const big=(im,k)=>{const q=document.createElement('canvas');q.width=im.width*k;q.height=im.height*k;const x=q.getContext('2d');x.imageSmoothingEnabled=false;x.drawImage(im,0,0,q.width,q.height);return q};
const TINTS=[null,['#FFE6F0','#F7B6D2','#F59AC0','#D9709F','#A8487A'],['#E8FFF9','#B8FFF6','#6FF3E3','#24A8B8','#16707A'],['#F0E6FF','#C9A8FF','#A77BFF','#7A55D8','#5B3FA8'],['#FFF6C8','#FFE680','#FFD86B','#E8A83A','#B8782A'],['#E8FFE8','#C0E8A8','#9FE09A','#6CC47A','#2F8F4E']];
const BASE=['#FFFFFF','#F4F1EA','#E6E2DC','#C9C6CF','#8C8994'].map(rgb);
function tint(src,T){const k=document.createElement('canvas');k.width=src.width;k.height=src.height;const x=k.getContext('2d');x.drawImage(src,0,0);if(!T)return k;
 const im=x.getImageData(0,0,k.width,k.height),d=im.data;for(let i=0;i<d.length;i+=4){const j=BASE.findIndex(w=>w[0]===d[i]&&w[1]===d[i+1]&&w[2]===d[i+2]);if(j>=0){const[r,g,b]=rgb(T[j]);d[i]=r;d[i+1]=g;d[i+2]=b}}x.putImageData(im,0,0);return k}
let BF=null,BFS=null,LOTO=null;
Promise.all([cargar(IMG.mariposa),cargar(IMG.mariposita),cargar(IMG.loto)]).then(([a,b,l])=>{BF=big(a,2);BFS=TINTS.map(T=>tint(b,T));LOTO=l});
const ALETEO=[1,.6,.25,.6],BOB=[0,-2,-4,-4,-2,0,2,2];
function aletea(B,x,y,t){const w=Math.max(2,Math.round(B.width*ALETEO[t%4]/2)*2);c.drawImage(B,Math.round(x+(B.width-w)/2),Math.round(y),w,B.height)}
const px=(x,y,h)=>{c.fillStyle=h;c.fillRect(x|0,y|0,1,1)};
const spk=(x,y,s)=>{if(s<0)return;for(let k=-s;k<=s;k++){px(x+k,y,'#E8FFF9');px(x,y+k,'#E8FFF9')}px(x,y,'#FFFFFF')};
function dibujar(k,t,n){
 if(k==='seguir'){const x=-40+t*8,y=46+BOB[t%8];aletea(BF,x,y,t);for(let i=1;i<=4;i++){const age=i*2;spk(x+18-age*8,46+BOB[(t-age)%8&7]+18,2-(i>>1))}}
 if(k==='sub'){const cm={a:OJO.r[0],b:OJO.r[1],c:OJO.r[2],G:OJO.g,i:OJO.i[0],m:OJO.i[1],d:OJO.i[2],p:OJO.p},S=t===5?7:6,W=8*S,x0=160-W/2,y0=72-2.5*S;
  const rows=t<2?[2]:t<4?[1,2,3]:[0,1,2,3,4];
  TEYE.forEach((r,y)=>{if(!rows.includes(y))return;[...r].forEach((ch,x)=>{if(ch==='.')return;c.fillStyle=t<2?OJO.r[1]:cm[ch];c.fillRect(x0+x*S,y0+y*S,S,S)})});
  if(t>=5){const ring=[30,38,46][Math.floor((t-5)/3)%3];for(let a=0;a<12;a++){const an=a/12*6.283;spk(Math.round(160+Math.cos(an)*ring),Math.round(72+Math.sin(an)*ring*.6),(a+t)%2)}}}
 if(k==='bits'){const R=rng(9);for(let i=0;i<16;i++){const x=Math.round(R()*290)&~1,y=((t*6+Math.round(R()*200))%230)-30;if(i<6)c.drawImage(LOTO,x,y&~1);else spk(x,y,(t+i)%3===0?1:0)}}
 if(k==='raid'){const fin=Math.round(CFG.duracion*12),cant=Math.min(n,CFG.maxMariposas),R=rng(n*7+3),vel=(320+180)/fin;
  for(let i=0;i<cant;i++){const x0=-20-R()*160,y0=8+R()*110,vx=vel*(.8+R()*.5),ph=R()*8|0,amp=2+(R()*4|0),x=x0+t*vx,y=y0+BOB[(t+ph)%8]*amp/2+Math.round(Math.sin((t+ph)/5)*6);aletea(BFS[i%6],x&~1,y&~1,t+ph)}}}

/* sonidos sintetizados */
let AC=null;
function sonar(kind){try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();AC.resume&&AC.resume();const ctx=AC,t0=ctx.currentTime+.02,out=ctx.createGain();out.gain.value=1.4*CFG.volumen;out.connect(ctx.destination);
 const wet=ctx.createGain();wet.gain.value=.3;const dl=ctx.createDelay(1);dl.delayTime.value=.27;const fb=ctx.createGain();fb.gain.value=.32;wet.connect(dl);dl.connect(fb);fb.connect(dl);dl.connect(out);
 const tone=(type,f,t,a,d,pk,echo)=>{const o=ctx.createOscillator(),g=ctx.createGain();o.type=type;o.frequency.setValueAtTime(f,t0+t);g.gain.setValueAtTime(0,t0+t);g.gain.linearRampToValueAtTime(pk,t0+t+a);g.gain.exponentialRampToValueAtTime(.0001,t0+t+a+d);o.connect(g);g.connect(out);if(echo)g.connect(wet);o.start(t0+t);o.stop(t0+t+a+d+.05)};
 const n=ctx.sampleRate*2|0,nb=ctx.createBuffer(1,n,ctx.sampleRate),dd=nb.getChannelData(0);let s=7;for(let i=0;i<n;i++){s=(s*16807)%2147483647;dd[i]=s/1073741823-1}
 const noise=(t,dur,pk,f,q)=>{const src=ctx.createBufferSource(),fl=ctx.createBiquadFilter(),g=ctx.createGain();src.buffer=nb;fl.type='bandpass';fl.frequency.value=f;fl.Q.value=q||1.2;g.gain.setValueAtTime(0,t0+t);g.gain.linearRampToValueAtTime(pk,t0+t+.006);g.gain.exponentialRampToValueAtTime(.0001,t0+t+dur);src.connect(fl);fl.connect(g);g.connect(out);src.start(t0+t,Math.random());src.stop(t0+t+dur+.02)};
 const wings=(t,n,gap,f0,f1,pk)=>{for(let i=0;i<n;i++)noise(t+i*gap,gap*.7,pk*(1-i/n*.4),f0+(f1-f0)*i/n,1.4)};
 const bowl=(t,f,len,pk)=>{tone('sine',f,t,.02,len,pk,1);tone('sine',f*1.007,t,.02,len,pk*.6,1);tone('sine',f*2.71,t,.01,len*.7,pk*.35,1);tone('sine',f*5.1,t,.005,len*.4,pk*.15,1)};
 if(kind==='seguir'){[1318.5,1661.2,1975.5,2637].forEach((f,i)=>{tone('triangle',f,.05+i*.08,.004,.7,.22,1);tone('sine',f*2.76,.05+i*.08,.002,.25,.05)});wings(0,6,.055,1600,2400,.12)}
 if(kind==='sub'){bowl(0,220,3,.32);[1760,2217,2637].forEach((f,i)=>tone('triangle',f,.4+i*.12,.004,.45,.09,1))}
 if(kind==='bits'){const P=[1568,1760,2093,2349,2637,3136];for(let i=0;i<16;i++)tone(i%3?'triangle':'square',P[(i*7)%6],i*.07+(i%3)*.012,.003,.16,i%3?.13:.04,1);noise(0,1.2,.05,900,.6);noise(.3,.9,.04,1400,.6)}
 if(kind==='raid'){wings(0,22,.05,1200,3200,.14);[523.3,659.3,784,1046.5].forEach((f,i)=>tone('square',f,.6+i*.07,.02,1.7,.05,1));tone('triangle',130.8,.6,.02,1.8,.22);tone('triangle',196,.6,.02,1.6,.12)}}catch(e){}}

/* cola de alertas */
const esc=s=>String(s).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
function rellenar(pl,d){return esc(pl).replace(/\{nombre\}/g,`<b>${esc(d.nombre)}</b>`).replace(/\{remitente\}/g,`<b>${esc(d.remitente||'')}</b>`).replace(/\{cantidad\}/g,`<b>${esc(d.cantidad)}</b>`)}
const cola=[];let actual=null,t=0;
function alerta(k,l1,l2,d){cola.push({k,l1,l2,d});if(!actual)siguiente()}
function siguiente(){actual=cola.shift()||null;t=0;const caja=document.getElementById('caja');caja.classList.remove('on');if(!actual)return;
 document.getElementById('l1').innerHTML=rellenar(actual.l1,actual.d);document.getElementById('l2').innerHTML=rellenar(actual.l2,actual.d);
 void caja.offsetWidth;caja.classList.add('on');sonar(actual.k)}
setInterval(()=>{c.clearRect(0,0,320,180);if(!actual||!BF)return;if(t>Math.round(CFG.duracion*12)){siguiente();return}dibujar(actual.k,t,actual.d.cantidad);t++},83);

/* eventos de StreamElements */
window.addEventListener('onWidgetLoad',o=>{const f=o.detail&&o.detail.fieldData;if(f)Object.assign(CFG,f)});
window.addEventListener('onEventReceived',o=>{const d=o.detail;if(!d||!d.event)return;const e=d.event,nom=e.name||e.displayName||'';
 if(d.listener==='follower-latest')alerta('seguir',CFG.seguir1,CFG.seguir2,{nombre:nom});
 if(d.listener==='subscriber-latest'){
  if(e.isCommunityGift)return;
  if(e.bulkGifted)return alerta('sub',CFG.sub1,CFG.regaloVarias,{nombre:e.sender||nom,cantidad:e.amount});
  if(e.gifted)return alerta('sub',CFG.sub1,CFG.regalo2,{nombre:nom,remitente:e.sender,cantidad:e.amount});
  alerta('sub',CFG.sub1,(+e.amount||1)>1?CFG.subMeses:CFG.sub2,{nombre:nom,cantidad:e.amount||1})}
 if(d.listener==='cheer-latest')alerta('bits',CFG.bits1,CFG.bits2,{nombre:nom,cantidad:e.amount});
 if(d.listener==='raid-latest'){const n=Math.max(1,parseInt(e.amount)||1);if(n>=CFG.raidMin)alerta('raid',CFG.raid1,CFG.raid2,{nombre:nom,cantidad:n})}});
