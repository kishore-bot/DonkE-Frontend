const KEY = 'donke.guide.home';
const VERSION = '1';

/** True once this browser has finished or skipped the home tour. Raise VERSION to show a revised tour again. */
export function guideSeen(): boolean {
  try {
    return localStorage.getItem(KEY) === VERSION;
  } catch {
    return true; // Storage blocked: never nag on every visit.
  }
}

export function markGuideSeen(): void {
  try {
    localStorage.setItem(KEY, VERSION);
  } catch {
    // Private mode or blocked storage: the tour simply shows again next visit.
  }
}
