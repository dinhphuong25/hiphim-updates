/** Master switch to temporarily pause Tết decorations without removing the code. */
export const TET_EFFECTS_ENABLED = false;

/** Tết season window: 25 Dec → end of Feb (inclusive), based on the visitor's local date. */
export function isTetSeason(date: Date = new Date()): boolean {
  if (!TET_EFFECTS_ENABLED) return false;
  const month = date.getMonth();
  return (month === 11 && date.getDate() >= 25) || month === 0 || month === 1;
}

/**
 * Inline (pre-paint) snippet that adds `tet` to <html> during the Tết season, so
 * edge-cached HTML always reflects the visitor's real date without hydration flicker.
 */
export const TET_INIT_SCRIPT = TET_EFFECTS_ENABLED
  ? "try{var d=new Date(),m=d.getMonth();if((m===11&&d.getDate()>=25)||m===0||m===1)document.documentElement.classList.add('tet')}catch(e){}"
  : "";
