import fs from 'node:fs';
import path from 'node:path';

const root = 'dist';
const candidates = [
  'Pyrurnace','Heirite','Bastolith','Lurmaw','Pyraglyph','Ninark','Rhiron',
  'Morlidae','Mormancy','Moreanie','Morterra','Nautitan','Morswept','Arraknit',
  'Narcloak','Discorch','Heirysalis','Marchess','Chirrook','Squalleer','Yawnito',
  'Spoilurk','Cerberio','Quibble','Nymantid','Nocturkle','Valuchar','Growlet',
  'Toxplash','Faellion','Minarch','Dark Argarfio','Moakanter','Serpalisk',
  'Abyssnaw','Glassora (Offensive)','Marimoth','Sephrodite','Admerrull',
  'Clustarch','Valograr','Quinferno','Pinnux','Palmoko','Crustore','Shinark',
  'Larrona','Celebreel','Morjester','Puppetear','Cloral',
  'Vinuki','Scoraptor','Cascub','Swordvereign','Morswirl','Morsplit'
];
const imageSlugs = new Set([
  'bastolith','syrinfly','morferrum','morfur','mormonk','morswept',
  'freever','krakaptin','jestigator','lilibud','timpel','squipup',
  'callipea','pyrurnace','morterra','igniram','lunalis','lurmaw',
  'heirite','boogihop','rootitan'
]);
const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const dexPath = path.join(root, 'eleondex', 'index.html');

if (fs.existsSync(dexPath)) {
  let html = fs.readFileSync(dexPath, 'utf8');
  html = html.replace(/<section id="community-revealed-eleons">[\s\S]*?<\/section>/i, '');
  for (const name of candidates) {
    const s = slug(name);
    if (imageSlugs.has(s)) continue;
    const card = new RegExp('<a[^>]*' + s + '[^>]*>[\\s\\S]*?<\\/a>', 'gi');
    html = html.replace(card, '');
    const listItem = new RegExp('<li[^>]*>[\\s\\S]*?' + name.replace(/[.*+?^${}()|[\\]\\\\]/g, '\\$&') + '[\\s\\S]*?<\\/li>', 'gi');
    html = html.replace(listItem, '');
  }
  fs.writeFileSync(dexPath, html);
}

for (const name of candidates) {
  const s = slug(name);
  if (imageSlugs.has(s)) continue;
  fs.rmSync(path.join(root, 'eleondex', s), { recursive: true, force: true });
}
console.log('Kept only Eleons with local artwork; removed text-only cards and pages.');
