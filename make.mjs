import {writeFileSync,mkdirSync} from 'node:fs';
import {regions} from './dist/presets.js';
for(const page of ['','mix',...Object.keys(regions)]){
 const active=page||'mix',name=regions[active]||'Mixer';
 const root=page?'../':'./';
 const path='dist/'+(page?page+'/':'');
 mkdirSync(path,{recursive:true});
 writeFileSync(path+'index.html',`<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="theme-color" content="#101010">
<title>${name} · Three Coasts</title>
<link rel="preload" href="${root}fonts/oswald.ttf" as="font" type="font/ttf" crossorigin>
<link rel="stylesheet" href="${root}style.css">
</head>
<body data-page="${active}">
<header><div class="wrap">
<a class="brand" href="${root}mix/"><svg width="38" height="38" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="19" fill="currentColor"/><g fill="none" stroke="#101010" stroke-width="2"><path d="M5 20A15 15 0 0 1 20 5M9 20A11 11 0 0 1 20 9M20 31A11 11 0 0 0 31 20M20 35A15 15 0 0 0 35 20"/><circle cx="20" cy="20" r="4" stroke-width="5"/></g></svg>Three Coasts</a>
<nav aria-label="Sections">${Object.entries({mix:'Mixer',...regions}).map(([id,name])=>`<a href="${root}${id}/" ${active===id?'aria-current="page"':''}>${name}</a>`).join('')}</nav>
</div></header>
<main class="wrap">
<div class="hero">
<div><h1>${regions[active]||'Build a <em>beat</em>'}</h1>
<p id="intro">Mix drums, bass, and melody from different artists. <br>Swap parts in sync as the beat plays.</p></div>
<img src="${root}boombox.webp" alt="" fetchpriority="high">
</div>
<section class="deck" aria-label="Mixer">
<div class="transport">
<button id="play" class="primary"></button>
<button id="shuffle" title="Shuffle" aria-label="Shuffle"></button>
<div class="tempo"><button aria-label="Decrease tempo" id="minus">−</button><label><input type="number" aria-label="Tempo in BPM" id="bpm" min="65" max="125" value="92" inputmode="numeric"> BPM</label><button aria-label="Increase tempo" id="plus">+</button></div>
<div class="clock"><div id="steps" aria-hidden="true"></div><span id="bar">1 / 4</span></div>
</div>
<div id="tracks"></div>
<div id="status" role="status"></div>
</section>
<section class="library"><div class="section-head"><h2>Artists <span id="count"></span></h2><div id="filters"></div></div>
<p class="tip">Press play next to an artist to hear their demo. Select a part to add it to your mix.</p><div id="artists"></div>
</section>
<footer>Cities indicate the scenes each track represents. The browser synthesizes the beats without vocals or samples from the original recordings. Select a track title to open the original.</footer>
</main>
<dialog aria-labelledby="title"><div class="dialog-head"><h2 id="title"></h2><button id="close" aria-label="Close"></button></div><div id="options"></div></dialog>
<script type="module" src="${root}mix/mix.js"></script>
</body>
</html>`);
}
