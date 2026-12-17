/** Dibujos de los formatos de un simposio (src/components/DibujoFormato.astro). */
export const DIBUJOS_FORMATO = ['mesa', 'poster', 'oral', 'red'] as const;
export type DibujoFormato = (typeof DIBUJOS_FORMATO)[number];
