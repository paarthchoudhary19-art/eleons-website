import fs from 'node:fs';
import path from 'node:path';
const R = p => {
  if (!fs.existsSync(p)) { console.error(`Missing file: ${p}. Upload it to the root of your GitHub repository.`); process.exit(1); }
  try { return JSON.parse(fs.readFileSync(p, 'utf8')); } catch (e) { console.error(`${p} has a typo (often a missing comma, quote or bracket): ${e.message}`); process.exit(1); }
};
const site = R('site.json'), eleons = R('eleons.json'), codes = R('codes.json'), news = R('news.json');
const out = 'dist';
fs.rmSync(out, { recursive: true, force: true });
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const write = (p, c) => { const f = path.join(out, p); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, c); };
const urls = [];
const LABEL = { confirmed: 'Confirmed', unconfirmed: 'Unconfirmed', 'needs-testing': 'Needs testing' };
const badge = s => `<span class="badge ${s}">${LABEL[s] || esc(s)}</span>`;
const hasInvite = !site.discord.startsWith('REPLACE');
const nav = [['/eleondex/', 'Eleon Dex'], ['/starters/', 'Starters'], ['/codes/', 'Codes'], ['/news/', 'News']];
const join = (src, label = 'Join our Discord') => `<a class="btn" href="/join/?src=${src}">${label}</a>`;
const srcList = a => a?.length ? `<ul class="src">${a.map(s => `<li><a href="${esc(s.url)}" rel="noopener nofollow" target="_blank">${esc(s.label)}</a></li>`).join('')}</ul>` : '';
const art = e => e.image ? `<img src="${esc(e.image)}" alt="${esc(e.name)}" loading="lazy">` : `<div class="art" aria-hidden="true">${esc(e.name[0])}</div>`;

function page(url, title, desc, body, ld, noindex) {
  if (!noindex) urls.push(url);
  write(url + 'index.html', `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)}</title><meta name="description" content="${esc(desc)}"><link rel="canonical" href="${site.url}${url}">${noindex ? '<meta name="robots" content="noindex">' : ''}<meta name="theme-color" content="#0e1117"><link rel="stylesheet" href="/assets/style.css">${ld ? `<script type="application/ld+json">${JSON.stringify(ld)}</script>` : ''}</head><body><header class="top"><a class="brand" href="/">${esc(site.name)}</a><button class="menu" aria-expanded="false">Menu</button><nav>${nav.map(([h, t]) => `<a href="${h}">${t}</a>`).join('')}<a class="btn small" href="/join/?src=nav">Join Discord</a></nav></header><main>${body}</main><footer><p>${esc(site.name)} is an independent fan-made website. It is not affiliated with, endorsed by, or operated by Eleon Co or Roblox. Game names and artwork belong to their owners.</p><p><a href="/about/">About</a> · <a href="/join/?src=footer">Discord</a></p></footer><script src="/assets/site.js"></script></body></html>`);
}

const card = e => `<a class="card" href="/eleondex/${e.slug}/" data-name="${esc(e.name.toLowerCase())}">${art(e)}<h3>${esc(e.name)}</h3><p>${esc(e.rarity || '')}</p>${badge(e.status)}</a>`;

// Home
page('/', `${site.name} – Eleons Database, Codes & Guides (Fan-Made)`, 'Fan-made Eleons database for the Roblox creature-collecting game: Eleon Dex, starters, codes and news.', `
<section class="hero"><div><p class="eyebrow">Fan-made database · Roblox</p><h1>Every Eleon, verified as the game reveals it.</h1><p class="lead">${esc(site.tagline)} Every fact is labeled Confirmed, Unconfirmed or Needs testing, so you always know what to trust.</p><div class="row"><a class="btn" href="/eleondex/">Browse the Eleon Dex</a><a class="btn ghost" href="/starters/">Compare starters</a></div></div>
<aside class="panel"><p class="eyebrow">Release</p><h2>December 22, 2026</h2><p>Announced by the official Eleons account. Launch time not confirmed.</p><p><a href="/news/">Read the news</a></p></aside></section>
<section><h2>Starter Eleons</h2><div class="grid">${eleons.filter(e => e.rarity === 'Starter').map(card).join('')}</div></section>
<section><h2>Explore</h2><div class="grid tiles"><a class="tile" href="/eleondex/"><h3>Eleon Dex</h3><p>Search every Eleon we have verified.</p></a><a class="tile" href="/codes/"><h3>Codes</h3><p>Active and expired codes, checked often.</p></a><a class="tile" href="/news/"><h3>News</h3><p>Announcements with sources.</p></a></div></section>
<section><h2>Latest news</h2>${news.slice(0, 3).map(n => `<article class="item"><p class="meta">${n.date} ${badge(n.status)}</p><h3>${esc(n.title)}</h3><p>${esc(n.summary)}</p></article>`).join('')}</section>
<section class="discord"><div><h2>Want launch-day finds first?</h2><p>New codes, verified stats and discoveries land in our community Discord as soon as players find them. The website stays free and complete either way.</p></div>${join('home')}</section>`,
  { '@context': 'https://schema.org', '@type': 'WebSite', name: site.name, url: site.url });

// Dex
page('/eleondex/', `Eleon Dex – All Eleons | ${site.name}`, 'Searchable list of Eleons with verification status for every entry.', `<h1>Eleon Dex</h1><p class="lead">Only Eleons confirmed by official sources or tested in game are listed. More are added as they are verified.</p><input id="q" class="search" type="search" placeholder="Search Eleons..." aria-label="Search Eleons"><div class="grid" id="dex">${eleons.map(card).join('')}</div><p id="none" hidden>No Eleons match your search.</p>`);

// Creature pages
for (const e of eleons) {
  const none = 'Not confirmed yet';
  const rows = [['Types', e.types.length ? e.types.map(esc).join(' / ') : none + (e.typeNote ? ` (${esc(e.typeNote)})` : '')], ['Rarity', esc(e.rarity || none)],
    ['Stats', e.stats ? Object.entries(e.stats).map(([k, v]) => `${k.toUpperCase()} ${v}`).join(' · ') : none],
    ['Evolution', e.evolution ? esc(e.evolution) : none], ['Locations', e.locations.length ? e.locations.map(esc).join(', ') : none]];
  page(`/eleondex/${e.slug}/`, `${e.name} – Eleons Stats, Type & Evolution | ${site.name}`, `${e.name} in Eleons: ${e.description} Data status shown for each field.`, `
<p class="crumbs"><a href="/eleondex/">Eleon Dex</a> › ${esc(e.name)}</p><div class="profile">${art(e)}<div><h1>${esc(e.name)}</h1>${badge(e.status)}<p>${esc(e.description)}</p><p class="meta">${esc(e.statusNote || '')}</p></div></div>
<table class="data">${rows.map(([k, v]) => `<tr><th>${k}</th><td>${v}</td></tr>`).join('')}</table><h2>Sources</h2>${srcList(e.sources)}
<aside class="discord slim"><p>Found something about ${esc(e.name)}? Share it with the community.</p>${join('creature-' + e.slug, 'Discord')}</aside>`,
    { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Eleon Dex', item: `${site.url}/eleondex/` }, { '@type': 'ListItem', position: 2, name: e.name }] });
}

// Starters
const st = eleons.filter(e => e.rarity === 'Starter');
const cell = (e, f) => f(e);
const srow = (k, f) => `<tr><th>${k}</th>${st.map(e => `<td>${f(e)}</td>`).join('')}</tr>`;
page('/starters/', `Eleons Starters Compared: Vinuki, Scoraptor, Cascub | ${site.name}`, 'Compare the three Eleons starters. Only confirmed data is filled in.', `<h1>Starter comparison</h1><p class="lead">The three starters are confirmed. Types, stats and evolutions will be filled in once confirmed in game.</p><div class="scroll"><table class="data wide"><tr><th></th>${st.map(e => `<th><a href="/eleondex/${e.slug}/">${esc(e.name)}</a></th>`).join('')}</tr>${srow('Types', e => e.types.length ? e.types.map(esc).join(' / ') : 'Not confirmed')}${srow('Stats', e => e.stats ? Object.entries(e.stats).map(([k, v]) => `${k.toUpperCase()} ${v}`).join(' · ') : 'Not confirmed')}${srow('Evolution', e => e.evolution ? esc(e.evolution) : 'Not confirmed')}${srow('Status', e => badge(e.status))}</table></div>`);

// Codes
page('/codes/', `Eleons Codes (Roblox) – Active & Expired | ${site.name}`, 'Working and expired Eleons codes, checked often. Last updated date shown.', `<h1>Eleons codes</h1>${codes.length ? `<table class="data wide"><tr><th>Code</th><th>Reward</th><th>Status</th></tr>${codes.map(c => `<tr><td><code>${esc(c.code)}</code></td><td>${esc(c.reward)}</td><td>${esc(c.status)}</td></tr>`).join('')}</table>` : `<p class="lead">No codes are confirmed yet. We will list them here as soon as the game is out and codes are verified.</p>`}<aside class="discord slim"><p>Get a ping when a new code drops.</p>${join('codes', 'Join Discord')}</aside>`);

// News
page('/news/', `Eleons News & Updates | ${site.name}`, 'Eleons announcements and updates with sources.', `<h1>News</h1>${news.map(n => `<article class="item"><p class="meta">${n.date} ${badge(n.status)}</p><h2>${esc(n.title)}</h2><p>${esc(n.summary)}</p>${srcList(n.sources)}</article>`).join('')}`);

// About
page('/about/', `About ${site.name}`, 'About this independent fan-made Eleons website.', `<h1>About</h1><p>${esc(site.name)} is an independent fan-made project. It is not affiliated with, endorsed by, or operated by Eleon Co or Roblox. We label every fact as Confirmed, Unconfirmed or Needs testing and link our sources.</p>`);

// Join (not indexed)
page('/join/', `Join our Discord | ${site.name}`, 'Join the community Discord.', hasInvite ? `<h1>Taking you to Discord...</h1><p><a class="btn" href="${esc(site.discord)}">Open Discord</a></p><meta http-equiv="refresh" content="1;url=${esc(site.discord)}">` : `<h1>Discord link coming soon</h1><p>Set your invite in site.json.</p>`, null, true);

write('404.html', `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="/assets/style.css"><main><h1>Page not found</h1><p><a href="/">Back to home</a></p></main>`);
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.map(u => `<url><loc>${site.url}${u}</loc></url>`).join('')}</urlset>`);
write('robots.txt', `User-agent: *\nAllow: /\nDisallow: /join/\nSitemap: ${site.url}/sitemap.xml\n`);
for (const f of ['style.css', 'site.js']) {
  if (!fs.existsSync(f)) { console.error(`Missing file: ${f}. Upload it to the root of your GitHub repository.`); process.exit(1); }
  write('assets/' + f, fs.readFileSync(f));
}
console.log(`Built ${urls.length} pages into ${out}/`);
