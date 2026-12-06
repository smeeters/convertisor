/* Icônes par type de token (tracés simples, trait 2 px). Les libellés passent par i18n (type.<type>). */
export const TYPE_ICONS = {
  borderRadius: '<path d="M5 20V12a7 7 0 0 1 7-7h8"/>',
  spacing: '<path d="M4 5v14M20 5v14M8 12h8M10 10l-2 2 2 2M14 10l2 2-2 2"/>',
  sizing: '<rect x="4" y="4" width="16" height="16" rx="1"/><path d="M9 15l6-6M11 9h4v4"/>',
  dimension: '<rect x="3" y="9" width="18" height="6" rx="1"/><path d="M7 9v3M11 9v2M15 9v3M19 9v2"/>',
  borderWidth: '<path d="M4 6h16" stroke-width="1"/><path d="M4 12h16" stroke-width="2.5"/><path d="M4 18.5h16" stroke-width="4"/>',
  fontSizes: '<path d="M3 19l5-12 5 12M5 14h6M15 19l3-7 3 7M16 17h4"/>',
  letterSpacing: '<path d="M3 5v14M21 5v14M8 17l4-10 4 10M9.5 13h5"/>',
  typography: '<path d="M5 7V5h14v2M12 5v14M9 19h6"/>',
};
export function icType(type) {
  return `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${TYPE_ICONS[type] || ''}</svg>`;
}
