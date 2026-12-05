// Revisa que todos los idiomas de src/i18n/textos tengan las mismas claves
// que el idioma por defecto. Si falta alguna, el CI falla y dice cuál.
import { readFileSync, readdirSync } from 'node:fs';

const carpeta = new URL('../src/i18n/textos/', import.meta.url);
const { porDefecto } = JSON.parse(readFileSync(new URL('../src/i18n/idiomas.json', import.meta.url)));

// { a: { b: 1 } } → ['a.b']
const claves = (obj, pre = '') =>
  Object.entries(obj).flatMap(([k, v]) =>
    v && typeof v === 'object' ? claves(v, `${pre}${k}.`) : [`${pre}${k}`]
  );

const leer = (archivo) => JSON.parse(readFileSync(new URL(archivo, carpeta)));
const base = new Set(claves(leer(`${porDefecto}.json`)));

let errores = 0;
for (const archivo of readdirSync(carpeta).filter((a) => a.endsWith('.json'))) {
  const otras = new Set(claves(leer(archivo)));
  const faltan = [...base].filter((k) => !otras.has(k));
  const sobran = [...otras].filter((k) => !base.has(k));
  if (faltan.length) console.error(`✗ ${archivo}: faltan ${faltan.join(', ')}`);
  if (sobran.length) console.error(`✗ ${archivo}: sobran ${sobran.join(', ')}`);
  errores += faltan.length + sobran.length;
  if (!faltan.length && !sobran.length) console.log(`✓ ${archivo}: ${otras.size} claves`);
}
process.exit(errores ? 1 : 0);
