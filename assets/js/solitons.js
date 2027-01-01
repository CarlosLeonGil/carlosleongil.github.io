// Solution exacte à deux solitons de l'équation de Korteweg–de Vries, écrite comme sur l'accueil :
//   ∂ₜu + ∂ₓ³u + u ∂ₓu = 0,   u = 12 ∂ₓ² ln τ,   τ = 1 + e^θ₁ + e^θ₂ + A e^(θ₁+θ₂),
//   θᵢ = kᵢx − kᵢ³t − ½ ln A,   A = ((k₁ − k₂)/(k₁ + k₂))².
// Un soliton seul a pour hauteur 3k² et pour vitesse k² : le plus haut est le plus rapide. Rencontre en x = 0, t = 0.
// Importé par main.js et par tools/formulas/solitons.mjs (image fixe).
const K1 = 1;
const K2 = 0.62;
const A = ((K1 - K2) / (K1 + K2)) ** 2;
const D = -Math.log(A) / 2;
export const T = 19;   // la rencontre se joue de −T à T

export function u(x, t) {
  const a = Math.exp(K1 * x - K1 ** 3 * t + D);
  const b = Math.exp(K2 * x - K2 ** 3 * t + D);
  const c = A * a * b;
  const s = K1 + K2;
  const tau = 1 + a + b + c;
  const d1 = (K1 * a + K2 * b + s * c) / tau;
  const d2 = (K1 * K1 * a + K2 * K2 * b + s * s * c) / tau;
  return 12 * (d2 - d1 * d1);
}

// Tracé SVG dans la boîte 0 0 1000 100 (x de −27 à 27, ligne de repos à y = 94)
export function trace(t) {
  let d = '';
  for (let i = 0; i <= 250; i++) d += `${i ? 'L' : 'M'}${i * 4} ${(94 - 29 * u(-27 + (54 * i) / 250, t)).toFixed(1)}`;
  return d;
}
