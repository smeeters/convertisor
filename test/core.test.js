// node test/core.test.js : logique pure (niveaux, références, noms de fondations, écarts)
import assert from 'node:assert';
import { level, refOf, foundationName, delta, SIZE_TYPES } from '../src/core.js';
let n = 0; const test = (name, fn) => { fn(); n++; console.log('✓', name); };
test('niveau d\'un jeu d\'après son préfixe', () => {
  assert.strictEqual(level('01-Fondation-Commune'), 1); assert.strictEqual(level('02-Semantique-Tablette'), 2);
  assert.strictEqual(level('03-Composants'), 3); assert.strictEqual(level('Autre'), 0);
});
test('référence {a.b}', () => { assert.strictEqual(refOf('{a.b}'), 'a.b'); assert.strictEqual(refOf(' {x} '), 'x'); assert.strictEqual(refOf('12'), null); assert.strictEqual(refOf({}), null); });
test('noms de fondations littérales', () => {
  assert.strictEqual(foundationName('spacing', 40), 'spacing.dense.40'); assert.strictEqual(foundationName('borderRadius', 2.5), 'radius.dense.2-5');
  assert.strictEqual(foundationName('spacing', -4), 'spacing.dense.neg-4'); assert.strictEqual(foundationName('unknown', 1), 'unknown.1');
});
test('écarts', () => {
  assert.deepStrictEqual(delta('24', '40'), { sign: '+', abs: 16 }); assert.deepStrictEqual(delta('8', '2.5'), { sign: '-', abs: 5.5 });
  assert.strictEqual(delta('8', '8'), null); assert.strictEqual(delta('15px w500', '?'), null);
});
test('types de taille', () => { assert(SIZE_TYPES.includes('typography') && !SIZE_TYPES.includes('color')); });
console.log(`\n${n} tests core OK`);
