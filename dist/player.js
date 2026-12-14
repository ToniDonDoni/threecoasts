import {rate,synth} from './engine.js';
import {parts} from './presets.js';
const keys=Object.keys(parts);
const cache=new Map(),pending=new Map();
let worker;
function fallback(){
 worker?.terminate();worker=null;
 for(const request of pending.values())local(request);
 pending.clear();
}
function local({resolve,reject,id,part,bpm}){
 setTimeout(()=>{try{resolve(synth(id,part,bpm))}catch(err){reject(err)}},0);
}
try{
 worker=new Worker(new URL('./worker.js',import.meta.url),{type:'module'});
 worker.onerror=fallback;
 worker.onmessage=({data:{key,pcm}})=>{pending.get(key)?.resolve(pcm);pending.delete(key)};
}catch{fallback()}
export function pcm(id,part,bpm){
 const key=[id,part,bpm].join('.');
 if(!cache.has(key)){
  const job=new Promise((resolve,reject)=>{
   const data={key,id,part,bpm};
   if(!worker)return local({...data,resolve,reject});
   pending.set(key,{...data,resolve,reject});worker.postMessage(data);
  });
  cache.set(key,job);
  job.then(()=>{if(cache.size>14)cache.delete(cache.keys().next().value)},()=>cache.delete(key));
 }
 return cache.get(key);
}
let ctx,master,origin=0,duration=0,live=[],revision=0;
export const position=()=>live.length?Math.max(0,ctx.currentTime-origin)/duration%1:0;
function retire(nodes,when){
 for(const {src,gain} of nodes){
  const g=gain.gain;
  g.cancelScheduledValues(when);g.setTargetAtTime(0,when,.008);src.stop(when+.055);
 }
}
export function stop(){
 revision++;
 if(ctx)retire(live,ctx.currentTime);
 live=[];
}
export function levels(volumes){
 live.forEach(({gain},i)=>gain.gain.setTargetAtTime(volumes[i],ctx.currentTime,.012));
}
export async function play(ids,bpm,getLevels,reset){
 const v=++revision;
 try{
  if(!ctx){
   ctx=new (window.AudioContext||window.webkitAudioContext)();
   master=ctx.createWaveShaper();
   master.curve=Float32Array.from({length:4097},(_,i)=>.88*Math.tanh((i/2048-1)*3));
   const trim=ctx.createGain();trim.gain.value=1/3;
   trim.connect(master);master.connect(ctx.destination);master=trim;
  }
  await ctx.resume();
  if(v!==revision)return;
  const waves=await Promise.all(ids.map((id,i)=>pcm(id,keys[i],bpm)));
  if(v!==revision)return;
  const buffers=waves.map(w=>{const b=ctx.createBuffer(1,w.length,rate);b.copyToChannel(w,0);return b});
  const t=ctx.currentTime+.026;
  const fraction=reset||!live.length?0:Math.max(0,t-origin)/duration%1;
  duration=buffers[0].duration;
  origin=t-fraction*duration;
  const volumes=getLevels();
  const next=buffers.map((buffer,i)=>{
   const src=ctx.createBufferSource(),gain=ctx.createGain();
   src.buffer=buffer;src.loop=true;src.connect(gain);gain.connect(master);
   gain.gain.value=0;gain.gain.setTargetAtTime(volumes[i],t,.008);
   src.onended=()=>{src.disconnect();gain.disconnect()};
   src.start(t,fraction*duration);return {src,gain};
  });
  retire(live,t);live=next;
 }catch(err){if(v===revision){stop();throw err}}
}
