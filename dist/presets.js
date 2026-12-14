// City refers to the scene represented by the track, not birthplace.
export const regions = {east:'East Coast', west:'West Coast', south:'South'};
export const parts = {drums:'Drums',bass:'Bass',music:'Melody'};
const entries = [
// id, region, artist, scene, reference, recording, sonic cues, demo tempo
 ['nas','east','Nas','Queens','N.Y. State of Mind','apple:662324539','A dry drum break, upright bass, and dark piano',85],
 ['doom','east','MF DOOM','Long Island','Doomsday','LMeluRz2wv4','Swing, warm soul chords, and record scratches',95],
 ['wu','east','Wu-Tang Clan','Staten Island','C.R.E.A.M.','PBwAxmrE194','Detuned keys and abrupt cuts',90],
 ['tribe','east','A Tribe Called Quest','Queens','Electric Relaxation','WHRnvjCkTsw','Jazz guitar and offbeat accents',98],
 ['mobb','east','Mobb Deep','Queens','Shook Ones, Pt. II','yoYZf-lBF_U','Metallic hi-hats and a low-pitched sampler sound',94],
 ['snoop','west','Snoop Dogg','Long Beach','Gin and Juice','2vUnw5hyinE','Bouncy funk and a gliding synth',94],
 ['cube','west','Ice Cube','Los Angeles','It Was a Good Day','Gb_-rZB2Foc','Clean guitar, soft snare, and rounded bass',82],
 ['dre','west','Dr. Dre','Compton','Still D.R.E.','Qeem6ZVr8Ic','Staccato chords on every eighth note',94],
 ['pac','west','2Pac','Bay Area','California Love','N0VdRLdg2ng','Brass, piano, and talkbox',92],
 ['kendrick','west','Kendrick Lamar','Compton','King Kunta','hRK7PVJFbS8','Gritty funk bass and the scrape of a washboard',107],
 ['future','south','Future','Atlanta','Mask Off','xvZqHgFz51I','Airy flute, sustained 808 bass, and hi-hat rolls',75],
 ['outkast','south','OutKast','Atlanta','Elevators (Me & You)','uqB_UVlhlPA','A sparse kick and echoing wooden percussion',85],
 ['ugk','south','UGK','Port Arthur','One Day','bu7L8vzuP74','A lyrical guitar line and a slow Texas groove',73],
 ['mafia','south','Three 6 Mafia','Memphis',"Ridin’ N’ Da Chevy",'ssVpXj9dOB4','A ringing snare and ominous strings',67],
 ['wayne','south','Lil Wayne','New Orleans','A Milli','jD5u_L5_EPM','Drum rolls, sub-bass, and chopped vocoder tones',76]
];
export const artists = entries.map(([id,zone,name,city,song,video,hint,bpm])=>({
 id,zone,name,city,song,hint,bpm,url:video.startsWith('apple:')?'https://music.apple.com/us/song/'+video.slice(6):'https://www.youtube.com/watch?v='+video
}));
export const basic = [
 {id:'east',name:'Boom bap',city:'New York',bpm:86,hint:'A dry snare on beats two and four, short bass notes, and chopped piano chords.'},
 {id:'west',name:'G-funk',city:'California',bpm:96,hint:'A steady clap, a lively funk bassline, and a high synth that glides between notes.'},
 {id:'south',name:'Trap',city:'Atlanta',bpm:72,hint:'Fast hi-hats with triplet rolls, deep 808 bass, and sparse bells.'}
].map(p=>({...p,zone:p.id}));
export const bank = Object.fromEntries([...basic,...artists].map(p=>[p.id,p]));
