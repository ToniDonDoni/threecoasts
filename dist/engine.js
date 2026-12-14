import {equalize} from './tone.js';
import {kits,lows,pitch,top} from './score.js';
export const rate=32000;
const lut=Float32Array.from({length:16384},(_,i)=>Math.sin(i*Math.PI/8192));
const sin=x=>lut[(x*16384)&16383];
const hz=n=>440*2**((n-69)/12);
const {exp,min,max,abs,tanh}=Math;
// 1st through 6th partial, decay rate, attack, pitch excursion
const patches={
 dark:[.86,.55,.23,.13,.06,.06,3.4,.003,.001],
 piano:[.8,.57,.35,.14,.13,.08,3,.002,.001],
 honky:[.86,.45,.28,.09,.14,.03,3.3,.004,.004],
 ep:[1,.24,.06,.14,.01,0,2,.007,.002],
 vibes:[1,.04,.01,.51,0,0,3,.003,.001],
 jazz:[.89,.54,.18,.12,.06,.07,3.4,.003,.003],
 tape:[.91,.36,.18,.04,.01,0,1.8,.023,.009],
 rise:[.64,.35,.26,.17,.12,.08,0,.2,.018],
 pad:[.7,.3,.17,.1,.06,.04,.56,.16,.003],
 whistle:[1,.11,.12,.01,.04,0,.6,.019,.008],
 clean:[.9,.46,.3,.14,.24,.09,3.7,.002,.004],
 horn:[.56,.53,.38,.36,.21,.13,1,.043,.004],
 talk:[.37,.22,.83,.21,.06,.39,1.45,.018,.009],
 mute:[.65,.58,.43,.11,.3,.16,14,.002,.006],
 wah:[.68,.59,.44,.32,.26,.21,3,.012,.01],
 bell:[.8,.26,.02,.14,.03,.05,2.6,.003,.001],
 flute:[1,.18,.09,.06,.02,.01,.86,.045,.006],
 wood:[1,.08,.3,.13,0,0,28,.001,0],
 organ:[.8,.58,.22,.36,0,.05,.28,.035,.003],
 slide:[.86,.45,.41,.16,.22,.08,1.86,.007,.012],
 strings:[.65,.5,.28,.23,.18,.16,1.1,.092,.007],
 voice:[.27,.15,.48,.7,.17,.19,2,.007,.003],
 cut:[.63,.52,.41,.3,.26,.24,5,.006,.012]
};
// harmonic weight, decay, saturation, pick attack, octave
const bassPatch={
 upright:[.55,4,1,.24,12],pluck:[.38,3,1,.15,12],round:[.32,1.8,1.15,.09,12],
 thud:[.28,2.6,1.44,.14,12],jazz:[.56,2.6,1.2,.32,12],dust:[.52,1.7,1.5,.08,0],
 rubber:[.51,2,1.44,.46,12],solid:[.26,1.4,1.48,.17,0],slap:[.45,2.4,1.36,.62,12],
 fuzz:[.64,2.7,2.15,.57,12],sub:[.2,.95,1.18,.05,0],glide:[.19,.86,1.62,.1,0],
 velvet:[.21,1.12,1,.03,0],finger:[.4,1.58,1.54,.24,12],
 drive:[.27,1.58,2.3,.19,0],boom:[.12,1.35,1.5,.04,0]
};
export function synth(id,part,bpm=92){
 const step=15/bpm,N=Math.round(64*step*rate),y=new Float32Array(N);
 const [A,B,hats,sn,f0,swing,late,open]=kits[id];
 let seed=9317+id.charCodeAt(0)*881;
 function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/2147483648-1}
 // Write through the loop boundary so reverb, release tails and pickups survive.
 function add(t,d,fn){
  let p=(Math.round(t*rate)+N)%N;
  const count=Math.round(d*rate);
  for(let i=0;i<count;i++){
   y[p]+=fn(i/rate)*min(1,i/16,(count-i)/96);
   if(++p===N)p=0;
  }
 }
 function kick(t,v){
  let noise=0;
  add(t,.39,x=>{
   noise+=.53*(rand()-noise);
   const ph=f0*x+1.8*(1-exp(-67*x))+.44*(1-exp(-410*x));
   return v*(tanh(1.6*sin(ph))*exp(-x*(f0/4.35))+.19*noise*exp(-165*x)+.1*sin(ph*2)*exp(-49*x));
  });
 }
 function snare(t,v){
  const clap=['clap','wide','snap'].includes(sn);
  const body=({crack:197,break:178,soft:153,metal:219,rim:253,room:183,tight:189})[sn]||208;
  const count=clap?4:1;
  for(let j=0;j<count;j++){
   let lp=0,hp=0;
   const tail=j===count-1;
   add(t+j*.009,tail?.31:.011,x=>{
    lp+=(sn==='soft'?.39:sn==='metal'?.91:.72)*(rand()-lp);
    hp+=(clap?.24:.14)*(lp-hp);
    const r=(lp-hp)*1.12*exp(-x*(tail?(sn==='room'||sn==='wide'?14:sn==='tight'?33:21):94));
    return v*(sn==='rim'?.44:sn==='soft'?.74:1.09)*r;
   });
  }
  add(t,.21,x=>v*((clap?.14:.4)*sin(x*body+.58*(1-exp(-93*x)))*exp(-x*31)+
    .19*sin(1.58*body*x)*exp(-x*42)+(sn==='metal'?.22*sin(x*805)*exp(-x*21):sn==='rim'?.4*sin(x*536)*exp(-x*51):0)));
  if(sn==='room'||sn==='wide'||sn==='break')add(t+.033,.24,x=>v*.15*rand()*exp(-x*19));
 }
 function hat(t,v,isOpen){
  const wash=hats==='wash',tick=hats==='tick',jazz=hats==='jazz';
  const decay=isOpen?14:wash?22:jazz?36:tick?103:65;
  let prev=0,hp=0;
  add(t,isOpen?.32:.15,x=>{
   const a=rand(),h=a-prev;prev=a;hp+=.32*(h-hp);
   const metal=sin(x*6127)*sin(x*1709)+sin(x*8218)*sin(x*2095);
   const s=wash?hp*(.5+.45*sin(85*x)):(h-hp)*.59+metal*(tick?.65:.19);
   return v*(wash?.52:jazz?.23:.245)*s*exp(-x*decay);
  });
  if(tick)add(t,.079,x=>v*.16*(sin(2341*x)+sin(3561*x))*exp(-65*x));
 }
 function low(t,d,key,from,v,kind){
  const [harm,decay,drive,click,oct]=bassPatch[kind],f=hz(key+oct),delta=from==null?0:hz(from+oct)-f;
  const tau=from==null?.012:.047;
  let previous=0;
  add(t,d,x=>{
   const attack=exp(-x*17),p=f*x+(delta*tau+(oct?.085:.56))*(1-exp(-x/tau));
   const a=sin(p)+harm*(.74*sin(2*p)+.33*sin(3*p))+
    click*attack*(sin(4*p)+.56*sin(6*p)+.43*sin(7*p)+.17*rand()*attack);
   // Parallel upper harmonics keep a trace of the sub on phone speakers.
   const raw=tanh(drive*a)+(oct?0:(.13*sin(3*p)+.15*sin(4*p)+.06*sin(5*p))*(.83+attack*.3));
   previous+=(oct?.27:.12)*(raw-previous);
   return v*previous*min(1,x/.005,(d-x)/.032)*exp(-x*decay);
  });
 }
 function instrument(t,d,key,from,v,kind){
  const [a,b,c,h,e,g,decay,att,wobble]=patches[kind],f=hz(key);
  const twin=['strings','pad','honky','rise','organ','piano','dark'].includes(kind);
  const pick=['clean','jazz','slide','mute','dark','honky','piano'].includes(kind);
  const reed=kind==='flute', speed=kind==='tape'?1.65:5.26;
  const delta=from==null?0:hz(from)-f;
  let phase=0,lp=0,breath=0;
  add(t,d,x=>{
   const k=x/d,motion=sin(x*speed),edge=exp(-x*(pick?9:4));
   const bend=kind==='cut'?.35+1.4*sin(k*.5):1;
   phase+=((f*(1+motion*wobble*min(1,x*6))+delta*exp(-x*27))*bend)/rate;
   const p=phase,spread=kind==='honky'?.012:kind==='strings'?.008:.003;
   let sound=a*sin(p+(kind==='ep'?.18*edge*sin(3*p):0));
   const hi=pick?.22+.78*edge:kind==='wah'?.1+.9*edge:kind==='voice'||kind==='talk'?.65+.35*sin(.7*k):1;
   sound+=b*sin(2.0006*p)*(pick?.5+.5*edge:1)+hi*(c*sin(3.002*p)+h*sin(4.008*p)+e*sin(5.012*p)+g*sin(6.019*p));
   if(twin)sound+=.51*sin((1+spread)*p)+.26*sin(1.994*p)+.13*sin(2.975*p);
   if(kind==='bell'||kind==='wood')sound+=.46*sin(p*2.71)*edge+.22*sin(p*4.26)*edge;
   if(kind==='voice'||kind==='talk')sound+=.26*sin(p*9)*(.55+.45*sin(k*.69))+.19*sin(p*12);
   if(pick)sound+=.21*rand()*exp(-180*x);
   if(reed){breath+=.44*(rand()-breath);sound+=breath*(.2+.48*exp(-x*12))}
   const env=min(1,x/min(att,d*.38),(d-x)/min(.055,.26*d))*exp(-x*decay);
   const cutoff=kind==='tape'?.14:kind==='dark'?.28:kind==='whistle'?.45:.75;
   lp+=cutoff*(sound-lp);
   return v*env*(kind==='rise'?k*k:1)*lp;
  });
 }
 for(let bar=0;bar<4;bar++){
  const odd=bar%2;
  const at=i=>step*(16*bar+i+(Math.floor(i)%2===1?swing:0));
  if(part==='drums'){
   (odd?B:A).forEach(i=>kick(at(i),i===0?1:(i%2?.78:.93)+rand()*.055));
   const back=id==='outkast'?[8]:[4,12];
   for(const i of back)snare(at(i)+late/1000,.93+rand()*.06);
   if(odd&&['break','tight','rim','soft'].includes(sn))snare(at(15)+.01,.21);
   if(id==='kendrick')hat(at(6.15),.4,true);
   if(id==='wayne'&&odd)[13,14,14.5,15,15.5].forEach((i,j)=>snare(at(i),.28+j*.112));
   if(id==='wu'&&bar===3)snare(at(11),.36);
   const fast=['trip','rush','roll'].includes(hats);
   for(let i=0;i<16;i+=fast?1:2){
    if((hats==='bare'&&i%4!==2)||(hats==='air'&&[4,10,12].includes(i))||(hats==='skip'&&i===8&&odd))continue;
    const delay=i%4===2?swing*step*.52:0;
    hat(at(i)+delay+rand()*.003,(i%4===0?.83:i%2===0?.57:.31)*(1+.15*rand())*(hats==='air'?.61:1),i===open);
   }
   if(fast){
    const start=(hats==='rush'?6:hats==='trip'?12:10)+(odd?2:0);
    for(const j of [1,2,4,5])hat(at(start)+step*j/3,.28+j*.048,false);
    if(odd)hat(at(7.5),.56,false);
   }else if(['loose','dust','jazz','bounce','slow'].includes(hats)){
    for(const i of (odd?[3,7,15]:[7,13]))hat(at(i),.36,false);
   }
  }else if(part==='bass'){
   const [kind,...notes]=lows[id];
   notes.forEach(([i,k,len,from],j)=>{
    if(bar===3&&j===notes.length-1&&id!=='wayne'&&id!=='mobb')k=4;
    const end=min(at(i)+len*step,(j+1<notes.length?at(notes[j+1][0]):(bar+1)*16*step));
    low(at(i),end-at(i),pitch(k,bar,29),from==null?null:pitch(from,bar,29),j===0?1:.88+rand()*.07,kind);
   });
  }else{
   top(id,bar,(kind,t,key,gate,v,from)=>instrument(at(t),gate*step,pitch(key,bar,53),from==null?null:pitch(from,bar,53),v*(1+.039*rand()),kind));
  }
 }
 if(part==='music'){
  const dry=y.slice();
  const taps=[[.024,.105],[.037,.081],[.055,.063],[.073,.048],[.113,.04],[.159,.032]];
  if(['outkast','south','future','mobb','snoop','ugk','west'].includes(id)){
   const delay=id==='outkast'?.49:.19;
   taps.push([3*step,delay],[6*step,delay**2],[9*step,delay**3]);
  }
  for(const [dt,gain] of taps){
   const offset=Math.round(dt*rate);
   for(let i=0;i<N;i++)y[(i+offset)%N]+=dry[i]*gain;
  }
 }
 let energy=0,peak=0;
 for(const sample of y){energy+=sample*sample;peak=max(peak,abs(sample))}
// Short room, with state primed from the preceding loop. High-pass
 // before the reflection network to avoid doubling the bass fundamental.
 const room=({nas:.31,doom:.17,wu:.13,tribe:.18,mobb:.13,dre:.18,pac:.14,kendrick:.16})[id]??.065;
 if(part!=='bass'){
  const input=new Float32Array(N),wet=new Float32Array(N);
  let lp=0;
  for(let i=-512;i<N;i++){
   const x=y[(N+i)%N];lp+=.028*(x-lp);
   if(i>=0)input[i]=x-lp;
  }
  for(const size of [997,1153,1381,1571,1831,2081]){
   const delay=new Float32Array(size);
   let p=0,damp=0;
   for(let i=-rate;i<N;i++){
    const echo=delay[p];
    damp+=.59*(echo-damp);
    delay[p]=input[i<0?N+i:i]+.61*damp;
    if(i>=0)wet[i]+=echo;
    if(++p===size)p=0;
   }
  }
  for(let i=0;i<N;i++)y[i]+=wet[i]*room*(part==='music'?.38:.17);
 }
 if(part==='drums'){
  for(let i=0;i<N;i++)y[i]=tanh(y[i]*1.38);
 }
 const target=part==='bass'?.172:part==='drums'?.145:.107;
 const gain=min(target/Math.sqrt(energy/N),.96/peak);
 for(let i=0;i<N;i++)y[i]*=gain;
 equalize(y,id,part,rate);
 return y;
}
