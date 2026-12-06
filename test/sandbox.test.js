// node test/sandbox.test.js : exécute docs/plugin.js (sortie du build) dans un Penpot simulé (API tokens),
// avec un eval restreint comme Penpot : aucun import/export toléré. Les erreurs sont des CODES.
import fs from 'node:fs'; import path from 'node:path'; import assert from 'node:assert'; import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CODE = fs.readFileSync(path.join(__dirname, '../docs/plugin.js'), 'utf8');
let n = 0; const t = async (name, fn) => { await fn(); n++; console.log('✓', name); };

function mock(lang) {
  const sets = [];
  const resolve = (v) => { let x = v; for (let i = 0; i < 10; i++) { const m = /^\{(.+)\}$/.exec(String(x)); if (!m) break; let f = null; for (const s of sets) for (const k of s.tokens) if (k.name === m[1] && !f) f = k; if (!f) return x; x = f.value; } return x; };
  const tok = (set, type, name, value) => { const k = { type, name, value, get resolvedValue() { return this.type === 'typography' ? [{ fontSizes: 15, fontWeights: '500' }] : resolve(this.value); }, remove() { const i = set.tokens.indexOf(this); if (i >= 0) set.tokens.splice(i, 1); } }; set.tokens.push(k); return k; };
  const mkSet = (name) => { const s = { name, tokens: [], active: true, addToken: (o) => tok(s, o.type, o.name, o.value), remove() { sets.splice(sets.indexOf(s), 1); } }; sets.push(s); return s; };
  const f = mkSet('01-Fondation-Commune'), sm = mkSet('02-Semantique'), c = mkSet('03-Composants'); mkSet('02-Couleurs-Dark');
  [['spacing', 'spacing.1', '8'], ['spacing', 'spacing.3', '24'], ['spacing', 'spacing.4', '32'], ['borderRadius', 'radius.sm', '4'], ['borderRadius', 'radius.dense.8', '8']].forEach(a => tok(f, ...a));
  [['spacing', 'padding.button.horizontal.large', '{spacing.3}'], ['spacing', 'spacing.xs', '{spacing.1}'], ['borderRadius', 'radius.control', '{radius.sm}'], ['borderRadius', 'radius.card', '{radius.dense.8}'], ['typography', 'typography.button-large', { fontSize: '{font.size.15}' }], ['typography', 'typography.button-xlarge', 'x']].forEach(a => tok(sm, ...a));
  [['spacing', 'button.base.padding-x.large', '{padding.button.horizontal.large}'], ['spacing', 'button.base.gap', '{spacing.xs}'], ['borderRadius', 'button.base.radius', '{radius.control}'], ['typography', 'button.base.typography.large', '{typography.button-large}'], ['spacing', 'button.outlined.border', '4']].forEach(a => tok(c, ...a));
  const themes = [];
  const mkTheme = (group, name, names) => { const th = { id: name, group, name, active: false, get activeSets() { return this._s.map(x => sets.find(s => s.name === x)).filter(Boolean); }, _s: names.slice(), addSet(s) { if (typeof s === 'string') throw new Error('Field 0 is invalid'); if (!this._s.includes(s.name)) this._s.push(s.name); }, removeSet(s) { if (typeof s === 'string') throw new Error('Field 0 is invalid'); this._s = this._s.filter(x => x !== s.name); }, toggleActive() { this.active = !this.active; }, remove() { themes.splice(themes.indexOf(th), 1); } }; return th; };
  themes.push(mkTheme('mode', 'Dark', ['01-Fondation-Commune', '02-Semantique', '03-Composants', '02-Couleurs-Dark']), mkTheme('mode', 'Light', ['01-Fondation-Commune', '02-Semantique', '03-Composants']));
  const catalog = { sets, themes, addSet: (o) => mkSet(o.name), addTheme: (o) => { const th = mkTheme(o.group, o.name, []); themes.push(th); return th; } };
  const A = { id: 'A', name: 'Button / Contained', tokens: { borderRadiusTopLeft: 'button.base.radius' }, borderRadius: 4, children: [
    { id: 'A1', name: 'Unstyled', type: 'board', tokens: { paddingLeft: 'button.base.padding-x.large', rowGap: 'button.base.gap' }, flex: { leftPadding: 24, rightPadding: 24, topPadding: 6, bottomPadding: 0, rowGap: 8, columnGap: 0 }, children: [
      { id: 'A2', name: 'Label', type: 'text', tokens: { typography: 'button.base.typography.large' }, fontSize: '15', children: [] }] }] };
  const B = { id: 'B', name: 'Button / Outlined', tokens: { borderRadiusTopLeft: 'button.base.radius', fill: 'color.x' }, borderRadius: 4, children: [
    { id: 'B1', name: 'Content', type: 'board', tokens: { columnGap: 'button.base.gap', strokeWidth: 'button.outlined.border' }, strokes: [{ strokeWidth: 4 }], children: [
      { id: 'B2', name: 'Icone', type: 'rectangle', tokens: { x: 'token.fantome' }, borderRadius: 2, children: [] }] }] };
  const sent = []; let handler, opened;
  const store = { lang };
  const penpot = { ui: { open: (...a) => { opened = a; }, sendMessage: (m) => sent.push(m), onMessage: (h) => { handler = h; } }, on() {}, selection: [A, B],
    localStorage: { getItem: (k) => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = v; } },
    history: { undoBlockBegin: () => Symbol('b'), undoBlockFinish() {} }, library: { local: { tokens: catalog } } };
  return { penpot, sets, themes, catalog, sent, store, opened: () => opened,
    load: () => vm.runInNewContext(CODE, { penpot, console }),
    snap: () => JSON.stringify({ sets: sets.map(s => s.name + ':' + s.tokens.map(k => k.name + '=' + JSON.stringify(k.value)).join('|')), themes: themes.map(x => x.group + '/' + x.name + ':' + x._s.join(',') + ':' + x.active) }),
    async send(type, payload) { const reqId = ++mock.seq; await handler({ type, reqId, payload }); return sent.find(r => r.type === 'reply' && r.reqId === reqId); },
    last: (ty) => sent.filter(x => x.type === ty).pop() };
}
mock.seq = 0;

(async () => {
  await t('plugin.js : script autonome (aucun import/export), exécutable par eval', async () => {
    assert(!/(^|[;{}\s])import[\s({]/.test(CODE.replace(/\/\*[\s\S]*?\*\//g, '')) && !/(^|[;{}\s])export[\s{]/.test(CODE), 'import/export présent');
    const m = mock(null); (0, eval)('globalThis.penpot = undefined'); globalThis.penpot = m.penpot; (0, eval)(CODE); delete globalThis.penpot;
    assert.strictEqual(m.opened()[1], 'index.html');
  });
  await t('titre du panneau : langue mémorisée (FR) ou anglais par défaut', async () => {
    const title = (lang) => { const m = mock(lang); m.load(); return m.opened()[0]; };
    assert.strictEqual(title('fr'), 'Ça change tout'); assert.strictEqual(title('en'), 'That Changes Everything'); assert.strictEqual(title(null), 'That Changes Everything');
    const m = mock('en'); m.load(); await m.send('setSetting', { key: 'lang', value: 'fr' }); assert.strictEqual(m.store.lang, 'fr');
  });
  await t('analyse du lot, aperçu sans écriture, application, annulation exacte', async () => {
    const m = mock('en'); m.load();
    await m.send('ready'); const e = m.last('state').payload;
    assert.strictEqual(e.composants.length, 2);
    assert.strictEqual(e.tokens.find(k => k.name === 'button.base.gap').composants.length, 2, 'gap partagé par les 2 composants');
    const base = m.snap();
    const charge = { variante: 'Tablette', themeMode: 'new', themeGroup: '', themeName: '', activer: true, tokens: [
      { name: 'button.base.padding-x.large', choix: { kind: 'free', valeur: 40 } },
      { name: 'button.base.gap', choix: { kind: 'free', valeur: 24 } },
      { name: 'button.base.radius', choix: { kind: 'semantic', ref: '{radius.card}' } },
      { name: 'button.base.typography.large', choix: { kind: 'semantic', ref: '{typography.button-xlarge}' } }] };
    const plan = (await m.send('plan', charge)).result;
    assert.strictEqual(m.snap(), base, "l'aperçu ne doit rien écrire"); assert.strictEqual(plan.erreurs.length, 0);
    const rA = plan.rapport.composants.find(c => c.id === 'A'), rB = plan.rapport.composants.find(c => c.id === 'B');
    assert(rA.fixes.some(f => f.prop === 'paddingTop' && f.valeur === 6), 'valeur fixe détectée (code de propriété)');
    assert(rB.manquants.some(x => x.token === 'button.outlined.border' && x.raison === 'sans-semantique'));
    assert(rB.manquants.some(x => x.token === 'token.fantome' && x.raison === 'introuvable'));
    assert(rB.fixes.some(f => f.calque === 'Icone' && f.prop === 'radius'));
    assert.strictEqual(rA.statut, 'partiel'); assert.strictEqual(rB.statut, 'partiel');
    assert(plan.avertissements.every(w => w.code === 'SHARED_SEMANTIC' && typeof w.vars.n === 'number'));
    const ok = (await m.send('apply', charge)).result; assert.strictEqual(ok.annulable, true);
    const th = m.themes.find(x => x.name === 'Tablette');
    assert(th._s.includes('02-Semantique-Tablette') && th._s.includes('03-Composants-Tablette'), 'noms de jeux non traduits');
    assert(th.active); assert(m.sets.find(s => s.name === '01-Fondation-Commune').tokens.some(k => k.name === 'spacing.dense.40'), 'fondation créée');
    assert.strictEqual((await m.send('undo')).result, true); assert.strictEqual(m.snap(), base, "l'annulation restaure l'état initial");
    // 2e conversion puis annulation -> état intermédiaire
    await m.send('apply', { ...charge, activer: false }); const inter = m.snap();
    await m.send('apply', { ...charge, activer: false, tokens: [{ name: 'button.base.radius', choix: { kind: 'semantic', ref: '{radius.control}' } }] });
    await m.send('undo'); assert.strictEqual(m.snap(), inter);
  });
  await t('échec en cours d\'écriture : retour arrière complet, erreur sous forme de code', async () => {
    const m = mock('en'); m.load(); const avant = m.snap();
    m.catalog.addTheme = () => { throw new Error('boum'); };
    const r = await m.send('apply', { variante: 'Mobile', themeMode: 'new', themeGroup: '', themeName: 'Mobile', activer: false, tokens: [{ name: 'button.base.radius', choix: { kind: 'semantic', ref: '{radius.card}' } }] });
    assert.strictEqual(r.error.code, 'WRITE_ABORTED'); assert.strictEqual(r.error.vars.message, 'boum'); assert.strictEqual(m.snap(), avant);
  });
  await t('erreurs : codes + variables, jamais de texte', async () => {
    const m = mock('en'); m.load();
    assert.strictEqual((await m.send('nope')).error.code, 'UNKNOWN_ACTION');
    assert.strictEqual((await m.send('undo')).error.code, 'NOTHING_TO_UNDO');
    assert.strictEqual(JSON.stringify((await m.send('plan', { variante: 'T', themeMode: 'new', tokens: [] })).result.erreurs.map(e => e.code)), JSON.stringify(['NO_TOKEN_CHANGED']));
    assert.strictEqual(JSON.stringify((await m.send('plan', { variante: ' ', themeMode: 'new', tokens: [{ name: 'button.base.gap', choix: { kind: 'free', valeur: 'x' } }] })).result.erreurs.map(e => e.code)), JSON.stringify(['NO_VARIANT_NAME', 'INVALID_FREE_VALUE']));
    assert.strictEqual((await m.send('plan', { variante: 'T', themeMode: 'existing', themeId: 'zz', tokens: [{ name: 'button.base.radius', choix: { kind: 'semantic', ref: '{spacing.1}' } }] })).result.erreurs[0].code, 'NOT_SEMANTIC');
    const r = await m.send('apply', { variante: 'T', themeMode: 'new', tokens: [] }); assert.strictEqual(r.error.code, 'NO_TOKEN_CHANGED');
    m.penpot.selection.length = 0; assert.strictEqual(JSON.stringify((await m.send('plan', { variante: 'T', themeMode: 'new', tokens: [] })).result.erreurs.map(e => e.code)), JSON.stringify(['NO_SELECTION']));
  });
  console.log(`\n${n} tests sandbox OK`);
})().catch((e) => { console.error(e); process.exit(1); });
