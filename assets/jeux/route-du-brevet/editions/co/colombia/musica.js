/* Les sons de l'univers Colombia, calculés par le navigateur : aucun enregistrement, donc rien à télécharger.
   - Pays et Pacífico : marimba de chonta, bombo et guasá, sur le balancement d'un currulao.
   - Andes : tiple et chucho sur un rythme de bambuco, et la corneta de la chiva au départ.
   Les petites mélodies sont inventées pour le jeu ; aucune ne reprend un air existant. */
const Musica = (() => {
  let ctx = null, salida = null, ruido = null, gesto = false;
  for (const t of ['pointerdown', 'keydown']) addEventListener(t, () => { gesto = true; }, { capture: true, passive: true });
  const ac = () => {
    if (!S.son || !gesto) return null;
    try {
      if (!ctx) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return null; ctx = new C(); salida = ctx.createGain(); salida.gain.value = .3; salida.connect(ctx.destination); }
      if (ctx.state === 'suspended') ctx.resume()?.catch?.(() => { /* page quittée avant le premier son */ });
      return ctx;
    } catch (e) { return null; }
  };
  const golpe = (c, f, t, d, g, f2) => { const o = c.createOscillator(), v = c.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d); v.gain.setValueAtTime(.0001, t); v.gain.exponentialRampToValueAtTime(g, t + .006); v.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(v); v.connect(salida); o.start(t); o.stop(t + d + .03); };
  const bombo = (t = 0, g = .7) => { const c = ac(); if (c) golpe(c, 118, c.currentTime + t, .34, g, 50); };
  /* Guasá du Pacífico, chucho des Andes : un tube de guadua plein de graines, donc un bruit bref et aigu. */
  const semillas = (t = 0, g = .1, d = .13, tono = 6200) => {
    const c = ac(); if (!c) return; const t0 = c.currentTime + t;
    if (!ruido) { ruido = c.createBuffer(1, c.sampleRate * .3, c.sampleRate); const x = ruido.getChannelData(0); for (let i = 0; i < x.length; i++) x[i] = Math.random() * 2 - 1; }
    const s = c.createBufferSource(), f = c.createBiquadFilter(), v = c.createGain(); s.buffer = ruido; f.type = 'bandpass'; f.frequency.value = tono; f.Q.value = .9; v.gain.setValueAtTime(.0001, t0); v.gain.linearRampToValueAtTime(g, t0 + d * .4); v.gain.exponentialRampToValueAtTime(.0001, t0 + d); s.connect(f); f.connect(v); v.connect(salida); s.start(t0); s.stop(t0 + d);
  };

  /* ---------- Marimba de chonta ----------
     L'accord de la marimba du Pacífico sud tend vers sept intervalles égaux par octave : 1 200 / 7 ≈ 171 cents en théorie, 161 en moyenne sur les
     instruments mesurés (C. Miñana Blasco, « Afinación de las marimbas en la costa pacífica colombiana », Universidad Nacional de Colombia ;
     humanas.unal.edu.co/colantropos/files/1514/5615/3583/marimbas.pdf). La note k a donc pour fréquence f₀·2^(k/7). */
  const lame = (k, t = 0, g = .5, d = .6) => { const c = ac(); if (!c) return; const f = 220 * 2 ** (k / 7), t0 = c.currentTime + t; golpe(c, f, t0, d, g); golpe(c, f * 3.9, t0, d * .25, g * .2); golpe(c, f * 9.2, t0, .05, g * .08); };
  /* Six croches par mesure ; chaque ligne donne les degrés de l'échelle, null pour un silence. */
  const currulao = (L, paso = .125) => L.forEach((k, i) => { if (k !== null) lame(k, i * paso, i % 3 ? .3 : .42, .5); if (i % 6 === 0 || i % 6 === 4) bombo(i * paso, .4); if (i % 3 !== 0) semillas(i * paso, .05, .09); });
  const marimba = {
    clic() { lame(9, 0, .2, .14); }, touche() { lame(12, 0, .1, .08); },
    bon() { lame(4, 0, .4); lame(6, .09, .4); lame(9, .18, .46, .8); }, faux() { bombo(0, .8); bombo(.17, .45); lame(0, .02, .16, .3); },
    refus() { lame(2, 0, .3, .2); lame(0, .12, .28, .26); }, tic() { lame(14, 0, .14, .05); },
    depart() { semillas(0, .1, .2); [0, 2, 4, 7].forEach((k, i) => lame(k, .05 + i * .08, .3, .4)); },
    etape() { currulao([4, null, 7, 6, 4, 7, 9, null, 7, 11, null, null]); }, relique() { currulao([4, 7, 4, 9, 7, 9, 11, 9, 11, 14, 11, 14, 16, null, 14, 18, null, null], .115); },
    deverrou() { bombo(0, .8); currulao([0, null, 4, 2, null, 6, 7, null, null], .14); }, tresor() { currulao([4, 7, 9, 11, 9, 11, 14, null, 11, 16, null, 14, 18, null, null], .12); }
  };

  /* ---------- Tiple ----------
     Douze cordes en quatre groupes de trois, ré, sol, si, mi : celle du milieu sonne une octave plus bas, sauf dans le groupe aigu
     (en.wikipedia.org/wiki/Colombian_tiple). Chaque corde est celle de Karplus et Strong (1983) : un souffle de bruit tourne dans une ligne à retard
     longue d'une période et perd ses aigus à chaque tour ; un filtre passe-tout ajuste la fraction d'échantillon qui manque, donc la justesse. */
  const GRUPOS = [62, 67, 71, 64], cuerdas = new Map();
  const pulsar = (X, sr, f, ini, g, vida) => {
    const P = sr / f - .5, N = Math.floor(P - .1), d = P - N, C = (1 - d) / (1 + d), rho = 10 ** (-3 / (f * vida)), B = new Float32Array(N), R = new Float32Array(N), dedo = Math.round(N * .17);
    let u = 0, media = 0; for (let i = 0; i < N; i++) { u = .45 * u + .55 * (Math.random() * 2 - 1); B[i] = u; }
    for (let i = 0; i < N; i++) { R[i] = B[i] - .8 * B[(i + N - dedo) % N]; media += R[i] / N; }
    let p = 0, xa = 0, ya = 0;
    for (let n = ini, i = 0, vuelta = 0; n < X.length; n++) {
      const v = vuelta ? R[i] : R[i] - media, x = rho * .5 * (v + p), y = C * x + xa - C * ya;
      X[n] += g * v; p = v; xa = x; ya = y; R[i] = y; if (++i === N) { i = 0; vuelta = 1; }
    }
  };
  const grupo = (c, j, traste) => {
    const k = `${j}:${traste}`; if (cuerdas.has(k)) return cuerdas.get(k);
    const sr = c.sampleRate, b = c.createBuffer(1, Math.ceil(sr * 1.6), sr), X = b.getChannelData(0), f = 440 * 2 ** ((GRUPOS[j] + traste - 69) / 12);
    pulsar(X, sr, f * 1.0012, 0, .66, 1.5); pulsar(X, sr, j === 3 ? f : f / 2, Math.round(sr * .003), .82, 2); pulsar(X, sr, f * .9988, Math.round(sr * .006), .66, 1.4);
    cuerdas.set(k, b); return b;
  };
  const toca = (j, traste, t = 0, g = .4, dura = 1.1) => {
    const c = ac(); if (!c) return; const s = c.createBufferSource(), v = c.createGain(), t0 = c.currentTime + t;
    s.buffer = grupo(c, j, traste); v.gain.setValueAtTime(g, t0); v.gain.setTargetAtTime(.0001, t0 + dura, dura < .1 ? .014 : .07); s.connect(v); v.connect(salida); s.start(t0); s.stop(t0 + dura + .4);
  };
  /* Accords : la case de chaque groupe, du grave à l'aigu. Rasgueo : les quatre groupes l'un après l'autre, vers le bas ou vers le haut. */
  const ACORDES = { sol: [0, 0, 0, 3], do: [2, 0, 1, 0], re7: [0, 2, 1, 2], mim: [2, 0, 0, 0] };
  const rasgueo = (a, t = 0, g = .2, dura = 1.1, sube = false) => ACORDES[a].forEach((tr, j) => toca(j, tr, t + (sube ? 3 - j : j) * .009, g, dura));
  /* Bambuco : deux basses à la noire puis un silence, comme à trois temps, et des accords par groupes de trois croches, comme à six huit ; le deuxième coup est
     étouffé (« aplatillado »). Une mesure = [accord, six notes de la mélodie, en demi-tons au-dessus du sol grave du premier groupe]. */
  const bambuco = (M, paso = .15, ini = 0) => M.forEach(([a, melodia], m) => {
    const t0 = ini + m * 6 * paso, fin = m === M.length - 1, A = ACORDES[a], bajo = a === 'sol' ? 1 : 0;
    toca(bajo, A[bajo], t0, .3, paso * 1.8); if (!fin) toca(1 - bajo, A[1 - bajo], t0 + 2 * paso, .26, paso * 1.6);
    if (fin) rasgueo(a, t0 + 3 * paso, .24, 1.2); else { rasgueo(a, t0 + paso, .16, .03, true); rasgueo(a, t0 + 3 * paso, .19, paso * .8); rasgueo(a, t0 + 4 * paso, .12, paso * .8, true); rasgueo(a, t0 + 5 * paso, .14, paso * .8); }
    melodia.forEach((k, i) => { if (k !== null) toca(3, 3 + k, t0 + i * paso, .42, fin && i > 2 ? 1.2 : paso * 1.7); });
    for (let i = 0; i < (fin ? 4 : 6); i++) semillas(t0 + i * paso, i % 3 ? .03 : .055, .07, 5200);
  });
  const FRASE = [['sol', [null, 0, 4, 7, null, 4]], ['do', [5, null, 9, 5, null, null]], ['re7', [null, 2, 5, 11, null, 9]], ['sol', [7, null, 4, 12, null, null]]];
  /* Corneta de la chiva : trois tuyaux accordés, comme le klaxon à air des bus des Andes. */
  const corneta = (f, t, d, g = .075) => {
    const c = ac(); if (!c) return; const t0 = c.currentTime + t, v = c.createGain(), b = c.createBiquadFilter();
    b.type = 'lowpass'; b.frequency.value = 2300; b.Q.value = 2; v.gain.setValueAtTime(.0001, t0); v.gain.linearRampToValueAtTime(g, t0 + .018); v.gain.setValueAtTime(g, t0 + d - .03); v.gain.linearRampToValueAtTime(.0001, t0 + d); b.connect(v); v.connect(salida);
    for (const q of [1, 1.26, 1.498]) { const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f * q; o.connect(b); o.start(t0); o.stop(t0 + d + .02); }
  };
  const tiple = {
    clic() { toca(2, 3, 0, .2, .05); }, touche() { toca(3, 12, 0, .12, .03); },
    bon() { toca(3, 7, 0, .4, .3); toca(3, 10, .09, .42, .3); rasgueo('sol', .18, .24, .7); }, faux() { rasgueo('mim', 0, .2, .02); toca(0, 1, .02, .4, .16); toca(0, 0, .2, .42, .4); },
    refus() { toca(1, 2, 0, .3, .06); toca(1, 0, .12, .3, .08); }, tic() { toca(3, 15, 0, .14, .02); },
    depart() { corneta(392, 0, .1); corneta(392, .14, .1); corneta(523.25, .28, .34); },
    etape() { bambuco(FRASE.slice(2)); }, relique() { bambuco(FRASE); },
    deverrou() { rasgueo('mim', 0, .24, .5); bambuco(FRASE.slice(2), .16, .55); }, tresor() { bambuco([...FRASE.slice(0, 3), ...FRASE.slice(2)], .14); }
  };
  /* Une page qui tourne : le bruit des graines, filtré, qui monte puis retombe. */
  const papel = () => {
    semillas(.02, .001, .02); const c = ac(); if (!c) return; const s = c.createBufferSource(), f = c.createBiquadFilter(), v = c.createGain(), t0 = c.currentTime;
    s.buffer = ruido; s.loop = true; f.type = 'bandpass'; f.Q.value = 1.1; f.frequency.setValueAtTime(1500, t0); f.frequency.exponentialRampToValueAtTime(4600, t0 + .2); f.frequency.exponentialRampToValueAtTime(2200, t0 + .42);
    v.gain.setValueAtTime(.0001, t0); v.gain.linearRampToValueAtTime(.13, t0 + .1); v.gain.linearRampToValueAtTime(.03, t0 + .26); v.gain.linearRampToValueAtTime(.09, t0 + .36); v.gain.linearRampToValueAtTime(.0001, t0 + .46); s.connect(f); f.connect(v); v.connect(salida); s.start(t0); s.stop(t0 + .48);
  };
  return { marimba, tiple, papel };
})();
for (const k of Object.keys(Musica.marimba)) { const moteur = Son[k]; Son[k] = () => (esColombia() ? Musica[vue === 'numerico' ? 'tiple' : 'marimba'][k]() : moteur()); }
