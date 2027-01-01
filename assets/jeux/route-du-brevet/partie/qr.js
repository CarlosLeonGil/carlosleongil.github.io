/* ===================== Garder sa partie (2/3) : QR code =====================
   Encodeur réduit au nécessaire (ISO/IEC 18004) : correction de niveau L, suffisante sur un écran, versions 1 à 25, un segment d'octets
   (l'adresse) puis un segment alphanumérique (le code, plus compact ainsi). qrCarres rend une grille de booléens. Les tests relisent
   le résultat avec un décodeur indépendant (jsQR). */
const QR_EC = [7, 10, 15, 20, 26, 18, 20, 24, 30, 18, 20, 24, 26, 30, 22, 24, 28, 30, 28, 28, 28, 28, 30, 30, 26];   // octets de correction par bloc
const QR_BLOCS = [1, 1, 1, 1, 1, 2, 2, 2, 2, 4, 4, 4, 4, 4, 6, 6, 6, 6, 7, 8, 8, 9, 9, 10, 12];
const QR_ALPHA = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ $%*+-./:';
function qrBrut(v) { let n = (16 * v + 128) * v + 64; if (v >= 2) { const a = Math.floor(v / 7) + 2; n -= (25 * a - 10) * a - 55; if (v >= 7) n -= 36; } return n; }
const qrOctets = v => Math.floor(qrBrut(v) / 8) - QR_EC[v - 1] * QR_BLOCS[v - 1];
function qrMult(x, y) { let z = 0; for (let i = 7; i >= 0; i--) { z = z << 1 ^ (z >>> 7) * 0x11D; z ^= (y >>> i & 1) * x; } return z; }
function qrDiviseur(n) { const r = Array(n).fill(0); r[n - 1] = 1; let a = 1; for (let i = 0; i < n; i++) { for (let j = 0; j < n; j++) { r[j] = qrMult(r[j], a); if (j + 1 < n) r[j] ^= r[j + 1]; } a = qrMult(a, 2); } return r; }
function qrReste(data, div) { const r = div.map(() => 0); for (const b of data) { const f = b ^ r.shift(); r.push(0); div.forEach((c, i) => { r[i] ^= qrMult(c, f); }); } return r; }

function qrDonnees(texte, alpha) {
  const octets = [...new TextEncoder().encode(texte)];
  for (let v = 1; v <= QR_EC.length; v++) {
    const bits = [], poser = (x, n) => { for (let i = n - 1; i >= 0; i--) bits.push(x >>> i & 1); }, g = v < 10 ? 0 : 1;
    poser(4, 4); poser(octets.length, [8, 16][g]); octets.forEach(o => poser(o, 8));
    poser(2, 4); poser(alpha.length, [9, 11][g]);
    for (let i = 0; i < alpha.length; i += 2) { const a = QR_ALPHA.indexOf(alpha[i]); if (i + 1 < alpha.length) poser(a * 45 + QR_ALPHA.indexOf(alpha[i + 1]), 11); else poser(a, 6); }
    const place = 8 * qrOctets(v); if (bits.length > place) continue;
    poser(0, Math.min(4, place - bits.length)); while (bits.length % 8) bits.push(0);
    const data = []; for (let i = 0; i < bits.length; i += 8) data.push(parseInt(bits.slice(i, i + 8).join(''), 2));
    for (let b = 0xEC; data.length < place / 8; b ^= 0xEC ^ 0x11) data.push(b);
    return { v, data };
  }
  return null;
}
function qrEntrelacer(v, data) {
  const nb = QR_BLOCS[v - 1], ec = QR_EC[v - 1], brut = Math.floor(qrBrut(v) / 8), courts = nb - brut % nb, L = Math.floor(brut / nb), div = qrDiviseur(ec), blocs = [];
  for (let i = 0, k = 0; i < nb; i++) { const d = data.slice(k, k + L - ec + (i < courts ? 0 : 1)); k += d.length; const r = qrReste(d, div); if (i < courts) d.push(null); blocs.push([...d, ...r]); }
  const res = []; for (let i = 0; i < blocs[0].length; i++) for (const b of blocs) if (b[i] !== null) res.push(b[i]); return res;
}
function qrCarres(texte, alpha) {
  const lu = qrDonnees(texte, alpha); if (!lu) return null;
  const { v } = lu, N = 17 + 4 * v, m = Array.from({ length: N }, () => Array(N).fill(false)), fixe = Array.from({ length: N }, () => Array(N).fill(false));
  const poser = (x, y, b) => { m[y][x] = !!b; fixe[y][x] = true; };
  for (let i = 0; i < N; i++) { poser(6, i, i % 2 === 0); poser(i, 6, i % 2 === 0); }
  for (const [cx, cy] of [[3, 3], [N - 4, 3], [3, N - 4]]) for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) { const x = cx + dx, y = cy + dy, d = Math.max(Math.abs(dx), Math.abs(dy)); if (x >= 0 && x < N && y >= 0 && y < N) poser(x, y, d !== 2 && d !== 4); }
  const reperes = []; if (v > 1) { const n = Math.floor(v / 7) + 2, pas = Math.ceil((v * 4 + 4) / (n * 2 - 2)) * 2; for (let i = 0, p = N - 7; i < n - 1; i++, p -= pas) reperes.unshift(p); reperes.unshift(6); }
  const der = reperes.length - 1;
  reperes.forEach((cx, i) => reperes.forEach((cy, j) => { if ((i === 0 && j === 0) || (i === 0 && j === der) || (i === der && j === 0)) return; for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) poser(cx + dx, cy + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1); }));
  if (v >= 7) { let r = v; for (let i = 0; i < 12; i++) r = r << 1 ^ (r >>> 11) * 0x1F25; const b = v << 12 | r; for (let i = 0; i < 18; i++) { const x = N - 11 + i % 3, y = Math.floor(i / 3); poser(x, y, b >>> i & 1); poser(y, x, b >>> i & 1); } }
  const format = masque => {
    const d = 1 << 3 | masque; let r = d; for (let i = 0; i < 10; i++) r = r << 1 ^ (r >>> 9) * 0x537; const b = (d << 10 | r) ^ 0x5412, bit = i => b >>> i & 1;
    for (let i = 0; i <= 5; i++) poser(8, i, bit(i)); poser(8, 7, bit(6)); poser(8, 8, bit(7)); poser(7, 8, bit(8)); for (let i = 9; i < 15; i++) poser(14 - i, 8, bit(i));
    for (let i = 0; i < 8; i++) poser(N - 1 - i, 8, bit(i)); for (let i = 8; i < 15; i++) poser(8, N - 15 + i, bit(i)); poser(8, N - 8, 1);
  };
  format(0);
  const mots = qrEntrelacer(v, lu.data); let i = 0;
  for (let d = N - 1; d >= 1; d -= 2) { if (d === 6) d = 5; for (let k = 0; k < N; k++) for (let j = 0; j < 2; j++) { const x = d - j, y = (d + 1 & 2) === 0 ? N - 1 - k : k; if (!fixe[y][x] && i < mots.length * 8) { m[y][x] = !!(mots[i >>> 3] >>> 7 - (i & 7) & 1); i++; } } }
  const MASQUES = [(x, y) => (x + y) % 2, (x, y) => y % 2, x => x % 3, (x, y) => (x + y) % 3, (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2, (x, y) => x * y % 2 + x * y % 3, (x, y) => (x * y % 2 + x * y % 3) % 2, (x, y) => ((x + y) % 2 + x * y % 3) % 2];
  const basculer = f => { for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (!fixe[y][x] && f(x, y) === 0) m[y][x] = !m[y][x]; };
  /* Le masque qui laisse le moins de longues suites et de pavés d'une même couleur. */
  const cout = () => {
    let c = 0; for (const sens of [0, 1]) for (let a = 0; a < N; a++) for (let b = 1, suite = 1; b <= N; b++) { const lire = k => (sens ? m[k][a] : m[a][k]); if (b < N && lire(b) === lire(b - 1)) suite++; else { if (suite >= 5) c += suite - 2; suite = 1; } }
    for (let y = 1; y < N; y++) for (let x = 1; x < N; x++) if (m[y][x] === m[y][x - 1] && m[y][x] === m[y - 1][x] && m[y][x] === m[y - 1][x - 1]) c += 3; return c;
  };
  let choix = 0, mieux = Infinity; MASQUES.forEach((f, k) => { basculer(f); format(k); const c = cout(); if (c < mieux) { mieux = c; choix = k; } basculer(f); });
  basculer(MASQUES[choix]); format(choix); return m;
}
