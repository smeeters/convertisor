/* i18n — dictionnaire EN/FR, détection de la langue, nombres localisés.
 * Langue effective : préférence mémorisée > langue du navigateur > anglais.
 * Le sandbox (plugin.js) ne renvoie que des CODES d'erreur ; l'interface les traduit via `err.<CODE>`.
 * Les noms de jeux de tokens créés (ex. 02-Semantique-Tablette) ne sont JAMAIS traduits
 * (convention penpot-token-naming). */

export const LANGS = ['en', 'fr'];
export const DEFAULT_LANG = 'en';

const DICT = {
  en: {
    'app.title': 'That Changes Everything',
    'lang.label': 'Language',
    'empty': 'Select one or more tokenized components (for example buttons).',
    'h.selected': 'Selected components',
    'h.compare': 'Desktop / {variant} comparison',
    'h.variant': 'Variant',
    'h.theme': 'Theme',
    'tbl.aria': 'Token comparison',
    'th.token': 'Token',
    'th.desktop': 'Desktop',
    'th.edit': 'Edit',
    'noTokens': 'No size token found in this selection.',
    'variant.aria': 'Variant name',
    'jeux.used': 'Sets used: {sets}',
    'jeux.none': 'No token changed yet.',
    'theme.aria': 'Theme',
    'theme.new': 'New theme',
    'theme.existing': 'Existing theme',
    'theme.group.ph': 'Group (default: device)',
    'theme.name.ph': 'Name (default: the variant)',
    'theme.activate': 'Activate the theme after creation',
    'theme.activateHint': '(may take a few seconds)',
    'btn.preview': 'Preview before applying',
    'btn.cancel': 'Cancel',
    'btn.apply': 'Apply',
    'btn.undo': 'Undo the conversion',
    'btn.done': 'Done',
    'h.preview': 'Preview before applying',
    'preview.hint': 'Nothing is changed in your file until you click "Apply".',
    'h.report': 'Conversion report',
    'h.reportPlanned': 'Planned report',
    'chain.via': 'via {sem}',
    'chain.noSem': 'no semantic',
    'chain.sem': 'semantic',
    'chain.directFound': 'direct foundation',
    'extra.components': '{n} components',
    'extra.shared': 'shared semantic ×{n}',
    'use.summary': 'Used by',
    'use.selection': 'Selection: {list}',
    'use.others': 'Other component tokens on {sem}: {list}',
    'chip.tokens.one': '{name} · {n} token',
    'chip.tokens.other': '{name} · {n} tokens',
    'chip.tip': '{fixes} fixed value(s), {missing} missing token(s)',
    'sel.aria': 'Replacement for {name}',
    'free.aria': 'Free value for {name}',
    'free.ph': 'free',
    'sel.unchanged': '— unchanged —',
    'sel.groupSem': 'Semantic · this component only',
    'sel.groupFound': 'Foundation · changes the semantic',
    'type.borderRadius': 'Radius',
    'type.spacing': 'Spacing',
    'type.sizing': 'Size',
    'type.dimension': 'Dimension',
    'type.borderWidth': 'Stroke width',
    'type.fontSizes': 'Font size',
    'type.letterSpacing': 'Letter spacing',
    'type.typography': 'Typography',
    'act.creer': 'Create',
    'act.maj': 'Override',
    'act.identique': 'Same',
    'block.write': 'What will be written',
    'block.theme': 'Theme',
    'block.components': 'Components',
    'block.missing': 'Missing tokens',
    'block.fixed': 'Fixed values not converted',
    'foundation.in': 'foundation in {set}',
    'in.set': 'in {set}',
    'theme.existingTag': 'existing theme',
    'theme.newTag': 'new theme',
    'theme.sets': 'Linked sets: {sets}',
    'none': 'None.',
    'more': '… and {n} more',
    'sum.components.one': '{n} component',
    'sum.components.other': '{n} components',
    'sum.converted': '{n} converted',
    'sum.partial': '{n} partial',
    'sum.notConverted': '{n} not converted',
    'status.converti': 'Converted',
    'status.partiel': 'Partial',
    'status.non-converti': 'Not converted',
    'cmp.touched': '{n} token(s) concerned: {list}',
    'cmp.none': 'No token concerned',
    'missing.introuvable': 'token not found in the sets',
    'missing.sans-semantique': 'does not go through a semantic',
    'missing.fondation-directe': 'linked directly to a foundation',
    'prop.radius': 'radius',
    'prop.paddingLeft': 'left padding',
    'prop.paddingRight': 'right padding',
    'prop.paddingTop': 'top padding',
    'prop.paddingBottom': 'bottom padding',
    'prop.rowGap': 'vertical spacing',
    'prop.columnGap': 'horizontal spacing',
    'prop.fontSize': 'font size',
    'prop.strokeWidth': 'stroke width',
    'undo.done': 'Conversion undone: the sets, tokens and theme that were created have been removed.',
    'rpc.timeout': 'The plugin did not answer ({type}).',
    'err.UNKNOWN_ACTION': 'Unknown action: {type}.',
    'err.NO_SELECTION': 'No selection.',
    'err.NO_VARIANT_NAME': 'Give the variant a name (e.g. Tablet).',
    'err.NO_TOKEN_CHANGED': 'No token changed.',
    'err.NOT_IN_SELECTION': '"{name}" is no longer in the selection.',
    'err.NOT_COMPONENT_TOKEN': '"{name}" is not a component token.',
    'err.NOT_SEMANTIC': '"{ref}" is not a semantic token.',
    'err.NEEDS_SEMANTIC': '"{name}" does not go through a semantic: choose a semantic token.',
    'err.TYPO_FROM_SEMANTIC': '"{name}": typography is chosen among the semantic tokens.',
    'err.INVALID_FREE_VALUE': 'Invalid free value for "{name}".',
    'err.NAME_COLLISION': 'Name collision: "{a}" and "{b}" (a name cannot be the prefix of another).',
    'err.NO_FOUNDATION_SET': 'No foundation set (01-…) found.',
    'err.NOT_FOUNDATION': '"{ref}" is not a foundation.',
    'err.CONFLICT_VALUES': '"{token}" receives two different values (it is shared by several tokens or components of the batch).',
    'err.THEME_NOT_FOUND': 'Theme not found.',
    'err.WRITE_ABORTED': 'Writing was interrupted, everything has been undone: {message}',
    'err.NOTHING_TO_UNDO': 'Nothing to undo.',
    'err.UNEXPECTED': 'Unexpected error: {message}',
    'warn.SHARED_SEMANTIC': '"{sem}" is shared by {n} component tokens: they will all change in {variant}.'
  },
  fr: {
    'app.title': 'Ça change tout',
    'lang.label': 'Langue',
    'empty': 'Sélectionne un ou plusieurs composants tokenisés (par exemple des boutons).',
    'h.selected': 'Composants sélectionnés',
    'h.compare': 'Comparaison Desktop / {variant}',
    'h.variant': 'Variante',
    'h.theme': 'Thème',
    'tbl.aria': 'Comparaison des tokens',
    'th.token': 'Token',
    'th.desktop': 'Desktop',
    'th.edit': 'Modifier',
    'noTokens': 'Aucun token de taille trouvé sur cette sélection.',
    'variant.aria': 'Nom de la variante',
    'jeux.used': 'Jeux utilisés : {sets}',
    'jeux.none': 'Aucun token modifié pour l’instant.',
    'theme.aria': 'Thème',
    'theme.new': 'Nouveau thème',
    'theme.existing': 'Thème existant',
    'theme.group.ph': 'Groupe (défaut : appareil)',
    'theme.name.ph': 'Nom (défaut : la variante)',
    'theme.activate': 'Activer le thème après création',
    'theme.activateHint': '(peut prendre quelques secondes)',
    'btn.preview': 'Aperçu avant application',
    'btn.cancel': 'Annuler',
    'btn.apply': 'Appliquer',
    'btn.undo': 'Annuler la conversion',
    'btn.done': 'Terminer',
    'h.preview': 'Aperçu avant application',
    'preview.hint': 'Rien n\'est modifié dans ton fichier tant que tu n\'as pas cliqué sur « Appliquer ».',
    'h.report': 'Rapport de conversion',
    'h.reportPlanned': 'Rapport prévu',
    'chain.via': 'via {sem}',
    'chain.noSem': 'sans sémantique',
    'chain.sem': 'sémantique',
    'chain.directFound': 'fondation directe',
    'extra.components': '{n} composants',
    'extra.shared': 'sémantique partagé ×{n}',
    'use.summary': 'Utilisé par',
    'use.selection': 'Sélection : {list}',
    'use.others': 'Autres tokens de composants sur {sem} : {list}',
    'chip.tokens.one': '{name} · {n} token',
    'chip.tokens.other': '{name} · {n} tokens',
    'chip.tip': '{fixes} valeur(s) fixe(s), {missing} token(s) manquant(s)',
    'sel.aria': 'Remplacement pour {name}',
    'free.aria': 'Valeur libre pour {name}',
    'free.ph': 'libre',
    'sel.unchanged': '— inchangé —',
    'sel.groupSem': 'Sémantique · ce composant seulement',
    'sel.groupFound': 'Fondation · change le sémantique',
    'type.borderRadius': 'Rayon',
    'type.spacing': 'Espacement',
    'type.sizing': 'Taille',
    'type.dimension': 'Dimension',
    'type.borderWidth': 'Épaisseur de trait',
    'type.fontSizes': 'Taille de police',
    'type.letterSpacing': 'Interlettrage',
    'type.typography': 'Typographie',
    'act.creer': 'Créer',
    'act.maj': 'Surcharger',
    'act.identique': 'Identique',
    'block.write': 'Ce qui sera écrit',
    'block.theme': 'Thème',
    'block.components': 'Composants',
    'block.missing': 'Tokens manquants',
    'block.fixed': 'Valeurs fixes non converties',
    'foundation.in': 'fondation dans {set}',
    'in.set': 'dans {set}',
    'theme.existingTag': 'thème existant',
    'theme.newTag': 'nouveau thème',
    'theme.sets': 'Jeux rattachés : {sets}',
    'none': 'Aucun.',
    'more': '… et {n} autre(s)',
    'sum.components.one': '{n} composant',
    'sum.components.other': '{n} composants',
    'sum.converted': '{n} converti(s)',
    'sum.partial': '{n} partiel(s)',
    'sum.notConverted': '{n} non converti(s)',
    'status.converti': 'Converti',
    'status.partiel': 'Partiel',
    'status.non-converti': 'Non converti',
    'cmp.touched': '{n} token(s) concerné(s) : {list}',
    'cmp.none': 'Aucun token concerné',
    'missing.introuvable': 'token introuvable dans les jeux',
    'missing.sans-semantique': 'ne passe pas par un sémantique',
    'missing.fondation-directe': 'lié directement à une fondation',
    'prop.radius': 'rayon',
    'prop.paddingLeft': 'padding gauche',
    'prop.paddingRight': 'padding droit',
    'prop.paddingTop': 'padding haut',
    'prop.paddingBottom': 'padding bas',
    'prop.rowGap': 'espacement vertical',
    'prop.columnGap': 'espacement horizontal',
    'prop.fontSize': 'taille de police',
    'prop.strokeWidth': 'épaisseur de trait',
    'undo.done': 'Conversion annulée : jeux, tokens et thème créés ont été retirés.',
    'rpc.timeout': 'Le plugin n\'a pas répondu ({type}).',
    'err.UNKNOWN_ACTION': 'Action inconnue : {type}.',
    'err.NO_SELECTION': 'Aucune sélection.',
    'err.NO_VARIANT_NAME': 'Donne un nom à la variante (ex. Tablette).',
    'err.NO_TOKEN_CHANGED': 'Aucun token modifié.',
    'err.NOT_IN_SELECTION': '« {name} » n\'est plus dans la sélection.',
    'err.NOT_COMPONENT_TOKEN': '« {name} » n\'est pas un token de composant.',
    'err.NOT_SEMANTIC': '« {ref} » n\'est pas un token sémantique.',
    'err.NEEDS_SEMANTIC': '« {name} » ne passe pas par un sémantique : choisis un token sémantique.',
    'err.TYPO_FROM_SEMANTIC': '« {name} » : la typographie se choisit parmi les sémantiques.',
    'err.INVALID_FREE_VALUE': 'Valeur libre invalide pour « {name} ».',
    'err.NAME_COLLISION': 'Collision de nom : « {a} » et « {b} » (un nom ne peut pas être le préfixe d\'un autre).',
    'err.NO_FOUNDATION_SET': 'Aucun set de fondation (01-…) trouvé.',
    'err.NOT_FOUNDATION': '« {ref} » n\'est pas une fondation.',
    'err.CONFLICT_VALUES': '« {token} » reçoit deux valeurs différentes (il est partagé par plusieurs tokens ou composants du lot).',
    'err.THEME_NOT_FOUND': 'Thème introuvable.',
    'err.WRITE_ABORTED': 'Écriture interrompue, tout a été annulé : {message}',
    'err.NOTHING_TO_UNDO': 'Rien à annuler.',
    'err.UNEXPECTED': 'Erreur inattendue : {message}',
    'warn.SHARED_SEMANTIC': '« {sem} » est partagé par {n} tokens de composants : ils changeront tous en {variant}.'
  },
};

export { DICT };

function detectBrowserLang() {
  try {
    const langs = (typeof navigator !== 'undefined' && (navigator.languages || [navigator.language])) || [];
    for (const l of langs) {
      const base = String(l || '').slice(0, 2).toLowerCase();
      if (LANGS.includes(base)) return base;
    }
  } catch (e) { /* noop */ }
  return DEFAULT_LANG;
}

let current = null;
let activeStore = null;

/** `custom` : accesseur optionnel { get(key), set(key, value) } (ex. penpot.localStorage dans le sandbox).
 *  Sans accesseur : window.localStorage s'il est disponible. */
function makeStore(custom) {
  if (custom) return custom;
  try {
    if (typeof localStorage !== 'undefined') return { get: k => localStorage.getItem(k), set: (k, v) => localStorage.setItem(k, v) };
  } catch (e) { /* noop */ }
  return { get: () => null, set: () => {} };
}

export function initLang(store) {
  activeStore = makeStore(store);
  let saved = null;
  try { saved = activeStore.get('lang'); } catch (e) { /* noop */ }
  current = LANGS.includes(saved) ? saved : detectBrowserLang();
  return current;
}
export function getLang() { return current || initLang(); }
export function setLang(lang) {
  if (!LANGS.includes(lang)) return getLang();
  current = lang;
  try { (activeStore || makeStore()).set('lang', lang); } catch (e) { /* noop */ }
  return current;
}

/** Traduction + interpolation `{var}`. Retombe sur l'anglais, puis sur la clé. */
export function t(key, vars) {
  const lang = getLang();
  let str = (DICT[lang] && DICT[lang][key]) ?? DICT.en[key] ?? key;
  if (vars) for (const k in vars) str = str.split('{' + k + '}').join(String(vars[k]));
  return str;
}
/** Pluriel : clé `<key>.one` si n === 1, sinon `<key>.other` ; `{n}` est injecté. */
export function tn(key, n, vars) { return t(key + (n === 1 ? '.one' : '.other'), Object.assign({ n }, vars)); }
/** Nombres localisés dans un texte : « 0.5px » -> « 0,5px » en FR (les identifiants/noms ne passent pas par ici). */
export function num(n) { const s = String(n); return getLang() === 'fr' ? s.replace(/(\d)\.(\d)/g, '$1,$2') : s; }

/** Traduit une erreur renvoyée par le sandbox ou par core.js : { code, vars }. */
export function errorText(code, vars) {
  const key = 'err.' + code;
  return (DICT.en[key] ? t(key, vars) : t('err.UNEXPECTED', { message: (vars && vars.message) || code }));
}

export default { LANGS, DEFAULT_LANG, DICT, initLang, getLang, setLang, t, tn, num, errorText };
