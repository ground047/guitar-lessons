// Theory helpers, voicing generators, sound, and the fretboard renderer.
const OPENM=[64,59,55,50,45,40];           // string index 0 = high e ... 5 = low E
const SN=['e','B','G','D','A','E'];
const SNAME=['high E','B','G','D','A','low E'];
const TH=[1,1.3,1.7,2.2,2.7,3.2];
const NM=['C','C#','D','Eb','E','F','F#','G','Ab','A','Bb','B'];
const ROOTS=['C','C#','D','Eb','E','F','F#','G','Ab','A','Bb','B'];
const LET='CDEFGAB', LPC=[0,2,4,5,7,9,11];
const QUAL={maj:[0,4,7],m:[0,3,7],'7':[0,4,7,10],m7:[0,3,7,10]};
const QSYM={maj:'',m:'m','7':'7',m7:'m7'};
const QNAME={maj:'Major',m:'Minor','7':'7',m7:'m7'};
const pcOf=(s,f)=>(OPENM[s]+f)%12;

function parseNote(n){const l=LET.indexOf(n[0]);let a=0;for(const c of n.slice(1)){if(c=='#')a++;else if(c=='b')a--;}return{l,pc:(LPC[l]+a+12)%12}}
const LSTEP={0:0,1:1,2:1,3:2,4:2,5:3,6:4,7:4,8:5,9:5,10:6,11:6};
function spell(root,iv){const r=parseNote(root),l=(r.l+LSTEP[iv])%7,pc=(r.pc+iv)%12;let d=((pc-LPC[l])%12+12)%12;if(d>6)d-=12;return LET[l]+(d>0?'#'.repeat(d):'b'.repeat(-d))}
function parseChord(c){const m=c.match(/^([A-G][#b]?)(.*)$/);const rest=m[2];const q=rest=='m7'?'m7':rest=='7'?'7':rest=='m'?'m':'maj';return{root:m[1],q,pc:parseNote(m[1]).pc,name:c}}
const IVL={0:'R',1:'b2',2:'2',3:'b3',4:'3',5:'4',6:'b5',7:'5',8:'b6',9:'6',10:'b7',11:'7'};
// chord-tone marker kind for an interval
function chordKind(iv){return iv==0?'R':(iv==3||iv==4)?'T':iv==7?'F5':iv==10?'S7':null}
const KCOL={R:'#FF6A2B',T:'#4C8DFF',F5:'#F3F0FF',S7:'#B58CFF',C:'#2DD4A0',G:'#BEB8E6'};

// ---- triads on three adjacent strings ----
const SETS={top:[2,1,0],mid:[3,2,1]};          // lowest string first
const SETNAME={top:'G, B and high E',mid:'D, G and B'};
const HIDE={top:{R:['A-shape barre',s=>({s:4,f:s[0]-2})],T:['E-shape barre',s=>({s:5,f:s[2]})],F5:['open D shape',s=>({s:3,f:s[1]-3})]},
            mid:{R:['E-shape barre',s=>({s:5,f:s[0]-2})],T:['C shape',s=>({s:4,f:s[2]+2})],F5:['open A shape',s=>({s:4,f:s[1]-2})]}};
const WHERE={R:'Root on the bottom',T:'Root on top',F5:'Root in the middle'};
function triads(chord,set,maxF=15){
  const c=parseChord(chord), q=c.q=='7'?'maj':c.q=='m7'?'m':c.q, want=QUAL[q].map(i=>(c.pc+i)%12);
  const S=SETS[set], out=[];
  for(let a=0;a<=maxF;a++)for(let b=0;b<=maxF;b++)for(let d=0;d<=maxF;d++){
    const fr=[a,b,d], p=S.map((s,i)=>pcOf(s,fr[i]));
    if(new Set(p).size<3||!p.every(x=>want.includes(x)))continue;
    if(Math.max(...fr)-Math.min(...fr)>3)continue;
    const low=chordKind((p[0]-c.pc+12)%12), h=HIDE[set][low], br=h[1](fr);
    const minor=q=='m';
    out.push({frets:fr,strings:S,where:WHERE[low],low,
      inside:'Inside the '+(minor?h[0].replace(/^(open )?([A-G])/,(m,o,l)=>(o||'')+l+'m'):h[0]),
      barre:br.f>=0&&br.f<=maxF?br:null});
  }
  return out.sort((x,y)=>Math.min(...x.frets)-Math.min(...y.frets));
}

// ---- full CAGED voicings (templates low E -> high E, offsets from root fret on root string) ----
const LOWM=[40,45,50,55,59,64];
const SHAPES={
 maj:[['E',0,[0,2,2,1,0,0],'Your F barre shape'],['A',1,[null,0,2,2,2,0],'Your Bb barre shape'],['C',1,[null,0,-1,-3,-2,-3],'Open C, moved up'],['G',0,[0,-1,-3,-3,-3,0],'Open G, moved up'],['D',2,[null,null,0,2,3,2],'Open D, moved up']],
 m:[['E',0,[0,2,2,0,0,0],'Em barre shape'],['A',1,[null,0,2,2,1,0],'Am barre shape'],['C',1,[null,0,-2,-3,-2,null],'Cm shape, top 4'],['G',0,[0,-2,-3,-3,0,0],'Gm shape'],['D',2,[null,null,0,2,3,1],'Open Dm, moved up']],
 '7':[['E',0,[0,2,0,1,0,0],'E7 barre shape'],['A',1,[null,0,2,0,2,0],'A7 barre shape'],['C',1,[null,0,-1,0,-2,-3],'Open C7, moved up'],['G',0,[0,-1,-3,-3,-3,-2],'Open G7, moved up'],['D',2,[null,null,0,2,1,2],'Open D7, moved up']],
 m7:[['E',0,[0,2,0,0,0,0],'Em7 barre shape'],['A',1,[null,0,2,0,1,0],'Am7 barre shape'],['C',1,[null,0,-2,0,-2,null],'Cm7 shape'],['G',0,[0,null,0,0,0,null],'Gm7 shape'],['D',2,[null,null,0,2,1,1],'Open Dm7, moved up']]};
function voicings(chord,maxF=15){
  const c=parseChord(chord), out=[];
  for(const [L,rs,t,desc] of SHAPES[c.q]){
    const r0=((c.pc-LOWM[rs])%12+12)%12;
    for(const r of [r0,r0+12]){
      const fr=t.map(o=>o==null?-1:r+o), pl=fr.filter(x=>x>=0);
      if(pl.some(x=>x<0)||Math.min(...t.filter(o=>o!=null).map(o=>r+o))<0||Math.max(...pl)>maxF)continue;
      const open=pl.includes(0);
      const shape=L+(c.q=='maj'?'':QSYM[c.q])+' shape';
      out.push({frets:fr,shape:L,name:open?'Open '+c.name:shape,desc:open?shape:desc,base:open?0:Math.min(...pl.filter(x=>x>0))});
    }
  }
  return out.sort((a,b)=>a.base-b.base);
}
function checkVoicing(fr,chord){const c=parseChord(chord),want=QUAL[c.q].map(i=>(c.pc+i)%12),got=new Set();fr.forEach((f,i)=>{if(f>=0)got.add((LOWM[i]+f)%12)});return want.every((x,i)=>i==2||got.has(x))&&[...got].every(x=>want.includes(x))}

// ---- scales ----
const SCALES={
 minor:{name:'Minor pentatonic',iv:[0,3,5,7,10],base:[0,3,5,7,10]},
 blues:{name:'Blues scale',iv:[0,3,5,6,7,10],base:[0,3,5,7,10]},
 hybrid:{name:'Minor + major 3rd',iv:[0,3,4,5,7,10],base:[0,3,5,7,10]},
 dorian:{name:'Dorian (add 2 and 6)',iv:[0,2,3,5,7,9,10],base:[0,3,5,7,10]},
 major:{name:'Major pentatonic',iv:[0,2,4,7,9],base:[0,2,4,7,9]},
 mixo:{name:'Mixolydian (add 4 and b7)',iv:[0,2,4,5,7,9,10],base:[0,2,4,7,9]}};
const BOXW=[[0,3],[2,5],[4,8],[7,10],[9,12]];
function boxWindow(rootPc,scale,b,maxF=17){
  const minorRoot=SCALES[scale].base.includes(3)?rootPc:(rootPc+9)%12;   // major family: relative minor
  const R=((minorRoot-4)%12+12)%12;  // fret of minor root on low E
  let [lo,hi]=BOXW[b]; lo+=R; hi+=R;
  if(hi>maxF&&lo-12>=0){lo-=12;hi-=12}
  return [lo,hi];
}

// ---- sound: plucked string (Karplus-Strong) ----
let AC=null, OUT=null; const BUF={};
function audio(){
  if(!AC){const C=window.AudioContext||window.webkitAudioContext;if(!C)return null;AC=new C();
    const lp=AC.createBiquadFilter();lp.type='lowpass';lp.frequency.value=4200;
    const comp=AC.createDynamicsCompressor();comp.threshold.value=-18;comp.ratio.value=4;
    OUT=AC.createGain();OUT.gain.value=.8;OUT.connect(lp);lp.connect(comp);comp.connect(AC.destination)}
  if(AC.state=='suspended')AC.resume().catch(()=>{});
  return AC;
}
function pluckBuf(m){
  if(BUF[m])return BUF[m];
  const sr=AC.sampleRate,f=440*2**((m-69)/12),N=Math.floor(sr*2.8),P=Math.max(2,Math.round(sr/f));
  const b=AC.createBuffer(1,N,sr),y=b.getChannelData(0),d=Math.pow(.001,1/(2.6*f));
  let prev=0;for(let i=0;i<P;i++){prev=prev*.45+(Math.random()*2-1)*.55;y[i]=prev}
  for(let i=P;i<N;i++)y[i]=d*.5*(y[i-P]+(i-P-1>=0?y[i-P-1]:0));
  let pk=0;for(let i=0;i<N;i++)pk=Math.max(pk,Math.abs(y[i]));for(let i=0;i<N;i++)y[i]*=.85/pk;
  return BUF[m]=b;
}
function playMidi(m,delay=0,vol=.55){
  const c=audio();if(!c)return;
  const t=c.currentTime+.01+delay,src=c.createBufferSource(),g=c.createGain();
  src.buffer=pluckBuf(m);g.gain.setValueAtTime(vol,t);g.gain.setTargetAtTime(0,t+2.2,.15);
  src.connect(g);g.connect(OUT);src.start(t);src.stop(t+2.8);
}
// notes: [[s,f],...] any order; strum low to high
function strum(notes,gap=.035){[...notes].sort((a,b)=>b[0]-a[0]).forEach(([s,f],i)=>playMidi(OPENM[s]+f,i*gap,.42))}
function arp(notes,gap=.28){[...notes].sort((a,b)=>b[0]-a[0]||a[1]-b[1]).forEach(([s,f],i)=>playMidi(OPENM[s]+f,i*gap,.5))}

// ---- fretboard ----
function widths(total,n,r=.965){let s=0;for(let i=0;i<n;i++)s+=r**i;const w=[];for(let i=0;i<n;i++)w.push(Math.round(total*r**i/s));w[n-1]+=total-w.reduce((a,b)=>a+b,0);return w}
// marks: {"s:f": {k, t, dim}}
function neck({frets=15,marks={},zone=null,hiNames=false,total=1170,extraTop=''}={}){
  const w=widths(total,frets);let rows='';
  for(let s=0;s<6;s++){
    let cells='';
    for(let f=0;f<=frets;f++){
      const cw=f==0?56:w[f-1], m=marks[s+':'+f];
      const inl=((s==2&&[3,5,7,9,15,17].includes(f))||((s==1||s==3)&&f==12))?'<div class="inl"></div>':'';
      const z=zone&&f>=zone[0]&&f<=zone[1]?' z':'';
      const mk=m?`<div class="mk ${m.k}${m.dim?' dim':''}">${m.t??''}</div>`:'';
      cells+=`<div class="cell${f==0?' f0':''}${z}" data-s="${s}" data-f="${f}" style="width:${cw}px" role="button" tabindex="-1" aria-label="${SNAME[s]} string, fret ${f}">${inl}${mk}</div>`;
    }
    rows+=`<div class="str"><div class="ln" style="height:${TH[s]}px"></div><div class="nm${hiNames&&s<3?' hi':''}">${SN[s]}</div>${cells}</div>`;
  }
  let fn='<div style="width:30px"></div>';
  for(let f=0;f<=frets;f++)fn+=`<div class="${[3,5,7,9,12,15,17].includes(f)?'big':''}" style="width:${f==0?56:w[f-1]}px">${f}</div>`;
  return `<div class="neck"><div class="neck-in">${extraTop}${rows}<div class="fn">${fn}</div></div></div>`;
}
function bandRow(frets,total,items){ // items: [{lo,hi,label,on,idx}]
  const w=widths(total,frets), x=f=>30+(f==0?0:56+w.slice(0,f-1).reduce((a,b)=>a+b,0));
  const xr=f=>30+56+w.slice(0,f).reduce((a,b)=>a+b,0);
  let h='<div class="band" style="position:relative;height:52px;width:'+(30+56+total)+'px">';
  for(const it of items){const L=it.lo==0?30:x(it.lo),R=xr(Math.min(it.hi,frets));
    h+=`<button class="bx" data-v="${it.idx}" style="position:absolute;left:${L}px;width:${R-L-2}px;top:${(it.idx%2)*26}px;height:22px;background:${it.on?'#FF6A2B':'#FFFFFF12'};color:${it.on?'#07060D':'#CFC9EA'}">${it.label}</button>`}
  return h+'</div>';
}

// ---- mini chord diagram (low E -> high E) ----
function diagram(frets,rootName,q,w=132,h=141){
  const rp=parseNote(rootName).pc, pl=frets.filter(f=>f>0);
  const base=(frets.includes(0)||Math.max(...pl)<=4)?1:Math.min(...pl);
  const x0=36,y0=30,sx=20,sy=24;let o=`<svg width="${w}" height="${h}" viewBox="0 0 150 160" aria-hidden="true">`;
  for(let i=0;i<6;i++){const x=x0+i*sx;o+=`<line x1="${x}" y1="${y0}" x2="${x}" y2="${y0+5*sy}" stroke="#8E88B0" stroke-width="${(1+(5-i)*.25).toFixed(2)}"/>`}
  for(let j=0;j<6;j++){const y=y0+j*sy,nut=j==0&&base==1;o+=`<line x1="${x0}" y1="${y}" x2="${x0+5*sx}" y2="${y}" stroke="${nut?'#E9E5FF':'rgba(190,184,230,0.35)'}" stroke-width="${nut?5:1.5}"/>`}
  if(base>1)o+=`<text x="${x0-10}" y="${y0+sy*.5+4}" fill="#8F88B5" font-family="JetBrains Mono" font-size="11" text-anchor="end">${base}fr</text>`;
  frets.forEach((f,i)=>{const x=x0+i*sx;
    if(f<0){o+=`<text x="${x}" y="${y0-9}" fill="#6E6894" font-family="JetBrains Mono" font-size="12" text-anchor="middle">×</text>`;return}
    const iv=((LOWM[i]+f-rp)%12+12)%12, k=chordKind(iv)||'G', c=KCOL[k];
    if(f==0){o+=`<circle cx="${x}" cy="${y0-13}" r="5" fill="none" stroke="${c}" stroke-width="2"/>`;return}
    const y=y0+(f-base+.5)*sy;
    o+=k=='R'?`<rect x="${x-8}" y="${y-8}" width="16" height="16" rx="5" fill="${c}"/>`:`<circle cx="${x}" cy="${y}" r="8" fill="${c}"/>`;
  });
  return o+'</svg>';
}
// low-first fret array -> [[s,f]] board coords
const toNotes=fr=>fr.map((f,i)=>[5-i,f]).filter(([s,f])=>f>=0);
const fstr=fr=>fr.map(f=>f<0?'x':f).join('-');
