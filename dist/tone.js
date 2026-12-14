// Broad tonal adjustments after measuring the preview mixes. Avoid chasing
// vocal formants. Coefficients in dB at 180, 370, 1000 and 3400 Hz, low-pass Hz.
const profiles={
 nas:[0,1,4,4,12000],doom:[0,-1,0,4,12500],wu:[-1,-3,-1,1,4100],
 tribe:[-2,-2,0,3,5250],mobb:[-2,-2,4,2,7900],snoop:[-1,0,0,4,14000],
 cube:[0,0,3,3,10800],dre:[-1,0,4,3,12000],pac:[-3,1,3,2,10100],
 kendrick:[-2,-3,0,5,14500],future:[-2,-2,-1,-2,6400],
 outkast:[1,-4,-1,-1,7600],ugk:[-1,2,1,-2,8900],mafia:[-3,-2,2,5,6900],
 wayne:[-3,1,-3,0,7600]
};
function biquad(y,b0,b1,b2,a0,a1,a2){
 let u=0,v=0;
 // Prime the filter from the tail for steady-state looping.
 for(let i=-1600;i<y.length;i++){
  const x=y[i<0?y.length+i:i],out=(b0*x+u)/a0;
  u=b1*x-a1*out+v;v=b2*x-a2*out;
  if(i>=0)y[i]=out;
 }
}
export function equalize(y,id,part,rate){
 const eq=profiles[id];if(!eq)return;
 [180,370,1000,3400].forEach((f,i)=>{
  if(!eq[i])return;
  const w=2*Math.PI*f/rate,c=-2*Math.cos(w),alpha=Math.sin(w)/2,A=10**(eq[i]/40);
  biquad(y,1+alpha*A,c,1-alpha*A,1+alpha/A,c,1-alpha/A);
 });
 const w=2*Math.PI*eq[4]/rate,c=Math.cos(w),a=Math.sin(w)/Math.SQRT2;
 biquad(y,(1-c)/2,1-c,(1-c)/2,1+a,-2*c,1-a);
 const level=({future:[.84,1.16,.77],wayne:[.96,1.12,.71],outkast:[.95,1.06,.8],tribe:[.92,1.12,.94],wu:[.96,1.06,.84],kendrick:[1,1.1,.9]})[id];
 const gain=level?.[['drums','bass','music'].indexOf(part)]??1;
 for(let i=0;i<y.length;i++)y[i]*=gain;
}
