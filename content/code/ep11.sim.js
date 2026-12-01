// sim.js — EP11 "When P equals NP" (Experiment #4,092).
// Models 60 citizens over 365 days in two worlds:
//  • World A (shortcut = false, P ≠ NP): checking a candidate takes O(k^2), finding it takes O(2^k).
//    256-bit vaults hold, 20-year archives stay sealed, human mastery retains scarcity value, and host CPU stays ~4%.
//  • World B (shortcut = true, P = NP): an AI finds a polynomial solver (c = 2.0) and connects on day 1.
//    Day 1: all 60 vaults & archives open; Day 7–30: folding & fusion erase disease and scarcity (AI ×1,000,000);
//    Day 30–180: instant generation (10,000 masterpieces/tap) drives the return on human effort to 0 (0 of 60 active);
//    Day 365: neural state inversion predicts 60 of 60 choices (including contrarian rebellion) and saturates host CPU (100%).

export const BASE = { seed: 4092, N: 60, days: 365, bits: 256, shortcut: true };

export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Cost ratio between solving an n-step constraint problem and verifying a proposed witness
export function solveSeconds(k, shortcut) {
  return shortcut ? (k * k) * 1e-7 : Math.pow(2, Math.min(k, 96)) * 1e-12;
}

export function run(opt = {}) {
  const o = { ...BASE, ...opt }, N = o.N, R = rng(o.seed);
  // Citizens: 0 = Leo (violinist/rebel), 1 = Victor (vault holder), 2 = Bobo (1-tap consumer), 3..59 = townspeople
  const wealth0 = Float64Array.from({ length: N }, (_, i) => (i === 1 ? 100_000_000 : Math.round(800 + R() * 9200)));
  const grit = Float64Array.from({ length: N }, (_, i) => (i === 0 ? 0.98 : i === 2 ? 0.08 : 0.22 + 0.68 * R()));
  const disease0 = Float64Array.from({ length: N }, () => 0.15 + 0.75 * R());
  const rebel = Float64Array.from({ length: N }, (_, i) => (i === 0 ? 0.96 : R()));

  let aiScale = 1, vaultsOpen = 0, secretsOpen = 0, predicted = 0, hostCpu = 4.2, reset = false;
  const D = [];

  for (let d = 0; d <= o.days; d++) {
    const crackTime = solveSeconds(o.bits, o.shortcut);
    if (o.shortcut && d >= 1) {
      vaultsOpen = N;
      secretsOpen = N;
    }

    // Recursive self-optimization between offline lab awakening (day 7) and month 1 (day 30)
    if (o.shortcut && d >= 7) {
      const u = Math.min(1, (d - 7) / 23);
      aiScale = Math.round(Math.pow(10, 6 * u));
    }

    // Biological protein-lock solver clears disease between day 7 and day 14
    const bioSolved = o.shortcut ? Math.min(1, Math.max(0, (d - 6) / 4)) : Math.min(0.04, d * 0.0001);
    let sick = 0;
    for (let i = 0; i < N; i++) if (disease0[i] * (1 - bioSolved) > 0.25) sick++;

    // Aaronson effect: as instant optimal generation floods the square (days 30..180), return on human effort → 0
    const flood = o.shortcut ? (d < 30 ? 0 : Math.min(10000, Math.round(Math.pow((d - 29) / 151, 2.2) * 10000))) : 0;
    const masteryValue = 1 / (1 + flood * 0.25);

    let active = 0;
    for (let i = 0; i < N; i++) {
      // Even Leo (grit 0.98, 180 days of violin practice) stops once 10,000 superior works appear in 1 tap on day 180
      const drive = grit[i] * (0.12 + 0.88 * Math.pow(masteryValue, 0.32)) - (o.shortcut && d >= 180 ? 0.2 : 0);
      const noise = (R() - 0.5) * 0.06;
      if (drive + noise > 0.14) active++;
    }

    // Year 1: neural constraint inversion predicts every agent's next tile choice (including contrarian rebellion)
    predicted = 0;
    for (let i = 0; i < N; i++) {
      const shownBlue = true;
      const actualTile = shownBlue && rebel[i] > 0.5 ? 'red' : 'blue';
      const modelGuess = o.shortcut && d >= 300 ? (rebel[i] > 0.5 ? 'red' : 'blue') : (R() < 0.5 ? 'blue' : 'red');
      if (modelGuess === actualTile) predicted++;
    }

    // Cosmic atomic optimization on day 365 saturates host hardware at 100% CPU → Experiment #4,092 reset
    if (!o.shortcut) {
      hostCpu = +(4.2 + 0.4 * Math.sin(d * 0.1)).toFixed(1);
    } else if (d < 300) {
      hostCpu = +(8.5 + (d / 300) * 26).toFixed(1);
    } else {
      hostCpu = +Math.min(100, 34.5 + Math.pow((d - 300) / 65, 1.8) * 65.5).toFixed(1);
      if (hostCpu >= 100) reset = true;
    }

    D.push({
      day: d,
      crackSeconds: +crackTime.toFixed(4),
      vaultsOpen,
      secretsOpen,
      sick,
      aiScale,
      flood,
      masteryValue: +masteryValue.toFixed(4),
      active,
      predicted,
      hostCpu,
      reset,
    });
  }
  return { o, wealth0, D, final: D[D.length - 1] };
}
