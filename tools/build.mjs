// Construit dist/biwaire-maison-card.js : le code de la carte + les photos (webp) intégrées.
// Usage : node tools/build.mjs
import fs from 'node:fs';
const root = new URL('../', import.meta.url);
const rd = (p, e) => fs.readFileSync(new URL(p, root), e);
const pkg = JSON.parse(rd('package.json', 'utf8'));
const KEYS = ['jour', 'nuageux', 'coucher', 'pluie', 'orage', 'neige', 'brouillard', 'nuit_lune', 'nuit_claire', 'nuit_nuageuse', 'nuit_neige', 'nuit_orage', 'noel'];
const uri = f => 'data:image/webp;base64,' + rd('src/img/' + f).toString('base64');
const IMG = {}; KEYS.forEach(k => { IMG[k] = uri(k + '.webp'); });
let js = rd('src/maison-card.js', 'utf8');
js = js.replace("'__VERSION__'", JSON.stringify(pkg.version)).replace('__IMAGES__', () => JSON.stringify(IMG));
const head = `/* biwaire-maison-card ${pkg.version} · création : Biwaire\n © 2026 Biwaire · licence CC BY-NC-SA 4.0 (code et images) : pas de revente · voir LICENSE */\n`;
fs.mkdirSync(new URL('dist/', root), { recursive: true });
fs.writeFileSync(new URL('dist/biwaire-maison-card.js', root), head + js);
console.log('dist/biwaire-maison-card.js', (head.length + js.length) / 1e6 + ' Mo');
