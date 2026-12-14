(()=>{
"use strict";
const M=window.KF_MANIFEST;
const $=s=>document.querySelector(s);
const MOODS=[['neutral','Spokój'],['motivated','Motywacja'],['happy','Radość'],['laugh','Śmiech'],['warning','Ostrzega'],['irritated','Irytacja'],['angry','Złość'],['sleepy','Senność']];
const HAIR={m:['m-undercut','m-buzz','m-curly','m-mohawk','m-bun'],f:['f-ponytail','f-braids','f-bob','f-long','f-pixie','f-buns']};
const HAIRN={'m-undercut':'Undercut','m-buzz':'Na jeża','m-curly':'Loki','m-mohawk':'Irokez','m-bun':'Kok','f-ponytail':'Kucyk','f-braids':'Warkoczyki','f-bob':'Bob','f-long':'Długie fale','f-pixie':'Pixie','f-buns':'Dwa koki'};
const BEARD=[['boxed','Krótka broda'],['full','Pełna broda'],['goatee','Kozia bródka'],['moustache','Wąsy'],['stubble','Zarost 3 dni']];
const HAIRC=['#191512','#46301F','#7A512E','#C9A066','#963C23','#BEBEC3','#F05A8C','#2850DC'];
const EYES=['#46301A','#2A6ECB','#3C8248','#6E6E70','#966428','#7A3FB8'];
const CLOTH=['#FF4D1F','#1F3BFF','#121417','#F4F4F2','#28AA5A','#FAC828','#9A3CC8','#DC283C','#8A8F98'];
const INK=['#1C1A1E','#1B2A5E','#6E1620'];
const TONES={light:[1.07,1,.93,.86],dark:[1.12,1,.88,.78]};
const SKINC={light:[213,145,92],dark:[99,54,32]};
const BUILDS={m:[['sli','Smukła'],['ath','Atletyczna'],['hev','Masywna']],f:[['sli','Smukła'],['ath','Atletyczna'],['str','Silna']]};
const PERS={kumpel:['Kumpel','Luz, wsparcie, piątka po serii.','Siema! Dziś trzy serie razem. Dasz radę, stary!','happy'],
 sierzant:['Sierżant','Krótko, głośno, bez wymówek.','Baczność! Dwadzieścia pompek. Już! Bez gadania!','angry'],
 mentor:['Mentor','Spokój, technika, oddech.','Spokojnie. Technika przed ciężarem. Oddychaj i skup się.','motivated'],
 zartownis:['Żartowniś','Trening z przymrużeniem oka.','Jak nie zrobisz przysiadów, lodówka sama się nie zamknie!','happy']};
const VOICES=[['niski','Niski',0.7,0.95],['sredni','Średni',1,1],['wysoki','Wysoki',1.35,1.05],['szybki','Energiczny',1.1,1.25]];
let S={sex:'m',build:'ath',pose:'idle',skin:'light',tone:1,face:'m1',mood:'motivated',eyes:EYES[0],brows:'normal',browcol:null,hair:'m-undercut',haircol:HAIRC[1],beard:'stubble',
 tattoos:['sleeve'],ink:INK[0],top:'none',topcol:CLOTH[2],bottom:'briefs',bottomcol:CLOTH[2],hands:'gloves',handcol:CLOTH[0],feet:'sneakers',feetcol:CLOTH[3],headband:null,earrings:false,
 voice:'sredni',pitch:1,rate:1,pers:'kumpel',name:'Bartek'};
let tab='cialo';
// ---------- rysowanie: wspólny renderer KFC ----------
const key=()=>`${S.sex}-${S.build}-${S.pose}`;
const F=(n)=>`img/kf/face/${n}.webp`;
function img(p){return KFC.img(p)}
function preload(){ KFC.preload(S,{poses:['idle','wave','flex']}); }
const HC=KFC.HC;
function drawHead(st,o){return KFC.drawHead(st,o)}
const cv=$('#cv'); const AV=KFC.Avatar(cv,()=>S);
function hop(){AV.hopOnce();}
// ---------- UI ----------
const ICONS={cialo:'<path d="M12 2a3 3 0 110 6 3 3 0 010-6zM7 9h10l-1.2 7H14l-.6 6h-2.8l-.6-6H8.2z"/>',
 twarz:'<path d="M12 2c4.4 0 8 3.6 8 8.5S16.4 22 12 22 4 15.4 4 10.5 7.6 2 12 2zm-3 8a1.3 1.3 0 100 2.6A1.3 1.3 0 009 10zm6 0a1.3 1.3 0 100 2.6 1.3 1.3 0 000-2.6zm-5.5 5c.6 1.3 1.4 2 2.5 2s1.9-.7 2.5-2z"/>',
 fryzura:'<path d="M12 2c5 0 9 3.5 9 8.5 0 2-.5 3.5-1.3 4.5L18 11c-2.6.2-5.4-.9-7-3-1 2-3 3-5 3.2L4.3 15C3.5 14 3 12.5 3 10.5 3 5.5 7 2 12 2zM6.5 13.5C7.3 18 9.5 21 12 21s4.7-3 5.5-7.5z"/>',
 zarost:'<path d="M5 9c0 6 3 12 7 12s7-6 7-12c-1.5 2-3.5 3-5 3l-.7-1.5h-2.6L10 12c-1.5 0-3.5-1-5-3zm4 .2c1.2-.6 2-.9 3-.9s1.8.3 3 .9l-1 1H10z"/>',
 tatuaze:'<path d="M12 2l2.3 5.3 5.7.5-4.3 3.8 1.3 5.6L12 14.3 7 17.2l1.3-5.6L4 7.8l5.7-.5zM6 19h12v3H6z"/>',
 stroj:'<path d="M8 2l4 3 4-3 6 4-2.5 4.5L17 9v13H7V9l-2.5 1.5L2 6z"/>',
 glos:'<path d="M12 2a3 3 0 013 3v6a3 3 0 01-6 0V5a3 3 0 013-3zM5 11h2a5 5 0 0010 0h2a7 7 0 01-6 6.9V21h3v2H8v-2h3v-3.1A7 7 0 015 11z"/>',
 charakter:'<path d="M12 2l3 6.5 7 .8-5.2 4.8 1.4 7L12 17.6 5.8 21.1l1.4-7L2 9.3l7-.8z"/>'};
const TABS=[['cialo','Ciało'],['twarz','Twarz'],['fryzura','Fryzura'],['zarost','Zarost'],['tatuaze','Tatuaże'],['stroj','Strój'],['glos','Głos'],['charakter','Charakter']];
function svg(n){return `<svg viewBox="0 0 24 24">${ICONS[n]}</svg>`}
function renderTabs(){ $('#tabs').innerHTML=TABS.map(([k,n])=>`<button class="tab ${tab===k?'on':''}" data-t="${k}">${svg(k)}${n}</button>`).join('');
 document.querySelectorAll('.tab').forEach(b=>b.onclick=()=>{tab=b.dataset.t; renderTabs(); renderPanel();}); }
function renderMoods(){ $('#moods').innerHTML=MOODS.map(([k,n])=>`<button class="chip mood ${S.mood===k?'on':''}" data-m="${k}">${n}</button>`).join('');
 document.querySelectorAll('.chip.mood').forEach(b=>b.onclick=()=>{S.mood=b.dataset.m; if(['motivated','happy','laugh'].includes(S.mood))hop(); renderMoods(); badge();}); }
function poses(){['idle','wave','flex'].forEach(p=>{$('#p-'+p).classList.toggle('on',S.pose===p); $('#p-'+p).onclick=()=>{S.pose=p; preload(); poses(); renderPanel();};});}
function badge(){ $('#badge').innerHTML=`<span class="bn">${esc(S.name||'Trener')}</span><svg class="bp" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/></svg><small>${PERS[S.pers][0]} · ${MOODS.find(m=>m[0]===S.mood)[1]}</small>`; }
function esc(s){return String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))}
function seg(id,opts,val){return `<div class="seg" id="${id}">${opts.map(([k,n])=>`<button data-v="${k}" class="${val===k?'on':''}">${n}</button>`).join('')}</div>`}
function sw(id,cols,val){return `<div class="sw" id="${id}">${cols.map(c=>`<button data-v="${c}" style="background:${c}" class="${val===c?'on':''}"></button>`).join('')}</div>`}
function skinSw(){let h='<div class="sw" id="skin">'; for(const g of ['light','dark']) TONES[g].forEach((t,i)=>{const c=SKINC[g].map(v=>Math.min(255,Math.round(v*t))); h+=`<button data-g="${g}" data-i="${i}" style="background:rgb(${c})" class="${S.skin===g&&S.tone===i?'on':''}"></button>`}); return h+'</div>';}
function bindSeg(id,fn){document.querySelectorAll(`#${id} button`).forEach(b=>b.onclick=()=>{fn(b.dataset.v); renderPanel();});}
function setSex(v){ if(S.sex===v) return; S.sex=v; S.build='ath'; S.face=v+'1'; if(S.hair&&S.hair[0]!==v) S.hair=HAIR[v][0]; if(v==='f'){S.beard=null; S.top='none';} preload(); }
function thumbHead(c,st,crop){ const x=c.getContext('2d'); const k=`${st.sex}-${st.build}-${st.pose}`; const f=M.bodies[k].faces[st.face];
  if(!drawHead(st,{fade:f.fade,fl:f.fl})) return false; x.clearRect(0,0,c.width,c.height); const [sx,sy0,sw_]=crop; const sy=sy0+KFC.PADC; x.drawImage(HC,sx,sy,sw_,sw_,0,0,c.width,c.height); return true;}
function thumbBody(c,st,box){ const tmp=document.createElement('canvas'); tmp.width=450; tmp.height=800; KFC.drawBody(tmp.getContext('2d'),st,{});
  const x=c.getContext('2d'); x.clearRect(0,0,c.width,c.height); const [bx,by,bw,bh]=box; const s=Math.max(bw,bh)*1.25; x.drawImage(tmp,bx+bw/2-s/2,by+bh/2-s/2,s,s,0,0,c.width,c.height);}
let pend=[];
function later(fn){pend.push(fn);}
function flushThumbs(){ const keep=[]; for(const fn of pend){ if(fn()===false) keep.push(fn);} pend=keep; }
setInterval(()=>{ if(pend.length) flushThumbs(); },250);
// 1.0.2: pole „Imię trenera” na górze zakładki CIAŁO (i nadal w zakładce Charakter) — oba zsynchronizowane
const PENCIL='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>';
const nameField=(id)=>`<div class="lbl">Imię trenera</div><div class="nmw">${PENCIL}<input type="text" id="${id}" class="nm-in" maxlength="16" value="${esc(S.name)}" placeholder="Wpisz imię" autocomplete="off" autocapitalize="words" enterkeyhint="done" aria-label="Imię trenera"></div>`;
function bindName(){ document.querySelectorAll('.nm-in').forEach(inp=>{
  inp.oninput=e=>{ S.name=e.target.value; S.nameAuto=false; badge(); document.querySelectorAll('.nm-in').forEach(o=>{ if(o!==e.target) o.value=S.name; }); };
  inp.onblur=e=>{ const v=e.target.value.trim(); if(v!==S.name){ S.name=v; } if(!v){ /* puste — przy zapisie „Trener” */ } document.querySelectorAll('.nm-in').forEach(o=>{ o.value=S.name; }); badge(); };
  inp.onkeydown=e=>{ if(e.key==='Enter'){ e.preventDefault(); inp.blur(); } };
  inp.onfocus=()=>{ setTimeout(()=>{ try{ inp.scrollIntoView({block:'center',behavior:'smooth'}); }catch(e){ inp.scrollIntoView(); } },350); };
});}
function editName(){ if(tab!=='cialo'&&tab!=='charakter'){ tab='cialo'; renderTabs(); renderPanel(); } const inp=$('#nm')||$('#nm2'); if(!inp) return;
  inp.scrollIntoView({block:'center'}); try{ inp.focus({preventScroll:true}); }catch(e){ inp.focus(); } inp.select&&inp.select(); }
$('#badge').onclick=editName; $('#badge').onkeydown=e=>{ if(e.key==='Enter'||e.key===' '){ e.preventDefault(); editName(); } };
function renderPanel(){ const P=$('#panel'); pend=[]; let h='';
 if(tab==='cialo'){ h+=nameField('nm')+`<div class="lbl">Płeć</div>`+seg('sex',[['m','Mężczyzna'],['f','Kobieta']],S.sex)+`<div class="lbl">Budowa ciała</div>`+seg('build',BUILDS[S.sex],S.build)+`<div class="lbl">Kolor skóry <span>jasne · ciemne</span></div>`+skinSw();
   P.innerHTML=h; bindName(); bindSeg('sex',setSex); bindSeg('build',v=>{S.build=v; preload();});
   document.querySelectorAll('#skin button').forEach(b=>b.onclick=()=>{S.skin=b.dataset.g; S.tone=+b.dataset.i; preload(); renderPanel();}); }
 else if(tab==='twarz'){ h+=`<div class="lbl">Kształt twarzy</div><div class="grid" id="faces">${[1,2].map(n=>`<button class="th ${S.face===S.sex+n?'on':''}" data-v="${S.sex+n}"><canvas width="120" height="120"></canvas>${n===1?'Owalna':'Kanciasta'}</button>`).join('')}</div>`
   +`<div class="lbl">Kolor oczu</div>`+sw('eyes',EYES,S.eyes)+`<div class="lbl">Brwi</div>`+seg('brows',[['thin','Cienkie'],['normal','Normalne'],['thick','Grube']],S.brows);
   P.innerHTML=h; document.querySelectorAll('#faces .th').forEach(b=>{const c=b.querySelector('canvas'); const st={...S,face:b.dataset.v,mood:'neutral'}; later(()=>thumbHead(c,st,[30,30,164])); b.onclick=()=>{S.face=b.dataset.v; preload(); renderPanel();};});
   document.querySelectorAll('#eyes button').forEach(b=>b.onclick=()=>{S.eyes=b.dataset.v; renderPanel();}); bindSeg('brows',v=>{S.brows=v; preload();}); }
 else if(tab==='fryzura'){ const list=[null,...HAIR[S.sex],...HAIR[S.sex==='m'?'f':'m']];
   h+=`<div class="lbl">Fryzura <span>${list.length-1} stylów</span></div><div class="grid" id="hairs">${list.map(k=>`<button class="th ${S.hair===k?'on':''}" data-v="${k||''}"><canvas width="96" height="96"></canvas>${k?HAIRN[k]:'Łysy'}</button>`).join('')}</div><div class="lbl">Kolor włosów</div>`+sw('hc',HAIRC,S.haircol);
   P.innerHTML=h; document.querySelectorAll('#hairs .th').forEach(b=>{const c=b.querySelector('canvas'); const st={...S,hair:b.dataset.v||null,mood:'neutral',beard:null,headband:null}; if(st.hair) img(F(`hair-${st.hair}-${S.face}`)); later(()=>thumbHead(c,st,[8,-26,216])); b.onclick=()=>{S.hair=b.dataset.v||null; preload(); renderPanel();};});
   document.querySelectorAll('#hc button').forEach(b=>b.onclick=()=>{S.haircol=b.dataset.v; renderPanel();}); }
 else if(tab==='zarost'){ if(S.sex!=='m'){P.innerHTML='<div class="lbl">Zarost</div><div class="note">Zarost jest dostępny dla postaci męskiej. Zmień płeć w zakładce Ciało.</div>'; return;}
   const list=[[null,'Brak'],...BEARD]; h+=`<div class="lbl">Zarost</div><div class="grid" id="beards">${list.map(([k,n])=>`<button class="th ${S.beard===k?'on':''}" data-v="${k||''}"><canvas width="96" height="96"></canvas>${n}</button>`).join('')}</div><div class="lbl">Kolor (jak włosy)</div>`+sw('hc',HAIRC,S.haircol);
   P.innerHTML=h; document.querySelectorAll('#beards .th').forEach(b=>{const c=b.querySelector('canvas'); const st={...S,beard:b.dataset.v||null,mood:'neutral',hair:null,headband:null}; if(st.beard) img(F(`beard-${st.beard}-${S.face}-neutral`)); later(()=>thumbHead(c,st,[52,92,120])); b.onclick=()=>{S.beard=b.dataset.v||null; preload(); renderPanel();};});
   document.querySelectorAll('#hc button').forEach(b=>b.onclick=()=>{S.haircol=b.dataset.v; renderPanel();}); }
 else if(tab==='tatuaze'){ const T=[['sleeve','Rękaw (prawe ramię)'],['forearm','Przedramię (lewe)'],['chest','Klatka / mostek'],['thigh','Udo (prawe)']]; const B=M.bodies[key()];
   h+=`<div class="lbl">Miejsca</div>`+T.map(([k,n])=>`<div class="tog"><span class="l"><canvas width="80" height="80" data-k="${k}"></canvas>${n}</span><button class="sw-t ${S.tattoos.includes(k)?'on':''}" data-v="${k}"></button></div>`).join('')+`<div class="lbl">Kolor tuszu</div>`+sw('ink',INK,S.ink);
   P.innerHTML=h; document.querySelectorAll('.tog canvas').forEach(c=>{const k=c.dataset.k; const box=B.layers['tat-'+k]; if(box) later(()=>{thumbBody(c,{...S,tattoos:[k],top:'none',hands:'none'},box);});});
   document.querySelectorAll('.sw-t').forEach(b=>b.onclick=()=>{const k=b.dataset.v; S.tattoos=S.tattoos.includes(k)?S.tattoos.filter(x=>x!==k):[...S.tattoos,k]; preload(); renderPanel();});
   document.querySelectorAll('#ink button').forEach(b=>b.onclick=()=>{S.ink=b.dataset.v; renderPanel();}); }
 else if(tab==='stroj'){ const tops=S.sex==='m'?[['none','Bez koszulki'],['tank','Tank top']]:[['none','Stanik sport.'],['tank','Crop top']];
   h+=`<div class="lbl">Góra</div>`+seg('top',tops,S.top)+sw('tc',CLOTH,S.topcol)+`<div class="lbl">Dół</div>`+seg('bottom',[['briefs','Krótkie'],['fightshorts','Fight shorts']],S.bottom)+sw('bc',CLOTH,S.bottomcol)
    +`<div class="lbl">Dłonie</div>`+seg('hands',[['none','Brak'],['gloves','Rękawice MMA'],['wraps','Owijki']],S.hands)+sw('hdc',CLOTH,S.handcol)
    +`<div class="lbl">Stopy</div>`+seg('feet',[['none','Boso'],['sneakers','Sneakersy'],['boots','Buty zapaśnicze']],S.feet)+sw('fc',CLOTH,S.feetcol)
    +`<div class="lbl">Dodatki</div>`+seg('acc',[['none','Brak'],['band','Opaska'],['ear','Kolczyki'],['both','Oba']],S.headband&&S.earrings?'both':S.headband?'band':S.earrings?'ear':'none')+sw('ac',CLOTH,S.headband||'');
   P.innerHTML=h; bindSeg('top',v=>S.top=v); bindSeg('bottom',v=>S.bottom=v); bindSeg('hands',v=>S.hands=v); bindSeg('feet',v=>S.feet=v);
   bindSeg('acc',v=>{S.headband=(v==='band'||v==='both')?(S.headband||CLOTH[3]):null; S.earrings=(v==='ear'||v==='both');});
   [['tc','topcol'],['bc','bottomcol'],['hdc','handcol'],['fc','feetcol']].forEach(([id,f])=>document.querySelectorAll(`#${id} button`).forEach(b=>b.onclick=()=>{S[f]=b.dataset.v; renderPanel();}));
   document.querySelectorAll('#ac button').forEach(b=>b.onclick=()=>{S.headband=b.dataset.v; renderPanel();}); }
 else if(tab==='glos'){ h+=`<div class="lbl">Barwa głosu</div>`+seg('voice',VOICES.map(v=>[v[0],v[1]]),S.voice)+`<div class="lbl">Wysokość <span>${S.pitch.toFixed(2)}</span></div><input type="range" id="pitch" min="0.5" max="1.6" step="0.05" value="${S.pitch}"><div class="lbl">Tempo <span>${S.rate.toFixed(2)}</span></div><input type="range" id="rate" min="0.7" max="1.4" step="0.05" value="${S.rate}">`
   +`<button class="play" id="say"><svg viewBox="0 0 24 24"><path d="M7 4l13 8-13 8z"/></svg>Odsłuchaj</button><div class="note">Głos: syntezator mowy telefonu (pl-PL), działa offline.</div>`;
   P.innerHTML=h; bindSeg('voice',v=>{const o=VOICES.find(x=>x[0]===v); S.voice=v; S.pitch=o[2]; S.rate=o[3];});
   $('#pitch').oninput=e=>{S.pitch=+e.target.value; e.target.previousElementSibling.querySelector('span').textContent=S.pitch.toFixed(2)}; $('#rate').oninput=e=>{S.rate=+e.target.value; e.target.previousElementSibling.querySelector('span').textContent=S.rate.toFixed(2)};
   $('#say').onclick=()=>say(PERS[S.pers][2]); }
 else if(tab==='charakter'){ h+=`${nameField('nm2')}<div class="lbl">Charakter</div><div class="pers">${Object.entries(PERS).map(([k,p])=>`<button data-v="${k}" class="${S.pers===k?'on':''}"><b>${p[0]}</b>${p[1]}</button>`).join('')}</div>`;
   P.innerHTML=h; bindName();
   document.querySelectorAll('.pers button').forEach(b=>b.onclick=()=>{S.pers=b.dataset.v; S.mood=PERS[S.pers][3]; renderMoods(); badge(); renderPanel(); say(PERS[S.pers][2]);}); }
 flushThumbs();
}
function say(text){ const bub=$('#bubble'); bub.textContent=text; bub.classList.add('on'); const dur=Math.max(1800,text.length*62/S.rate);
 AV.talk(dur); clearTimeout(say.t); say.t=setTimeout(()=>bub.classList.remove('on'),dur+600);
 try{ const NB=window.AndroidBridge; if(NB&&NB.previewVoice){NB.previewVoice(text,KFC.voiceId(S),S.pitch,S.rate); return;} if('speechSynthesis' in window){ speechSynthesis.cancel(); const u=new SpeechSynthesisUtterance(text); u.lang='pl-PL'; u.pitch=S.pitch; u.rate=S.rate; const v=speechSynthesis.getVoices().find(v=>v.lang&&v.lang.startsWith('pl')); if(v)u.voice=v; u.onend=()=>{A.talkUntil=performance.now()+80}; speechSynthesis.speak(u);} }catch(e){} }
function pick(a){return a[Math.floor(Math.random()*a.length)]}
function randomize(quiet){ const sex=pick(['m','f']); S.sex=sex; S.build=pick(BUILDS[sex])[0]; S.face=sex+pick(['1','2']); S.skin=pick(['light','dark']); S.tone=Math.floor(Math.random()*4);
 S.eyes=pick(EYES); S.brows=pick(['thin','normal','thick']); S.haircol=pick(HAIRC); S.browcol=null; S.hair=pick([...HAIR[sex],...HAIR[sex],null]); S.beard=sex==='m'?pick([...BEARD.map(b=>b[0]),null,null]):null;
 S.tattoos=['sleeve','forearm','chest','thigh'].filter(()=>Math.random()<.35); S.ink=pick(INK); S.top=pick(['none','tank']); S.topcol=pick(CLOTH); S.bottom=pick(['briefs','fightshorts']); S.bottomcol=pick(CLOTH);
 S.hands=pick(['none','gloves','wraps']); S.handcol=pick(CLOTH); S.feet=pick(['none','sneakers','boots']); S.feetcol=pick(CLOTH); S.headband=Math.random()<.25?pick(CLOTH):null; S.earrings=Math.random()<.25;
 S.mood=pick(MOODS)[0]; S.pers=pick(Object.keys(PERS)); if(S.nameAuto!==false){ S.name=pick(sex==='m'?['Bartek','Kuba','Marek','Tomek','Szymon','Kacper','Igor','Bruno']:['Ola','Zosia','Iga','Nina','Maja','Kinga','Lena','Wera']); S.nameAuto=true; }
 if(quiet===true){preload(); return;} preload(); hop(); renderMoods(); badge(); renderPanel(); $('#stage').classList.remove('flash'); void $('#stage').offsetWidth; $('#stage').classList.add('flash'); }
function toast(t){const e=$('#toast'); e.querySelector('span').textContent=t; e.classList.add('on'); clearTimeout(toast.t); toast.t=setTimeout(()=>e.classList.remove('on'),1800);}
$('#rnd').onclick=()=>randomize();
$('#save').onclick=saveAndGo;
const Q=new URLSearchParams(location.search), FIRST=!KFC.load();
{const sv=KFC.load(); if(sv){ Object.assign(S,sv); if(typeof sv.nameAuto!=='boolean') S.nameAuto=false; } else if(Q.get('seed')!=='0') randomizeQuiet();}
function randomizeQuiet(){ const m=Math.random; randomize(true); }
function saveAndGo(){ S.name=(S.name||'').trim().slice(0,16)||'Trener'; S.mood=PERS[S.pers][3]; KFC.save(Object.assign({},S,{pose:'idle'})); try{const b=window.AndroidBridge; if(b&&b.setVoice) b.setVoice(KFC.voiceId(S),S.pitch,S.rate,S.name||'Trener',S.pers,S.sex);}catch(e){}
  hop(); say(`Gotowe! Jestem ${S.name}. Zaczynamy?`); toast(`Zapisano trenera: ${S.name}`); setTimeout(()=>{ location.href='index.html'+(FIRST?'#dzis':(Q.get('back')||'#trener')); },1200); }
$('#back').onclick=()=>{ if(FIRST){ toast('Najpierw zapisz swojego trenera'); return;} location.href='index.html'+(Q.get('back')||'#trener'); };
$('#intro').hidden=!FIRST;
if(FIRST){ $('#back').hidden=true; $('#save span').textContent='Zapisz i start'; $('#step').textContent='Krok 1 z 1'; } else { $('#h1').innerHTML='Edytuj <span>trenera</span>'; $('#step').textContent='Edycja'; }
window.KF={S,state:()=>S,set:(o)=>{Object.assign(S,o);preload();renderMoods();badge();poses();renderPanel();},setTab:t=>{tab=t;renderTabs();renderPanel();},randomize,say,hop,save:saveAndGo,AV};
preload(); renderTabs(); renderMoods(); poses(); badge(); renderPanel();
})();
