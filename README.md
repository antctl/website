# antctl.com

The website of [antctl](https://github.com/antctl/antctl). Static files in `public/`, no build step; Cloudflare serves them
(`wrangler.jsonc`, `public/_headers`). `npx wrangler deploy` publishes; `www/` only sends
www.antctl.com to antctl.com.

- `public/stories.js`: the scenes the page plays: which recording, from which second to which, how fast, and the words.
- `public/data/`: the recordings, as what changed on screen. Made by `tools/frames.mjs` from
  raw recordings, which stay out of this repo.
- `public/term.js`, `player.js`: draw a recording as text, and play a scene.
- `pictures/`: the GIFs, videos and stills made from the same scenes, for the README and posts.

## Checking the site

`node tools/check.mjs [address]` looks at the page at three sizes and at what search engines and AI tools read. It needs
`playwright-core` in the folder you run it from; `CHROME` names the browser.

## Making a scene again

Work in an empty folder outside this repo with `npm i antctl playwright-core ffmpeg-static @xterm/headless @lydell/node-pty`.
Copy `tools/*.mjs`, `tools/*.sh` and `tools/scenes` into it and make a folder `casts`.

1. `bash <this repo>/tools/demo/setup.sh` makes the sandbox: a sample project in `C:\demo\tiny-shop` and an antctl folder of
   its own in `C:\demo\nest`, never yours.
2. `bash reset.sh` (and `bash persons.sh` for the scenes with named agents), then `node rec.mjs scenes/flow.mjs`, `takeover`, `skill` or `setup`.
   This runs real agents and uses a little of your plans.
3. `node frames.mjs casts/<name>.cast <this repo>/public/data/<name>.json 0 <last second>`
4. Set the seconds in `public/stories.js`, then `node <this repo>/tools/film.mjs flow|setup|stills <this repo>/pictures`.

Read a recording before publishing it: everything on screen is in the file.

Fonts: Dela Gothic One, Atkinson Hyperlegible Next and JetBrains Mono, all under the SIL Open Font License.
