const PALETTES: ReadonlyArray<readonly [string, string]> = [
  ['#0e7490', '#22d3ee'],
  ['#7c3aed', '#c084fc'],
  ['#be123c', '#fb7185'],
  ['#15803d', '#4ade80'],
  ['#b45309', '#fbbf24'],
  ['#1d4ed8', '#60a5fa'],
];

/** Dégradé de couleurs stable pour une destination (même texte = mêmes couleurs). */
export function bannerGradient(text: string): string {
  let hash = 0;
  for (let i = 0; i < text.length; i++) {
    hash = (hash * 31 + text.charCodeAt(i)) >>> 0;
  }
  const [from, to] = PALETTES[hash % PALETTES.length];
  return `linear-gradient(135deg, ${from}, ${to})`;
}

/** Première lettre de la destination, affichée sur la bannière. */
export function destinationInitial(text: string): string {
  return text.trim().charAt(0).toUpperCase() || '?';
}
