// node test/i18n.test.js : dictionnaire EN/FR, détection, nombres localisés, codes d'erreur, couverture des clés
import assert from 'node:assert';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DICT, LANGS, DEFAULT_LANG, initLang, getLang, setLang, t, tn, num, errorText } from '../src/i18n.js';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
let n = 0; const test = (name, fn) => { fn(); n++; console.log('✓', name); };
const store = (init = {}) => { const m = { ...init }; return { get: k => (k in m ? m[k] : null), set: (k, v) => { m[k] = v; }, m }; };

test('anglais par défaut ; EN et FR ont exactement les mêmes clés', () => {
  assert.strictEqual(DEFAULT_LANG, 'en'); assert.deepStrictEqual(LANGS, ['en', 'fr']);
  const en = Object.keys(DICT.en).sort(), fr = Object.keys(DICT.fr).sort();
  assert.deepStrictEqual(fr.filter(k => !en.includes(k)), [], 'clés FR sans EN');
  assert.deepStrictEqual(en.filter(k => !fr.includes(k)), [], 'clés EN sans FR');
});
test('mêmes variables {x} dans les deux langues pour chaque clé', () => {
  const vars = s => [...s.matchAll(/\{(\w+)\}/g)].map(m => m[1]).sort().join(',');
  for (const k of Object.keys(DICT.en)) assert.strictEqual(vars(DICT.fr[k]), vars(DICT.en[k]), k);
});
test('toutes les clés utilisées dans le code et dans index.html existent', () => {
  const files = ['src/main.js', 'src/plugin.js', 'index.html'].map(f => fs.readFileSync(path.join(root, f), 'utf8')).join('\n');
  const used = new Set();
  for (const m of files.matchAll(/\b(?:t|tn)\(\s*'([\w.-]+)'/g)) used.add(m[1]);
  for (const m of files.matchAll(/data-i18n(?:-aria|-ph)?="([\w.]+)"/g)) used.add(m[1]);
  const missing = [...used].filter(k => !k.endsWith('.') && !DICT.en[k] && !DICT.en[k + '.one']);
  assert.deepStrictEqual(missing, []);
  assert(used.size > 40, 'clés trouvées : ' + used.size);
});
test('clés dynamiques : type.*, act.*, status.*, missing.*, prop.*, warn.*, err.* (codes du sandbox)', () => {
  for (const k of ['borderRadius', 'spacing', 'sizing', 'dimension', 'borderWidth', 'fontSizes', 'letterSpacing', 'typography']) assert(DICT.en['type.' + k]);
  for (const k of ['creer', 'maj', 'identique']) assert(DICT.en['act.' + k]);
  for (const k of ['converti', 'partiel', 'non-converti']) assert(DICT.en['status.' + k]);
  for (const k of ['introuvable', 'sans-semantique', 'fondation-directe']) assert(DICT.en['missing.' + k]);
  for (const k of ['radius', 'paddingLeft', 'paddingRight', 'paddingTop', 'paddingBottom', 'rowGap', 'columnGap', 'fontSize', 'strokeWidth']) assert(DICT.en['prop.' + k], k);
  assert(DICT.en['warn.SHARED_SEMANTIC']);
  const src = fs.readFileSync(path.join(root, 'src/plugin.js'), 'utf8');
  const codes = new Set([...src.matchAll(/(?:CodedError\(|fail\(|err\(|code: )'([A-Z_]+)'/g)].map(m => m[1]));
  codes.delete('SHARED_SEMANTIC');
  assert(codes.size >= 14, 'codes trouvés : ' + [...codes].join(','));
  for (const c of codes) assert(DICT.en['err.' + c] && DICT.fr['err.' + c], 'traduction manquante pour ' + c);
});
test('détection : préférence mémorisée > navigateur > anglais', () => {
  const nav = Object.getOwnPropertyDescriptor(globalThis, 'navigator');
  const setNav = langs => Object.defineProperty(globalThis, 'navigator', { value: { languages: langs }, configurable: true });
  setNav(['fr-FR', 'en-US']); assert.strictEqual(initLang(store()), 'fr');
  setNav(['de-DE', 'fr-CA']); assert.strictEqual(initLang(store()), 'fr', 'première langue supportée');
  setNav(['de-DE']); assert.strictEqual(initLang(store()), 'en');
  setNav(['fr']); assert.strictEqual(initLang(store({ lang: 'en' })), 'en', 'la préférence gagne');
  setNav(['en']); assert.strictEqual(initLang(store({ lang: 'fr' })), 'fr');
  setNav(['en']); assert.strictEqual(initLang(store({ lang: 'xx' })), 'en', 'valeur inconnue ignorée');
  if (nav) Object.defineProperty(globalThis, 'navigator', nav); else delete globalThis.navigator;
});
test('sélecteur : setLang mémorise, ignore une langue inconnue', () => {
  const st = store(); initLang(st);
  setLang('fr'); assert.strictEqual(getLang(), 'fr'); assert.strictEqual(st.m.lang, 'fr');
  setLang('de'); assert.strictEqual(getLang(), 'fr'); setLang('en'); assert.strictEqual(st.m.lang, 'en');
});
test('t() : traduction, interpolation, repli sur l\'anglais puis sur la clé', () => {
  initLang(store({ lang: 'en' })); assert.strictEqual(t('app.title'), 'That Changes Everything'); assert.strictEqual(t('h.compare', { variant: 'Tablet' }), 'Desktop / Tablet comparison');
  setLang('fr'); assert.strictEqual(t('app.title'), 'Ça change tout'); assert.strictEqual(t('h.compare', { variant: 'Tablette' }), 'Comparaison Desktop / Tablette');
  assert.strictEqual(t('cle.inconnue'), 'cle.inconnue');
});
test('pluriels : tn()', () => {
  setLang('en'); assert.strictEqual(tn('sum.components', 1), '1 component'); assert.strictEqual(tn('sum.components', 3), '3 components');
  assert.strictEqual(tn('chip.tokens', 1, { name: 'Button' }), 'Button · 1 token'); assert.strictEqual(tn('chip.tokens', 2, { name: 'Button' }), 'Button · 2 tokens');
  setLang('fr'); assert.strictEqual(tn('sum.components', 2), '2 composants');
});
test('nombres localisés : 0.5 -> « 0.5 » (EN) / « 0,5 » (FR), les entiers et les noms sont intacts', () => {
  setLang('en'); assert.strictEqual(num(5.16), '5.16'); assert.strictEqual(num('16px w500'), '16px w500');
  setLang('fr'); assert.strictEqual(num(5.16), '5,16'); assert.strictEqual(num('1.5px'), '1,5px'); assert.strictEqual(num(24), '24');
});
test('codes d\'erreur traduits avec variables', () => {
  setLang('en');
  assert.strictEqual(errorText('NO_SELECTION'), 'No selection.');
  assert.strictEqual(errorText('NAME_COLLISION', { a: 'x.1', b: 'x.1.2' }), 'Name collision: "x.1" and "x.1.2" (a name cannot be the prefix of another).');
  setLang('fr');
  assert(errorText('NOT_IN_SELECTION', { name: 'a.b' }).includes('« a.b »'));
  assert(errorText('WRITE_ABORTED', { message: 'boum' }).endsWith('boum'));
  assert.strictEqual(errorText('UNEXPECTED', { message: 'boom' }), 'Erreur inattendue : boom'); assert.strictEqual(errorText('CODE_BIZARRE'), 'Erreur inattendue : CODE_BIZARRE');
});
console.log(`\n${n} tests i18n OK`);
