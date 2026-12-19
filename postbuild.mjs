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

function walk(dir) {
  if (!fs.existsSync(dir)) return;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const file = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(file);
    else if (entry.isFile() && entry.name.toLowerCase().endsWith('.html')) {
      let html = fs.readFileSync(file, 'utf8');
      html = html.replace(/<section id="community-revealed-eleons">[\s\S]*?<\/section>/i, '');
      // Remove every linked card/mention for creatures without artwork, including Morswirl and Morsplit.
      for (const name of candidates) {
        const s = slug(name);
        if (imageSlugs.has(s)) continue;
        const link = new RegExp('<a\\b(?=[^>]*(?:href=["\\'][^"\\']*' + s + '[^"\\']*["\\']|>))[^>]*>[\\s\\S]*?<\\/a>', 'gi');
        html = html.replace(link, '');
      }
      html = html.replace(/<a\\b[^>]*href=["'][^"']*morswirl[^"']*["'][^>]*>[\\s\\S]*?<\\/a>/gi, '');
      html = html.replace(/<a\\b[^>]*href=["'][^"']*morsplit[^"']*["'][^>]*>[\\s\\S]*?<\\/a>/gi, '');
      fs.writeFileSync(file, html);
    }
  }
}

walk(root);
for (const name of candidates) {
  const s = slug(name);
  if (imageSlugs.has(s)) continue;
  fs.rmSync(path.join(root, 'eleondex', s), { recursive: true, force: true });
}
console.log('Removed no-artwork Eleons and their links throughout the built site.');
