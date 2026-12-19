import fs from 'node:fs';
import path from 'node:path';

const root = 'dist';
const names = [
  'Pyrurnace','Heirite','Bastolith','Lurmaw','Pyraglyph','Ninark','Rhiron',
  'Morlidae','Mormancy','Moreanie','Morterra','Nautitan','Morswept','Arraknit',
  'Narcloak','Discorch','Heirysalis','Marchess','Chirrook','Squalleer','Yawnito',
  'Spoilurk','Cerberio','Quibble','Nymantid','Nocturkle','Valuchar','Growlet',
  'Toxplash','Faellion','Minarch','Dark Argarfio','Moakanter','Serpalisk',
  'Abyssnaw','Glassora (Offensive)','Marimoth','Sephrodite','Admerrull',
  'Clustarch','Valograr','Quinferno','Pinnux','Palmoko','Crustore','Shinark',
  'Larrona','Celebreel','Morjester','Puppetear','Cloral'
];
const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g);
const esc = s => s.replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const known = new Set(['vinuki','scoraptor','cascub','rootitan','squipup','lilibud','timpel','freever','morfur','jestigator','syrinfly','igniram','lunalis','victrious','ropyrus','aqu ietus'.replace(' ','')]);
const entries = names.filter(n => !known.has(slug(n)));

const cards = entries.map(n => {
  const s = slug(n);
  return `<a class="card" href="/eleondex/${s}/" data-name="${esc(n.toLowerCase())}"><div class="art" aria-hidden="true">?</div><h3>${esc(n)}</h3><p>Details not verified</p><span class="badge unconfirmed">Unverified</span></a>`;
}).join('');

const dexPath = path.join(root, 'eleondex', 'index.html');
if (fs.existsSync(dexPath)) {
  let html = fs.readFileSync(dexPath, 'utf8');
  if (!html.includes('community-revealed-eleons')) {
    const section = `<section id="community-revealed-eleons"><h2>More revealed Eleons</h2><p class="lead">Names reported in the community Pedia. Artwork, numbers, types and gameplay details are not independently verified yet.</p><div class="grid">${cards}</div></section>`;
    html = html.replace('</main>', section + '</main>');
    fs.writeFileSync(dexPath, html);
  }
}

for (const n of entries) {
  const s = slug(n);
  const dir = path.join(root, 'eleondex', s);
  const file = path.join(dir, 'index.html');
  if (fs.existsSync(file)) continue;
  fs.mkdirSync(dir, {recursive:true});
  fs.writeFileSync(file, `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(n)} – Eleon Dex</title><meta name="description" content="${esc(n)} is a community-reported Eleon. Details are not verified yet."><link rel="stylesheet" href="/assets/style.css"></head><body><header class="top"><a class="brand" href="/">ELEONS</a><nav><a href="/eleondex/">Eleon Dex</a></nav></header><main><p class="crumbs"><a href="/eleondex/">Eleon Dex</a> › ${esc(n)}</p><div class="profile"><div class="art" style="max-width:150px;aspect-ratio:1;display:grid;place-items:center">?</div><div><h1>${esc(n)}</h1><span class="badge unconfirmed">Unverified</span><p>This name appears in a community Eleon Pedia list. We have not independently confirmed its in-game existence or details.</p></div></div><table class="data"><tr><th>Number</th><td>Unknown</td></tr><tr><th>Type</th><td>Not confirmed</td></tr><tr><th>Rarity</th><td>Not confirmed</td></tr><tr><th>Stats</th><td>Not confirmed</td></tr><tr><th>Evolution</th><td>Not confirmed</td></tr><tr><th>Location</th><td>Not confirmed</td></tr></table><p><a class="btn ghost" href="/eleondex/">Back to Eleon Dex</a></p></main><footer><p>Independent fan-made database. Details are added only when verified.</p></footer></body></html>`);
}

for (const name of ['morswirl','morsplit']) {
  const file = path.join(root, 'eleondex', name, 'index.html');
  if (!fs.existsSync(file)) continue;
  let html = fs.readFileSync(file, 'utf8');
  html = html.replace(/<img\b[^>]*(?:morswirl|morsplit)[^>]*>/gi, '');
  html = html.replace(/<img\b[^>]*>/gi, tag => /alt=["'][^"']*["']/.test(tag) ? tag : tag);
  if (!html.includes('artwork-pending-note')) {
    html = html.replace(/(<h1[^>]*>)/i, '<div class="artwork-pending-note">Artwork not available yet</div>$1');
  }
  fs.writeFileSync(file, html);
}

const css = path.join(root, 'assets', 'style.css');
if (fs.existsSync(css)) {
  fs.appendFileSync(css, '\n/* Polished fallback artwork sizing */\n.profile .art{width:160px;max-width:160px;aspect-ratio:1;font-size:2rem}.profile img{max-width:180px;max-height:180px;object-fit:contain}.artwork-pending-note{display:inline-block;padding:8px 12px;margin:8px 0;background:var(--panel,#161b24);border:1px dashed var(--line,#394150);border-radius:8px;color:var(--mute,#98a2b3);font-size:.85rem}\n');
}
console.log(`Added ${entries.length} unverified community-reported Eleon entries and cleaned Morswirl/Morsplit artwork fallbacks.`);

// Build hook version 2.
