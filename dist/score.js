// Four bars, 16 steps per bar. Swung offsets in sixteenths, backbeat delay in ms.
// Kick A/B, hat articulation, snare, kick tuning, swing, pocket, open hat.
export const kits={
 east:[[0,7,10,14],[0,6,10,15],'dust','break',54,.19,14,14],
 nas:[[0,3,8,10],[0,3,7,10,15],'skip','tight',55,.14,9,10],
 doom:[[0,5,10,14],[0,7,10,13],'loose','break',50,.28,24,6],
 wu:[[0,6,9],[0,6,10,14],'skip','room',57,.09,6,14],
 tribe:[[0,3,6,10,13],[0,5,8,11,14],'jazz','rim',60,.21,19,10],
 mobb:[[0,7,10],[0,6,9,11],'tick','break',49,.08,12,15],
 west:[[0,6,8,11],[0,6,10,14],'even','clap',53,.05,10,6],
 snoop:[[0,5,8,11,14],[0,6,10,15],'bounce','clap',52,.12,21,14],
 cube:[[0,7,8,13],[0,6,8,14],'loose','soft',50,.14,26,6],
 dre:[[0,2,6,10],[0,2,6,11,14],'even','crack',59,0,0,14],
 pac:[[0,6,8,14],[0,3,6,8,11],'bounce','wide',57,.05,5,6],
 kendrick:[[0,4,6,8,12],[0,4,6,8,12],'wash','rim',52,0,6,-1],
 south:[[0,6,11],[0,3,10,14],'roll','clap',55,0,6,10],
 future:[[0,6,11],[0,7,10,15],'trip','snap',51,0,5,6],
 outkast:[[0,10],[0,7,11],'air','soft',49,.06,12,-1],
 ugk:[[0,6,10,15],[0,5,8,13],'slow','wide',47,.19,25,10],
 mafia:[[0,3,6,9,14],[0,5,8,11,14],'rush','metal',57,.02,0,14],
 wayne:[[0,3,10],[0,3,9,14],'bare','crack',58,.02,3,-1]
};
// Scale degrees relative to F minor. Diatonic transposition keeps all 5,832
// combinations on the same Fm / Fm / Db / Eb cycle, including release tails.
const scale=[0,2,3,5,7,8,10];
export function pitch(degree,bar,base){
 const n=degree+[0,0,-2,-1][bar];
 return base+12*Math.floor(n/7)+scale[(n+70)%7];
}
// [timbre, [step, degree, gate, optional glide from degree] ...]
export const lows={
 east:['pluck',[0,0,3],[6,0,2],[9,2,2],[13,-1,2]],
 nas:['upright',[0,0,2.9],[3,2,2.6],[7,0,1.8],[10,4,4.1]],
 doom:['round',[0,0,3.8],[5,2,2.7],[9,3,2.4],[14,4,1.6]],
 wu:['thud',[0,0,5.5],[6,0,1.3],[9,4,2.8],[14,2,1.5]],
 tribe:['jazz',[0,0,1.8],[3,4,2],[6,7,2],[9,6,2],[12,4,1.3],[14,2,1.75]],
 mobb:['dust',[0,0,6],[7,0,2.2],[10,0,5]],
 west:['rubber',[0,0,3],[4,7,.9],[6,4,2],[8,2,2],[10,3,2],[13,4,2.5,2]],
 snoop:['rubber',[0,0,2.6],[3,7,.9],[5,4,2.2,2],[8,0,1.45],[10,2,1.4],[12,3,1.8],[14,4,1.8,7]],
 cube:['round',[0,0,5.5],[6,2,1.65],[9,4,3.6],[13,3,2.7]],
 dre:['solid',[0,0,5],[6,0,1.6],[10,4,3],[14,0,1]],
 pac:['slap',[0,0,2.7],[4,0,1],[6,7,1.4],[8,4,3],[12,2,1],[14,4,1.8]],
 kendrick:['fuzz',[0,0,1.6],[2,0,.9],[4,7,1.5,4],[6,4,1.5],[8,0,2.8],[11,2,.8],[12,3,1.5],[14,2,1.7]],
 south:['sub',[0,0,6],[6,4,4,0],[11,0,5,7]],
 future:['glide',[0,0,5.8],[6,0,4.9],[11,2,3.5,0],[14.5,7,1.5,2]],
 outkast:['velvet',[0,0,4.3],[7,4,2.3],[12,2,2.5,4]],
 ugk:['finger',[0,0,4.5],[5,4,2.4],[8,7,1.8,4],[10,2,2.8],[13,4,2.9]],
 mafia:['drive',[0,0,3],[3,0,2.5],[6,0,3],[9,4,4.6],[14,0,2,7]],
 wayne:['boom',[0,0,2.65],[3,0,5.2],[10,0,4.3]]
};
// Each instrument has its own arrangement. Time and duration in 16th notes.
export function top(id,b,n){
 const odd=b%2, end=b===3;
 const chord=(v,t,notes,d,a=.62,strum=.045)=>notes.forEach((k,i)=>n(v,t+i*strum,k,d-i*strum,a/Math.sqrt(notes.length)));
 const line=(v,notes)=>notes.forEach(([t,k,d,a=.66,from])=>n(v,t,k,d,a,from));
 switch(id){
 case 'east':
  for(const t of [0,3,10,13])chord('honky',t,[0,2,4,6],t===0?2.6:1.45);
  break;
 case 'nas':
  line('dark',[[0,0,2.5],[3,2,1.25],[7,0,.95],[10,4,odd?1.1:2.6],[odd?13:14,odd?-1:2,1.2,.42]]);
  chord('tape',0,[2,6],7,.19);chord('tape',8,[2,4],7.8,.16);
  n('dark',0,7,1.5,.24); n('dark',10,6,1.2,.25);break;
 case 'doom':
  chord('ep',0,[0,4,6,8,9],3.8,.87,.08);
  chord('ep',5,[2,4,6,8],2,.58);
  chord('ep',9,[0,2,4,6,11],odd?2.8:4.6,.84);
  line('vibes',[[1,11,2,.23],[6,9,1.6,.25],[9,odd?8:6,2,.28]]);
  if(odd){n('cut',13,3,1.15,.26);n('cut',14.5,4,.78,.19)}break;
 case 'wu':
  line('honky',odd?[[0,11,2],[2,9,1.3],[4,7,2],[7,6,1.6],[10,4,end?1:3.6]]:[[0,4,2.8],[3,6,1],[4,7,3],[8,9,1.8],[10,11,2.7],[14,9,1.7]]);
  chord('pad',0,[0,2,4],end?9:14,.31);break;
 case 'tribe': {
  const grids=[[0,6,12],[2,8],[0,4,10],[0,6,13]];
  grids[b].forEach((t,i)=>chord('jazz',t,[[2,6,8,11],[0,4,6,9],[2,4,7,8]][(i+b)%3],i===0?3.8:2.5,.78,.064));
  break}
 case 'mobb':
  line('tape',[[0,0,6.6],[7,-1,2.7],[10,2,5.9]]);
  n('rise',odd?8:11,11,odd?7.8:4.7,.33);
  n('pad',0,4,15,.18);break;
 case 'west':case 'snoop':
  line('whistle',id==='west'?[[0,14,4,.52,11],[6,16,3,.47,14],[10,13,2.6,.45,11],[14,11,2,.4,13]]:
    odd?[[1,16,2.8,.48,14],[4,14,4,.52,16],[10,11,3.2,.48,13],[14,9,1.6,.42,11]]:
    [[0,11,3.75,.48,9],[5,14,4.6,.53,11],[10,13,1.8,.4,14],[12,11,2.7,.45,13]]);
  for(const t of [2,6,10,14])chord('ep',t,[2,4,6],1.22,.39);
  break;
 case 'cube':
  for(const t of [0,8]){
   chord('clean',t,[0,4,6,9],6,.68,.29);
   line('clean',[[t+3,odd?8:11,2.4,.38],[t+5,9,2,.41],[t+6.5,6,1.45,.3]]);
  }break;
 case 'dre':
  for(let i=0;i<8;i++)chord('piano',i*2,i<5?[4,7,9]:[2,6,8],i%2?1:1.32,i%2?.55:.72,.033);
  n('pad',0,odd?11:9,15.9,.21);break;
 case 'pac':
  for(const t of [0,6,8,11]){
   chord('piano',t,[0,2,4,7],1.6,.63);
   if(t!==11)chord('horn',t,[4,7],1.36,.46);
  }
  if(odd) [4,6,7].forEach((k,i)=>n('horn',14+i*2/3,k,.56,.49));
  else line('talk',[[2,7,2,.45,6],[4,9,1.6,.44,7],[12,6,3.7,.51,4]]);
  break;
 case 'kendrick':
  [2,6,10,14].forEach((t,i)=>chord('mute',t,[4,6,9],.82,i===1?.63:.48));
  if(odd)line('wah',[[7,7,.9],[8,9,1.2],[10,7,2.6,.5,9],[13,4,1.4]]);
  else n('wah',0,4,2.25,.54);break;
 case 'south':line('bell',[[0,14,6],[7,11,3,.52],[12,odd?9:13,4,.46]]);break;
 case 'future':
  line('flute',odd?[[0,14,3.6,.55,13],[4,13,1.75,.44],[6,11,6,.6],[13,9,2,.45]]:[[0,11,5,.6],[5.5,13,.5,.35],[6,14,3.75,.55],[10,16,1.75,.4],[12,14,3,.55]]);
  chord('pad',0,[2,4,7],14,.21);break;
 case 'outkast':
  for(const t of [0,5,11])n('wood',t,t?11:7,1,.67);
  chord('pad',0,[0,4,8],5.2,.21);if(odd)n('vibes',9,9,5,.35);break;
 case 'ugk':
  chord('organ',0,[0,4,6,9],7.7,.42);chord('organ',8,[2,4,7],7,.36);
  line('slide',[[0,7,4,.61,6],[5,9,2,.43],[7,11,5,.57,9],[13,odd?7:9,2.9,.48,11]]);
  break;
 case 'mafia':
  for(const t of [0,8]){chord('strings',t,[0,4,8],6.8,.64);n('bell',t+3,odd?9:8,3.5,.32);n('bell',t+6,7,2,.29)}
  break;
 case 'wayne':
  for(let i=0;i<4;i++)line('voice',[[i*4,0,1.05,.47],[i*4+1.38,4,.72,.59],[i*4+2.18,2,1.19,.52]]);
 }
}
