/** Which GLB clip plays for each motion, and the procedural pose used with it. */
export const profiles = {
  strike: { clips: /strike|action|attack/i, yaw: -.58, tilt: -.12, lift: .13 },
  resolve: { clips: /resolve|victory|celebrat/i, yaw: .35, tilt: -.08, lift: .27 },
  victory: { clips: /^victory$/i, yaw: .7, tilt: .14, lift: .46 },
  transform: { clips: /^transform$/i, yaw: 2.3, tilt: -.18, lift: .55 },
  salute: { clips: /salute|bow/i, yaw: -.16, tilt: .22, lift: .10 },
  flourish: { clips: /flourish|fan[_ -]?emote/i, yaw: 1.12, tilt: -.17, lift: .23 },
};
