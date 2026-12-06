/* Plugin sandbox — That Changes Everything / Ça change tout.
 * Décline un ou plusieurs composants tokenisés en variante (tablette, mobile…) en respectant les 3 niveaux
 * Fondation → Sémantique → Composants. Règle : l'appareil/le mode vit dans le SET, jamais dans le nom.
 * Cycle : analyser → planifier (aperçu, aucune écriture) → appliquer (journalisé) → annuler (au besoin).
 * Construit à part (vite.plugin.config.js) en script IIFE autonome : Penpot l'exécute via un eval restreint.
 * Les erreurs sont renvoyées sous forme de CODES (+ variables) ; l'interface les traduit (i18n.js). */
import { initLang, t } from './i18n.js';
import { SIZE_TYPES, foundationName, level, refOf, CodedError } from './core.js';

// Langue mémorisée (penpot.localStorage) pour le titre du panneau ; l'interface la tient à jour (setSetting).
initLang({
  get: (k) => { try { return penpot.localStorage.getItem(k); } catch (e) { return null; } },
  set: (k, v) => { try { penpot.localStorage.setItem(k, v); } catch (e) { /* noop */ } },
});
penpot.ui.open(t('app.title'), 'index.html', { width: 640, height: 780 });

const cat = () => penpot.library.local.tokens;
const err = (code, vars) => ({ code, vars: vars || {} });

function describe(tk) {
  const r = tk.resolvedValue;
  if (r === undefined || r === null) return '?';
  if (Array.isArray(r) && typeof r[0] === 'object') {
    const x = r[0];
    return [x.fontSizes ? x.fontSizes + 'px' : null, x.fontWeights ? 'w' + x.fontWeights : null].filter(Boolean).join(' ');
  }
  return String(r);
}

// ================================================================ 1. ANALYSE
// Index construit une seule fois par analyse : nom -> { tk, set } et sémantique -> composants consommateurs.
function buildIndex() {
  const byName = new Map();
  const conso = new Map();
  for (const set of cat().sets) {
    const lvl = level(set.name);
    for (const tk of set.tokens) {
      if (!byName.has(tk.name)) byName.set(tk.name, { tk, set });
      if (lvl === 3) {
        const r = refOf(tk.value);
        if (r) { if (!conso.has(r)) conso.set(r, new Set()); conso.get(r).add(tk.name); }
      }
    }
  }
  return { byName, conso };
}

function makeEntry(name, ix) {
  const found = ix.byName.get(name);
  if (!found || !SIZE_TYPES.includes(found.tk.type)) return null;
  const { tk, set } = found;
  const lvl = level(set.name);
  const e = {
    name, type: tk.type, set: set.name, niveau: lvl,
    valeur: typeof tk.value === 'string' ? tk.value : '(composite)',
    resolu: describe(tk), composants: [],
    sem: null, semSet: null, semResolu: null, conso: 0, utilisePar: [],
  };
  if (lvl === 2) { e.sem = name; e.semSet = set.name; e.semResolu = e.resolu; }
  if (lvl === 3) {
    const r = refOf(tk.value);
    const s = r && ix.byName.get(r);
    if (s && level(s.set.name) === 2) { e.sem = r; e.semSet = s.set.name; e.semResolu = describe(s.tk); }
  }
  if (e.sem) { const cs = ix.conso.get(e.sem) || new Set(); e.conso = cs.size; e.utilisePar = Array.from(cs).sort(); }
  return e;
}

// Valeurs en dur : propriétés de taille d'un calque qui ne sont reliées à aucun token.
// `prop` est un CODE (prop.<code> dans le dictionnaire), traduit par l'interface.
function fixedValues(shape) {
  const tk = shape.tokens || {};
  const hasToken = (prefix) => Object.keys(tk).some((k) => k.startsWith(prefix));
  const f = [];
  if (typeof shape.borderRadius === 'number' && shape.borderRadius > 0 && !hasToken('borderRadius')) {
    f.push({ prop: 'radius', valeur: shape.borderRadius });
  }
  const fl = shape.flex;
  if (fl) {
    [['leftPadding', 'paddingLeft'], ['rightPadding', 'paddingRight'], ['topPadding', 'paddingTop'],
     ['bottomPadding', 'paddingBottom'], ['rowGap', 'rowGap'], ['columnGap', 'columnGap']]
      .forEach(([flexProp, key]) => {
        if (typeof fl[flexProp] === 'number' && fl[flexProp] > 0 && !tk[key]) f.push({ prop: key, valeur: fl[flexProp] });
      });
  }
  if (shape.type === 'text' && shape.fontSize && !tk.typography && !tk.fontSizes) {
    f.push({ prop: 'fontSize', valeur: shape.fontSize });
  }
  if (Array.isArray(shape.strokes) && !tk.strokeWidth) {
    const w = shape.strokes.map((s) => s.strokeWidth).find((x) => typeof x === 'number' && x > 0);
    if (w) f.push({ prop: 'strokeWidth', valeur: w });
  }
  return f;
}

function missing(c, token, reason, layer) {
  if (!c.manquants.some((m) => m.token === token && m.raison === reason)) c.manquants.push({ token, raison: reason, calque: layer });
}

function walk(shape, c, ix, merged) {
  for (const name of Object.values(shape.tokens || {})) {
    if (!ix.byName.has(name)) { missing(c, name, 'introuvable', shape.name); continue; }
    if (!merged.has(name)) { const e = makeEntry(name, ix); if (e) merged.set(name, e); }
    const e = merged.get(name);
    if (!e) continue; // couleur, ombre, opacité… : hors périmètre
    if (!e.composants.includes(c.id)) e.composants.push(c.id);
    if (!c.tokens.includes(name)) c.tokens.push(name);
    if (e.niveau === 3 && !e.sem) missing(c, name, 'sans-semantique', shape.name);
    if (e.niveau === 1) missing(c, name, 'fondation-directe', shape.name);
  }
  fixedValues(shape).forEach((v) => c.fixes.push({ calque: shape.name, ...v }));
  (shape.children || []).forEach((ch) => walk(ch, c, ix, merged));
}

// Chaque calque sélectionné est un « composant » du lot.
function analyze() {
  const sel = penpot.selection;
  if (!sel.length) return null;
  const ix = buildIndex();
  const merged = new Map();
  const composants = sel.map((s) => {
    const c = { id: s.id, nom: s.name, tokens: [], fixes: [], manquants: [] };
    walk(s, c, ix, merged);
    return c;
  });
  return { composants, fusion: merged, ix };
}

function state() {
  const a = analyze();
  if (!a) return { selection: null };
  const candidats = {};
  const seen = new Set();
  for (const set of cat().sets) {
    const lvl = level(set.name);
    if (lvl !== 1 && lvl !== 2) continue;
    for (const tk of set.tokens) {
      if (!SIZE_TYPES.includes(tk.type) || seen.has(tk.name)) continue;
      seen.add(tk.name);
      (candidats[tk.type] = candidats[tk.type] || []).push({ name: tk.name, resolu: describe(tk), niveau: lvl });
    }
  }
  return {
    selection: a.composants.map((c) => c.nom).join(', '),
    composants: a.composants.map((c) => ({ id: c.id, nom: c.nom, nbTokens: c.tokens.length, nbFixes: c.fixes.length, nbManquants: c.manquants.length })),
    tokens: Array.from(a.fusion.values()),
    candidats,
    themes: cat().themes.map((th) => ({ id: th.id, group: th.group, name: th.name, active: th.active })),
  };
}
const pushState = () => { try { penpot.ui.sendMessage({ type: 'state', payload: state() }); } catch (e) { /* noop */ } };

// ================================================================ 2. PLANIFICATION (aucune écriture)
function plan(m) {
  const p = { erreurs: [], avertissements: [], ops: [], fondations: [], jeux: [], theme: null, setsTheme: [], rapport: null };
  const fail = (code, vars) => p.erreurs.push(err(code, vars));
  const a = analyze();
  if (!a) { fail('NO_SELECTION'); return p; }
  const suffix = (m.variante || '').trim();
  if (!suffix) fail('NO_VARIANT_NAME');
  const changes = (m.tokens || []).filter((x) => x.choix);
  if (!changes.length) fail('NO_TOKEN_CHANGED');

  const { ix } = a;
  const sets = cat().sets;
  const taken = new Set(ix.byName.keys());          // pour le contrôle de collision
  const already = new Map();                         // jeu|token -> valeur (détecte les conflits du lot)
  const semOverridden = new Set();
  const newFoundations = new Map();

  const collision = (name) => {
    for (const n of taken) {
      if (n !== name && (n.startsWith(name + '.') || name.startsWith(n + '.'))) return n;
    }
    return null;
  };

  for (const tc of changes) {
    const ch = tc.choix;
    const ent = a.fusion.get(tc.name);
    if (!ent) { fail('NOT_IN_SELECTION', { name: tc.name }); continue; }
    let setName, token, value, before, after;

    if (ch.kind === 'semantic') {
      if (ent.niveau !== 3) { fail('NOT_COMPONENT_TOKEN', { name: ent.name }); continue; }
      const r = refOf(ch.ref); const target = r && ix.byName.get(r);
      if (!target || level(target.set.name) !== 2) { fail('NOT_SEMANTIC', { ref: ch.ref }); continue; }
      setName = ent.set + '-' + suffix; token = ent.name; value = ch.ref; before = ent.resolu; after = describe(target.tk);
    } else {
      if (!ent.sem) { fail('NEEDS_SEMANTIC', { name: ent.name }); continue; }
      if (ent.type === 'typography') { fail('TYPO_FROM_SEMANTIC', { name: ent.name }); continue; }
      let ref = ch.ref;
      if (ch.kind === 'free') {
        const n = Number(ch.valeur);
        if (!Number.isFinite(n)) { fail('INVALID_FREE_VALUE', { name: ent.name }); continue; }
        let exist = null;
        for (const set of sets) {
          if (level(set.name) !== 1) continue;
          const f = set.tokens.find((k) => k.type === ent.type && Number(k.resolvedValue) === n);
          if (f) { exist = f; break; }
        }
        const name = exist ? exist.name : foundationName(ent.type, n);
        if (!exist && !newFoundations.has(name)) {
          const c = collision(name);
          if (c) { fail('NAME_COLLISION', { a: name, b: c }); continue; }
          const s1 = sets.filter((s) => level(s.name) === 1);
          const targetSet = s1.find((s) => s.tokens.some((k) => k.type === ent.type)) || s1[0];
          if (!targetSet) { fail('NO_FOUNDATION_SET'); continue; }
          newFoundations.set(name, { nom: name, type: ent.type, valeur: n, set: targetSet.name, existe: false });
          taken.add(name);
        }
        ref = '{' + name + '}'; after = String(n);
      } else {
        const r = refOf(ref); const target = r && ix.byName.get(r);
        if (!target || level(target.set.name) !== 1) { fail('NOT_FOUNDATION', { ref }); continue; }
        after = describe(target.tk);
      }
      setName = ent.semSet + '-' + suffix; token = ent.sem; value = ref; before = ent.semResolu;
      semOverridden.add(ent.sem);
      if (ent.conso > 1) p.avertissements.push(err('SHARED_SEMANTIC', { sem: ent.sem, n: ent.conso, variant: suffix }));
    }
    const key = setName + '|' + token;
    if (already.has(key) && already.get(key) !== value) { fail('CONFLICT_VALUES', { token }); continue; }
    if (already.has(key)) continue;
    already.set(key, value);
    const existingSet = sets.find((s) => s.name === setName);
    const existing = existingSet && existingSet.tokens.find((k) => k.name === token);
    const action = !existing ? 'creer' : (JSON.stringify(existing.value) === JSON.stringify(value) ? 'identique' : 'maj');
    p.ops.push({ jeu: setName, token, type: ent.type, valeur: value, avant: before, apres: after, action, niveauCible: level(setName) });
    if (!p.jeux.includes(setName)) p.jeux.push(setName);
  }
  newFoundations.forEach((f) => p.fondations.push(f));
  // dédoublonnage des avertissements identiques
  const seenW = new Set();
  p.avertissements = p.avertissements.filter((w) => { const k = w.code + JSON.stringify(w.vars); if (seenW.has(k)) return false; seenW.add(k); return true; });

  // Thème
  if (m.themeMode === 'new') {
    const group = (m.themeGroup || '').trim() || 'appareil';   // nom de groupe créé : jamais traduit
    const name = (m.themeName || '').trim() || suffix;
    const ex = cat().themes.find((x) => x.group === group && x.name === name);
    p.theme = { mode: 'new', groupe: group, nom: name, existe: !!ex, id: ex ? ex.id : null };
  } else {
    const ex = cat().themes.find((x) => x.id === m.themeId);
    if (!ex) fail('THEME_NOT_FOUND');
    else p.theme = { mode: 'existing', groupe: ex.group, nom: ex.name, existe: true, id: ex.id };
  }
  // Jeux rattachés au thème : jeux d'origine + fondations + jeux communs aux thèmes existants + jeux de variante
  const base = new Set();
  a.fusion.forEach((e) => { if (e.set) base.add(e.set); if (e.semSet) base.add(e.semSet); });
  newFoundations.forEach((f) => base.add(f.set));
  if (p.theme && p.theme.mode === 'new') {
    const others = cat().themes.filter((x) => x.id !== p.theme.id);
    if (others.length) {
      others.map((x) => x.activeSets.map((s) => s.name)).reduce((x, y) => x.filter((n) => y.includes(n))).forEach((n) => base.add(n));
    }
  }
  p.setsTheme = [...Array.from(base).filter((n) => sets.some((s) => s.name === n)), ...p.jeux];

  p.rapport = buildReport(a, changes, semOverridden, p);
  return p;
}

function buildReport(a, changes, semOverridden, p) {
  const modified = new Set(changes.map((x) => x.name));
  const composants = a.composants.map((c) => {
    const touched = c.tokens.filter((n) => {
      const e = a.fusion.get(n);
      return modified.has(n) || (e && e.sem && semOverridden.has(e.sem));
    });
    const problem = c.fixes.length > 0 || c.manquants.length > 0;
    const statut = touched.length === 0 ? 'non-converti' : (problem ? 'partiel' : 'converti');
    return { id: c.id, nom: c.nom, statut, modifies: touched, fixes: c.fixes, manquants: c.manquants };
  });
  const count = (s) => composants.filter((c) => c.statut === s).length;
  return {
    composants,
    resume: { total: composants.length, convertis: count('converti'), partiels: count('partiel'), nonConvertis: count('non-converti') },
    fondationsCreees: p.fondations.map((f) => f.nom),
    jeux: p.jeux,
    theme: p.theme,
  };
}

// ================================================================ 3. APPLICATION JOURNALISÉE
let lastJournal = null;

function getSet(name, journal) {
  const ex = cat().sets.find((s) => s.name === name);
  if (ex) return ex;
  const s = cat().addSet({ name });
  journal.push({ t: 'set-cree', nom: name });
  return s;
}

function execute(p, activate, journal) {
  for (const f of p.fondations) {
    const set = cat().sets.find((s) => s.name === f.set);
    set.addToken({ type: f.type, name: f.nom, value: String(f.valeur) });
    journal.push({ t: 'token-cree', set: f.set, nom: f.nom });
  }
  for (const op of p.ops) {
    const set = getSet(op.jeu, journal);
    const ex = set.tokens.find((k) => k.name === op.token);
    if (ex) {
      if (op.action !== 'identique') { journal.push({ t: 'token-maj', set: op.jeu, nom: op.token, ancienne: ex.value }); ex.value = op.valeur; }
    } else {
      set.addToken({ type: op.type, name: op.token, value: op.valeur });
      journal.push({ t: 'token-cree', set: op.jeu, nom: op.token });
    }
  }
  let theme;
  if (p.theme.mode === 'new') {
    theme = cat().themes.find((x) => x.group === p.theme.groupe && x.name === p.theme.nom);
    if (!theme) { theme = cat().addTheme({ group: p.theme.groupe, name: p.theme.nom }); journal.push({ t: 'theme-cree', id: theme.id }); }
  } else {
    theme = cat().themes.find((x) => x.id === p.theme.id);
  }
  const inTheme = new Set(theme.activeSets.map((s) => s.name));
  for (const n of p.setsTheme) {
    if (inTheme.has(n)) continue;
    const s = cat().sets.find((x) => x.name === n);
    if (!s) continue;
    theme.addSet(s);                               // Penpot 2.17 : l'objet jeu est exigé, pas son nom
    journal.push({ t: 'theme-set', themeId: theme.id, nom: n });
  }
  if (activate && !theme.active) { theme.toggleActive(); journal.push({ t: 'theme-active', themeId: theme.id }); }
}

function rollback(journal) {
  const c = cat();
  for (const j of journal.slice().reverse()) {
    try {
      if (j.t === 'theme-active') { const th = c.themes.find((x) => x.id === j.themeId); if (th && th.active) th.toggleActive(); }
      else if (j.t === 'theme-set') { const th = c.themes.find((x) => x.id === j.themeId); const s = c.sets.find((x) => x.name === j.nom); if (th && s) th.removeSet(s); }
      else if (j.t === 'token-maj') { const s = c.sets.find((x) => x.name === j.set); const k = s && s.tokens.find((x) => x.name === j.nom); if (k) k.value = j.ancienne; }
      else if (j.t === 'token-cree') { const s = c.sets.find((x) => x.name === j.set); const k = s && s.tokens.find((x) => x.name === j.nom); if (k) k.remove(); }
      else if (j.t === 'set-cree') { const s = c.sets.find((x) => x.name === j.nom); if (s && s.tokens.length === 0) s.remove(); }
      else if (j.t === 'theme-cree') { const th = c.themes.find((x) => x.id === j.id); if (th) th.remove(); }
    } catch (e) { /* on continue : mieux vaut défaire le maximum */ }
  }
}

function apply(m) {
  const p = plan(m);
  if (p.erreurs.length) throw new CodedError(p.erreurs[0].code, p.erreurs[0].vars);
  const journal = [];
  let block = null;
  try { block = penpot.history.undoBlockBegin(); } catch (e) { /* facultatif */ }
  try {
    execute(p, m.activer, journal);
  } catch (e) {
    rollback(journal);                             // retour arrière complet si l'écriture échoue en route
    throw new CodedError('WRITE_ABORTED', { message: String((e && e.message) || e) });
  } finally {
    try { if (block) penpot.history.undoBlockFinish(block); } catch (e) { /* facultatif */ }
  }
  lastJournal = journal;
  return { rapport: p.rapport, annulable: true };
}

function undo() {
  if (!lastJournal) throw new CodedError('NOTHING_TO_UNDO');
  let block = null;
  try { block = penpot.history.undoBlockBegin(); } catch (e) { /* facultatif */ }
  try { rollback(lastJournal); } finally { try { if (block) penpot.history.undoBlockFinish(block); } catch (e) { /* facultatif */ } }
  lastJournal = null;
  return true;
}

// ================================================================ messages (protocole { type, reqId, payload })
const handlers = {
  ready: () => { pushState(); return true; },
  plan: (m) => plan(m),
  apply: (m) => { const r = apply(m); pushState(); return r; },
  undo: () => { undo(); pushState(); return true; },
  setSetting: ({ key, value }) => { try { penpot.localStorage.setItem(key, value); } catch (e) { /* noop */ } return true; },
};

penpot.ui.onMessage(async (msg) => {
  if (!msg || !msg.type) return;
  const reply = (extra) => penpot.ui.sendMessage({ type: 'reply', reqId: msg.reqId, ...extra });
  if (!handlers[msg.type]) { reply({ error: err('UNKNOWN_ACTION', { type: String(msg.type) }) }); return; }
  try {
    reply({ result: await handlers[msg.type](msg.payload || {}) });
  } catch (e) {
    reply({ error: e instanceof CodedError ? { code: e.code, vars: e.vars } : err('UNEXPECTED', { message: String((e && e.message) || e) }) });
  }
});

penpot.on('selectionchange', pushState);
