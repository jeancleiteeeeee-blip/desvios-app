/* ícones da família Jota, usados no app e nos Itinerários */
window.JI=n=>`<svg class="ji" viewBox="0 0 24 24" aria-hidden="true">${{
 gps:'<path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
 som:'<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/>',
 mudo:'<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><path d="m16 9.5 5 5M21 9.5l-5 5"/>',
 ajuste:'<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2.2"/><circle cx="9" cy="17" r="2.2"/>',
 sair:'<path d="M6 6l12 12M18 6 6 18"/>',
 parar:'<rect x="6" y="6" width="12" height="12" rx="2"/>',
 mapa:'<path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2z"/><path d="M9 4v14M15 6v14"/>',
 trecho:'<circle cx="5" cy="18" r="2.2"/><circle cx="19" cy="6" r="2.2"/><path d="M6.8 16.5 17.2 7.5"/>',
 lupa:'<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
 ok:'<circle cx="12" cy="12" r="9"/><path d="m8 12.3 2.8 2.8L16 9.5"/>',
 fechada:'<circle cx="12" cy="12" r="9"/><path d="M7.5 12h9"/>'
}[n]||''}</svg>`;
/* Jota Guia — voz do motorista e alertas da via (OpenStreetMap). Criado por Jota. */
(function(){
'use strict';
const RAD=Math.PI/180;
const st={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}}};
const hav=(a,b)=>{const dla=(b[0]-a[0])*RAD,dlo=(b[1]-a[1])*RAD,h=Math.sin(dla/2)**2+Math.cos(a[0]*RAD)*Math.cos(b[0]*RAD)*Math.sin(dlo/2)**2;return 12742000*Math.asin(Math.sqrt(h))};
const brg=(a,b)=>{const y=Math.sin((b[1]-a[1])*RAD)*Math.cos(b[0]*RAD),x=Math.cos(a[0]*RAD)*Math.sin(b[0]*RAD)-Math.sin(a[0]*RAD)*Math.cos(b[0]*RAD)*Math.cos((b[1]-a[1])*RAD);return(Math.atan2(y,x)/RAD+360)%360};
const adiff=(a,b)=>{const d=Math.abs(a-b)%360;return d>180?360-d:d};

/* ================= VOZ ================= */
const CFG=Object.assign({voice:'',rate:1.02,chime:true,alerts:true,eng:'nat'},(()=>{try{return JSON.parse(st.get('jgv-cfg')||'{}')}catch(e){return{}}})());
const saveCfg=()=>st.set('jgv-cfg',JSON.stringify(CFG));
let VOICES=[];
function rankVoice(v){const n=(v.name+' '+v.voiceURI).toLowerCase();let r=0;
 if(/pt[-_]br/i.test(v.lang))r+=100;else if(/^pt/i.test(v.lang))r+=40;else return -1;
 if(/natural|neural|online|enhanced|premium|wavenet/.test(n))r+=40;
 if(/google/.test(n))r+=25;
 if(/francisca|thalita|luciana|maria|vitoria|camila|antonio|daniel|felipe/.test(n))r+=10;
 if(v.localService)r+=3;return r}
function loadVoices(){try{VOICES=(speechSynthesis.getVoices()||[]).filter(v=>rankVoice(v)>=0).sort((a,b)=>rankVoice(b)-rankVoice(a))}catch(e){VOICES=[]}}
if('speechSynthesis' in window){loadVoices();try{speechSynthesis.addEventListener('voiceschanged',loadVoices)}catch(e){speechSynthesis.onvoiceschanged=loadVoices}}
const pickVoice=()=>VOICES.find(v=>v.voiceURI===CFG.voice)||VOICES[0]||null;

/* fala bonita: abreviações das placas viram palavras */
const ABR=[[/\bN\.?\s?S(?:ra|enhora)\.?\s/gi,'Nossa Senhora '],[/\b(DRA?|PROFA?|ENG|CAP|CEL|GEN|SGTO?|TEN|GOV|VER|DEP|PRES|MONS|PE|STA|STO|SRA?)\.\s/g,m=>m.charAt(0)+m.slice(1).toLowerCase()],[/\bAv\.?\s/gi,'Avenida '],[/\bR\.\s/g,'Rua '],[/\bRod\.?\s/gi,'Rodovia '],[/\bEstr\.?\s/gi,'Estrada '],[/\bPça\.?\s|\bPca\.?\s|\bPç\.\s/gi,'Praça '],[/\bTv\.?\s/gi,'Travessa '],[/\bAl\.?\s/gi,'Alameda '],
 [/\bDr\.?\s/g,'Doutor '],[/\bDra\.?\s/g,'Doutora '],[/\bProf\.?\s/g,'Professor '],[/\bProfa\.?\s/g,'Professora '],[/\bEng\.?\s/g,'Engenheiro '],[/\bCap\.?\s/g,'Capitão '],[/\bCel\.?\s/g,'Coronel '],[/\bGen\.?\s/g,'General '],
 [/\bSgto\.?\s|\bSgt\.?\s/g,'Sargento '],[/\bTen\.?\s/g,'Tenente '],[/\bGov\.?\s/g,'Governador '],[/\bVer\.?\s/g,'Vereador '],[/\bDep\.?\s/g,'Deputado '],[/\bPres\.?\s/g,'Presidente '],[/\bMons\.?\s/g,'Monsenhor '],[/\bPe\.?\s/g,'Padre '],
 [/\bSta\.?\s/g,'Santa '],[/\bSto\.?\s/g,'Santo '],[/\bSr\.?\s/g,'Senhor '],[/\bSra\.?\s/g,'Senhora '],[/\bS\.\s/g,'São '],[/\bJd\.?\s/gi,'Jardim '],[/\bVl\.?\s/gi,'Vila '],[/\bPq\.?\s/gi,'Parque '],
 [/\bkm\b/gi,'quilômetro'],[/\bSP-0*(\d+)/g,(m,n)=>'S P '+n.split('').join(' ')],[/\bBR-0*(\d+)/g,(m,n)=>'B R '+n.split('').join(' ')],[/\s*\/\s*/g,', '],[/\bVIA SEM NOME\b/gi,'via sem nome']];
function prep(t){t=' '+String(t||'')+' ';for(const[a,b]of ABR)t=t.replace(a,b);
 // nomes em CAIXA ALTA soam melhor em caixa normal
 t=t.replace(/\b([A-ZÁÉÍÓÚÂÊÔÃÕÇ]{3,})\b/g,w=>w.charAt(0)+w.slice(1).toLowerCase());return t.trim()}
function fala(m){m=Math.max(0,m);if(m<1000){const r=m<100?Math.round(m/10)*10:Math.round(m/50)*50;return(r||10)+' metros'}return(m/1000).toFixed(1).replace('.',',').replace(',0','')+' quilômetros'}

/* sininho curto antes dos alertas */
let AC=null;
function chime(kind){if(!CFG.chime)return;try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();const t=AC.currentTime,notes=kind==='warn'?[880,660]:kind==='ok'?[660,880]:[740,988];
 notes.forEach((f,i)=>{const o=AC.createOscillator(),g=AC.createGain();o.type='sine';o.frequency.value=f;g.gain.setValueAtTime(0,t+i*.14);g.gain.linearRampToValueAtTime(.16,t+i*.14+.02);g.gain.exponentialRampToValueAtTime(.001,t+i*.14+.22);o.connect(g).connect(AC.destination);o.start(t+i*.14);o.stop(t+i*.14+.25)})}catch(e){}}


/* ===== voz natural (Piper, código aberto, roda no próprio aparelho) ===== */
const SRC=(document.currentScript&&document.currentScript.src)||location.href;
const NV_ID='pt_BR-faber-medium';
const NAT={st:st.get('jgv-nat')==='1'?'ok':'none',pct:0,ses:null,lib:null,busy:null,cache:new Map(),err:''};
async function natLib(){if(!NAT.lib)NAT.lib=await import(new URL('piper/piper.js',SRC).href);return NAT.lib}
function natOn(){return CFG.eng==='nat'&&NAT.st==='ok'}
async function natSession(onp){if(NAT.ses)return NAT.ses;if(NAT.busy)return NAT.busy;
 NAT.busy=(async()=>{const L=await natLib();const s=await L.TtsSession.create({voiceId:NV_ID,progress:p=>{if(p&&p.total){NAT.pct=Math.round(100*p.loaded/p.total);onp&&onp(NAT.pct)}}});NAT.ses=s;return s})();
 try{return await NAT.busy}finally{NAT.busy=null}}
async function natDownload(onp){NAT.st='dl';NAT.err='';try{await natSession(onp);await synth('Pronto.');NAT.st='ok';st.set('jgv-nat','1');CFG.eng='nat';saveCfg()}catch(e){NAT.st='none';NAT.err=String(e&&e.message||e);st.set('jgv-nat','0');throw e}}
async function synth(t){const k=t+'|'+CFG.rate;if(NAT.cache.has(k))return NAT.cache.get(k);const s=await natSession();const b=await s.predict(t);const u=URL.createObjectURL(b);
 NAT.cache.set(k,u);if(NAT.cache.size>80){const f=NAT.cache.keys().next().value;URL.revokeObjectURL(NAT.cache.get(f));NAT.cache.delete(f)}return u}
let natAudio=null;
function natPlay(it,txt){let foi=false;const dev=()=>{if(cur!==it||foi)return;foi=true;devUtter(it)};
 /* se a voz natural demorar, a do aparelho fala no lugar: conversão não pode atrasar */
 it.vig=setTimeout(dev,it.p>=1?2500:9000);
 synth(txt).then(u=>{if(cur!==it||foi)return;clearTimeout(it.vig);natAudio=new Audio(u);natAudio.playbackRate=CFG.rate;natAudio.preservesPitch=true;
  natAudio.onended=()=>{natAudio=null;fim(it)};natAudio.onerror=dev;
  natAudio.play().catch(dev)}).catch(dev)}
function prefetch(list){if(!natOn())return;let i=0;const go=()=>{if(i>=list.length||!natOn())return;const t=prep(list[i++]);synth(t).catch(()=>{}).then(()=>setTimeout(go,60))};setTimeout(go,400)}
if(NAT.st==='ok'&&CFG.eng==='nat')setTimeout(()=>natSession().catch(()=>{NAT.err='init'}),1500);
/* fila com prioridade: conversão (2) passa na frente de alerta (1) e de informação (0) */
let cur=null;const Q=[];let muted=false;
function utter(it){cur=it;if(natOn()){natPlay(it,prep(it.t));return}devUtter(it)}
function devUtter(it){if(cur!==it)return;clearTimeout(it.vig);if(!('speechSynthesis' in window)){fim(it);return}const u=new SpeechSynthesisUtterance(prep(it.t));const v=pickVoice();if(v){u.voice=v;u.lang=v.lang}else u.lang='pt-BR';u.rate=CFG.rate;u.pitch=1;u.volume=1;
 u.onend=u.onerror=()=>fim(it);
 /* alguns Androids não avisam quando a fala termina: o vigia libera a fila para a voz não emudecer */
 const max=3500+u.text.length*120/CFG.rate;let voltas=0;const vigia=()=>{if(cur!==it)return;if(speechSynthesis.speaking&&!speechSynthesis.paused&&voltas++<1){it.vig=setTimeout(vigia,max/2);return}try{speechSynthesis.cancel()}catch(e){}fim(it)};it.vig=setTimeout(vigia,max);
 try{if(speechSynthesis.paused)speechSynthesis.resume();speechSynthesis.speak(u)}catch(e){fim(it)}}
const soltar=it=>{if(it&&it.done){const d=it.done;it.done=null;setTimeout(()=>{try{d()}catch(e){}},0)}};
function fim(it){if(cur!==it)return;clearTimeout(it.vig);cur=null;soltar(it);next()}
/* a vez é reservada antes do sinal sonoro, para duas falas nunca saírem juntas */
function next(){if(cur||!Q.length)return;const it=Q.shift();cur=it;if(it.chime)chime(it.chime);if(it.chime&&CFG.chime)setTimeout(()=>{if(cur===it)utter(it)},330);else utter(it)}
function say(t,o){o=o||{};if(muted||!t||!('speechSynthesis' in window||natOn()))return;const it={t,p:o.p||0,chime:o.chime||null,done:o.done};
 if(cur&&it.p>cur.p){const a=cur;cur=null;clearTimeout(a.vig);calar();soltar(a)}
 /* o que ainda esperava na fila e é menos importante sai; instrução nova de conversão substitui a antiga */
 if(it.p>=1)for(let i=Q.length-1;i>=0;i--)if(Q[i].p<it.p||(it.p>=2&&Q[i].p>=2))soltar(Q.splice(i,1)[0]);
 Q.push(it);next()}
function calar(){try{speechSynthesis.cancel()}catch(e){}if(natAudio){natAudio.onended=natAudio.onerror=null;natAudio.pause();natAudio=null}}
function stop(){Q.length=0;if(cur)clearTimeout(cur.vig);cur=null;calar()}

/* configurações da voz */
function openCfg(){loadVoices();let d=document.getElementById('jgvCfg');if(d)d.remove();d=document.createElement('div');d.id='jgvCfg';
 d.innerHTML=`<style>#jgvCfg{position:fixed;inset:0;z-index:99999;background:#0008;display:grid;place-items:end center;font-family:inherit}
 #jgvCfg .bx{width:min(520px,100%);background:#fff;color:#11241f;border-radius:22px 22px 0 0;padding:18px 18px calc(18px + env(safe-area-inset-bottom));box-shadow:0 -10px 40px #0005;animation:jgvUp .25s ease-out}
 @keyframes jgvUp{from{transform:translateY(40px);opacity:0}}
 #jgvCfg h3{margin:0 0 4px;font-size:20px}#jgvCfg p{margin:0 0 12px;color:#5a6b66;font-size:13.5px}
 #jgvCfg label{display:block;font-weight:700;font-size:14px;margin:12px 0 6px}#jgvCfg select,#jgvCfg input[type=range]{width:100%}
 #jgvCfg select{min-height:46px;border-radius:12px;border:1.5px solid #cfdcd6;padding:0 10px;font:inherit;background:#fff}
 #jgvCfg .row{display:flex;gap:10px;align-items:center;justify-content:space-between;padding:10px 0;border-top:1px solid #e3ece8;font-size:14.5px;font-weight:600}
 #jgvCfg .row input{width:22px;height:22px;accent-color:#16a37f}
 #jgvCfg .bt{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:14px}#jgvCfg button{min-height:50px;border-radius:14px;border:1.5px solid #cfdcd6;background:#f3f7f5;font:inherit;font-weight:700;font-size:15px;color:#11241f}
 #jgvCfg button.pr{background:#008f6c;border-color:#008f6c;color:#fff}
 #jgvCfg .nat{background:#e6f7f3;border:1.5px solid #b5e6d8;border-radius:16px;padding:12px 14px;margin:6px 0 4px}#jgvCfg .nat b{display:block;font-size:15.5px;color:#1a365d}#jgvCfg .nat span{display:block;font-size:13px;color:#4a6470;margin:3px 0 8px}
 #jgvCfg .nat button{width:100%;min-height:48px;background:#1a365d;border-color:#1a365d;color:#fff}#jgvCfg .nat .row{border:0;padding:4px 0 0}
 #jgvCfg .pb{height:8px;border-radius:6px;background:#cfe9e1;overflow:hidden;margin-top:6px}#jgvCfg .pb i{display:block;height:100%;width:0;background:#00b488;transition:width .3s}</style>
 <div class="bx" role="dialog" aria-label="Voz do motorista"><h3>🔊 Voz do motorista</h3>
 <div class="nat" id="jgvNat"></div>
 <label for="jgvV">Voz do aparelho <small style="font-weight:500;color:#5a6b66">(usada quando a natural está desligada)</small></label><select id="jgvV">${VOICES.length?VOICES.map(v=>`<option value="${v.voiceURI.replace(/"/g,'&quot;')}"${(pickVoice()||{}).voiceURI===v.voiceURI?' selected':''}>${v.name.replace(/</g,'')} (${v.lang})</option>`).join(''):'<option value="">Voz padrão do aparelho (português)</option>'}</select>
 <label for="jgvR">Velocidade da fala: <span id="jgvRv">${CFG.rate.toFixed(2).replace('.',',')}x</span></label><input type="range" id="jgvR" min="0.8" max="1.3" step="0.02" value="${CFG.rate}">
 <div class="row"><span>Sinal sonoro antes dos avisos</span><input type="checkbox" id="jgvC"${CFG.chime?' checked':''}></div>
 <div class="row"><span>Avisar semáforos, radares, lombadas e limite</span><input type="checkbox" id="jgvA"${CFG.alerts?' checked':''}></div>
 <div class="bt"><button type="button" id="jgvT">▶ Testar voz</button><button type="button" class="pr" id="jgvOk">Pronto</button></div></div>`;
 document.body.appendChild(d);const g=id=>d.querySelector('#'+id);
 g('jgvV').onchange=e=>{CFG.voice=e.target.value;saveCfg()};g('jgvR').oninput=e=>{CFG.rate=+e.target.value;g('jgvRv').textContent=CFG.rate.toFixed(2).replace('.',',')+'x';saveCfg()};
 g('jgvC').onchange=e=>{CFG.chime=e.target.checked;saveCfg()};g('jgvA').onchange=e=>{CFG.alerts=e.target.checked;saveCfg()};
 const natBox=()=>{const b=g('jgvNat');if(!b)return;
  if(NAT.st==='ok')b.innerHTML='<b>✓ Voz natural pronta</b><span>Voz humana em português, de código aberto, que fala direto do celular (funciona sem internet).</span><div class="row"><span>Usar a voz natural</span><input type="checkbox" id="jgvN"'+(CFG.eng==='nat'?' checked':'')+'></div>';
  else if(NAT.st==='dl')b.innerHTML='<b>Baixando a voz natural… <span id="jgvP" style="display:inline;margin:0">'+NAT.pct+'%</span></b><span>Pode continuar usando o app. Deixe esta janela aberta até terminar.</span><div class="pb"><i id="jgvPb" style="width:'+NAT.pct+'%"></i></div>';
  else b.innerHTML='<b>Voz natural (menos robótica)</b><span>Voz humana em português, de código aberto, que roda no próprio celular. Baixa uma vez só (cerca de 90 MB, use o Wi-Fi) e depois funciona até sem internet.</span>'+(NAT.err?'<span style="color:#c62828">Não deu para baixar agora. Confira a internet e tente de novo.</span>':'')+'<button type="button" id="jgvDl">⬇ Baixar voz natural</button>';
  const n=g('jgvN');if(n)n.onchange=e=>{CFG.eng=e.target.checked?'nat':'dev';saveCfg()};
  const dl=g('jgvDl');if(dl)dl.onclick=()=>{natDownload(p=>{const a=g('jgvP'),bb=g('jgvPb');if(a)a.textContent=p+'%';if(bb)bb.style.width=p+'%'}).then(()=>{natBox();say('Pronto. Esta é a voz natural do Jota Guia.',{p:2})}).catch(()=>natBox());natBox()}};
 natBox();
 g('jgvT').onclick=()=>{stop();say('Em duzentos metros, vire à direita na Av. Dr. Fontes Júnior. Atenção: semáforo à frente.',{p:2,chime:'alert'})};
 g('jgvOk').onclick=()=>d.remove();d.addEventListener('click',e=>{if(e.target===d)d.remove()})}

/* ================= ROTA ================= */
function Route(coords){const n=coords.length,cum=[0];for(let i=1;i<n;i++)cum.push(cum[i-1]+hav(coords[i-1],coords[i]));
 const la0=coords[0][0],lo0=coords[0][1],kx=111320*Math.cos(la0*RAD),ky=110574,P=c=>[(c[1]-lo0)*kx,(c[0]-la0)*ky],pts=coords.map(P);
 function proj(q,a,b){const p=P(q);let best={d:1e12,s:0,i:0};a=Math.max(0,a||0);b=Math.min(n-1,b==null?n-1:b);
  for(let i=a;i<b;i++){const A=pts[i],B=pts[i+1],dx=B[0]-A[0],dy=B[1]-A[1],L2=dx*dx+dy*dy;let t=L2?((p[0]-A[0])*dx+(p[1]-A[1])*dy)/L2:0;t=Math.max(0,Math.min(1,t));const x=A[0]+t*dx-p[0],y=A[1]+t*dy-p[1],d=Math.hypot(x,y);if(d<best.d)best={d,s:cum[i]+t*(cum[i+1]-cum[i]),i}}
  return best}
 function at(s){s=Math.max(0,Math.min(cum[n-1],s));let i=1;while(i<n-1&&cum[i]<s)i++;const a=coords[i-1],b=coords[i],t=(s-cum[i-1])/((cum[i]-cum[i-1])||1);return[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]}
 function dir(s){return brg(at(Math.max(0,s-12)),at(s+12))}
 return{coords,cum,len:cum[n-1],proj,at,dir}}

/* ================= DADOS DA VIA (OpenStreetMap / Overpass) ================= */
const EPS=['https://overpass-api.de/api/interpreter','https://overpass.kumi.systems/api/interpreter','https://maps.mail.ru/osm/tools/overpass/api/interpreter'];
async function overpass(q){let last;for(const u of EPS){try{const r=await fetch(u,{signal:AbortSignal.timeout?AbortSignal.timeout(20000):undefined,method:'POST',body:'data='+encodeURIComponent(q),headers:{'Content-Type':'application/x-www-form-urlencoded;charset=UTF-8'}});if(r.ok)return await r.json();last=new Error('http '+r.status)}catch(e){last=e}}throw last||new Error('overpass')}
const kmh=v=>{if(v==null)return null;const m=String(v).match(/(\d+)/);if(!m)return null;let x=+m[1];if(/mph/.test(v))x=Math.round(x*1.609);return x>4&&x<130?x:null};
const MEM={},LOAD={};
function infoKey(k){return 'jgri1|'+k}
function cached(k){if(MEM[k])return MEM[k];const v=st.get(infoKey(k));if(v)try{const o=JSON.parse(v);if(Date.now()-o.at<30*864e5)return MEM[k]=o}catch(e){}return null}
function roadInfo(coords,key){if(!coords||coords.length<2)return Promise.reject(new Error('rota'));const k=key||('r'+coords.length+'|'+coords[0].join(',')+'|'+coords.at(-1).join(','));
 const c=cached(k);if(c)return Promise.resolve(c);if(LOAD[k])return LOAD[k];
 return LOAD[k]=(async()=>{const R=Route(coords),stepM=Math.max(35,R.len/170),pl=[];for(let s=0;s<=R.len+1;s+=stepM){const p=R.at(s);pl.push(p[0].toFixed(5)+','+p[1].toFixed(5))}const e=R.at(R.len);pl.push(e[0].toFixed(5)+','+e[1].toFixed(5));
  const PL=pl.join(','),q=`[out:json][timeout:25];(node(around:24,${PL})[highway~"^(traffic_signals|speed_camera|stop)$"];node(around:24,${PL})[traffic_calming];node(around:24,${PL})[railway=level_crossing];node(around:24,${PL})[enforcement];way(around:9,${PL})[highway][highway!~"^(footway|path|cycleway|steps|pedestrian|track|bridleway|corridor|proposed|construction)$"];);out tags geom qt;`;
  const j=await overpass(q),els=j.elements||[];
  // pontos de atenção
  const f=[];for(const el of els){if(el.type!=='node')continue;const t=el.tags||{},pr=R.proj([el.lat,el.lon]);if(pr.d>24)continue;let ty=null,v=null;
   if(t.highway==='speed_camera'||t.enforcement==='maxspeed'||t['enforcement']==='traffic_signals'){ty='rad';v=kmh(t.maxspeed)}
   else if(t.highway==='traffic_signals')ty='sem';else if(t.railway==='level_crossing')ty='trem';
   else if(t.traffic_calming&&!/^(island|choker|chicane|planter|painted_island)$/.test(t.traffic_calming))ty='lomb';else if(t.highway==='stop')ty='pare';
   if(ty)f.push({s:Math.round(pr.s),t:ty,v})}
  f.sort((a,b)=>a.s-b.s);const ff=[];for(const x of f){const l=ff.findLast(y=>y.t===x.t);if(l&&x.s-l.s<(x.t==='sem'?45:25)){if(x.v&&!l.v)l.v=x.v;continue}ff.push(x)}
  // vias: limite, mão única, nome
  const segs=[];for(const el of els){if(el.type!=='way'||!el.geometry)continue;const t=el.tags||{},g=el.geometry.map(p=>[p.lat,p.lon]);const ow=t.oneway==='yes'||t.oneway==='1'||t.oneway==='true'?1:t.oneway==='-1'?-1:(t.junction==='roundabout'||t.junction==='circular')?1:0;
   for(let i=0;i<g.length-1;i++)segs.push({a:g[i],b:g[i+1],br:brg(g[i],g[i+1]),v:kmh(t.maxspeed),ow,n:t.name||t.ref||'',hw:t.highway})}
  const la0=coords[0][0],kx=111320*Math.cos(la0*RAD),ky=110574;const P=c=>[c[1]*kx,c[0]*ky];
  const samp=[];for(let s=0;s<R.len;s+=20){const q=R.at(s),pq=P(q),d0=R.dir(s);let best=null,bd=13;
   for(const sg of segs){const A=P(sg.a),B=P(sg.b),dx=B[0]-A[0],dy=B[1]-A[1],L2=dx*dx+dy*dy;if(!L2)continue;let t=((pq[0]-A[0])*dx+(pq[1]-A[1])*dy)/L2;t=Math.max(0,Math.min(1,t));const d=Math.hypot(A[0]+t*dx-pq[0],A[1]+t*dy-pq[1]);if(d>=bd)continue;const ad=adiff(d0,sg.br);if(ad>35&&ad<145)continue;bd=d;best={sg,rev:ad>=145}}
   samp.push(best?{s,v:best.sg.v,c:best.sg.ow?(best.sg.ow===1?best.rev:!best.rev):false,ow:!!best.sg.ow,n:best.sg.n}:{s,v:null,c:false,ow:false,n:''})}
  const ranges=(fn)=>{const out=[];for(const x of samp){const val=fn(x),l=out.at(-1);if(l&&l.val===val){l.s1=x.s+20;continue}out.push({s0:x.s,s1:x.s+20,val,n:x.n})}return out.filter(r=>r.val!=null&&r.val!==false)};
  const lim=ranges(x=>x.v).filter(r=>r.s1-r.s0>=40).map(r=>({s0:r.s0,s1:r.s1,v:r.val}));
  const contra=ranges(x=>x.c||null).filter(r=>r.s1-r.s0>=60).map(r=>({s0:r.s0,s1:r.s1,n:r.n}));
  const mu=ranges(x=>x.ow&&!x.c?true:null).filter(r=>r.s1-r.s0>=60).map(r=>({s0:r.s0,s1:r.s1,n:r.n}));
  const res={at:Date.now(),f:ff,lim,contra,mu,len:Math.round(R.len)};MEM[k]=res;st.set(infoKey(k),JSON.stringify(res));return res})().finally(()=>{delete LOAD[k]})}

/* resumo de um trecho (para a lista rua a rua e para a leitura) */
function summary(info,s0,s1){const o={sem:0,rad:0,lomb:0,pare:0,trem:0,lim:null,mu:false,contra:false};if(!info)return o;
 for(const x of info.f)if(x.s>=s0&&x.s<s1)o[x.t]++;const L=info.lim.filter(r=>r.s1>s0&&r.s0<s1).sort((a,b)=>(Math.min(b.s1,s1)-Math.max(b.s0,s0))-(Math.min(a.s1,s1)-Math.max(a.s0,s0)))[0];if(L)o.lim=L.v;
 o.mu=info.mu.some(r=>Math.min(r.s1,s1)-Math.max(r.s0,s0)>(s1-s0)*.4);o.contra=info.contra.some(r=>Math.min(r.s1,s1)-Math.max(r.s0,s0)>40);return o}
function chips(o){const c=[];if(o.lim)c.push(`<span class="jgc lim" title="Limite de velocidade"><b>${o.lim}</b></span>`);if(o.sem)c.push(`<span class="jgc" title="Semáforos">🚦 ${o.sem}</span>`);if(o.rad)c.push(`<span class="jgc rad" title="Radares">📷 ${o.rad}</span>`);
 if(o.lomb)c.push(`<span class="jgc" title="Lombadas">⛰ ${o.lomb}</span>`);if(o.pare)c.push(`<span class="jgc" title="Placa de pare">🛑 ${o.pare}</span>`);if(o.trem)c.push(`<span class="jgc" title="Passagem de nível">🚆 ${o.trem}</span>`);
 if(o.contra)c.push(`<span class="jgc bad" title="No mapa, a rua é mão única no sentido contrário">⚠ contramão no mapa</span>`);else if(o.mu)c.push(`<span class="jgc" title="Rua de mão única">➡ mão única</span>`);return c.join('')}
function sumText(o){const p=[];const n=(k,s,pl)=>o[k]?p.push(o[k]===1?'um '+s:o[k]+' '+pl):0;n('sem','semáforo','semáforos');n('rad','radar','radares');n('lomb','lombada','lombadas');n('pare','placa de pare','placas de pare');if(o.trem)p.push('passagem de nível');
 let t=p.length?(p.length>1?p.slice(0,-1).join(', ')+' e '+p.at(-1):p[0]):'';if(o.lim)t+=(t?'. ':'')+'Limite de '+o.lim;if(o.contra)t+=(t?'. ':'')+'Atenção: no mapa, essa rua é mão única no sentido contrário';return t}

/* alertas durante a navegação */
const TXT={sem:'Semáforo à frente',rad:'Radar',lomb:'Lombada à frente. Reduza',pare:'Placa de pare à frente',trem:'Passagem de nível à frente. Atenção ao trem'};
const DIST={sem:130,rad:300,lomb:120,pare:110,trem:250};
const ICO={sem:'🚦',rad:'📷',lomb:'⛰',pare:'🛑',trem:'🚆'};
function Alerts(){return{said:{},lastLim:null,lastSpd:0,reset(){this.said={};this.lastLim=null},
 limitAt(info,s){if(!info)return null;const r=info.lim.find(r=>s>=r.s0&&s<r.s1);return r?r.v:null},
 upcoming(info,s,ahead){if(!info)return[];ahead=ahead||400;return info.f.filter(x=>x.s>s-5&&x.s<=s+ahead).slice(0,4).map(x=>({...x,d:Math.max(0,x.s-s),ico:ICO[x.t]}))},
 tick(info,s,kmhNow){if(!info||!CFG.alerts)return;const said=this.said;
  for(const x of info.f){const d=x.s-s;if(d<-10||d>DIST[x.t])continue;const k=x.t+x.s;if(said[k])continue;said[k]=1;
   if(x.t==='rad')say(`Radar a ${fala(d)}${x.v?'. Limite '+x.v:''}.`,{p:1,chime:'warn'});
   else if(x.t==='sem'){const nx=info.f.find(y=>y.t==='sem'&&y.s>x.s&&y.s-x.s<120);if(nx)said['sem'+nx.s]=1;say(nx?'Dois semáforos seguidos à frente.':TXT.sem+'.',{p:1,chime:'alert'})}
   else say(TXT[x.t]+'.',{p:1,chime:x.t==='trem'?'warn':'alert'})}
  for(const r of info.contra){const d=r.s0-s;if(d>0&&d<200&&!said['c'+r.s0]){said['c'+r.s0]=1;say(`Atenção: no mapa, ${r.n||'a próxima rua'} é mão única no sentido contrário. Confirme a sinalização.`,{p:1,chime:'warn'})}}
  const lim=this.limitAt(info,s);if(lim&&lim!==this.lastLim){if(this.lastLim!==null||s>30)say(`Limite de velocidade: ${lim}.`,{p:0});this.lastLim=lim}else if(!lim)this.lastLim=null;
  if(lim&&kmhNow!=null&&kmhNow>lim+7&&Date.now()-this.lastSpd>30000){this.lastSpd=Date.now();say('Atenção à velocidade. Limite '+lim+'.',{p:1,chime:'warn'})}}}}

const CSS=`.jgc{display:inline-flex;align-items:center;gap:3px;font-size:11.5px;font-weight:700;padding:2px 8px;border-radius:12px;background:#eef5f2;color:#2f5550;margin:3px 4px 0 0;white-space:nowrap}
.jgc.lim{background:#fff;border:2.5px solid #d7261e;color:#11241f;width:26px;height:26px;padding:0;justify-content:center;border-radius:50%;font-size:11px}
.jgc.rad{background:#fff1e6;color:#b45309}.jgc.bad{background:#fee2e2;color:#b91c1c}
.jg-al{display:flex;gap:6px;flex-wrap:wrap}.jg-al span{display:inline-flex;align-items:center;gap:4px;background:#0b1512d9;color:#fff;border-radius:20px;padding:5px 10px;font-weight:700;font-size:13.5px;box-shadow:0 2px 10px #0004}
.jg-lim[hidden]{display:none!important}.jg-lim{width:58px;height:58px;border-radius:50%;background:#fff;border:6px solid #d7261e;display:grid;place-items:center;font:800 21px/1 system-ui,sans-serif;color:#111;box-shadow:0 4px 14px #0005;position:relative}
.jg-lim small{position:absolute;bottom:-20px;left:50%;transform:translateX(-50%);background:#0b1512;color:#fff;font-size:11.5px;border-radius:8px;padding:1px 6px;white-space:nowrap}
.jg-lim.over{animation:jgOver .8s infinite}@keyframes jgOver{50%{transform:scale(1.08);box-shadow:0 0 0 8px #d7261e55}}`;
function css(){if(document.getElementById('jgvCss'))return;const s=document.createElement('style');s.id='jgvCss';s.textContent=CSS;document.head.appendChild(s)}
if(document.head)css();else addEventListener('DOMContentLoaded',css);

window.JGV={say,stop,chime,fala,prep,openCfg,prefetch,natural:()=>NAT.st,natErr:()=>NAT.err,cfg:CFG,mute(v){muted=!!v;if(muted)stop()},Route,roadInfo,cachedInfo:k=>cached(k),summary,chips,sumText,Alerts,ICO};
})();
