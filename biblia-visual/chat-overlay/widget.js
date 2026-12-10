/* Jethzi · chat del directo (StreamElements, widget personalizado) */
let CFG={maxMensajes:12,ocultarTras:0,titulo:'chat.exe',estilo:'ventana',colores:'paleta',ocultarComandos:'si',ignorar:'streamelements,nightbot,streamlabs'};
/* colores de la paleta legibles sobre el fondo claro */
const PALETA=['#5B3FA8','#16707A','#2F8F4E','#A8487A','#B8782A','#7A55D8','#24A8B8'];
const caja=document.getElementById('mensajes');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function colorDe(nombre,twitch){if(CFG.colores==='twitch'&&twitch)return twitch;let h=0;for(const ch of nombre)h=(h*31+ch.charCodeAt(0))>>>0;return PALETA[h%PALETA.length]}
function conEmotes(texto,emotes){
  if(!emotes||!emotes.length)return{html:esc(texto),solo:false};
  const mapa={};emotes.forEach(e=>{const u=e.urls&&(e.urls['4']||e.urls['2']||e.urls['1']);if(u)mapa[e.name]=u});
  const partes=texto.split(' ');let soloEmotes=true;
  const html=partes.map(w=>{if(mapa[w])return`<img class="emo" src="${esc(mapa[w])}" alt="${esc(w)}">`;if(w)soloEmotes=false;return esc(w)}).join(' ');
  return{html,solo:soloEmotes}}
function agregar(d){
  const nombre=d.displayName||d.nick||'';
  if(CFG.ignorar.toLowerCase().split(',').map(s=>s.trim()).includes(nombre.toLowerCase()))return;
  if(CFG.ocultarComandos==='si'&&String(d.text||'').startsWith('!'))return;
  const ins=(d.badges||[]).map(b=>`<img class="ins" src="${esc(b.url)}" alt="">`).join('');
  const {html,solo}=conEmotes(d.text||'',d.emotes);
  const el=document.createElement('div');el.className='msg'+(d.tags&&d.tags['msg-id']==='highlighted-message'?' destacado':'');
  el.dataset.id=d.msgId||'';el.dataset.user=d.userId||'';
  el.innerHTML=`${ins}<span class="nom" style="color:${esc(colorDe(nombre,d.displayColor))}">${esc(nombre)}</span><span class="txt">${html}</span>`;
  if(solo)el.querySelectorAll('.emo').forEach(i=>i.classList.add('solo'));
  caja.appendChild(el);
  while(caja.children.length>CFG.maxMensajes)caja.firstElementChild.remove();
  if(CFG.ocultarTras>0)setTimeout(()=>quitar(el),CFG.ocultarTras*1000)}
function quitar(el){if(!el.isConnected)return;el.classList.add('sale');setTimeout(()=>el.remove(),340)}
window.addEventListener('onWidgetLoad',o=>{const f=o.detail&&o.detail.fieldData;if(f)Object.assign(CFG,f);
  document.getElementById('titulo').textContent=CFG.titulo;if(CFG.estilo==='sinFondo')document.getElementById('ventana').classList.add('sinFondo')});
window.addEventListener('onEventReceived',o=>{const d=o.detail;if(!d)return;
  if(d.listener==='message')agregar(d.event.data);
  if(d.listener==='delete-message')caja.querySelectorAll(`.msg[data-id="${CSS.escape(d.event.msgId)}"]`).forEach(quitar);
  if(d.listener==='delete-messages')caja.querySelectorAll(`.msg[data-user="${CSS.escape(d.event.userId)}"]`).forEach(quitar)});
