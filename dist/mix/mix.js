import {artists,parts,bank,regions,basic} from '../presets.js';
import {play,stop,levels,position,pcm} from '../player.js';
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
const paths={
 play:'<path d="M6 4Q6 2 8 3L21 11Q22.5 12 21 13L8 21Q6 22 6 20Z" fill="currentColor" stroke="none"/>',
 stop:'<rect x="5" y="5" width="14" height="14" rx="1" fill="currentColor"/>',
 shuffle:'<path d="M3 6h2c6 0 7 12 13 12h3m-3-3 3 3-3 3M3 18h2c2 0 3.5-1.5 5-4m4-6c1.4-1.6 2.6-2 4-2h3m-3-3 3 3-3 3"/>',
 drums:'<ellipse cx="12" cy="11" rx="9" ry="3.6"/><path d="M3 11v7c0 4.6 18 4.6 18 0v-7M5 2l6 8m10-8-7 8M4 13l4 7 4-5 4 5 4-7"/>',
 bass:'<path d="M2 10v4m4-8v12m4-15v18m4-14v10m4-12v14m4-9v4"/>',
 music:'<path d="M9 18V5l12-3v13M9 9l12-3"/><ellipse cx="6" cy="18" rx="3.2" ry="2.6"/><ellipse cx="18" cy="15" rx="3.2" ry="2.6"/>',
 down:'<path d="m6 9 6 6 6-6"/>',close:'<path d="M6 6l12 12m0-12L6 18"/>',
 sound:'<path d="M11 4 5.5 9H2v6h3.5l5.5 5zM15 9q3 3 0 6m3-9q6 6 0 12"/>',
 muted:'<path d="M11 4 5.5 9H2v6h3.5l5.5 5zM16 9l6 6m0-6-6 6"/>',
 solo:'<path d="M3 16v-4a9 9 0 0 1 18 0v4"/><rect x="3" y="12" width="5" height="9" rx="2"/><rect x="16" y="12" width="5" height="9" rx="2"/>',
 check:'<path d="m4 13 5 5L20 6"/>',external:'<path d="M7 17 18 6M8 6h10v10"/>'
};
const icon=k=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+paths[k]+'</svg>';
const page=document.body.dataset.page,regional=page!=='mix',keys=Object.keys(parts),defaultVol=[92,78,72];
let bpm=regional?bank[page].bpm:92,filter=regional?page:'all',solo=-1,playing=false,demo='',resume=false,frame=0,slot=0;
const tracks=keys.map((key,i)=>({key,name:parts[key],id:regional?page:['nas','future','snoop'][i],vol:defaultVol[i],mute:false}));
if(regional)$('#intro').textContent=bank[page].hint;
const status=$('#status'),tempo=$('#bpm'),dlg=$('dialog');
$('#shuffle').innerHTML=icon('shuffle')+'Shuffle';
$('#close').innerHTML=icon('close');
$('#close').onclick=()=>dlg.close();
dlg.onclick=e=>{if(e.target!==dlg)return;
 const box=dlg.getBoundingClientRect();
 if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)dlg.close()};
$('#steps').innerHTML='<i></i>'.repeat(16);
const steps=all('#steps i');
function clock(){
 const pos=playing||demo?position():0;
 const beat=Math.floor(pos*16);
 document.documentElement.style.setProperty('--cursor',pos*100+'%');
 steps.forEach((s,i)=>s.classList.toggle('on',i<=beat&&(playing||!!demo)));
 $('#bar').textContent=(Math.floor(beat/4)+1)+' / 4';
 if(playing||demo)frame=requestAnimationFrame(clock);
}
function volumes(){return demo?defaultVol.map(v=>v/100):tracks.map((s,i)=>(solo<0?!s.mute:solo===i)?s.vol/100:0)}
function transport(){
 $('#play').innerHTML=demo?icon('play')+'My Mix':playing?icon('stop')+'Stop':icon('play')+'Play';
 $('#play').setAttribute('aria-pressed',String(playing));
 status.textContent=demo?'Demo · '+bank[demo].name+' · '+bank[demo].bpm+' BPM':playing&&!volumes().some(Boolean)?'All tracks are muted. Unmute a track to hear the mix.':'';
 document.body.classList.toggle('running',playing);
 cancelAnimationFrame(frame);clock();
 all('[data-listen]').forEach(b=>{
  const on=b.dataset.listen===demo;
  b.setAttribute('aria-pressed',String(on));b.innerHTML=icon(on?'stop':'play');
  b.title=b.ariaLabel=(on?'Stop demo':'Play demo')+' · '+bank[b.dataset.listen].name;
 });
}
function sync(reset=false){
 transport();
 if(!demo&&!playing){stop();return}
 play(tracks.map(s=>demo||s.id),demo?bank[demo].bpm:bpm,volumes,reset).catch(e=>{
  playing=false;demo='';transport();status.textContent='Audio could not start. Press Play to try again.';console.error(e);
 });
}
$('#play').onclick=()=>{demo='';playing=!playing;sync(true)};
function exitDemo(){
 if(!demo)return false;
 demo='';playing=resume;return true;
}
function audition(id){
 if(id===demo)exitDemo();
 else {if(!demo)resume=playing;playing=false;demo=id}
 sync(true);
}
function setTempo(n){
 bpm=Math.max(65,Math.min(125,Math.round(+n||bpm)));tempo.value=bpm;
 $('#minus').disabled=bpm<=65;$('#plus').disabled=bpm>=125;
}
tempo.onchange=()=>changeTempo(tempo.value);
tempo.onkeydown=e=>{if(e.key==='Enter')tempo.blur()};
$('#minus').onclick=()=>changeTempo(bpm-1);
$('#plus').onclick=()=>changeTempo(bpm+1);
function changeTempo(n){
 setTempo(n);const was=exitDemo();drawTracks();sync(was);
}
function apply(ids,full=false){
 const was=exitDemo();
 ids.forEach((id,i)=>{
  if(!id)return;
  const s=tracks[i];s.id=id;s.mute=false;
  if(!s.vol)s.vol=defaultVol[i];
 });
 if(full||solo>=0&&!ids[solo])solo=-1;
 drawTracks();sync(was);
}
$('#shuffle').onclick=()=>{
 let next;
 do{
  const zones=Object.keys(regions);
  next=tracks.map(()=>{
   const zone=zones.splice(Math.floor(Math.random()*zones.length),1)[0];
   const options=artists.filter(a=>a.zone===zone);return options[Math.floor(Math.random()*options.length)].id;
  });
 }while(next.every((id,i)=>id===tracks[i].id));
 apply(next,true);
};
function wave(canvas,x){
 const ctx=canvas.getContext('2d'),w=canvas.width=2*Math.round(canvas.clientWidth),h=canvas.height=100;
 if(!w)return;
 const n=Math.floor(w/6),slice=x.length/n,points=[];
 for(let i=0;i<n;i++){
  let p=0,sq=0;
  for(let j=Math.floor(i*slice);j<Math.floor((i+1)*slice);j++){p=Math.max(p,Math.abs(x[j]));sq+=x[j]*x[j]}
  points.push(.42*p+.58*Math.sqrt(sq/slice));
 }
 const peak=Math.max(...points);
 ctx.fillStyle=getComputedStyle(canvas).color;
 points.forEach((p,i)=>{
  const size=Math.max(3,Math.round(94*(p/peak)**.64));
  ctx.fillRect(i*6,(h-size)/2,3.7,size);
 });
}
function drawWave(s){
 const k=s.id+'-'+bpm;
 if(s.current===k)return;
 s.current=k;
 pcm(s.id,s.key,bpm).then(x=>{
  if(s.current===k){s.data=x;wave(s.canvas,x)}
 }).catch(()=>{s.current=null});
}
function pick(i){
 slot=i;
 $('#title').textContent=tracks[i].name;
 $('#options').innerHTML=basic.map(p=>'<section data-zone="'+p.zone+'"><h3>'+regions[p.zone]+'</h3>'+[p,...artists.filter(a=>a.zone===p.zone)].map(a=>
 '<button data-id="'+a.id+'" aria-pressed="'+(a.id===tracks[i].id)+'"><strong>'+a.name+'</strong><small>'+(a.song?a.city:'Basic beat')+'</small>'+icon('check')+'</button>').join('')+'</section>').join('');
 dlg.showModal();$('#options [aria-pressed=true]').focus({preventScroll:true});$('#options [aria-pressed=true]').scrollIntoView({block:'nearest'});
}
$('#options').onclick=e=>{
 const hit=e.target.closest('[data-id]');if(!hit)return;
 dlg.close();apply(tracks.map((_,i)=>slot===i?hit.dataset.id:null));
};
function adjust(){
 const was=exitDemo();drawTracks();
 if(was)sync(true);else{levels(volumes());transport()}
}
tracks.forEach((s,i)=>{
 const row=s.row=document.createElement('div');row.className='track';
 row.innerHTML='<div class="part">'+icon(s.key)+s.name+'</div><button class="choose" aria-haspopup="dialog"></button><div class="wave"><canvas aria-hidden="true"></canvas></div><label class="level"><input aria-label="Volume · '+s.name+'" type="range" max="100" value="'+s.vol+'"><output></output></label><div class="switches"><button class="mute"></button><button class="solo" aria-label="Solo · '+s.name+'" title="Solo · '+s.name+'">'+icon('solo')+'</button></div>';
 $('#tracks').append(row);
 s.canvas=row.querySelector('canvas');
 new ResizeObserver(()=>{if(s.data)wave(s.canvas,s.data)}).observe(s.canvas);
 row.querySelector('.choose').onclick=()=>pick(i);
 row.querySelector('input').oninput=e=>{s.vol=+e.target.value;adjust()};
 row.querySelector('.mute').onclick=()=>{
  if(solo>=0&&solo!==i){solo=-1;s.mute=false}
  else{if(solo===i){solo=-1;s.mute=true}else s.mute=!s.mute}
  adjust();
 };
 row.querySelector('.solo').onclick=()=>{solo=solo===i?-1:i;adjust()};
});
function drawTracks(){
 tracks.forEach((s,i)=>{
  const p=bank[s.id],el=q=>s.row.querySelector(q),muted=solo<0?s.mute:solo!==i;
  s.row.dataset.zone=p.zone;s.row.classList.toggle('off',muted);
  el('.choose').innerHTML='<span><strong>'+p.name+'</strong><small>'+regions[p.zone]+' · '+p.city+'</small></span>'+icon('down');
  el('.choose').ariaLabel=s.name+' · '+p.name+' · '+regions[p.zone]+' · '+p.city;
  el('input').value=s.vol;el('input').style.setProperty('--vol',s.vol+'%');el('output').value=s.vol+'%';
  const mute=el('.mute');mute.innerHTML=icon(muted?'muted':'sound');
  mute.ariaLabel=mute.title=(muted?'Unmute':'Mute')+' · '+s.name;
  mute.setAttribute('aria-pressed',String(muted));
  el('.solo').setAttribute('aria-pressed',String(solo===i));
  drawWave(s);
 });
 all('[data-take]').forEach(b=>{
  const id=b.closest('article').dataset.id;
  b.setAttribute('aria-pressed',String(tracks.every((s,i)=>b.dataset.take!='all'&&i!==+b.dataset.take||s.id===id)));
 });
}
function library(){
 const selection=artists.filter(p=>filter==='all'||filter===p.zone);
 $('#count').textContent=selection.length;
 $('#artists').innerHTML=selection.map(p=>`<article data-id="${p.id}" data-zone="${p.zone}">
 <button data-listen="${p.id}"></button>
 <div class="who"><strong>${p.name}</strong><small>${regions[p.zone]} · ${p.city}</small></div>
 <div class="about"><a target="_blank" rel="noopener noreferrer" href="${p.url}">${p.song} ${icon('external')}</a><small>${p.hint}</small></div>
 <div class="take">${[...Object.values(parts),'All'].map((name,i)=>'<button data-take="'+(i===3?'all':i)+'" aria-label="Add to mix · '+name+' · '+p.name+'">'+name+'</button>').join('')}</div>
 </article>`).join('');
 all('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.filter===filter)));
 drawTracks();transport();
}
$('#filters').innerHTML=Object.entries({all:'All',...regions}).map(([k,name])=>'<button data-filter="'+k+'">'+name+'</button>').join('');
$('#filters').onclick=e=>{
 const k=e.target.dataset.filter;if(!k)return;
 if(exitDemo())sync(true);filter=k;library();
};
$('#artists').onclick=e=>{
 if(e.target.closest('a')){demo='';playing=false;sync();return}
 const b=e.target.closest('button');if(!b)return;
 if(b.dataset.listen){audition(b.dataset.listen);return}
 const id=b.closest('article').dataset.id,k=b.dataset.take;
 apply(tracks.map((_,i)=>k==='all'||i===+k?id:null),k==='all');
};
window.addEventListener('pagehide',()=>{demo='';playing=false;sync()});
setTempo(bpm);library();
