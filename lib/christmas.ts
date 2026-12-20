/** Christmas season window: 1 Dec → 6 Jan (inclusive), based on the visitor's local date. */
export function isChristmasSeason(date: Date = new Date()): boolean {
  const month = date.getMonth();
  return month === 11 || (month === 0 && date.getDate() <= 6);
}

/**
 * Inline (pre-paint) snippet that adds `xmas` to <html> during the season, so
 * edge-cached HTML always reflects the visitor's real date without hydration flicker.
 */
export const CHRISTMAS_INIT_SCRIPT =
  "try{var d=new Date(),m=d.getMonth();if(m===11||(m===0&&d.getDate()<=6))document.documentElement.classList.add('xmas')}catch(e){}";
