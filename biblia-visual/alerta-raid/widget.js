/* Psiké · alerta de raid personalizada (StreamElements, widget personalizado)
   Una mariposa por persona de la raid, hasta el máximo que elijas. 12 fps, pixel art. */
const BF_PNG='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABIAAAASCAYAAABWzo5XAAABLElEQVR4AdTRsUpDQRAF0I2tYKFGsRAUOxGx9gcstPfj/AI/w8ZaRGwVtNGo4BNtY87AhH3vJWBhk5C7M3vvnUtms1T+6bNgQeurG+N68+691lqrMdZgdO9WHOAT0yDC48NdgdH7S0kw0tTkeCB5WgQhbm+u3QPfzSiqw3Bda82MWXoEaaD5bJTAz8VV1PoQMri8D6r2IlpBiDSMz/eLQRxkj08PPhFBbx+vg8Oj4/L0/BV8bRyubQaXR2q8ZszSIkiDOD07KcSt7b2yvDIsO7sHpIAeR+PhNRPi5JgGTfr4+jdyjXxoQvY0HlyNXpCfDgYgzXqgQfJZe0F2J84yJ5cevkQryM529wbgXdKoxwEPb2pqKwjB0MUsHlejF1SL2QvOfl79U9C84Zr/BQAA///iwIxaAAAABklEQVQDANEfyyVc+osdAAAAAElFTkSuQmCC';
let CFG={maxMariposas:40,minRaid:1,duracion:5,sonido:'si',volumen:.8,palabra:'almas',palabraUna:'alma'};
const cv=document.getElementById('cielo'),c=cv.getContext('2d');c.imageSmoothingEnabled=false;
const rgb=h=>{const n=parseInt(h.slice(1),16);return[n>>16,n>>8&255,n&255]};
const rng=s=>()=>(s=(s*1664525+1013904223)>>>0)/4294967296;
/* 6 colores: blanco, rosa loto, aurora, lila, oro, menta */
const TINTS=[null,['#FFE6F0','#F7B6D2','#F59AC0','#D9709F','#A8487A'],['#E8FFF9','#B8FFF6','#6FF3E3','#24A8B8','#16707A'],
 ['#F0E6FF','#C9A8FF','#A77BFF','#7A55D8','#5B3FA8'],['#FFF6C8','#FFE680','#FFD86B','#E8A83A','#B8782A'],['#E8FFE8','#C0E8A8','#9FE09A','#6CC47A','#2F8F4E']];
const BASE=['#FFFFFF','#F4F1EA','#E6E2DC','#C9C6CF','#8C8994'].map(rgb);
let MARIPOSAS=null;
const img=new Image();img.onload=()=>{MARIPOSAS=TINTS.map(T=>{const k=document.createElement('canvas');k.width=img.width;k.height=img.height;
 const x=k.getContext('2d');x.drawImage(img,0,0);if(!T)return k;const im=x.getImageData(0,0,k.width,k.height),d=im.data;
 for(let i=0;i<d.length;i+=4){const j=BASE.findIndex(w=>w[0]===d[i]&&w[1]===d[i+1]&&w[2]===d[i+2]);if(j>=0){const[r,g,b]=rgb(T[j]);d[i]=r;d[i+1]=g;d[i+2]=b}}
 x.putImageData(im,0,0);return k})};img.src=BF_PNG;
const ALETEO=[1,.6,.25,.6],BOB=[0,-2,-4,-4,-2,0,2,2];
function aletea(B,x,y,t){const w=Math.max(2,Math.round(B.width*ALETEO[t%4]/2)*2);c.drawImage(B,Math.round(x+(B.width-w)/2),Math.round(y),w,B.height)}

/* sonido sintetizado: muchas alas y un acorde mayor */
let AC=null;
function sonar(){if(CFG.sonido!=='si')return;try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();AC.resume&&AC.resume();
 const ctx=AC,t0=ctx.currentTime+.02,out=ctx.createGain();out.gain.value=1.4*CFG.volumen;out.connect(ctx.destination);
 const wet=ctx.createGain();wet.gain.value=.3;const dl=ctx.createDelay(1);dl.delayTime.value=.27;const fb=ctx.createGain();fb.gain.value=.32;wet.connect(dl);dl.connect(fb);fb.connect(dl);dl.connect(out);
 const tone=(type,f,t,a,d,pk,echo)=>{const o=ctx.createOscillator(),g=ctx.createGain();o.type=type;o.frequency.setValueAtTime(f,t0+t);g.gain.setValueAtTime(0,t0+t);g.gain.linearRampToValueAtTime(pk,t0+t+a);g.gain.exponentialRampToValueAtTime(.0001,t0+t+a+d);o.connect(g);g.connect(out);if(echo)g.connect(wet);o.start(t0+t);o.stop(t0+t+a+d+.05)};
 const n=ctx.sampleRate*2|0,nb=ctx.createBuffer(1,n,ctx.sampleRate),dd=nb.getChannelData(0);let s=7;for(let i=0;i<n;i++){s=(s*16807)%2147483647;dd[i]=s/1073741823-1}
 const ruido=(t,dur,pk,f)=>{const src=ctx.createBufferSource(),fl=ctx.createBiquadFilter(),g=ctx.createGain();src.buffer=nb;fl.type='bandpass';fl.frequency.value=f;fl.Q.value=1.4;g.gain.setValueAtTime(0,t0+t);g.gain.linearRampToValueAtTime(pk,t0+t+.006);g.gain.exponentialRampToValueAtTime(.0001,t0+t+dur);src.connect(fl);fl.connect(g);g.connect(out);src.start(t0+t,Math.random());src.stop(t0+t+dur+.02)};
 for(let i=0;i<22;i++)ruido(i*.05,.035,.14*(1-i/22*.4),1200+2000*i/22);
 [523.3,659.3,784,1046.5].forEach((f,i)=>tone('square',f,.6+i*.07,.02,1.7,.05,1));tone('triangle',130.8,.6,.02,1.8,.22);tone('triangle',196,.6,.02,1.6,.12)}catch(e){}}

/* cola: si llegan varias raids seguidas, se muestran una detrás de otra */
const cola=[];let actual=null,t=0;
function raid(nombre,cantidad){cantidad=Math.max(1,parseInt(cantidad)||1);if(cantidad<CFG.minRaid)return;cola.push({nombre,cantidad});if(!actual)siguiente()}
function siguiente(){actual=cola.shift()||null;t=0;const caja=document.getElementById('caja');caja.classList.remove('on');if(!actual)return;
 document.getElementById('quien').textContent=actual.nombre;
 document.getElementById('cuantas').textContent=actual.cantidad+' '+(actual.cantidad===1?CFG.palabraUna:CFG.palabra);
 void caja.offsetWidth;caja.classList.add('on');sonar()}
setInterval(()=>{c.clearRect(0,0,320,180);if(!actual||!MARIPOSAS)return;const fin=Math.round(CFG.duracion*12);
 if(t>fin){siguiente();return}
 const n=Math.min(actual.cantidad,CFG.maxMariposas),R=rng(actual.cantidad*7+3),vel=(320+180)/fin;
 for(let i=0;i<n;i++){const x0=-20-R()*160,y0=8+R()*110,vx=vel*(.8+R()*.5),ph=R()*8|0,amp=2+(R()*4|0),
  x=x0+t*vx,y=y0+BOB[(t+ph)%8]*amp/2+Math.round(Math.sin((t+ph)/5)*6);
  aletea(MARIPOSAS[i%6],x&~1,y&~1,t+ph)}
 t++},83);

/* StreamElements */
window.addEventListener('onWidgetLoad',o=>{const f=o.detail&&o.detail.fieldData;if(f)Object.assign(CFG,f)});
window.addEventListener('onEventReceived',o=>{const d=o.detail;if(!d||d.listener!=='raid-latest')return;raid(d.event.name,d.event.amount)});
