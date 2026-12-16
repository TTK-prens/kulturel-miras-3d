// Tabela metinlerini ses üretimi için JSON olarak yazar: node araclar/metinler.mjs > metinler.json
import { pathToFileURL } from 'node:url';
import path from 'node:path';
const kok = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, '$1')), '..');
const sahneler = { ankara: ['ankara'], malabadi: ['malabadi'], ishakpasa: ['ishakpasa'], selimiye: ['selimiye'] };
const cikti = [];
for (const [sahne, dosyalar] of Object.entries(sahneler)) {
  for (const d of dosyalar) {
    const m = await import(pathToFileURL(path.join(kok, 'js/veri', d + '.js')).href);
    const liste = [...(m.TABELALAR || []), ...(m.DIS_TABELALAR || []), ...(m.IC_TABELALAR || [])];
    if (m.KARSILAMA) cikti.push({ sahne, id: 'karsilama', tr: m.KARSILAMA.tr, en: m.KARSILAMA.en });
    for (const t of liste) {
      const metin = (dil) => [t.baslik[dil] + '.', t.metin[dil], t.steam ? (dil === 'tr' ? 'STEAM görevi: ' : 'STEAM challenge: ') + t.steam[dil] : ''].join(' ');
      cikti.push({ sahne, id: t.id, tr: metin('tr'), en: metin('en') });
    }
  }
}
console.log(JSON.stringify(cikti, null, 1));
