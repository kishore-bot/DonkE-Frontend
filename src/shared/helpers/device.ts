type Hardware = Navigator & { deviceMemory?: number };

/**
 * False on phones with little memory or few cores, where a decorative WebGL
 * scene competes with scrolling and taps. Browsers that do not report a value
 * are treated as capable.
 */
export function richGraphics(): boolean {
  const hardware = navigator as Hardware;
  return (hardware.deviceMemory ?? 8) >= 4 && (navigator.hardwareConcurrency ?? 8) >= 4;
}
