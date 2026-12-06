/* Logique pure (sans Penpot, sans DOM) : constantes, niveaux, références, noms de fondations, deltas. */

export const SIZE_TYPES = [
  'spacing', 'sizing', 'dimension', 'borderRadius',
  'borderWidth', 'fontSizes', 'letterSpacing', 'typography',
];

// Préfixes des fondations littérales créées pour une valeur libre (suivent les motifs du fichier).
export const FOUNDATION_PREFIXES = {
  spacing: 'spacing.dense', borderRadius: 'radius.dense', fontSizes: 'font.size',
  borderWidth: 'border.width', sizing: 'sizing', dimension: 'dimension', letterSpacing: 'letter-spacing',
};
export const foundationName = (type, v) =>
  (FOUNDATION_PREFIXES[type] || type) + '.' + String(v).replace(/^-/, 'neg-').replace(/\./g, '-');

/** Niveau d'un set d'après son préfixe : 01-… = 1 (fondation), 02-… = 2 (sémantique), 03-… = 3 (composants). */
export const level = (setName) => { const m = /^0?(\d)/.exec(setName); return m ? Number(m[1]) : 0; };

/** `{a.b}` -> `a.b` ; null si ce n'est pas une référence. */
export const refOf = (v) => {
  if (typeof v !== 'string') return null;
  const m = /^\{(.+)\}$/.exec(v.trim());
  return m ? m[1] : null;
};

/** Écart numérique entre deux valeurs résolues : { sign:'+'|'-', abs:number } ou null. */
export function delta(from, to) {
  const a = parseFloat(from), b = parseFloat(to);
  if (!Number.isFinite(a) || !Number.isFinite(b) || a === b) return null;
  const e = Math.round((b - a) * 100) / 100;
  return { sign: e > 0 ? '+' : '-', abs: Math.abs(e) };
}

/** Erreur à code : { code, vars } est transmis tel quel à l'interface, qui le traduit. */
export class CodedError extends Error {
  constructor(code, vars) { super(code); this.code = code; this.vars = vars || {}; }
}

/** Nom de variante par défaut. Volontairement NON traduit : il alimente les noms de jeux créés (02-Semantique-Tablette),
 *  qui suivent la convention penpot-token-naming quelle que soit la langue de l'interface. */
export const DEFAULT_VARIANT = 'Tablette';
