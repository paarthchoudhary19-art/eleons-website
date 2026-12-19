import fs from 'node:fs';
import path from 'node:path';

const root = 'dist';
const invented = [
  'Pyrurnace','Heirite','Bastolith','Lurmaw','Pyraglyph','Ninark','Rhiron',
  'Morlidae','Mormancy','Moreanie','Morterra','Nautitan','Morswept','Arraknit',
  'Narcloak','Discorch','Heirysalis','Marchess','Chirrook','Squalleer','Yawnito',
  'Spoilurk','Cerberio','Quibble','Nymantid','Nocturkle','Valuchar','Growlet',
  'Toxplash','Faellion','Minarch','Dark Argarfio','Moakanter','Serpalisk',
  'Abyssnaw','Glassora (Offensive)','Marimoth','Sephrodite','Admerrull',
  'Clustarch','Valograr','Quinferno','Pinnux','Palmoko','Crustore','Shinark',
  'Larrona','Celebreel','Morjester','Puppetear','Cloral'
];
const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const dexPath = path.join(root, 'eleondex', 'index.html');

if (fs.existsSync(dexPath)) {
  let html = fs.readFileSync(dexPath, 'utf8');
  html = html.replace(/<section id="community-revealed-eleons">[\s\S]*?<\/section>/i, '');
  html = html.replace(/<a[^>]*morswirl[^>]*>[\s\S]*?<\/a>/gi, '');
  html = html.replace(/<a[^>]*morsplit[^>]*>[\s\S]*?<\/a>/gi, '');
  html = html.replace(/<li[^>]*>[\s\S]*?Morswirl[\s\S]*?<\/li>/gi, '');
  html = html.replace(/<li[^>]*>[\s\S]*?Morsplit[\s\S]*?<\/li>/gi, '');
  fs.writeFileSync(dexPath, html);
}

for (const name of [...invented, 'Morswirl', 'Morsplit']) {
  fs.rmSync(path.join(root, 'eleondex', slug(name)), { recursive: true, force: true });
}
console.log('Removed image-less placeholders and Morswirl/Morsplit.');
