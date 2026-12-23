# antctl.com

The website of [antctl](https://github.com/antctl/antctl). Static files in `public/`, no build step; Cloudflare serves them
(`wrangler.jsonc`, `public/_headers`). `npx wrangler deploy` publishes; `www/` only sends
www.antctl.com to antctl.com.

- `public/stories.js`: the scenes the page plays: which recording, from which second to which, how fast, and the words.
- `public/data/`: the recordings, as what changed on screen. Made by `tools/frames.mjs` from
  raw recordings, which stay out of this repo.
- `public/term.js`, `player.js`: draw a recording as text, and play a scene.
- `pictures/`: the GIFs, videos and stills made from the same scenes, for the README and posts.

## Making a scene again

Work in an empty folder with `npm i antctl playwright-core ffmpeg-static @xterm/headless @lydell/node-pty`, and copy
`tools/*.mjs` and `tools/*.sh` into it. The scripts expect a sample project in `C:\demo\tiny-shop` and use a colony of
their own in `C:\demo\nest`, never yours.

1. `reset.sh` (and `persons.sh` for the second scene) sets the demo up; `node rec.mjs scenes/flow.mjs` records it. This
   runs real agents and uses a little of your plans.
2. `node frames.mjs casts/<name>.cast public/data/<name>.json 0 <last second>`
3. Set the seconds in `stories.js`, then `node tools/film.mjs flow|three|stills pictures` (`CHROME` names the browser).

Read a recording before publishing it: everything on screen is in the file.

Fonts: Dela Gothic One, Atkinson Hyperlegible Next and JetBrains Mono, all under the SIL Open Font License.
