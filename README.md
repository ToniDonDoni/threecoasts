# Three Coasts

[Open the mixer on GitHub Pages](https://tonidondoni.github.io/threecoasts/). The site updates automatically whenever changes reach `main`.

A browser-based hip-hop mixer. Press **Play** and combine drums, bass, and melody from 15 artist-inspired presets. Try a whole preset with its preview button, or swap a single part while the mix plays. The browser synthesizes every beat. Track titles link to the original recordings.

| Scene | Sounds to listen for | Featured artists |
| --- | --- | --- |
| East Coast | Boom bap, dry breaks, and chopped jazz or soul chords | Nas, MF DOOM, Wu-Tang Clan, A Tribe Called Quest, Mobb Deep |
| West Coast | G-funk basslines, steady claps, and gliding synth leads | Snoop Dogg, Ice Cube, Dr. Dre, 2Pac, Kendrick Lamar |
| South | Long 808s and rolling hi-hats alongside slower Atlanta and Texas grooves | Future, OutKast, UGK, Three 6 Mafia, Lil Wayne |

To run locally, start `python3 -m http.server 8000 --directory dist` and open [the mixer](http://localhost:8000). Run `node make.mjs` after changing the page template.
