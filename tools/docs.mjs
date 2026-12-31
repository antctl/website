// node tools/docs.mjs <the antctl repo> [tag] : makes public/docs/ from antctl's own docs, as they are at a release.
// Without a tag it takes the newest release in the repo. Corrections to a released version's docs go on the branch
// docs-<version> (made from its tag, docs only); when there is one, the pages come from it. Needs `marked` in the folder you run it from.
// It also makes public/works-with/ from tools/works-with.json, which is what `antctl create tool --list --json` prints.
// Never edit public/docs/ by hand: the text comes from docs/*.md in github.com/antctl/antctl.
import { execFileSync } from 'node:child_process'; import { createRequire } from 'node:module'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url';
const { marked } = await import(pathToFileURL(createRequire(path.join(process.cwd(), 'x.js')).resolve('marked')).href);
const [, , repo, asked] = process.argv; if (!repo) { console.log('which antctl repo?'); process.exit(1); }
const git = (...a) => execFileSync('git', ['-C', repo, ...a], { encoding: 'utf8' });
const tag = asked ?? git('tag', '--list', 'v*', '--sort=-v:refname').split('\n')[0].trim(), version = tag.replace(/^v/, '');
const fixed = `docs-${version}`, ref = git('branch', '--list', fixed).trim() ? fixed : tag;
const here = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'public'), out = path.join(here, 'docs'), site = 'https://antctl.com';
const source = `https://github.com/antctl/antctl/blob/${ref}/`;

// Order, the name in the list, the title and description for search results.
const pages = [
  ['getting-started', 'Getting started', 'Get started with antctl: install it and give the first job', 'Install antctl, check which coding agents are ready, open the UI and give your first job to Claude Code, Codex, Antigravity or OpenCode.', 'Install it, check your machine, give the first job and answer a question.'],
  ['flows', 'Flows', 'Flows in antctl: several coding agents on one request', 'A flow gives each step of a job to an agent or a command, checks the result and asks you when a decision is needed. How to start, follow and schedule one.', 'Several steps for one request, each done by the agent you chose, with checks between them.'],
  ['flow-scripts', 'Flows written as a script', 'Flow scripts in antctl: coding agents, steps decided on the way', 'When the steps only become clear during the work, a flow can be a short script: agents side by side, ready parts, and a plan that can change while it runs.', 'For work whose steps only become clear on the way: several agents at once, in any order.'],
  ['commands', 'Commands', 'antctl commands: every command for running coding agents', 'Every antctl command and what it does: give work to coding agents, look at runs, make agents, set limits, and run flows.', 'Every command and what it does.'],
  ['setups', 'Ready setups', 'Ready setups in antctl: flows and agents you can use as they are', 'The flows and agents that come with antctl: when each one fits, what it needs, which models it asks for, and the command that sets it up.', 'Ready flows and agents, when each fits, and what it needs.'],
  ['your-own-setup', 'Your own setup', 'Your skills and tools in every agent - antctl', 'Agents that antctl starts use the skills, tool servers and plug-ins you already have in your coding agents. How to see them, and how to give less.'],
  ['what-an-agent-can-use', 'What an agent can use', 'Give a coding agent a browser, logins and keys - antctl', 'Give an agent a browser, a website you are logged in to, a key, web search or a memory. They stay with the agent when you move it to another agent tool.', 'A browser, logins, keys, web search and a memory, for the agents you choose.'],
  ['the-ui', 'The UI','The antctl UI: every coding agent in one tree', 'How to read the antctl terminal UI: sessions, agents, tasks and flow runs in one tree, what each icon means, and all the keys.', 'What the tree shows, what the icons mean, and the keys.'],
  ['guides/set-up-from-your-past-work', 'Flows from your past work', 'Get coding agent flows that fit how you already work - antctl', 'antctl reads your past Claude Code, Codex and OpenCode sessions in a project and suggests flows and agents for the work you repeat.', 'antctl reads how you worked before and suggests flows that fit.'],
  ['guides/review-with-another-model', 'Another model reviews it', 'Have Gemini or GPT review what Claude Code wrote - antctl', 'Claude writes, your tests run, Gemini reviews, and a failed review goes back to Claude. A flow to copy, a real run, and what it costs.', 'Claude writes, Gemini reviews, and a failed review goes back.'],
  ['guides/codex-and-gemini-from-claude-code', 'Codex and Gemini from Claude Code', 'Use Codex and Gemini from Claude Code - antctl', 'Stay in your Claude Code session and let it hand work to Codex and Gemini on the plans you already have. What to say, and what a real run brought back.', 'Stay in one session and let it hand work to the others.'],
  ['guides/parallel-agents', 'Several agents at once', 'Run parallel coding agents with git worktrees - antctl', 'Give Claude, GPT and Gemini jobs in the same project at the same time, each in its own git worktree, then look at the results and merge them.', 'Each agent in its own copy of the project, merged when you say so.'],
  ['guides/reusable-agents', 'A reusable agent', 'Reusable coding agents with rules and limits - antctl', 'Make a reviewer or a tester once, with its own model, rules, tools and limits, and give it work by name. With a real review it wrote.', 'A reviewer or tester with its own model, rules and limits.'],
  ['guides/nightly-agent', 'An agent every night', 'Schedule a coding agent to run every night - antctl', 'A flow that runs your tests at night and leaves a short note for the morning. The file to copy, how to turn it on, and what must be running.', 'Runs your tests at night and leaves a note for the morning.'],
  ['guides/spare-quota', 'Cheap models and spare quota', 'Use cheap models and the AI quota you do not use up - antctl', 'Send small jobs to small models, and let jobs that can wait run when one of your AI plans has quota to spare, before it expires unused.', 'Small jobs on small models, and jobs that wait for spare quota.'],
  ['guides/set-up-your-tools', 'Set up all four tools', 'Set up Claude Code, Codex, Antigravity and OpenCode - antctl', 'Get all four coding agents ready for antctl on the plans you have: log in, check that they work, and what is special about each on Windows.', 'Log in, check that they work, and what is special about each.'],
  ['guides/add-your-own-agent-tool', 'Add your own agent tool', 'Add your own coding agent CLI to antctl', 'Use any coding agent with a command line in antctl: write a small adapter, check it step by step, and run it in a flow with your other agents.', 'Any tool with a command line, from nothing to a flow.'],
];
const known = new Set(pages.map(([s]) => s)), isGuide = ([s]) => s.startsWith('guides/');
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const plain = (s) => s.replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
const slug = (s) => plain(s).toLowerCase().replace(/[^\p{L}\p{N}\s_-]/gu, '').trim().replace(/\s/g, '-');
/** A link in the docs: to another doc it becomes a page here, to anything else in the repo the file on GitHub. */
const link = (href, from, md = false) => {
  if (/^(https?:|mailto:|#)/.test(href)) return href;
  const [file, hash] = href.split('#'), full = path.posix.join('docs', path.posix.dirname(from), file), name = full.replace(/^docs\//, '').replace(/\.md$/, '');
  if (known.has(name)) return `${md ? site : ''}/docs/${name}${md ? '.md' : '/'}${hash && !md ? '#' + hash : ''}`;
  return source + full + (hash ? '#' + hash : '');
};
const symbol = /<symbol id="head"[\s\S]*?<\/symbol>/.exec(fs.readFileSync(path.join(here, 'index.html'), 'utf8'))[0];

function read(name) {
  const md = git('show', `${ref}:docs/${name}.md`), heads = [], used = new Map();
  const r = new marked.Renderer();
  r.heading = function ({ tokens, depth }) {
    const html = this.parser.parseInline(tokens); if (depth === 1) return `<h1>${html}</h1>\n`;
    let id = slug(html); const n = used.get(id) ?? 0; used.set(id, n + 1); if (n) id += '-' + n;
    if (depth === 2) heads.push([id, html]);
    return `<h${depth} id="${id}"><a href="#${id}">${html}</a></h${depth}>\n`;
  };
  r.link = function ({ href, tokens }) { return `<a href="${esc(link(href, name))}">${this.parser.parseInline(tokens)}</a>`; };
  r.code = ({ text, lang }) => `<div class="code"><pre tabindex="0"><code>${esc(text).split('\n').map((l) => (/^(sh|toml|powershell)$/.test(lang ?? '') ? l.replace(/(^|\s{2,})(#.*)$/, '$1<i>$2</i>') : l)).join('\n')}</code></pre>${lang === 'sh' && !text.includes('\n') ? '<button class="copy" type="button">Copy</button>' : lang === 'toml' && text.includes('\n') ? '<button class="copy corner" type="button">Copy</button>' : ''}</div>\n`;
  r.codespan = ({ text }) => `<code${text.length > 45 ? ' class="long"' : ''}>${esc(text)}</code>`;
  const table = r.table; r.table = function (t) { return `<div class="table" tabindex="0">${table.call(this, t)}</div>`; };
  return { md, heads, html: marked.parse(md, { renderer: r }).replaceAll(`src="${site}/`, `src="/`), date: git('log', '-1', '--format=%cs', ref, '--', `docs/${name}.md`).trim() };
}
const menu = (side) => `<details class="here menu"><summary>All docs and guides</summary>${side}</details>\n`;
// Links that leave antctl.com open in a new tab, and say so to screen readers.
const away = (html) => html.replace(/<a href="https?:\/\/(?!antctl\.com)[^"]+"/g, (m) => m + ' target="_blank" rel="noopener" aria-describedby="newtab"');
const frame = ({ at, title, about, body, side, data, md }) => away(`<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(about)}">
<link rel="canonical" href="${site}${at}">${md ? `\n<link rel="alternate" type="text/markdown" href="${md}">` : ''}
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(about)}">
<meta property="og:image" content="${site}/assets/card.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="The antctl UI: one request as a flow of five steps, done by Claude, GPT and Gemini">
<meta property="og:site_name" content="antctl">
<meta property="og:url" content="${site}${at}">
<meta property="og:type" content="article">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#15a36d">
<link rel="icon" href="/favicon.ico" sizes="48x48">
<link rel="icon" href="/assets/icon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/assets/touch.png">
<link rel="stylesheet" href="/docs/docs.css">
<script type="application/ld+json">
${JSON.stringify({ '@context': 'https://schema.org', '@graph': data })}
</script>
</head>
<body>
<span id="newtab" hidden>opens in a new tab</span>
<svg width="0" height="0" style="position:absolute" aria-hidden="true">${symbol}</svg>
<a class="skip" href="#text">Skip to the text</a>
<header><nav aria-label="Main"><a class="brand" href="/"><svg aria-hidden="true"><use href="#head"/></svg>antctl</a><a href="/docs/" aria-current="true">Docs</a><a href="https://www.npmjs.com/package/antctl">npm</a><a href="https://github.com/antctl/antctl">GitHub</a></nav></header>
<div class="page">
<nav class="side" aria-label="Docs">${side}</nav>
<main id="text">
${menu(side)}${body}
</main>
</div>
<script src="/docs/docs.js"></script>
</body>
</html>
`);
const part = (name, heads, some) => `<ul>${some.map(([s, n]) => `<li><a href="/docs/${s}/"${s === name ? ' aria-current="page"' : ''}>${n}</a>${s === name && heads.length ? `<ul>${heads.map(([id, h]) => `<li><a href="#${id}">${h}</a></li>`).join('')}</ul>` : ''}</li>`).join('')}</ul>`;
const list = (name, heads = []) => `${part(name, heads, pages.filter((p) => !isGuide(p)))}<p>Guides</p>${part(name, heads, pages.filter(isGuide))}`;
const cards = (some) => `<ul class="cards">${some.map(([s, n, , , short]) => `<li><a href="/docs/${s}/"><b>${n}</b>${short}</a></li>`).join('')}</ul>`;
const crumbs = (...c) => ({ '@type': 'BreadcrumbList', itemListElement: [['antctl', '/'], ['Docs', '/docs/'], ...c].map(([name, at], i) => ({ '@type': 'ListItem', position: i + 1, name, item: site + at })) });
const about = { '@id': site + '/#antctl' }, save = (f, s) => { fs.mkdirSync(path.dirname(path.join(out, f)), { recursive: true }); fs.writeFileSync(path.join(out, f), s); };

const map = [];
pages.forEach(([name, label, title, words]) => {
  const { md, heads, html, date } = read(name), at = `/docs/${name}/`;
  const foot = `<footer><p>For antctl ${version}. <a href="/docs/${name}.md">This page as Markdown</a>. <a href="${source}docs/${name}.md">On GitHub</a>. Something wrong? <a href="https://github.com/antctl/antctl/issues">Tell us</a>.</p></footer>`;
  save(`${name}/index.html`, frame({ at, title, about: words, md: `/docs/${name}.md`, side: list(name, heads), body: (heads.length > 2 ? html.replace('</h1>\n', `</h1>\n<details class="here"><summary>On this page</summary><ul>${heads.map(([id, h]) => `<li><a href="#${id}">${h}</a></li>`).join('')}</ul></details>\n`) : html) + foot, data: [{ '@type': 'TechArticle', headline: title, description: words, url: site + at, dateModified: date, about, author: { '@type': 'Organization', name: 'antctl', url: site + '/' }, isPartOf: { '@id': site + '/#site' } }, crumbs([label, at])] }));
  save(`${name}.md`, md.replace(/\]\(([^)\s]+)\)/g, (_, h) => `](${h.startsWith('#') ? h : link(h, name, true)})`).trimEnd() + `\n\n---\n\nFor antctl ${version}. This page: ${site}${at}\n`);
  map.push([at, date]);
});
save('index.html', frame({
  at: '/docs/', title: 'antctl docs: run coding agents as one team', about: 'The docs of antctl, the command-line tool that runs Claude Code, Codex, Antigravity and OpenCode together: getting started, flows, commands and the UI.', side: list(''),
  body: `<h1>antctl docs</h1>\n<p>antctl is a free, open-source command-line tool that runs Claude Code, Codex, Antigravity and OpenCode together on your own machine, on the plans you already have.</p>\n<div class="code"><pre tabindex="0"><code>npm i -g antctl</code></pre><button class="copy" type="button">Copy</button></div>\n${cards(pages.filter((p) => !isGuide(p)))}\n<h2 id="guides">Guides</h2>\n<p>One job each, with commands to copy and what came back in a real run.</p>\n${cards(pages.filter(isGuide))}\n<footer><p>For antctl ${version}. Something wrong or missing? <a href="https://github.com/antctl/antctl/issues">Tell us</a>.</p></footer>`,
  data: [{ '@type': 'CollectionPage', name: 'antctl docs', url: site + '/docs/', about, isPartOf: { '@id': site + '/#site' } }, crumbs()].map((d, i) => (i ? { ...d, itemListElement: d.itemListElement.slice(0, 2) } : d)),
}));
// Works with: the tools antctl runs, from the app's own list, so it can't name one that has no adapter.
const tools = JSON.parse(fs.readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), 'works-with.json'), 'utf8')), added = 'guides/add-your-own-agent-tool', readOn = tools.ready.map((t) => t.read).sort().at(-1);
const works = `# Works with

antctl runs coding agents that have a command line. Four are built in. For nine more there is a ready adapter, and any other tool can be added.

## Built in

${tools.builtIn.map((t) => `- ${t.label}`).join('\n')}

Install one and log in to it. \`antctl doctor --verbose\` then says which models are ready.

## Ready adapters

These are filled in from each tool's official docs. **We haven't run these tools ourselves**, so check yours before you give it work.

| Tool | Create it | Made for version | From |
|---|---|---|---|
${tools.ready.map((t) => `| ${t.label} | \`antctl create tool ${t.name}\` | ${t.version} | [its docs](${t.docs}), read ${t.read} |`).join('\n')}

Two commands make one yours, here for ${tools.ready[0].label}:

\`\`\`sh
antctl create tool ${tools.ready[0].name}
antctl check --tool ${tools.ready[0].name}
\`\`\`

The first writes the adapter to your own antctl folder. The second runs the tool step by step and says what works and what to fix. If something doesn't fit your version, you or your agent can change it: it is one small file.

Did it work, or did you have to fix it? [Tell us, or send us the fix](https://github.com/antctl/antctl/issues/new?template=adapter.yml), so the next person has it easier.

Whether your plan may be used through another program is up to each tool's terms.

## Known, without a ready adapter

The docs of these tools leave out something antctl needs. \`antctl create tool <name>\` gives you an adapter to fill in.

| Tool | Name | What is missing |
|---|---|---|
${tools.withoutAdapter.map((t) => `| [${t.label}](${t.docs}) | \`${t.name}\` | ${t.why} |`).join('\n')}

## Any other tool

A tool works with antctl when its command line takes a prompt, does the work and ends. [Add your own agent tool](/docs/${added}/) goes from nothing to a flow, and an agent can follow it for you.
`;
if (tools.ready.length !== 9) throw new Error('the words say nine ready adapters, the list has ' + tools.ready.length);
const worksTitle = 'Works with: the coding agents antctl can run', worksAbout = 'Claude Code, Codex, Antigravity and OpenCode are built in. Copilot, Droid, Kimi, Pi, Vibe, Qwen Code, Grok, Goose and Gemini CLI have a ready adapter.';
{
  const heads = [], r = new marked.Renderer();
  r.heading = function ({ tokens, depth }) { const html = this.parser.parseInline(tokens), id = slug(html); if (depth === 1) return `<h1>${html}</h1>\n`; heads.push([id, html]); return `<h${depth} id="${id}"><a href="#${id}">${html}</a></h${depth}>\n`; };
  r.code = ({ text }) => `<div class="code"><pre tabindex="0"><code>${esc(text)}</code></pre></div>\n`;
  const table = r.table; r.table = function (t) { return `<div class="table" tabindex="0">${table.call(this, t)}</div>`; };
  const body = marked.parse(works, { renderer: r }) + '<footer><p>All names belong to their owners, who have no part in antctl. <a href="/works-with.md">This page as Markdown</a>.</p></footer>';
  fs.mkdirSync(path.join(here, 'works-with'), { recursive: true });
  fs.writeFileSync(path.join(here, 'works-with/index.html'), frame({ at: '/works-with/', title: worksTitle, about: worksAbout, md: '/works-with.md', side: list(''), body, data: [{ '@type': 'WebPage', name: worksTitle, description: worksAbout, url: site + '/works-with/', dateModified: readOn, about, isPartOf: { '@id': site + '/#site' } }, { '@type': 'BreadcrumbList', itemListElement: [['antctl', '/'], ['Works with', '/works-with/']].map(([name, at], i) => ({ '@type': 'ListItem', position: i + 1, name, item: site + at })) }] }));
  fs.writeFileSync(path.join(here, 'works-with.md'), works.replace(`/docs/${added}/`, `${site}/docs/${added}.md`) + `\n---\n\nThis page: ${site}/works-with/\n`);
}
const old = fs.readFileSync(path.join(here, 'sitemap.xml'), 'utf8'), home = /<loc>https:\/\/antctl\.com\/<\/loc><lastmod>(.*?)</.exec(old)[1], newest = map.map(([, d]) => d).sort().at(-1);
fs.writeFileSync(path.join(here, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${[['/', home], ['/works-with/', readOn], ['/docs/', newest], ...map].map(([a, d]) => `<url><loc>${site}${a}</loc><lastmod>${d}</lastmod></url>`).join('\n')}\n</urlset>\n`);
// Without the last slash the same page answers with a lasting redirect, not Cloudflare's temporary one.
fs.writeFileSync(path.join(here, '_redirects'), ['/works-with', '/docs', ...map.map(([a]) => a.slice(0, -1))].map((a) => `${a} ${a}/ 301`).join('\n') + '\n');
console.log(`${pages.length} docs of antctl ${version}, from ${ref}`);
