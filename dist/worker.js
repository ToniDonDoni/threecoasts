import {synth} from './engine.js';
self.onmessage=({data:{key,id,part,bpm}})=>{
 const pcm=synth(id,part,bpm);
 self.postMessage({key,pcm},[pcm.buffer]);
};
