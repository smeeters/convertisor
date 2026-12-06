/* That Changes Everything / Ça change tout — interface « Lanterne ». Communique avec plugin.js par messages
 * { type, reqId, payload }. Tous les textes passent par i18n.js ; le sandbox ne renvoie que des codes. */
import './ui.css';
import { LANGS, initLang, getLang, setLang, t, tn, num, errorText } from './i18n.js';
import { icType } from './icons.js';
import { delta, DEFAULT_VARIANT } from './core.js';

const $ = (id) => document.getElementById(id);

let etat = null;       // dernier état envoyé par le plugin (sélection, tokens, candidats, thèmes)
let mode = 'new';      // thème : 'new' | 'existing'
let vue = 'ed';        // 'ed' (édition) | 'ap' (aperçu) | 'res' (résultat)
let lastPlan = null, lastReport = null, undone = false;

// ================================================================ RPC
let reqSeq = 0; const pending = new Map();
function codedError(err) {
  const e = new Error(errorText(err && err.code, err && err.vars));
  e.code = err && err.code; e.vars = err && err.vars; return e;
}
function call(type, payload) {
  return new Promise((resolve, reject) => {
    const reqId = ++reqSeq;
    const timer = setTimeout(() => { if (pending.has(reqId)) { pending.delete(reqId); reject(new Error(t('rpc.timeout', { type }))); } }, 30000);
    pending.set(reqId, { resolve: (v) => { clearTimeout(timer); resolve(v); }, reject: (e) => { clearTimeout(timer); reject(e); } });
    parent.postMessage({ type, reqId, payload }, '*');
  });
}

const variante = () => $('variante').value.trim() || DEFAULT_VARIANT;

// ---------------------------------------------------------------- utilitaires DOM
function el(tag, cls, texte) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (texte !== undefined) e.textContent = texte;
  return e;
}
function option(valeur, texte) { const o = document.createElement('option'); o.value = valeur; o.textContent = texte; return o; }
function groupe(label) { const g = document.createElement('optgroup'); g.label = label; return g; }
function gras(texte) { return el('b', null, texte); }
function montrer(v) {
  const change = v !== vue;
  vue = v;
  $('ed').hidden = v !== 'ed' || !etat || !etat.selection;
  $('ap').hidden = v !== 'ap';
  $('res').hidden = v !== 'res';
  $('vide').hidden = !(v === 'ed' && (!etat || !etat.selection));
  if (change) document.querySelector('main').scrollTop = 0;
}
const typeLabel = (type) => (['borderRadius', 'spacing', 'sizing', 'dimension', 'borderWidth', 'fontSizes', 'letterSpacing', 'typography'].includes(type) ? t('type.' + type) : type);

// ---------------------------------------------------------------- tableau Desktop / Variante
function choixDe(l) {
  const sel = l.querySelector('select').value;
  const inp = l.querySelector('input');
  if (inp.value !== '' && !inp.disabled) {
    const n = Number(inp.value);
    return Number.isNaN(n) ? null : { kind: 'free', valeur: n };
  }
  if (sel.startsWith('s:')) return { kind: 'semantic', ref: '{' + sel.slice(2) + '}' };
  if (sel.startsWith('f:')) return { kind: 'foundation', ref: '{' + sel.slice(2) + '}' };
  return null;
}

// Valeur de la variante telle qu'elle résulterait du choix (lue dans les candidats déjà connus).
function valeurVariante(tk, ch) {
  if (!ch) return tk.resolu;
  if (ch.kind === 'free') return String(ch.valeur);
  const nom = ch.ref.slice(1, -1);
  const k = (etat.candidats[tk.type] || []).find((c) => c.name === nom);
  return k ? k.resolu : '?';
}

function majLigne(l) {
  const tk = l._t;
  const ch = choixDe(l);
  l.classList.toggle('change', !!ch);
  const val = valeurVariante(tk, ch);
  l.querySelector('.c-tab .v').textContent = ch ? num(val) : '=';
  const d = l.querySelector('.delta');
  d.textContent = '';
  if (ch) {
    const e = delta(tk.resolu, val);
    if (e) d.textContent = (e.sign === '+' ? '+' : '−') + num(e.abs);
  }
}

function majJeux() {
  const v = variante();
  $('hCompare').textContent = t('h.compare', { variant: v });
  $('thVar').textContent = v;
  const jeux = new Set();
  $('liste').querySelectorAll('.rw').forEach((l) => {
    majLigne(l);
    const ch = choixDe(l);
    if (ch) jeux.add((ch.kind === 'semantic' ? l._t.set : l._t.semSet) + '-' + v);   // noms de jeux : jamais traduits
  });
  $('jeux').textContent = jeux.size ? t('jeux.used', { sets: Array.from(jeux).join(', ') }) : t('jeux.none');
}

function construireLigne(tk, memo) {
  const l = el('div', 'rw');
  l._t = tk; l.dataset.name = tk.name; l.setAttribute('role', 'row');

  const cn = el('div', 'c-nom');
  const ic = document.createElement('span'); ic.innerHTML = icType(tk.type);
  const bloc = el('div');
  const nom = el('div', 'nom', tk.name); nom.title = tk.name;
  const chaine = tk.niveau === 3 ? (tk.sem ? t('chain.via', { sem: tk.sem }) : t('chain.noSem')) : tk.niveau === 2 ? t('chain.sem') : t('chain.directFound');
  const extra = [];
  if (tk.composants.length > 1) extra.push(t('extra.components', { n: tk.composants.length }));
  if (tk.sem && tk.conso > 1) extra.push(t('extra.shared', { n: tk.conso }));
  const sub = el('div', 'sub', [chaine].concat(extra).join(' · ')); sub.title = typeLabel(tk.type) + ' · ' + sub.textContent;
  bloc.append(nom, sub);
  const compsSel = (etat.composants || []).filter((c) => (tk.composants || []).indexOf(c.id) >= 0).map((c) => c.nom);
  const autres = (tk.utilisePar || []).filter((n) => n !== tk.name);
  if (compsSel.length || autres.length) {
    const d = document.createElement('details'); d.className = 'use';
    const sm = document.createElement('summary'); sm.textContent = t('use.summary');
    d.appendChild(sm);
    if (compsSel.length) d.appendChild(el('div', 'li-use', t('use.selection', { list: compsSel.join(', ') })));
    if (autres.length) d.appendChild(el('div', 'li-use', t('use.others', { sem: tk.sem, list: autres.join(', ') })));
    bloc.appendChild(d);
  }
  cn.append(ic.firstChild, bloc);

  const desk = el('div', 'c-desk', num(tk.resolu));
  const tab = el('div', 'c-tab'); tab.append(el('span', 'v', '='), el('span', 'delta'));

  const mod = el('div', 'c-mod');
  const s = document.createElement('select');
  s.setAttribute('aria-label', t('sel.aria', { name: tk.name }));
  s.appendChild(option('', t('sel.unchanged')));
  const cands = etat.candidats[tk.type] || [];
  if (tk.niveau === 3) {
    const g = groupe(t('sel.groupSem'));
    cands.filter((k) => k.niveau === 2 && k.name !== tk.sem).forEach((k) => g.appendChild(option('s:' + k.name, k.name + '  (' + num(k.resolu) + ')')));
    if (g.children.length) s.appendChild(g);
  }
  const peutLibre = !!tk.sem && tk.type !== 'typography';
  if (peutLibre) {
    const g = groupe(t('sel.groupFound'));
    cands.filter((k) => k.niveau === 1).forEach((k) => g.appendChild(option('f:' + k.name, k.name + '  (' + num(k.resolu) + ')')));
    if (g.children.length) s.appendChild(g);
  }
  const i = document.createElement('input');
  i.type = 'number'; i.placeholder = t('free.ph'); i.setAttribute('aria-label', t('free.aria', { name: tk.name }));
  i.disabled = !peutLibre;
  i.hidden = tk.type === 'typography';              // valeur composite : pas de saisie libre
  if (tk.niveau === 1) { s.disabled = true; l.classList.add('bloque'); }
  const w = el('div', 'sel'); w.innerHTML = icType(tk.type); w.appendChild(s);
  mod.append(w, i);

  const m = memo[tk.name];
  if (m) { s.value = m.ref; i.value = m.val; }
  s.addEventListener('change', () => { if (s.value) i.value = ''; majJeux(); });
  i.addEventListener('input', () => { if (i.value !== '') s.value = ''; majJeux(); });
  l.append(cn, desk, tab, mod);
  return l;
}

function rendre() {
  if (!etat || !etat.selection) { montrer('ed'); return; }
  const liste = $('liste');
  const memo = {};
  liste.querySelectorAll('.rw').forEach((l) => { memo[l.dataset.name] = { ref: l.querySelector('select').value, val: l.querySelector('input').value }; });
  liste.textContent = '';

  const chips = $('composants'); chips.textContent = '';
  etat.composants.forEach((c) => {
    const ch = el('span', 'chip');
    ch.append(el('span', null, tn('chip.tokens', c.nbTokens, { name: c.nom })));
    if (c.nbFixes || c.nbManquants) {
      const p = el('span', 'pt'); p.title = t('chip.tip', { fixes: c.nbFixes, missing: c.nbManquants }); ch.append(p);
    }
    chips.appendChild(ch);
  });

  $('aucun').hidden = etat.tokens.length > 0;
  etat.tokens.forEach((tk) => liste.appendChild(construireLigne(tk, memo)));
  majJeux();

  const ex = $('themeExistant'); const cur = ex.value; ex.textContent = '';
  etat.themes.forEach((th) => ex.appendChild(option(th.id, (th.group ? th.group + ' / ' : '') + th.name)));
  if (cur) ex.value = cur;
}

// ---------------------------------------------------------------- charge utile commune (aperçu + application)
function payload() {
  const tokens = [];
  $('liste').querySelectorAll('.rw').forEach((l) => {
    const choix = choixDe(l);
    if (choix) tokens.push({ name: l._t.name, choix });
  });
  return {
    variante: variante(), tokens, themeMode: mode,
    themeGroup: $('themeGroup').value.trim(), themeName: $('themeName').value.trim(),
    themeId: $('themeExistant').value, activer: $('activer').checked,
  };
}

// ---------------------------------------------------------------- aperçu et rapport
const ACTION_CLASS = { creer: 'p', maj: 'w', identique: 'n' };
const STATUT_CLASS = { converti: 'p', partiel: 'w', 'non-converti': 'f' };

function section(titre) { const b = el('div', 'bloc'); b.appendChild(el('h3', null, titre)); return b; }
function limiter(liste, max, fabrique, parent) {
  liste.slice(0, max).forEach((x) => parent.appendChild(fabrique(x)));
  if (liste.length > max) parent.appendChild(el('div', 'mut', t('more', { n: liste.length - max })));
}

function rendreRapport(r, cible) {
  const sum = el('div', 'sum');
  const p = (txt, c) => el('span', 'pill ' + c, txt);
  sum.append(p(tn('sum.components', r.resume.total), 'n'));
  sum.append(p(t('sum.converted', { n: r.resume.convertis }), 'p'));
  if (r.resume.partiels) sum.append(p(t('sum.partial', { n: r.resume.partiels }), 'w'));
  if (r.resume.nonConvertis) sum.append(p(t('sum.notConverted', { n: r.resume.nonConvertis }), 'f'));
  cible.appendChild(sum);

  const bc = section(t('block.components'));
  r.composants.forEach((c) => {
    const carte = el('div', 'cmp');
    const tete = el('div', 'tete'); tete.append(el('span', null, c.nom));
    tete.append(el('span', 'pill ' + STATUT_CLASS[c.statut], t('status.' + c.statut)));
    carte.appendChild(tete);
    carte.appendChild(el('div', 'mut', c.modifies.length ? t('cmp.touched', { n: c.modifies.length, list: c.modifies.join(', ') }) : t('cmp.none')));
    bc.appendChild(carte);
  });
  cible.appendChild(bc);

  const manquants = [];
  r.composants.forEach((c) => c.manquants.forEach((m) => manquants.push({ c: c.nom, ...m })));
  const bm = section(t('block.missing'));
  if (!manquants.length) bm.appendChild(el('div', 'mut', t('none')));
  limiter(manquants, 40, (m) => {
    const li = el('div', 'li'); li.append(gras(m.token), el('span', 'mut', m.c + ' › ' + m.calque + ' — ' + t('missing.' + m.raison))); return li;
  }, bm);
  cible.appendChild(bm);

  const fixes = [];
  r.composants.forEach((c) => c.fixes.forEach((f) => fixes.push({ c: c.nom, ...f })));
  const bf = section(t('block.fixed'));
  if (!fixes.length) bf.appendChild(el('div', 'mut', t('none')));
  limiter(fixes, 40, (f) => {
    const li = el('div', 'li'); li.append(gras(t('prop.' + f.prop) + ' = ' + num(f.valeur)), el('span', 'mut', f.c + ' › ' + f.calque)); return li;
  }, bf);
  cible.appendChild(bf);
}

function rendreApercu(plan) {
  const c = $('apContenu'); c.textContent = '';
  if (plan.erreurs.length) {
    const a = el('div', 'alert ko'); plan.erreurs.forEach((e) => a.appendChild(el('div', null, errorText(e.code, e.vars)))); c.appendChild(a);
  }
  if (plan.avertissements.length) {
    const a = el('div', 'alert warn'); plan.avertissements.forEach((e) => a.appendChild(el('div', null, t('warn.' + e.code, e.vars)))); c.appendChild(a);
  }
  if (plan.ops.length || plan.fondations.length) {
    const b = section(t('block.write'));
    plan.fondations.forEach((f) => {
      const li = el('div', 'li'); li.append(el('span', 'pill p', t('act.creer')), gras(f.nom), el('span', 'mut', t('foundation.in', { set: f.set })), el('span', 'vals', '= ' + num(f.valeur))); b.appendChild(li);
    });
    plan.ops.forEach((o) => {
      const li = el('div', 'li');
      li.append(el('span', 'pill ' + ACTION_CLASS[o.action], t('act.' + o.action)), gras(o.token), el('span', 'mut', t('in.set', { set: o.jeu })), el('span', 'vals', num(o.avant) + ' → ' + num(o.apres)));
      b.appendChild(li);
    });
    c.appendChild(b);
  }
  if (plan.theme) {
    const b = section(t('block.theme'));
    const li = el('div', 'li');
    li.append(gras((plan.theme.groupe ? plan.theme.groupe + ' / ' : '') + plan.theme.nom), el('span', 'mut', plan.theme.existe ? t('theme.existingTag') : t('theme.newTag')));
    b.appendChild(li);
    b.appendChild(el('div', 'mut', t('theme.sets', { sets: plan.setsTheme.join(', ') })));
    c.appendChild(b);
  }
  if (plan.rapport) { c.appendChild(el('h2', null, t('h.reportPlanned'))); rendreRapport(plan.rapport, c); }
  $('appliquer').disabled = plan.erreurs.length > 0;
}

function rendreResultat() {
  const c = $('resContenu'); c.textContent = '';
  if (undone) {
    c.appendChild(el('div', 'alert warn', t('undo.done')));
    $('defaire').hidden = true;
  } else if (lastReport) {
    rendreRapport(lastReport, c);
    $('defaire').hidden = false;
  }
}

// ---------------------------------------------------------------- langue
function applyStatic() {
  const lang = getLang();
  document.documentElement.lang = lang;
  document.title = t('app.title');
  document.querySelectorAll('[data-i18n]').forEach((e) => { e.textContent = t(e.dataset.i18n); });
  document.querySelectorAll('[data-i18n-aria]').forEach((e) => { e.setAttribute('aria-label', t(e.dataset.i18nAria)); });
  document.querySelectorAll('[data-i18n-ph]').forEach((e) => { e.placeholder = t(e.dataset.i18nPh); });
  document.querySelectorAll('.lang button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
}
function rerender() {
  applyStatic();
  rendre();
  if (lastPlan) rendreApercu(lastPlan);
  rendreResultat();
}
function changeLang(lang) {
  if (!LANGS.includes(lang) || lang === getLang()) return;
  setLang(lang);
  call('setSetting', { key: 'lang', value: lang }).catch(() => {});
  rerender();
}
document.querySelectorAll('.lang button').forEach((b) => { b.onclick = () => changeLang(b.dataset.lang); });

// ---------------------------------------------------------------- événements
$('variante').addEventListener('input', majJeux);

document.querySelectorAll('#mode button').forEach((bt) => bt.addEventListener('click', () => {
  mode = bt.dataset.mode;
  document.querySelectorAll('#mode button').forEach((x) => x.setAttribute('aria-pressed', String(x === bt)));
  $('blocNew').hidden = mode !== 'new';
  $('themeExistant').hidden = mode !== 'existing';
}));

function afficherErreurApercu(e) { const b = $('msgAp'); b.hidden = false; b.className = 'alert ko'; b.textContent = e.message; }

$('apercu').addEventListener('click', async () => {
  $('apercu').disabled = true;
  try { lastPlan = await call('plan', payload()); rendreApercu(lastPlan); $('msgAp').hidden = true; montrer('ap'); }
  catch (e) { console.error(e); } finally { $('apercu').disabled = false; }
});
$('retour').addEventListener('click', () => montrer('ed'));
$('appliquer').addEventListener('click', async () => {
  $('appliquer').disabled = true;
  try {
    const r = await call('apply', payload());
    lastReport = r.rapport; undone = false; rendreResultat(); $('defaire').disabled = false; montrer('res');
  } catch (e) { afficherErreurApercu(e); $('appliquer').disabled = false; }
});
$('defaire').addEventListener('click', async () => {
  $('defaire').disabled = true;
  try { await call('undo'); undone = true; rendreResultat(); }
  catch (e) { const c = $('resContenu'); c.textContent = ''; c.appendChild(el('div', 'alert ko', e.message)); $('defaire').hidden = true; }
  finally { $('defaire').disabled = false; }
});
$('terminer').addEventListener('click', () => montrer('ed'));

window.addEventListener('message', (ev) => {
  if (ev.source !== window.parent) return;           // n'accepte que les messages de Penpot
  const m = ev.data; if (!m || !m.type) return;
  if (m.type === 'reply') { const p = pending.get(m.reqId); if (!p) return; pending.delete(m.reqId); m.error ? p.reject(codedError(m.error)) : p.resolve(m.result); }
  else if (m.type === 'state') {
    etat = m.payload; rendre();
    if (vue === 'ap') montrer('ed');                  // la sélection a changé : l'aperçu n'est plus valable
    else montrer(vue);
  }
});

// ---------------------------------------------------------------- démarrage
initLang();
$('variante').value = DEFAULT_VARIANT;
applyStatic();
call('ready').catch(() => {});
