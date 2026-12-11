{
const $=s=>document.querySelector(s);
const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const USERS={doug:{name:'Doug',init:'D'},abel:{name:'Abel',init:'A'}};
const PARTS=[['l','Learn'],['w','Watch'],['p','Play']];

// ---------- state ----------
const S={user:'doug',prog:{doug:{},abel:{}},labels:'iv',
  lesson:{},                                  // per-step tool state
  finder:{root:'G',q:'maj',view:'full',sel:null},
  notes:{mode:'nat',light:'C',quiz:false,shown:{}},
  triads:{chord:'A',set:'top',sel:null},
  boxes:{root:'A',scale:'minor',box:-1},
  caged:{root:'C',sel:null}};
try{const u=localStorage.getItem('rl-user');if(USERS[u])S.user=u;
  for(const k in USERS){const p=JSON.parse(localStorage.getItem('rl-prog-'+k)||'null');if(p&&p.steps)S.prog[k]=p.steps}}catch(e){}
const P=()=>S.prog[S.user];
const stepState=n=>P()[n]||{};
const isDone=n=>!!stepState(n).d;
const current=()=>{for(const s of STEPS)if(!isDone(s.n))return s.n;return 24};
let DB=null,dirty={};
function save(user){
  try{localStorage.setItem('rl-prog-'+user,JSON.stringify({steps:S.prog[user]}))}catch(e){}
  if(DB){clearTimeout(dirty[user]);dirty[user]=setTimeout(()=>{DB.doc('progress/'+user).set({steps:S.prog[user],at:Date.now()}).then(()=>setSync('Saved')).catch(()=>setSync('Saved on this device'))},400)}
}
function setPart(n,k,v){const p=P();p[n]={...(p[n]||{}),[k]:v};if(k!=='d'){const st=p[n];if(st.l&&st.w&&st.p)st.d=true}save(S.user);render()}
function setSync(t){const e=$('#sync');if(e)e.textContent=t}

// ---------- shell ----------
const LOGO='<svg width="30" height="30" viewBox="0 0 30 30" aria-hidden="true"><path d="M15 3 L26 10 L22 26 L8 26 L4 10 Z" fill="none" stroke="#FF6A2B" stroke-width="2.5" stroke-linejoin="round"/><circle cx="15" cy="15" r="3.5" fill="#FF6A2B"/></svg>';
const CHECK='<svg width="12" height="12" viewBox="0 0 12 12"><path d="M2.5 6.2 L5 8.5 L9.5 3.5" fill="none" stroke="#12060A" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const ARROW='<svg width="18" height="18" viewBox="0 0 20 20"><path d="M7.5 4 L13.5 10 L7.5 16" fill="none" stroke="#12060A" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
function topbar(sec){
  const who=Object.entries(USERS).map(([k,u])=>`<button class="${k}${S.user==k?' on':''}" data-user="${k}" aria-pressed="${S.user==k}"><span class="av">${u.init}</span>${u.name}</button>`).join('');
  return `<header class="top"><div class="l"><a class="logo" href="#home">${LOGO}Rootlight</a><nav class="nav">
  <a href="#home" class="${sec=='home'?'on':''}">Home</a><a href="#step-${current()}" class="${sec=='lesson'?'on':''}">Lessons</a><a href="#finder" class="${sec=='ref'?'on':''}">Reference</a></nav></div>
  <div style="display:flex;align-items:center;gap:14px"><span class="sync" id="sync"></span><div class="who" role="group" aria-label="Who is practicing">${who}</div></div></header>`;
}

// ---------- home ----------
function home(){
  const cur=current(),st=STEPS[cur-1],ph=PHASES[st.phase-1],ss=stepState(cur),nParts=PARTS.filter(([k])=>ss[k]).length;
  const doneCount=STEPS.filter(s=>isDone(s.n)).length;
  const phases=PHASES.map(p=>{
    const here=p.n==st.phase;
    const rows=STEPS.filter(s=>s.phase==p.n).map(s=>{
      const cls=s.n==cur?'cur':isDone(s.n)?'done':'';
      return `<a class="st ${cls}" href="#step-${s.n}"><span class="num">${isDone(s.n)?'✓':s.n}</span>${esc(s.title)}</a>`}).join('');
    return `<div class="ph${here?' here':''}"><div class="eyebrow" style="font-size:11px;line-height:14px;color:${here?'var(--or)':'var(--m3)'}">Phase ${p.n}${here?' · you are here':''}</div>
      <div class="t">${esc(p.name)}</div>${rows}<a class="cp" href="#checkpoint-${p.n}" title="${esc(CHECKPOINTS[p.n].join(' '))}"><i></i>CHECKPOINT · RECORD IT</a></div>`}).join('');
  return `<section class="hero"><div style="display:flex;flex-direction:column;gap:14px">
    <div class="eyebrow" style="font-size:13px;font-weight:700;color:var(--or2)">${USERS[S.user].name} · Phase ${ph.n} · ${esc(ph.name)}</div>
    <div class="big">Step ${cur}<span> / 24</span></div>
    <p class="lede">No calendar. A step takes as long as it takes. Move on when you can play the drill from memory, even slowly.${doneCount?` <b style="color:#fff">${doneCount} of 24 steps done.</b>`:''}</p></div>
   <div class="next"><div class="row"><span class="eyebrow" style="color:#FFB38A">Up next · Step ${cur}</span><span style="font-size:13px">${nParts} of 3 parts done</span></div>
    <h2>${esc(st.title)}</h2><p>${esc(st.lede||st.drill)}</p>
    <div class="parts">${PARTS.map(([k,l])=>`<button data-part="${k}" data-step="${cur}" aria-pressed="${!!ss[k]}"><span class="tick${ss[k]?' on':''}">${ss[k]?CHECK:''}</span>${l}</button>`).join('')}</div>
    <a class="cta" href="#step-${cur}">Continue step ${cur} ${ARROW}</a></div></section>
  <section class="road"><div class="hd"><h3 class="sec">Your 24 steps</h3><span class="eyebrow" style="color:var(--m3)">Move on when it feels easy</span></div>
   <div class="phases">${phases}</div></section>`;
}
function checkpoint(n){
  const p=PHASES[n-1];
  return `<div class="lhead"><div style="display:flex;flex-direction:column;gap:14px"><div class="crumb eyebrow"><a href="#home">‹ All steps</a><span style="color:var(--m4)">/</span><span style="color:var(--or)">Phase ${n} checkpoint</span></div>
  <h1 class="t">Checkpoint ${n}</h1><p class="sub">${esc(p.name)}. Record it on your phone. If one part is shaky, repeat the weakest step, not the whole phase.</p></div></div>
  <div class="prac" style="padding-top:0">${CHECKPOINTS[n].map((c,i)=>`<div class="card"><span class="eyebrow" style="color:var(--bl)">Part ${i+1}</span><p>${esc(c)}</p></div>`).join('')}</div>
  <div class="foot"><p>Checkpoints are for you, not a test. Listen back and pick one thing to repeat.</p><a class="ghost" href="#home">Back to all steps</a></div>`;
}

// ---------- lesson ----------
function lesson(n){
  const st=STEPS[n-1],ss=stepState(n),ph=PHASES[st.phase-1];
  const pills=PARTS.map(([k,l])=>`<button class="pill${ss[k]?' on':''}" data-part="${k}" data-step="${n}" aria-pressed="${!!ss[k]}"><i></i>${l}</button>`).join('');
  const v=st.video, vurl=v?v[2]:YT(st.search);
  const learn=`<div class="card learn"><span class="eyebrow" style="color:var(--or)">Learn · ${st.mins||1} min read</span><h2>${esc(st.learnTitle||'The idea')}</h2>${st.learn.map(p=>`<p>${p}</p>`).join('')}</div>`;
  const watch=`<a class="card watch" href="${esc(vurl)}" target="_blank" rel="noopener" data-watch="${n}"><div class="thumb"><div class="play"><svg width="26" height="26" viewBox="0 0 26 26"><path d="M8 5 L21 13 L8 21 Z" fill="#07060D"/></svg></div>${v&&v[3]?`<div class="dur">~${esc(v[3])}</div>`:''}</div>
    <div style="display:flex;flex-direction:column;gap:6px;padding:0 4px"><span class="eyebrow" style="color:var(--bl)">Watch · ${esc(v?v[0]:'YouTube search')}</span><div class="tt">${esc(v?v[1]:'Find a lesson on this step')}</div><div class="ds">Watch it once when you start the step, then spend the time playing.${v?'':' No single pick yet: this opens a search.'}</div></div>
    <div class="mapslot"><span>Map slot: ${esc(mapShort(n))}</span><span class="mono" style="color:var(--m3);font-size:12px">OPENS IN A NEW TAB ↗</span></div></a>`;
  const next=STEPS[n]||null, prev=STEPS[n-2]||null;
  return `<div class="lhead"><div style="display:flex;flex-direction:column;gap:14px">
    <div class="crumb eyebrow"><a href="#home">‹ All steps</a><span style="color:var(--m4)">/</span><span style="color:var(--or)">Phase ${ph.n} · Step ${n} of 24</span></div>
    <h1 class="t">${esc(st.title)}</h1><p class="sub">${esc(st.lede||st.learn[0].replace(/<[^>]+>/g,''))}</p></div><div class="pills">${pills}</div></div>
  <div class="lw">${learn}${watch}</div>
  <section class="try" id="tool">${tool(n)}</section>
  <div class="prac">
    <div class="card"><span class="eyebrow" style="color:var(--or)">Drill</span><p>${esc(st.drill)}</p>${st.drillNote?`<small>${esc(st.drillNote)}</small>`:''}</div>
    <div class="card"><span class="eyebrow" style="color:var(--bl)">Play</span><p>${esc(st.play)}</p><small style="font-family:var(--ui)">Or just play. Any day counts.</small></div>
    <div class="card"><span class="eyebrow" style="color:var(--m3)">Map</span><p>${esc(mapFor(n))}</p><small style="font-family:var(--ui)"><a href="#notes">Open Every note ›</a></small></div></div>
  <div class="foot"><p>Move on when you can play the drill from memory, even slowly. If it drags, move on anyway. It goes into your review pile.</p>
   <div class="btns" style="gap:12px">${prev?`<a class="ghost" href="#step-${n-1}">‹ Step ${n-1}</a>`:''}${next?`<a class="ghost" href="#step-${n+1}">Next: ${esc(next.title)}</a>`:''}
   <button class="done-b${ss.d?' is':''}" data-done="${n}">${ss.d?`Step ${n} done ✓`:`Mark step ${n} done`}</button></div></div>`;
}

// ---------- tools ----------
const L=()=>S.labels;
function labelFor(root,iv,s,f){return L()=='iv'?IVL[iv]:spell(root,iv)}
function labelToggle(){return `<div class="chips" role="group" aria-label="Labels"><button class="chip blue${L()=='iv'?' on':''}" data-labels="iv">R 3 5</button><button class="chip blue${L()=='nm'?' on':''}" data-labels="nm">Note names</button></div>`}
function TS(n){return S.lesson[n]||(S.lesson[n]={ci:0,sel:null,si:0,box:-1,gi:0})}

function triadBlock(chord,set,sel,zone,opts={}){
  const c=parseChord(chord), list=triads(chord,set), marks={};
  if(sel==null||sel>=list.length){sel=list.findIndex(t=>zone?Math.min(...t.frets)>=zone[0]&&Math.max(...t.frets)<=zone[1]:Math.min(...t.frets)>=3);if(sel<0)sel=0}
  const tri=list[sel];
  list.forEach((t,i)=>t.strings.forEach((s,j)=>{const f=t.frets[j],iv=((pcOf(s,f)-c.pc)%12+12)%12,key=s+':'+f;
    if(i==sel||!marks[key])marks[key]={k:chordKind(iv),t:labelFor(c.root,iv),dim:i!=sel}}));
  if(tri&&tri.barre){const k=tri.barre.s+':'+tri.barre.f;if(!marks[k])marks[k]={k:'A',t:L()=='iv'?'R':c.root}}
  const cards=list.map((t,i)=>`<button class="shape${i==sel?' on':''}" data-shape="${i}"><span class="r1">0${i+1}<b>${t.where}</b></span><span class="fr">${t.frets.join('-')}</span><span class="d">${esc(t.inside)}</span><span class="d">${t.barre?`Barre root: ${SNAME[t.barre.s]} string, fret ${t.barre.f}`:'Open strings'}</span></button>`).join('');
  return {sel,tri,html:neck({frets:15,marks,zone,hiNames:set=='top'})+`<div class="shapes">${cards}</div>`};
}
function tool(n){
  const st=STEPS[n-1],t=st.tool,ts=TS(n);
  if(t.type=='triads'){
    const chord=t.chords[ts.ci]||t.chords[0],c=parseChord(chord);
    const b=triadBlock(chord,t.set,ts.sel,t.zone);ts.sel=b.sel;ts.notes=b.tri?b.tri.strings.map((s,j)=>[s,b.tri.frets[j]]):[];
    const chips=t.chords.length>1?`<div class="chips">${t.chords.map((x,i)=>`<button class="chip${i==ts.ci?' on':''}" data-chord="${i}">${esc(x)}</button>`).join('')}</div>`:'';
    const nm=c.root+(c.q=='m'||c.q=='m7'?' minor':' major');
    return `<div class="tryhd"><div><span class="eyebrow" style="color:var(--or)">Play with it · tap a note to hear it</span><h2>${esc(nm)}, all ${t.set=='top'?'top-string':'middle-string'} shapes${c.q=='7'?' (the triad inside '+esc(chord)+')':''}</h2></div>
      <div class="btns"><button class="b pri" data-strum>Strum shape</button><button class="b" data-arp>Pick it slowly</button><a class="b" href="#triads" data-open="${esc(chord)}|${t.set}">Open full explorer</a></div></div>
      <div class="tools">${chips}${labelToggle()}</div>${b.html}`;
  }
  if(t.type=='grips'){
    const g=t.items[ts.gi]||t.items[0], gn=g[0], isChord=/^[A-G]/.test(gn)&&gn!='B.B. box';
    const root=isChord?parseChord(gn.replace(/sus[24]/,'')).root:(t.key||'A'), rp=parseNote(root).pc, marks={};
    t.items.forEach((it,i)=>{if(i==ts.gi)return;it[1].forEach(([s,f])=>{const k=s+':'+f;if(!marks[k])marks[k]={k:'G',t:'',dim:true}})});
    g[1].forEach(([s,f])=>{const iv=((pcOf(s,f)-rp)%12+12)%12;marks[s+':'+f]={k:chordKind(iv)||'G',t:labelFor(root,iv)}});
    ts.notes=g[1];
    return `<div class="tryhd"><div><span class="eyebrow" style="color:var(--or)">Play with it · tap a note to hear it</span><h2>${esc(st.title)} · ${esc(t.strings)} strings</h2></div>
      <div class="btns"><button class="b pri" data-strum>${t.arp?'Play the notes':'Strum it'}</button><button class="b" data-arp>Pick it slowly</button></div></div>
      <div class="tools"><div class="chips">${t.items.map((it,i)=>`<button class="chip${i==ts.gi?' on':''}" data-grip="${i}">${esc(it[0])}</button>`).join('')}</div>${labelToggle()}</div>
      ${neck({frets:15,marks,hiNames:true})}<p class="sub" style="padding-top:14px;font-size:15px">Frets: ${g[1].slice().sort((a,b)=>b[0]-a[0]).map(([s,f])=>SN[s]+' '+f).join(', ')}. Orange is the root${t.key?` of ${esc(t.key)}`:''}.</p>`;
  }
  if(t.type=='scale'){
    const sc=t.scales[ts.si]||t.scales[0];
    return `<div class="tryhd"><div><span class="eyebrow" style="color:var(--or)">Play with it · tap a note to hear it</span><h2>${esc(t.root)} ${esc(SCALES[sc].name.toLowerCase())}</h2></div>
      <div class="btns"><a class="b" href="#boxes" data-openbox="${esc(t.root)}|${sc}">Open pentatonic boxes</a></div></div>
      <div class="tools"><div class="chips">${t.scales.map((x,i)=>`<button class="chip${i==ts.si?' on':''}" data-scale="${i}">${esc(SCALES[x].name)}</button>`).join('')}</div>
      <div class="chips">${['All',1,2,3,4,5].map((b,i)=>`<button class="chip blue${ts.box==i-1?' on':''}" data-box="${i-1}">${i?'Box '+b:'All'}</button>`).join('')}</div>${labelToggle()}</div>
      ${scaleNeck(t.root,sc,ts.box)}`;
  }
  return '';
}
function scaleNeck(root,sc,box){
  const rp=parseNote(root).pc, d=SCALES[sc], marks={}, zone=box>=0?boxWindow(rp,sc,box):null;
  for(let s=0;s<6;s++)for(let f=0;f<=17;f++){const iv=((pcOf(s,f)-rp)%12+12)%12;if(!d.iv.includes(iv))continue;
    const k=iv==0?'R':!d.base.includes(iv)?(iv==4?'T':'C'):(iv==4&&!d.base.includes(3))?'G':'G';
    marks[s+':'+f]={k,t:labelFor(root,iv),dim:zone&&(f<zone[0]||f>zone[1])}}
  const lg=`<div class="legend"><div class="lg"><span><i style="background:#FF6A2B;border-radius:4px"></i>${esc(root)} root</span><span><i style="background:#17142A;border:2px solid #BEB8E6"></i>${d.base.includes(3)?'Minor pentatonic':'Major pentatonic'} notes</span>${d.iv.length>5?`<span><i style="background:${d.iv.includes(4)&&!d.base.includes(4)?'#4C8DFF':'#2DD4A0'}"></i>Added colour notes</span>`:''}<span class="note">Box numbers follow the minor pentatonic. Box 1 is the one you know.</span></div></div>`;
  return neck({frets:17,marks,zone,hiNames:false})+lg;
}

// ---------- reference ----------
const TABS=[['finder','Chord finder'],['notes','Every note'],['chart','Chord chart'],['triads','Triad shapes'],['boxes','Pentatonic boxes'],['caged','CAGED map']];
function rhead(id,title,sub){return `<section class="rhead"><div style="display:flex;flex-direction:column;gap:12px"><span class="eyebrow" style="color:var(--or)">Reference</span><h1>${title}</h1><p>${sub}</p></div>
  <nav class="tabs">${TABS.map(([k,l])=>`<a href="#${k}" class="${k==id?'on':''}">${l}</a>`).join('')}</nav></section>`}
const rootKeys=(cur,attr)=>`<div class="chips" role="group" aria-label="Root">${ROOTS.map(r=>`<button class="key${r==cur?' on':''}" data-${attr}="${r}">${r}</button>`).join('')}</div>`;
function legendChord(root,q,note){const c=QUAL[q];return `<div class="lg"><span><i style="background:#FF6A2B;border-radius:4px"></i>${root} root</span><span><i style="background:#4C8DFF"></i>${spell(root,c[1])} (${c[1]==3?'b3':'3rd'})</span><span><i style="background:#F3F0FF"></i>${spell(root,7)} (5th)</span>${c[3]?`<span><i style="background:#B58CFF"></i>${spell(root,10)} (b7)</span>`:''}<span class="note">${note}</span></div>`}
function finder(){
  const F=S.finder,ch=F.root+QSYM[F.q],c=parseChord(ch),q=QUAL[F.q];
  const picker=`<div class="tools">${rootKeys(F.root,'froot')}<div class="chips">${['maj','m','7','m7'].map(k=>`<button class="chip${F.q==k?' on':''}" data-fq="${k}">${QNAME[k]}</button>`).join('')}</div>
    <div class="chips">${[['full','Full chords'],['top','Top-string triads'],['mid','Middle triads']].map(([k,l])=>`<button class="chip blue${F.view==k?' on':''}" data-fview="${k}">${l}</button>`).join('')}</div></div>`;
  let neckH,strip,notes;
  if(F.view=='full'){
    const V=voicings(ch);if(F.sel==null||F.sel>=V.length){F.sel=Math.max(0,V.findIndex(v=>v.shape=='E'))}
    const sel=V[F.sel],marks={};
    for(let s=0;s<6;s++)for(let f=0;f<=15;f++){const iv=((pcOf(s,f)-c.pc)%12+12)%12;if(q.includes(iv))marks[s+':'+f]={k:chordKind(iv),t:labelFor(F.root,iv),dim:true}}
    toNotes(sel.frets).forEach(([s,f])=>marks[s+':'+f].dim=false);
    notes=toNotes(sel.frets);neckH=neck({frets:15,marks});
    strip=`<div class="vhd"><h2>${V.length} places to play ${esc(ch)}</h2><span class="eyebrow" style="color:var(--m3)">Low E to high E · tap one to light it up</span></div>
     <div class="voic">${V.map((v,i)=>`<button class="vc${i==F.sel?' on':''}" data-voice="${i}"><span class="pos">Fret ${v.base}${i==F.sel?' · showing':''}</span>${diagram(v.frets,F.root,F.q)}<span class="nm">${esc(v.name)}</span><span class="ds">${esc(v.desc)}</span><span class="fs">${fstr(v.frets)}</span></button>`).join('')}</div>`;
  }else{
    const b=triadBlock(ch,F.view,F.sel,null);F.sel=b.sel;notes=b.tri.strings.map((s,j)=>[s,b.tri.frets[j]]);
    neckH=b.html;strip=`<p class="sub" style="padding:16px 0 64px;font-size:15px">Triads use three strings, so a 7 chord shows its ${F.q=='m7'?'minor':'major'} triad here. Switch to Full chords for the b7.</p>`;
  }
  return rhead('finder','Every place to play a chord','Pick a chord. Every root, 3rd and 5th on the neck lights up, and the shapes underneath show you every place to grab it.')+picker+neckH+
   `<div class="legend">${legendChord(F.root,F.q,'Faded notes are chord tones outside the shape you picked.')}<div class="btns"><button class="b pri" data-strumnotes>Strum it</button>${labelToggle()}</div></div>`+strip;
}
function everyNote(){
  const N=S.notes,lp=parseNote(N.light).pc,marks={},nat=[0,2,4,5,7,9,11];
  for(let s=0;s<6;s++)for(let f=0;f<=12;f++){const pc=pcOf(s,f),key=s+':'+f,shown=N.shown[key];
    const show=nat.includes(pc)||N.mode=='all';
    if(N.quiz){marks[key]=show?(shown?{k:'N',t:NM[pc]}:{k:'q',t:''}):null;continue}
    if(pc==lp)marks[key]={k:'R',t:NM[pc]};else marks[key]=show?{k:'N',t:NM[pc]}:{k:'n',t:NM[pc]}}
  const lights=(N.mode=='all'?ROOTS:['C','D','E','F','G','A','B']);
  const ctrl=`<div class="tools"><div class="chips"><button class="chip${N.mode=='nat'?' on':''}" data-nmode="nat">Naturals</button><button class="chip${N.mode=='all'?' on':''}" data-nmode="all">All 12 notes</button><button class="chip blue${N.quiz?' on':''}" data-quiz>Hide names (quiz me)</button></div>
   ${N.quiz?'':`<div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap"><span style="font-size:14px;color:var(--m2)">Light up</span><div class="chips">${lights.map(r=>`<button class="key${r==N.light?' on':''}" data-light="${r}">${r}</button>`).join('')}</div></div>`}</div>`;
  const tips=[['No fret between','B to C and E to F. Every other pair of naturals has a sharp or flat between them.'],['Fret 12 starts over','Everything above the 12th fret repeats the open strings an octave up.'],['Octave shape','From a root on the E or A string: two strings over, two frets up. Crossing onto the B string, add one more fret.']];
  return rhead('notes','Every note on the neck',N.quiz?'Quiz mode: tap a circle to reveal the note and hear it. Say the name before you tap.':'Every natural note up to the 12th fret. After 12 it all repeats. Pick a note to light up everywhere it lives, and tap any fret to hear it.')+ctrl+neck({frets:12,marks})+
   (N.quiz?`<div class="legend"><div class="lg"><span class="note">${Object.keys(N.shown).length} revealed</span></div><button class="b" data-requiz>Hide them again</button></div>`:'')+
   `<div class="tips">${tips.map(([a,b])=>`<div class="card"><span class="eyebrow" style="color:var(--bl)">${a}</span><p>${b}</p></div>`).join('')}</div>`;
}
function chart(){
  return rhead('chart','Chord chart','The chords you\'ll reach for most, coloured the same way as everything else: orange root, blue 3rd, white 5th. Tap any chord to hear it.')+
   `<div class="legend" style="padding-top:0"><div class="lg"><span><i style="background:#FF6A2B;border-radius:4px"></i>Root</span><span><i style="background:#4C8DFF"></i>3rd</span><span><i style="background:#F3F0FF"></i>5th</span><span><i style="background:#B58CFF"></i>Flat 7</span><span class="note">Ring = play open · × = don't play · numbers read low E to high E</span></div></div>`+
   CHART.map((g,gi)=>`<section class="cgroup"><div class="h"><h2>${esc(g.name)}</h2><span>${esc(g.sub)}</span></div><div class="cards">${g.items.map(([n,r,q,f],i)=>`<button class="cc" data-cc="${gi}:${i}"><span class="nm${n.length>3?' sm':''}">${esc(n)}</span>${diagram(f,r,q)}<span class="fs">${fstr(f)}</span></button>`).join('')}</div></section>`).join('')+'<div style="height:28px"></div>';
}
function triadRef(){
  const T=S.triads,c=parseChord(T.chord);
  const b=triadBlock(T.chord,T.set,T.sel,null);T.sel=b.sel;
  return rhead('triads','Triad shapes','Every major and minor triad on the top three strings and the middle three. Tap a shape to light it up and hear it.')+
   `<div class="tools">${rootKeys(c.root,'troot')}<div class="chips"><button class="chip${c.q=='maj'?' on':''}" data-tq="maj">Major</button><button class="chip${c.q=='m'?' on':''}" data-tq="m">Minor</button></div>
    <div class="chips"><button class="chip blue${T.set=='top'?' on':''}" data-tset="top">G, B, high E</button><button class="chip blue${T.set=='mid'?' on':''}" data-tset="mid">D, G, B</button></div></div>`+b.html+
   `<div class="legend">${legendChord(c.root,c.q,'The dashed square is the barre chord root this shape lives in.')}<div class="btns"><button class="b pri" data-strumtri>Strum shape</button>${labelToggle()}</div></div><div style="height:40px"></div>`;
}
function boxes(){
  const B=S.boxes;
  return rhead('boxes','Pentatonic boxes','The five boxes of the pentatonic, joined into one neck. Pick a box to light it up, or add the colour notes from Phase 3.')+
   `<div class="tools">${rootKeys(B.root,'broot')}<div class="chips">${Object.entries(SCALES).map(([k,v])=>`<button class="chip${B.scale==k?' on':''}" data-bscale="${k}">${esc(v.name)}</button>`).join('')}</div></div>
   <div class="tools"><div class="chips">${['All',1,2,3,4,5].map((b,i)=>`<button class="chip blue${B.box==i-1?' on':''}" data-bbox="${i-1}">${i?'Box '+b:'All'}</button>`).join('')}</div>${labelToggle()}</div>`+scaleNeck(B.root,B.scale,B.box)+'<div style="height:40px"></div>';
}
function caged(){
  const C=S.caged,V=voicings(C.root),c=parseChord(C.root),marks={};
  for(let s=0;s<6;s++)for(let f=0;f<=15;f++){const iv=((pcOf(s,f)-c.pc)%12+12)%12;if(QUAL.maj.includes(iv))marks[s+':'+f]={k:chordKind(iv),t:labelFor(C.root,iv),dim:C.sel!=null}}
  if(C.sel!=null)toNotes(V[C.sel].frets).forEach(([s,f])=>marks[s+':'+f].dim=false);
  const items=V.map((v,i)=>{const pl=v.frets.filter(f=>f>=0);return{lo:Math.min(...pl),hi:Math.max(...pl),label:v.shape,on:i==C.sel,idx:i}});
  return rhead('caged','CAGED map','Every major chord is five shapes stitched along the neck: C, A, G, E and D. Each band is one shape. Tap a band to light it up and hear it.')+
   `<div class="tools">${rootKeys(C.root,'croot')}${labelToggle()}</div>`+neck({frets:15,marks,extraTop:bandRow(15,1170,items)})+
   `<div class="legend">${legendChord(C.root,'maj','The shapes overlap: the end of one shape is the start of the next.')}<button class="b" data-cagedall>Show the whole neck</button></div><div style="height:40px"></div>`;
}

// ---------- router ----------
function route(){const h=location.hash.slice(1)||'home';return h}
function render(){
  const h=route();let sec='home',body;
  let m;
  if((m=h.match(/^step-(\d+)$/))&&+m[1]>=1&&+m[1]<=24){sec='lesson';body=lesson(+m[1])}
  else if((m=h.match(/^checkpoint-([1-4])$/))){body=checkpoint(+m[1])}
  else if(h=='finder'){sec='ref';body=finder()}
  else if(h=='notes'){sec='ref';body=everyNote()}
  else if(h=='chart'){sec='ref';body=chart()}
  else if(h=='triads'){sec='ref';body=triadRef()}
  else if(h=='boxes'){sec='ref';body=boxes()}
  else if(h=='caged'){sec='ref';body=caged()}
  else body=home();
  const y=scrollY;
  $('#app').innerHTML=topbar(sec)+`<main>${body}</main>`;
  if(render.keep)scrollTo(0,y);render.keep=false;
}
function rerender(){render.keep=true;render()}
let lastHash=location.hash;
addEventListener('hashchange',()=>{lastHash=location.hash;render();scrollTo(0,0)});

// ---------- events ----------
let toastT;
function toast(html){const t=$('#toast');t.innerHTML=html;t.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>t.classList.remove('on'),1600)}
function curStep(){const m=route().match(/^step-(\d+)$/);return m?+m[1]:null}
document.addEventListener('click',e=>{
  const el=e.target.closest('[data-s],[data-user],[data-part],[data-done],[data-labels],[data-chord],[data-shape],[data-strum],[data-arp],[data-grip],[data-scale],[data-box],[data-froot],[data-fq],[data-fview],[data-voice],[data-strumnotes],[data-nmode],[data-quiz],[data-requiz],[data-light],[data-cc],[data-troot],[data-tq],[data-tset],[data-strumtri],[data-broot],[data-bscale],[data-bbox],[data-croot],[data-v],[data-cagedall],[data-watch],[data-open],[data-openbox]');
  if(!el)return;const d=el.dataset,n=curStep();
  if(d.s!=null){const s=+d.s,f=+d.f;playMidi(OPENM[s]+f);
    if(route()=='notes'&&S.notes.quiz){S.notes.shown[s+':'+f]=1;rerender()}
    else{const mk=el.querySelector('.mk');if(mk){mk.classList.add('flash');setTimeout(()=>mk.classList.remove('flash'),180)}}
    toast(`<b>${NM[pcOf(s,f)]}</b> · ${SNAME[s]} string, fret ${f}`);return}
  if(d.user){S.user=d.user;try{localStorage.setItem('rl-user',d.user)}catch(e){};rerender();return}
  if(d.part){const st=stepState(+d.step);setPart(+d.step,d.part,!st[d.part]);return}
  if(d.done){const k=+d.done,was=isDone(k);const p=P();p[k]={...(p[k]||{}),d:!was};if(!was){p[k].l=p[k].w=p[k].p=true}save(S.user);
    if(!was&&k<24){location.hash='#step-'+(k+1);toast(`<b>Step ${k} done.</b> On to step ${k+1}.`)}else rerender();return}
  if(d.watch){const st=stepState(+d.watch);if(!st.w)setPart(+d.watch,'w',true);return}
  if(d.labels){S.labels=d.labels;rerender();return}
  if(d.open){const [ch,set]=d.open.split('|');S.triads={chord:ch.replace(/7$/,'').replace(/m$/,'m'),set,sel:null};return}
  if(d.openbox){const [r,sc]=d.openbox.split('|');S.boxes={root:r,scale:sc,box:-1};return}
  if(n){const ts=TS(n);
    if(d.chord!=null){ts.ci=+d.chord;ts.sel=null;rerender();return}
    if(d.shape!=null&&route().startsWith('step')){ts.sel=+d.shape;rerender();strum(ts.notes);return}
    if(d.grip!=null){ts.gi=+d.grip;rerender();(STEPS[n-1].tool.arp?arp:strum)(ts.notes);return}
    if(d.scale!=null){ts.si=+d.scale;rerender();return}
    if(d.box!=null){ts.box=+d.box;rerender();return}
    if(d.strum!=null){(STEPS[n-1].tool.arp?arp:strum)(ts.notes||[]);return}
    if(d.arp!=null){arp(ts.notes||[]);return}
  }
  const F=S.finder;
  if(d.froot){F.root=d.froot;F.sel=null;rerender();return}
  if(d.fq){F.q=d.fq;F.sel=null;rerender();return}
  if(d.fview){F.view=d.fview;F.sel=null;rerender();return}
  if(d.voice!=null){F.sel=+d.voice;rerender();strum(toNotes(voicings(F.root+QSYM[F.q])[F.sel].frets));return}
  if(d.shape!=null&&route()=='finder'){F.sel=+d.shape;rerender();const t=triads(F.root+QSYM[F.q],F.view)[F.sel];strum(t.strings.map((s,j)=>[s,t.frets[j]]));return}
  if(d.strumnotes!=null){const ch=F.root+QSYM[F.q];if(F.view=='full')strum(toNotes(voicings(ch)[F.sel].frets));else{const t=triads(ch,F.view)[F.sel];strum(t.strings.map((s,j)=>[s,t.frets[j]]))}return}
  const N=S.notes;
  if(d.nmode){N.mode=d.nmode;if(d.nmode=='nat'&&N.light.length>1)N.light='C';rerender();return}
  if(d.quiz!=null){N.quiz=!N.quiz;N.shown={};rerender();return}
  if(d.requiz!=null){N.shown={};rerender();return}
  if(d.light){N.light=d.light;rerender();return}
  if(d.cc){const [g,i]=d.cc.split(':').map(Number);strum(toNotes(CHART[g].items[i][3]));return}
  const T=S.triads;
  if(d.troot){const c=parseChord(T.chord);T.chord=d.troot+(c.q=='m'?'m':'');T.sel=null;rerender();return}
  if(d.tq){const c=parseChord(T.chord);T.chord=c.root+(d.tq=='m'?'m':'');T.sel=null;rerender();return}
  if(d.tset){T.set=d.tset;T.sel=null;rerender();return}
  if(d.shape!=null&&route()=='triads'){T.sel=+d.shape;rerender();const t=triads(T.chord,T.set)[T.sel];strum(t.strings.map((s,j)=>[s,t.frets[j]]));return}
  if(d.strumtri!=null){const t=triads(T.chord,T.set)[T.sel];if(t)strum(t.strings.map((s,j)=>[s,t.frets[j]]));return}
  const B=S.boxes;
  if(d.broot){B.root=d.broot;rerender();return}
  if(d.bscale){B.scale=d.bscale;rerender();return}
  if(d.bbox!=null){B.box=+d.bbox;rerender();return}
  const C=S.caged;
  if(d.croot){C.root=d.croot;C.sel=null;rerender();return}
  if(d.v!=null){C.sel=+d.v;rerender();strum(toNotes(voicings(C.root)[C.sel].frets));return}
  if(d.cagedall!=null){C.sel=null;rerender();return}
});

render();

// ---------- shared progress (claude db) ----------
if(window.claude&&claude.use){
  claude.use('db').then(db=>{
    if(!db){setSync('Saved on this device');return}
    DB=db;setSync('Syncing…');
    const t=setTimeout(()=>setSync('Saved on this device'),10000);
    for(const u in USERS){
      db.doc('progress/'+u).onSnapshot(snap=>{clearTimeout(t);
        if(snap.exists){const v=snap.data();if(v&&v.steps){S.prog[u]=JSON.parse(JSON.stringify(v.steps));try{localStorage.setItem('rl-prog-'+u,JSON.stringify({steps:S.prog[u]}))}catch(e){}}}
        setSync('Synced');rerender()},()=>{clearTimeout(t);setSync('Saved on this device')});
    }
  }).catch(()=>setSync('Saved on this device'));
}else setSync('Saved on this device');
}

// ---------- desktop app icon (designed in Paper) ----------
if(window.claude&&claude.use){claude.use('desktop').then(d=>{if(d&&d.app&&d.app.dock)d.app.dock.setIcon(ICON).catch(()=>{})}).catch(()=>{})}
