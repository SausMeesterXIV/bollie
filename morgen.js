// Vierde pixelfilm: goeiemorgen op 31 december. Eigen scenes, met de vaste figuren uit de vorige films.
Wereld.voegToe(h => {
  const { r, disk, hart, rnd, heuvels, breed, grond, den, figuur, schrijf, sprite, vuurwerk } = h, { walvis, reuzenslak, BEER_RIJEN, BEER_PAL } = h.reis;
  const klem = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), tus = (f, a, b) => klem((f - a) / (b - a)), uit = u => 1 - (1 - u) ** 3, zacht = u => u * u * (3 - 2 * u), mix = (a, b, u) => a + (b - a) * u;
  const { round, floor, sin, cos, abs, max, min, PI } = Math, stapVan = t => floor(t * 7) % 2, midX = () => round(h.W / 2), WEG = { x: -200, y: 0, hoed: 'geen' };
  const boog = (f, a, b, hoog) => f >= a && f < b ? round(sin((f - a) / (b - a) * PI) * hoog) : 0;
  const rgb = k => [1, 3, 5].map(i => parseInt(k.slice(i, i + 2), 16)), meng = (a, b, u) => { const p = rgb(a), q = rgb(b); return `rgb(${p.map((v, i) => round(mix(v, q[i], u)))})`; };
  // Lucht in banden met een dun gestippeld randje, zoals de gewone lucht
  function lucht(kl, tot, kl2, u = 0) {
    const W = h.W, N = 22, kleur = q => { const i = min(kl.length - 2, floor(q)), a = meng(kl[i], kl[i + 1], q - i); if (!kl2) return a; const b = meng(kl2[i], kl2[i + 1], q - i), p = a.match(/\d+/g).map(Number), z = b.match(/\d+/g).map(Number); return `rgb(${p.map((v, n) => round(mix(v, z[n], u)))})`; };
    for (let i = 0; i < N; i++) { const y = round(i * tot / N), k = kleur(i / (N - 1) * (kl.length - 1)); r(0, y, W, round(tot / N) + 2, k); if (i) for (let x = i % 2; x < W; x += 2) r(x, y - 1, 1, 1, k); }
  }
  function wolk(x, y, w, k = '#fff', s = '#dcebfa') { x = round(x); y = round(y); r(x, y, w, 5, k); r(x + 3, y - 3, w - 9, 3, k); r(x + 6, y - 5, max(4, w - 17), 2, k); r(x + 1, y + 4, w - 2, 1, s); }
  const druppel = (x, y) => { r(x, y, 1, 1, '#fff'); r(x - 1, y + 1, 3, 3, '#6bc8ff'); };
  const traantjes = (x, y, t) => { for (const [dx, d] of [[3, 0], [8, .5]]) { const p = (t * .9 + d) % 1; r(x + dx, y + 7 + round(p * 9), 1, 2, '#4fb4ee'); } };
  const zet = (x, y, n, k = '#fff') => { r(x, y, n, 1, k); for (let i = 1; i < n - 1; i++) r(x + n - 1 - i, y + i, 1, 1, k); r(x, y + n - 1, n, 1, k); };
  // Slaapmuts met een pompon die opzij hangt
  function muts(x, y, k = '#4d7bff', d = '#3558c4') { r(x + 2, y, 10, 2, '#fff'); r(x + 3, y - 2, 8, 2, k); r(x + 5, y - 4, 7, 2, k); r(x + 8, y - 5, 5, 2, k); r(x + 11, y - 4, 3, 3, d); r(x + 12, y - 1, 3, 3, '#fff'); }
  // Beer in kwartslagen, voor als hij door de lucht rolt
  function rolBeer(x, y, k) { x = round(x); y = round(y); BEER_RIJEN.forEach((rij, j) => { for (let i = 0; i < 14; i++) { const kl = BEER_PAL[rij[i]]; if (!kl) continue; const [a, b] = [[i, j], [15 - j, i], [13 - i, 15 - j], [j, 13 - i]][k % 4]; r(x + a, y + b, 1, 1, kl); } }); }

  // Zittend figuurtje: bovenlijf op de zitting, knieën naar voren en de benen over de rand
  function zit(soort, x, y, opts) {
    const n = soort === 'lang' ? 14 : 15, [P, p, Z, o] = soort === 'lang' ? ['#efe4cc', '#d6c6a6', '#ffffff', '#b9a988'] : ['#3a3a46', '#2a2a33', '#15151a', '#1c1c24'];
    h.zoom(x - 1, y, 14, n, x - 1, y, 1, () => figuur(soort, x, y, opts));
    r(x + 1, y + n, 10, 2, P); r(x + 6, y + n, 1, 2, p); for (const d of [1, 7]) { r(x + d, y + n + 2, 4, 1, o); r(x + d, y + n + 3, 4, 1, p); r(x + d, y + n + 4, 4, 2, Z); r(x + d, y + n + 5, 4, 1, soort === 'lang' ? '#cfd3e0' : '#000'); }
  }
  // Beer die zit: twee voetzolen naar voren, over zijn pootjes
  const zolen = (x, y) => { for (const d of [-1, 9]) { r(x + d + 1, y + 11, 4, 6, '#4f2d16'); r(x + d, y + 12, 6, 4, '#4f2d16'); r(x + d + 1, y + 12, 4, 4, '#b0703c'); r(x + d + 2, y + 13, 2, 2, '#e6b981'); } };

  /* ---------- 1. De zon opstaan helpen ---------- */
  const RUK = [.05, .12, .19, .26], RUK2 = [.76, .81, .86];
  function posZon(f, t) {
    const cx = midX(), G = h.G; let u = 0, u2 = 0; for (const k of RUK) u += uit(tus(f, k, k + .05)) / 4; for (const k of RUK2) u2 += uit(tus(f, k, k + .04)) / 3;
    const terug = zacht(tus(f, .54, .63)) * .78 * (1 - u2), hoog = u - terug, lucht_ = terug * (f < .72 ? 1 : max(0, 1 - tus(f, .72, .755))); // eerst weer met zijn poten op de grond
    return { cx, G, hoog, terug, wakker: f > .88, zx: cx + 24, zy: round(G + 10 - (h.H < 170 ? 40 : 44) * hoog), bx: round(cx - 40 - 7 * u + 4 * tus(f, .54, .6) - 8 * u2), by: G - 9 - round(lucht_ * 34) };
  }
  const gm_zon = {
    stil: true, zonderKoppel: true, val: null,
    midden: f => { const p = posZon(f, 0); return [midX() - 6, p.G - 20]; },
    beer(f, t) { const p = posZon(f, t); return { x: p.bx + (p.terug > .7 && f < .72 ? round(sin(t * 3) * 1.5) : 0), y: p.by, loopt: [...RUK, ...RUK2].some(k => f > k && f < k + .05) || f > .56 && f < .7, hoed: 'geen' }; },
    teken(t, f) {
      const W = h.W, { cx, G, hoog, zx, zy, terug, wakker } = posZon(f, t);
      lucht(['#2b3170', '#5a4f96', '#b0699a', '#ee9a86'], G, ['#4aa3ea', '#82c6f5', '#c4e6fb', '#ffe9bd'], klem(hoog));
      for (let i = 0; i < 26; i++) if (sin(t * 2 + i) > -.5 && hoog < .55) r(floor(rnd(i) * W), floor(rnd(i + 40) * G * .55), 1, 1, `rgba(255,255,255,${(.9 - hoog * 1.6).toFixed(2)})`);
      heuvels(G - 16, 7, .03, meng('#4c4a7c', '#8ec4a0', klem(hoog)));
      // Zon met slaapmuts
      disk(zx, zy, 21, 'rgba(255,226,120,.18)'); disk(zx, zy, 18, 'rgba(255,226,120,.3)');
      if (hoog > .5) for (let i = 0; i < 10; i++) { const a = i / 10 * PI * 2 + t * .3; for (let d = 21; d < 25; d++) r(zx + cos(a) * d, zy + sin(a) * d, 2, 2, '#ffd95a'); }
      disk(zx, zy, 15, '#ffc83d'); disk(zx, zy - 1, 14, '#ffe46b'); r(zx - 9, zy - 8, 4, 2, '#fff6b8');
      const open = wakker && (t % 2.2) < 2.05; for (const d of [-6, 4]) if (open) { r(zx + d, zy - 3, 3, 4, '#fff'); r(zx + d + 1, zy - 2, 2, 3, '#5a3a14'); r(zx + d, zy - 4, 3, 1, '#d99a12'); } else r(zx + d, zy - 1, 4, 1, '#8a5a12');
      r(zx - 10, zy + 2, 3, 2, '#ff9f5a'); r(zx + 8, zy + 2, 3, 2, '#ff9f5a'); if (f > .4 && f < .54) { r(zx - 2, zy + 3, 5, 5, '#a8531c'); r(zx - 1, zy + 6, 3, 2, '#ff8a8a'); } else if (wakker) { r(zx - 3, zy + 4, 6, 1, '#8a5a12'); r(zx - 4, zy + 3, 1, 1, '#8a5a12'); r(zx + 3, zy + 3, 1, 1, '#8a5a12'); } else r(zx - 2, zy + 4, 4, 1, '#8a5a12');
      r(zx - 11, zy - 13, 22, 4, '#fff'); r(zx - 9, zy - 17, 18, 4, '#7d6be0'); r(zx - 6, zy - 20, 13, 3, '#7d6be0'); r(zx - 2, zy - 22, 7, 2, '#7d6be0'); r(zx - 9, zy - 15, 18, 1, '#a99bff');
      // Het touw loopt over een wolk
      const top = max(65, G - 66), tl = cx - 22, p = posZon(f, t), tx = p.bx + 13, ty = p.by + 9, n = max(abs(ty - top), 1);
      for (let y = top; y < zy - 21; y++) r(zx, y, 1, 1, y % 3 ? '#fff0c4' : '#c9a25e');
      for (let i = 0; i <= n; i++) r(mix(tl, tx, i / n), top + (ty - top) * i / n, 1, 1, i % 3 ? '#fff0c4' : '#c9a25e');
      wolk(tl - 9, top - 3, zx - tl + 19, '#fff', '#dcd6ee'); if (h.H >= 170) wolk(tl + 6, top - 8, 26, '#fff', '#fff'); r(tl + 2, top - 1, zx - tl - 4, 1, '#eef0fb');
      heuvels(G - 3, 5, .05, meng('#3b4a70', '#6fae72', klem(hoog)), 2);
      grond(meng('#4d6a7a', '#8fdc6a', klem(hoog)), meng('#33506a', '#56ab4a', klem(hoog)), meng('#28405a', '#3f8c3a', klem(hoog)));
      // Een wolk als deken
      if (terug > 0) { const y = G - 7, zij = round((1 - terug / .78) * 90); wolk(zx - 22 + zij, y, 46, '#fff', '#cfdcf0'); wolk(zx - 30 + zij, y + 5, 34, '#f2f6ff', '#cfdcf0'); wolk(zx + 2 + zij, y + 4, 32, '#f2f6ff', '#cfdcf0'); }
      if (f > .61 && f < .76 || f < .05) for (let i = 0; i < 3; i++) { const q = (t * .45 + i / 3) % 1; zet(zx + 16 + round(q * 8), zy - 12 - round(q * 20), 3 + round(q * 2)); }
    },
    voor(t, f) { const p = posZon(f, t); if (f > .6 && f < .74 || f > .88) druppel(p.bx - 3, p.by + 1 + round(tus(f % .28, 0, .28) * 4)); }
  };

  /* ---------- 2. Het nieuws op tv ---------- */
  const posTv = (f, t) => { const cx = midX(), G = h.G, u = zacht(tus(f, .66, .92)); return { cx, G, u, drijf: round(u * 9 + (u > .1 ? sin(t * 2.6) * 1.3 : 0)), peil: round(mix(h.H, G + 3, u)), tx: cx + 8, ty: G - 38 }; };
  const vlug = f => f < .36 ? f / .36 * .56 : .56 + (f - .36) / .64 * .44; // het huilen begint al op ruim een derde
  const gm_tv = {
    stil: true, zonderKoppel: true, val: null,
    midden: f => f < .5 ? [midX() - 30, h.G - 8] : [midX() + 30, h.G - 22],
    beer: (f, t) => { const p = posTv(vlug(f), t); return { x: p.cx - 34, y: p.G - 12 - p.drijf, hoed: 'geen' }; },
    teken(t, f, fin) {
      f = vlug(f);
      const W = h.W, H = h.H, { cx, G, drijf, tx, ty } = posTv(f, t), huilt = f > .56;
      // Woonkamer met stippenbehang
      r(0, 0, W, G, '#cfd9ee'); for (let y = 4, j = 0; y < G - 8; y += 8, j++) for (let x = j % 2 * 6 + cx % 12; x < W; x += 12) { r(x, y, 2, 1, '#b9c6e2'); r(x, y + 1, 2, 1, '#e4ebf8'); }
      r(0, G - 5, W, 5, '#f4f0e6'); r(0, G - 5, W, 1, '#fff'); r(0, G - 1, W, 1, '#a99f8c'); r(0, G, W, H - G, '#a9825c'); for (let y = G, j = 0; y < H; y += 7, j++) { r(0, y, W, 1, '#8a6642'); for (let x = j % 2 * 15 + 4; x < W; x += 30) r(x, y, 1, 7, '#8a6642'); }
      r(cx - 50, G + 13, 92, 11, '#5f7fb8'); r(cx - 47, G + 14, 86, 9, '#87a6d8'); r(cx - 43, G + 16, 78, 5, '#dfe9f8');
      // Schemerlamp en kader met de walvis
      r(cx - 12, G - 34, 2, 40, '#5a4a3a'); r(cx - 15, G + 5, 8, 2, '#5a4a3a'); for (let j = 0; j < 9; j++) r(cx - 14 - j * .5, G - 43 + j, 6 + j, 1, '#ffd98a'); disk(cx - 11, G - 36, 13, 'rgba(255,225,140,.2)');
      r(cx - 50, G - 46, 22, 17, '#8a5430'); r(cx - 49, G - 45, 20, 15, '#f7eedc'); r(cx - 47, G - 43, 16, 11, '#9fd8f5'); r(cx - 47, G - 36, 16, 4, '#4f9a4a'); disk(cx - 36, G - 41, 2, '#ffe46b'); r(cx - 44, G - 38, 5, 4, '#c9503f'); r(cx - 45, G - 39, 7, 1, '#7a2f2a');
      if (breed()) { const px = cx - 84; r(px, G - 2, 9, 9, '#c9643b'); r(px - 1, G - 3, 11, 2, '#e38156'); for (const [dx, hh] of [[0, 14], [4, 20], [8, 13]]) { r(px + dx, G - 3 - hh, 1, hh, '#2f7a3f'); disk(px + dx, G - 4 - hh, 3, '#4fa85a'); } r(cx + 72, G - 44, 26, 30, '#7a5236'); for (let j = 0; j < 3; j++) { r(cx + 74, G - 42 + j * 9, 22, 8, '#5a3a24'); for (let i = 0; i < 7; i++) r(cx + 75 + i * 3, G - 41 + j * 9 + i % 2, 2, 7 - i % 2, ['#e05a6d', '#ffd23f', '#58b87a', '#6bc8ff', '#c49bff'][(i + j) % 5]); } }
      // Zetel met de kijkers erin
      const sy = G - drijf; r(cx - 58, sy - 14, 44, 20, '#c2505f'); r(cx - 58, sy - 14, 44, 2, '#e07a86'); r(cx - 37, sy - 12, 1, 16, '#a03c4a');
      r(cx - 58, sy - 2, 44, 5, '#ef929c'); r(cx - 58, sy - 2, 44, 1, '#a03c4a'); r(cx - 58, sy + 3, 44, 6, '#d8616f'); r(cx - 58, sy + 3, 44, 1, '#f7b3ba'); r(cx - 37, sy - 1, 1, 10, '#a03c4a'); for (const x of [cx - 62, cx - 17]) { r(x, sy - 6, 7, 15, '#c2505f'); r(x, sy - 6, 7, 2, '#e07a86'); r(x + 1, sy + 9, 3, 2, '#5a3a24'); }
      zit('lang', cx - 52, sy - 12, { armen: f > .7 || fin > .22 && fin < .5 && floor(t * 3) % 2 ? 'hoog' : undefined });
      // Televisie op een kastje
      r(tx - 2, G - 4, 52, 12, '#7a5236'); r(tx - 2, G - 4, 52, 1, '#a87a52'); r(tx + 22, G - 2, 1, 9, '#5a3a24'); r(tx + 18, G + 1, 2, 2, '#e8c98a'); r(tx + 25, G + 1, 2, 2, '#e8c98a');
      const bev = huilt && f < .7 ? floor(t * 14) % 2 : 0, x = tx + bev; r(x, ty, 48, 34, '#2b2f3f'); r(x, ty, 48, 1, '#5c637c'); r(x + 14, ty - 9, 1, 9, '#5c637c'); for (let i = 0; i < 8; i++) { r(x + 24 - i, ty - 1 - i, 1, 1, '#8b93ac'); r(x + 24 + i, ty - 1 - i, 1, 1, '#8b93ac'); } r(x + 14, ty - 9, 1, 9, '#cfd9ee'); r(x + 14, ty - 9, 1, 9, 'rgba(0,0,0,0)'); r(x + 43, ty + 5, 3, 3, '#cfd5e6'); r(x + 43, ty + 11, 3, 3, '#cfd5e6');
      h.zoom(x + 2, ty + 2, 39, 30, x + 2, ty + 2, 1, () => {
        if (fin !== undefined) return pinguinfilm(x + 2, ty + 2, t, fin);
        r(x + 2, ty + 2, 39, 30, '#2a4f9a'); for (let i = 0; i < 5; i++) r(x + 4 + i * 8, ty + 3, 5, 12, '#3a66b8');
        const wy = ty + 4 + (huilt ? floor(t * 4) % 2 : 0); walvis(x + 11, wy, t, { oog: huilt ? 'dicht' : 'auto' });
        r(x + 6, ty + 18, 31, 5, '#c9a06a'); r(x + 6, ty + 18, 31, 1, '#ecc890'); r(x + 20, wy + 11, 3, 2, '#d8323f'); r(x + 21, wy + 13, 2, 3, '#d8323f'); r(x + 26, ty + 15, 8, 4, '#fff'); r(x + 27, ty + 16, 5, 1, '#9aa3ba');
        r(x + 2, ty + 22, 39, 10, '#d8323f'); r(x + 2, ty + 22, 39, 1, '#ff8a90'); schrijf('NIEUWS', x + 21, ty + 22, '#fff', 1);
        if (huilt) for (const d of [-1, 1]) for (let i = 0; i < 6; i++) { const p = (t * .8 + i / 6) % 1; r(x + 20 + d * round(8 + p * 11), wy + 8 + round(p * 14 - sin(p * PI) * 7), 2, 2, i % 3 ? '#8fdcff' : '#fff'); }
      });
    },
    voor(t, f) {
      f = vlug(f);
      const W = h.W, H = h.H, { cx, G, u, drijf, peil, tx, ty } = posTv(f, t), sy = G - drijf; zolen(cx - 34, sy - 12);
      // Bak popcorn, tot het slechte nieuws binnenkomt
      const g = tus(f, .58, .7); if (g === 0) { r(cx - 39, sy - 5, 8, 6, '#fff'); r(cx - 37, sy - 5, 2, 6, '#e0485a'); r(cx - 33, sy - 5, 2, 6, '#e0485a'); for (let i = 0; i < 4; i++) r(cx - 39 + i * 2, sy - 7 + i % 2, 2, 2, '#fff2b8'); }
      else if (g < 1) for (let i = 0; i < 12; i++) { const a = (i / 11 - .5) * 2; r(cx - 35 + a * 26 * g, sy - 5 - sin(g * PI) * (16 + rnd(i) * 14) + g * g * 14, 2, 2, i % 3 ? '#fff2b8' : '#fff'); }
      if (f > .6 && f < .72) { const x = cx - 52, y = sy - 26; r(x + 1, y, 11, 12, '#232533'); r(x, y + 1, 13, 10, '#232533'); r(x + 1, y + 1, 11, 10, '#fff'); r(x + 5, y + 12, 3, 1, '#232533'); r(x + 5, y + 2, 3, 5, '#d8323f'); r(x + 5, y + 8, 3, 2, '#d8323f'); }
      // De tranen spuiten door het scherm de kamer in
      if (f > .62) { const k = tus(f, .62, .72); for (const [ox, ex, hoog] of [[11, -7, 9], [31, 49, 8]]) for (let i = 0; i < 30 * k; i++) { const p = i / 30, x = tx + ox + (ex - ox) * p, y = ty + 13 + (peil - ty - 13) * p * p - sin(p * PI) * hoog; r(x - 1, y, 4, 3, (i + 100 - floor(t * 8) % 100) % 5 < 2 ? '#fff' : '#8fdcff'); } }
      if (u > 0) { r(0, peil, W, H - peil, 'rgba(70,160,230,.62)'); for (let x = 0; x < W; x++) if ((x + floor(t * 8)) % 9 < 5) r(x, peil - (floor(x / 9 + t * 2) % 2), 1, 1, '#e4f6ff'); for (let i = 0; i < 14; i++) { const x = (rnd(i) * W + t * 5) % W; r(x, peil + 5 + rnd(i + 9) * 24, 5, 1, 'rgba(255,255,255,.35)'); }
        if (f > .78) { const x = round(cx + 70 - tus(f, .78, 1.05) * 66), y = peil - 7 + floor(t * 3) % 2; r(x + 2, y + 3, 9, 5, '#ffd23f'); r(x + 1, y - 1, 5, 5, '#ffe46b'); r(x - 1, y + 1, 2, 2, '#ff8a1f'); r(x + 2, y, 1, 1, '#232533'); r(x + 6, y + 4, 4, 2, '#e8b52e'); r(x + 11, y + 2, 2, 2, '#ffd23f'); } }
    }
  };

  // Romantische film met twee pinguïns, tot het extra journaal er net voor de kus tussen komt
  const PING = ['..kkkk...', '.kkkkkk..', '.kkwkwk..', '.kkwwwwoo', '.krwwwr..', '.kkkkkk..', 'kkkwwwkk.', 'kkwwwwwk.', 'k.wwwwwk.', '..wwwww..', '..kwwwk..', '..oo.oo..'], PINGP = { k: '#232a44', w: '#ffffff', o: '#f29a38', r: '#ff9fb0' };
  function pinguinfilm(x, y, t, f) {
    if (f > .54) { const aan = floor(t * 5) % 2; r(x, y, 39, 30, aan ? '#d8323f' : '#a01f2c'); r(x, y + 7, 39, 15, '#fff'); schrijf('EXTRA', x + 20, y + 8, '#d8323f', 1); return; }
    r(x, y, 39, 30, '#3b2f6e'); r(x, y + 8, 39, 8, '#6a4a8f'); r(x, y + 16, 39, 7, '#c46f9a'); disk(x + 19, y + 13, 9, '#ffe9b8'); disk(x + 19, y + 13, 8, '#fff6d8'); for (const [a, b] of [[3, 3], [9, 7], [31, 4], [36, 9], [26, 2]]) r(x + a, y + b, 1, 1, '#fff');
    r(x, y + 23, 39, 7, '#e6f0fb'); r(x, y + 23, 39, 1, '#fff');
    const d = round(tus(f, .08, .48) * 8), w = floor(t * 5) % 2 && f > .08 && f < .48 ? 1 : 0;
    sprite(PING, PINGP, x + 1 + d, y + 13 - w); sprite(PING, PINGP, x + 29 - d, y + 13 - w, true);
    const g = floor(t * 3) % 2; if (f > .3) hart(x + 17, y + 5 - g, '#ff2e55');
  }
  const gm_film = { ...gm_tv, midden: () => [midX() + 30, h.G - 22], beer: (f, t) => gm_tv.beer(0, t), teken: (t, f) => gm_tv.teken(t, 0, f), voor: t => gm_tv.voor(t, 0) };

  /* ---------- 3. Winterslaap ---------- */
  const gm_slaap = {
    stil: true, zonderKoppel: true, val: null,
    midden: f => f < .5 ? [midX() - 30, h.G - 8] : [midX() + 20, h.G - 8],
    beer: (f, t) => ({ x: midX() - 38, y: h.G - 14 + (f < .57 ? floor(t * 1.4) % 2 : 0), slaap: f < .6, hoed: 'geen' }),
    teken(t, f) {
      const W = h.W, H = h.H, cx = midX(), G = h.G, snurk = f > .56, golf = snurk ? max(0, sin(t * 4.4)) : 0, sch = golf > .85 ? floor(t * 16) % 2 : 0;
      lucht(['#0d1238', '#18215a', '#2a3a80', '#4a5ea4'], G); for (let i = 0; i < 50; i++) if (sin(t * 2 + i * 2) > -.7) r(floor(rnd(i) * W), floor(rnd(i + 70) * G * .7), 1, 1, '#fff');
      heuvels(G - 26, 9, .035, '#5a6ba8');
      // Berg met sneeuw, en de grot erin
      for (let x = 0; x < W; x++) { const d = abs(x - cx), top = round(G - 62 + d * d * .0065 + sin(x * .35) * 1.5 + sin(x * .13) * 2); if (top < G + 8) { r(x, top, 1, G + 8 - top, '#5c5a78'); r(x, top, 1, 5 + floor(rnd(x) * 4), '#f4faff'); r(x, top + 12 + floor(rnd(x + 5) * 20), 1, 2, '#6f6d8e'); r(x, top + 22 + floor(rnd(x + 50) * 20), 1, 3, '#4b4966'); } }
      for (let j = 0; j < 50; j++) { const u = (j + .5) / 50, b = round(55 * Math.sqrt(1 - (1 - u) ** 2)); r(cx - b, G - 40 + j, b * 2, 1, '#35304a'); r(cx - b + 3, G - 38 + j, max(0, b * 2 - 6), 1, '#4a3a48'); }
      for (let i = 0; i < 9; i++) { const x = cx - 40 + i * 10, l = 4 + i * 7 % 5, y = G - 40 + round(50 * (1 - Math.sqrt(1 - ((x - cx) / 55) ** 2))) + 1, los = snurk && i % 3 === 1 ? tus(f, .6 + i * .03, .68 + i * .03) : 0; if (los < 1) for (let q = 0; q < l; q++) r(x + (q > 1 ? 1 : 0), y + q + round(los * los * 44) + sch, q < 2 ? 3 : q < 4 ? 2 : 1, 1, q ? '#bfe4fb' : '#fff'); }
      r(0, G + 8, W, H, '#e6f0fb'); r(0, G + 8, W, 2, '#fff'); r(cx - 52, G + 8, 104, 7, '#5d4a50'); r(cx - 52, G + 8, 104, 1, '#76606a'); for (let i = 0; i < 30; i++) r(floor(rnd(i) * W), G + 18 + floor(rnd(i + 9) * (H - G - 20)), 3, 1, '#c6d8ee');
      den(cx - 74, G + 12, 12, true); den(cx + 76, G + 12, 13, true); if (breed()) { den(cx - 98, G + 11, 15, true); den(cx + 104, G + 11, 11, true); }
      // Bordje aan een koordje
      r(cx - 21, G - 38, 1, 6, '#c9b489'); r(cx + 5, G - 39, 1, 7, '#c9b489'); r(cx - 26, G - 33 + sch, 37, 13, '#5a321c'); r(cx - 25, G - 32 + sch, 35, 11, '#c98855'); schrijf('2027', cx - 8, G - 32 + sch, '#fff8e4', 1);
      // Lampje en wekker
      r(cx - 5, G - 1, 11, 9, '#8a5430'); r(cx - 5, G - 1, 11, 1, '#b57444'); disk(cx, G - 5, 3, '#c9403a'); disk(cx, G - 5, 2, '#fff'); r(cx, G - 6, 1, 2, '#232533'); r(cx - 3, G - 9, 2, 1, '#c9403a'); r(cx + 2, G - 9, 2, 1, '#c9403a'); disk(cx, G - 5, 12, 'rgba(255,214,120,.12)');
      // Bed van de beer
      const bx = cx - 48; r(bx, G - 18, 4, 28, '#7a4421'); r(bx + 1, G - 17, 1, 26, '#9c5a2c'); r(bx + 4, G - 12, 16, 12, '#fff');
      // De bult onder het andere deken blijkt de walvis
      const wx = cx + 18, wy = G - 6, dek = (x, y, w, hh) => { for (let i = 0; i < w; i += 6) for (let j = 0; j < hh; j += 5) r(x + i, y + j, min(6, w - i), min(5, hh - j), ['#4d8ad8', '#e8c35a', '#5fb58a', '#e07a8c'][(i / 6 + j / 5 * 2) % 4]); };
      r(wx - 3, G + 5, 28, 3, '#7a4421');
      if (!snurk) { const a = floor(t * 1.4) % 2; [10, 16, 20, 22, 24].forEach((b, j) => dek(wx + 10 - b / 2, wy - 1 - a + j * 3, b, 3)); }
      else {
        walvis(wx, wy + 1 - round(golf * 2), t, { oog: 'dicht' }); const hoog = round(golf * 14), y = wy - 4 - hoog; if (hoog > 1) for (let j = 0; j < hoog; j++) r(wx + 9 + (j + floor(t * 12)) % 2, wy + 1 - j - round(golf * 2), 2, 1, j % 3 ? '#9be3ff' : '#fff');
        dek(wx - 2, y - 2, 24, 5); dek(wx - 4, y + 3 + round(golf * 2), 6, 5); dek(wx + 18, y + 3 + round(golf * 2), 6, 5);
      }
    },
    voor(t, f) {
      const cx = midX(), G = h.G, bx = cx - 48, y = G - 14 + (f < .57 ? floor(t * 1.4) % 2 : 0);
      muts(cx - 38, y);
      r(bx + 4, G - 4, 34, 2, '#fff5e4'); for (let i = 0; i < 5; i++) for (let j = 0; j < 2; j++) r(bx + 4 + i * 7, G - 2 + j * 5, min(7, 34 - i * 7), 5, ['#e05a6d', '#ffd23f', '#58b87a', '#6bc8ff', '#c49bff'][(i + j * 2) % 5]); r(bx + 38, G - 5, 3, 15, '#7a4421');
      if (f < .56) for (let i = 0; i < 2; i++) { const q = (t * .4 + i / 2) % 1; zet(cx - 22 + round(q * 6), G - 16 - round(q * 10), 4); }
      else { // wijd open ogen
        for (const d of [4, 9]) { r(cx - 38 + d - 1, y + 3, 3, 4, '#fff'); r(cx - 38 + d, y + 4, 1, 2, '#22120a'); }
        for (let i = 0; i < 3; i++) { const q = (t * .7 + i / 3) % 1; zet(cx + 34 + round(sin(q * 5) * 4), G - 12 - round(q * 24), 4 + round(q * 4)); }
      }
    }
  };

  /* ---------- 4. De postduif ---------- */
  const DUIF = ['.......ggg..', '......ggggg.', '......gwkgoo', '......ggggo.', '......vvvv..', 'g....ggvvg..', 'gggggggggg..', '.dggddddggg.', '..gddddddgg.', '...gggggg...'], DP = { g: '#9aa6bd', d: '#76829c', v: '#8a6fc0', w: '#fff', k: '#161b2e', o: '#f29a38' };
  function duif(x, y, t, { loopt, pet = true, flap, groot } = {}) {
    x = round(x); y = round(y); const s = loopt ? floor(t * 7) % 2 : 0; sprite(DUIF, DP, x, y); r(x + 5 - s, y + 10, 1, 3, '#f27a5a'); r(x + 7 + s, y + 10, 1, 3, '#f27a5a'); r(x + 5 - s, y + 12, 2, 1, '#f27a5a'); r(x + 7 + s, y + 12, 2, 1, '#f27a5a');
    if (flap !== undefined) { const u = flap ? -1 : 1; for (let i = 0; i < 6; i++) r(x + 2 + i, y + 6 + (flap ? -i - 1 : i - 1), 4, 2, i % 2 ? '#c3ccdd' : '#76829c'); }
    if (groot) { r(x + 7, y + 1, 3, 3, '#fff'); r(x + 8, y + 2, 1, 1, '#161b2e'); }
    if (pet) duifPet(x + 6, y - 2);
  }
  const duifPet = (x, y) => { r(x, y, 6, 2, '#2f55b8'); r(x, y + 1, 8, 1, '#1c3578'); r(x + 2, y, 2, 1, '#ffd23f'); };
  const brief = (x, y, k = '#e8294a') => { x = round(x); y = round(y); r(x, y, 11, 7, '#cdbf9e'); r(x, y, 11, 6, '#fffaf0'); for (let i = 0; i < 5; i++) { r(x + i, y + i * .6, 1, 1, '#cdbf9e'); r(x + 10 - i, y + i * .6, 1, 1, '#cdbf9e'); } r(x + 4, y + 2, 1, 1, k); r(x + 6, y + 2, 1, 1, k); r(x + 4, y + 3, 3, 1, k); r(x + 5, y + 4, 1, 1, k); };
  const gm_duif = {
    stil: true, zonderKoppel: true, val: null, dag: ['#5fb0ee', '#ffe9d2'], beer: () => WEG,
    midden: f => f < .5 ? [midX() - 30, h.G - 10] : [midX() + 10, h.G - 2],
    teken(t, f) {
      const W = h.W, H = h.H, cx = midX(), G = h.G;
      // Postkantoor: vakjeskast, loket en een klok
      r(0, 0, W, G + 4, '#f2e2bf'); for (let x = cx % 14; x < W; x += 14) r(x, 0, 2, G + 4, '#ecd8ae'); r(0, G - 10, W, 14, '#4f7f86'); r(0, G - 11, W, 2, '#87b4b8'); r(0, G + 3, W, 1, '#2f5258');
      const kast = (kx, nx, ny) => { r(kx - 1, G - 48, nx * 9 + 3, ny * 8 + 3, '#6b4226'); for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const q = floor(rnd(i * 7 + j * 13 + kx % 5) * 4); r(kx + 1 + i * 9, G - 46 + j * 8, 7, 6, '#452918'); if (q) { r(kx + 2 + i * 9, G - 40 + j * 8 - q, 5, q, '#fffaf0'); r(kx + 2 + i * 9, G - 40 + j * 8 - q, 5, 1, ['#e8294a', '#6bc8ff', '#ffd23f'][q - 1]); } } };
      kast(cx - 56, 5, 4); if (breed()) { kast(cx - 112, 5, 4); r(cx + 72, G - 34, 26, 38, '#a8713c'); r(cx + 74, G - 32, 22, 36, '#c98a4c'); r(cx + 78, G - 28, 14, 12, '#bfe4fb'); r(cx + 91, G - 13, 2, 3, '#ffd23f'); }
      r(cx + 11, G - 57, 1, 5, '#6b4226'); r(cx + 47, G - 57, 1, 5, '#6b4226'); r(cx + 7, G - 53, 45, 13, '#a01f2c'); r(cx + 8, G - 52, 43, 11, '#d8323f'); schrijf('POST', cx + 24, G - 52, '#fff', 1); r(cx + 39, G - 49, 9, 6, '#fffaf0'); r(cx + 42, G - 47, 3, 2, '#e8294a');
      r(cx + 9, G - 16, 53, 20, '#8a5430'); r(cx + 7, G - 18, 57, 3, '#c98a4c'); for (let i = 0; i < 4; i++) r(cx + 12 + i * 13, G - 11, 9, 11, '#75431f'); disk(cx + 57, G - 20, 2, '#ffd23f'); r(cx + 57, G - 24, 1, 2, '#b57f22');
      r(0, G + 4, W, H - G, '#d9c9a8'); for (let y = G + 4, j = 0; y < H; y += 8, j++) for (let x = cx % 16 - 16 + j % 2 * 8; x < W; x += 16) r(x, y, 8, 8, '#c2ad88'); r(0, G + 4, W, 1, '#8f7c5a');
      // Stapel brieven die blijft groeien, en omvalt zodra de duif weg is
      const om = tus(f, .73, .8), n = min(12, 3 + floor(f * 24)), sx = cx - 23;
      for (let k = 0; k < 3; k++) for (let i = 0; i < n - k * 2; i++) {
        const x = sx + k * 11 - 3 + round(sin(i * 2.1 + k) * 1.4) + (f > .63 && f < .73 ? round(sin(t * 9) * i * .16) : 0), y = G - 4 - i * 4, valx = x - i * 2.2 * om + (rnd(i + k * 9) - .5) * 12 * om, valy = mix(y, G - 4 - floor(i / 4) * 3, om * om); brief(om ? valx : x, om ? valy : y);
      }
      const hx = cx - 54, schrijft = f < .5; r(hx + 10, G - 3, 14, 2, '#c98a4c'); r(hx + 11, G - 1, 2, 5, '#8a5430'); r(hx + 21, G - 1, 2, 5, '#8a5430'); if (om < .7) figuur('kort', hx, G - 18, {}); else { figuur('kort', hx, G - 18, {}); for (let i = 0; i < 11; i++) brief(hx - 7 + (i * 5) % 19, G - 1 - floor(i / 4) * 4); brief(hx + 1, G - 21); }
      if (schrijft) { const p = floor(t * 6) % 3; brief(hx + 10, G - 7); r(hx + 13 + p, G - 12, 1, 5, '#ffd23f'); r(hx + 13 + p, G - 13, 1, 1, '#ff8fb5'); }
      // De duif met een veel te zware tas
      const dx = cx + 25, weg = tus(f, .65, .86), tasx = cx + 22;
      const poging = f > .14 && f < .5, hop = poging ? round(abs(sin(t * 5)) * 4) : 0;
      const tas = () => { r(tasx - 6, G - 13, 27, 16, '#6b4226'); r(tasx - 5, G - 12, 25, 14, '#a8713c'); r(tasx - 5, G - 12, 25, 5, '#c08a50'); r(tasx + 6, G - 8, 3, 3, '#ffd23f'); for (let i = 0; i < 4; i++) brief(tasx - 4 + i * 5, G - 17 - i % 2 * 2); r(tasx - 6, G + 1, 27, 1, '#4a2c18'); };
      tas();
      if (f < .56) { r(dx + 5, G - 26 - hop, 1, 12 + hop, '#4a2c18'); duif(dx, G - 31 - hop + (poging ? 0 : 0), t, { flap: poging ? floor(t * 11) % 2 : undefined }); if (poging) for (const d of [-3, 15]) druppel(dx + d, G - 33 + floor(t * 6) % 5); }
      else if (weg === 0) { const v = tus(f, .57, .62), g = tus(f, .6, .65); duif(mix(dx, cx + 42, g), G - 31 + round(g * g * 22), t, { pet: v === 0 }); if (v > 0) duifPet(round(mix(dx + 6, cx + 30, v)), round(mix(G - 33, G - 21, v * v))); }
      else { const x = cx + 42 + weg * 46; duif(x, G - 9, t, { pet: false, loopt: true }); r(x + 12, G - 3, 8, 6, '#7a2f4a'); r(x + 12, G - 3, 8, 1, '#b05a78'); r(x + 14, G - 5, 4, 1, '#4a1a2c'); duifPet(cx + 30, G - 21); }
    },
    voor(t, f) { const cx = midX(), G = h.G; if (f > .63 && f < .73) { const x = cx - 55, y = G - 33; r(x + 1, y, 11, 12, '#232533'); r(x, y + 1, 13, 10, '#232533'); r(x + 1, y + 1, 11, 10, '#fff'); r(x + 5, y + 12, 3, 1, '#232533'); r(x + 5, y + 2, 3, 5, '#d8323f'); r(x + 5, y + 8, 3, 2, '#d8323f'); } }
  };

  /* ---------- 5. Een jaar wachten ---------- */
  const SCHEUR = .59;
  function posKal(f, t) {
    const cx = midX(), G = h.G, x = cx + 21, vloer = G - 10, val = tus(f, SCHEUR, .64);
    let y = vloer - boog(f, .28, .34, 7) - boog(f, .38, .44, 9); if (f >= .48) y = mix(vloer, G - 21, uit(tus(f, .48, .51)));
    const hangt = f >= .51 && f < SCHEUR; if (val > 0) y = mix(G - 21, vloer, val * val);
    return { cx, G, x: x + (hangt ? round(sin(t * 7)) : 0), y: round(y), hangt, val, kx: cx + 9, ky: G - 60 };
  }
  // Blad van de scheurkalender, 38 breed en 46 hoog
  function blad(x, y, maand, dag, k) { r(x, y, 38, 46, '#b9b3a6'); r(x, y, 38, 45, '#fffdf6'); r(x, y, 38, 13, k); schrijf(maand, x + 19, y + 1, '#fff', 1); schrijf(dag, x + 19, y + 12, '#2a2540', 3); }
  const GROOT = ['.....hhhhHHH....', '....hhhhhHHHH...', '...HHhhhhHHHHH..', '...HHHHHHHHHHH..', '...HHHHHHHHHHH..', '...HSSSSSSSSSH..', '...HSSSSSSSSSH..', '..SSSSkSSSkSSSS.', '..SSSSkSSSkSSSS.', '..SSSSkSSSkSSSS.', '...SrrSSSSSrrS..', '....SSSmmmSSS...', '.....SSSSSSS....', '...TTTTWWWTTTT..', '..TTTTTTtTTTTTT.', '..TTTTTTtTTTTTT.', '..TTTTTTtTTTTTT.', '..TTTTTTtTTTTTT.', '..SSTTTTtTTTTSS.'];
  const GROOTP = { h: '#a87a4c', H: '#7a5232', S: '#f2c4a0', T: '#f7f7fb', t: '#cfd3e0', W: '#f2c4a0', k: '#2a1a14', m: '#c2504f', r: '#f2a08e' };
  function grootZit(x, y, hoog) {
    sprite(hoog ? GROOT.map((l, i) => i > 13 ? '....TTTTtTTTT...' : i > 9 ? '.TT' + l.slice(3, 13) + (l[13] === '.' ? '.' : l[13]) + 'TT' : i > 5 ? '.SS' + l.slice(3, 14) + 'SS' : l) : GROOT, GROOTP, x, y);
    r(x + 2, y + 19, 13, 2, '#3a3a46'); r(x + 8, y + 19, 1, 2, '#2a2a33'); for (const d of [2, 10]) { r(x + d, y + 21, 5, 1, '#1c1c24'); r(x + d, y + 22, 5, 2, '#2a2a33'); r(x + d - (d < 5 ? 1 : 0), y + 24, 6, 2, '#15151a'); }
  }
  const gm_kalender = {
    stil: true, zonderKoppel: true, val: null,
    midden: f => f < .5 ? [midX() - 20, h.G - 6] : [midX() + 14, h.G - 18],
    beer: (f, t) => { const p = posKal(f, t); return { x: p.x, y: p.y, loopt: p.hangt, hoed: 'geen' }; },
    teken(t, f) {
      const W = h.W, H = h.H, { cx, G, kx, ky, hangt } = posKal(f, t);
      const wacht = tus(f, .06, .5);
      // Woonkamer; buiten vliegen de dagen voorbij
      r(0, 0, W, G, '#b9cfc0'); for (let x = cx % 12; x < W; x += 12) r(x, 0, 5, G, '#aec6b6'); r(0, G - 14, W, 14, '#f1ece0'); r(0, G - 15, W, 2, '#fff'); for (let x = cx % 18; x < W; x += 18) r(x, G - 11, 1, 9, '#d3ccbb'); r(0, G - 1, W, 1, '#a99f8c');
      r(0, G, W, H - G, '#9a6f4c'); for (let y = G, j = 0; y < H; y += 7, j++) { r(0, y, W, 1, '#7a5236'); for (let x = j % 2 * 15 + 4; x < W; x += 30) r(x, y, 1, 7, '#7a5236'); }
      const rx = cx - 57, ry = G - 62, dag = wacht > 0 && wacht < 1 ? (cos(wacht * PI * 10) + 1) / 2 : 1; r(rx, ry, 30, 24, '#8a5430'); r(rx + 2, ry + 2, 26, 20, meng('#1c2658', '#9fd0f0', dag)); if (dag > .5) disk(rx + 20, ry + 8, 3, '#ffe46b'); else { disk(rx + 20, ry + 8, 3, '#fff3c4'); disk(rx + 22, ry + 7, 2, '#1c2658'); } r(rx + 2, ry + 18, 26, 4, meng('#8fa0cc', '#f4faff', dag)); r(rx + 14, ry + 2, 2, 20, '#8a5430'); r(rx - 2, ry + 23, 34, 2, '#b57444');
      const ux = cx - 12, uy = G - 50, wijs = (a, l, k) => { for (let i = 0; i <= l; i++) r(ux + sin(a) * i, uy - cos(a) * i, 1, 1, k); }; disk(ux, uy, 8, '#6b4226'); disk(ux, uy, 6, '#fffaf0'); wijs(wacht * PI * 20, 5, '#232533'); wijs(wacht * PI * 5, 3, '#d8323f');
      if (breed()) { r(cx + 66, G - 38, 36, 3, '#6b4226'); for (let i = 0; i < 8; i++) r(cx + 68 + i * 4, G - 48 + i % 3, 3, 10 - i % 3, ['#e05a6d', '#ffd23f', '#58b87a', '#6bc8ff', '#c49bff'][i % 5]); r(cx - 100, G - 40, 24, 46, '#8a5430'); r(cx - 98, G - 38, 20, 20, '#a8713c'); r(cx - 98, G - 16, 20, 20, '#a8713c'); r(cx - 81, G - 28, 2, 3, '#ffd23f'); r(cx - 81, G - 6, 2, 3, '#ffd23f'); }
      // Kalender: onder het laatste blaadje zit gewoon morgen
      r(kx + 18, ky - 4, 2, 4, '#5a4a3a'); r(kx - 2, ky - 1, 42, 49, '#8a5430'); if (f < SCHEUR) { const s = hangt ? floor(t * 12) % 2 : 0; blad(kx, ky + s, 'DEC', '31', '#d8323f'); } else { blad(kx, ky, 'JAN', '1', '#3f9a6a'); for (let i = 0; i < 38; i += 2) r(kx + i, ky, 1, 1 + i % 3, '#fffdf6'); }
      // Plant die ondertussen doorgroeit
      const g = 5 + round(wacht * 25), qx = cx - 10; for (let i = 0; i < g; i++) { const x = qx + 4 + round(sin(i * .3) * 2); r(x, G - 4 - i, 1, 1, '#2f7a3f'); if (i % 5 === 3) { const e = i % 2 ? 1 : -1; r(x + (e > 0 ? 1 : -5), G - 5 - i, 5, 2, '#4fa85a'); r(x + (e > 0 ? 3 : -4), G - 6 - i, 2, 1, '#7fcf7a'); } } r(qx, G - 4, 9, 9, '#c9643b'); r(qx - 1, G - 5, 11, 2, '#e38156');
      // Ik in de zetel, met een baard die blijft groeien
      const blij = f > .84, hop = blij ? round(abs(sin(t * 6)) * 2) : 0, zx = cx - 52, zy = G - 17 - hop; r(zx - 3, G - 26, 22, 30, '#3f6f9a'); r(zx - 2, G - 28, 20, 2, '#5c8fbd'); r(zx - 3, G - 26, 22, 1, '#5c8fbd');
      r(zx - 2, G - 2, 20, 5, '#74a5d0'); r(zx - 2, G - 2, 20, 1, '#2f587d'); r(zx - 2, G + 3, 20, 4, '#4d7faa'); r(zx - 2, G + 3, 20, 1, '#9cc4e6'); for (const x of [zx - 7, zx + 17]) { r(x, G - 10, 6, 17, '#3f6f9a'); r(x, G - 10, 6, 2, '#74a5d0'); r(x + 1, G + 7, 3, 2, '#5a3a24'); }
      grootZit(zx, zy, blij);
      const los = tus(f, .69, .73), L = round(wacht * 42), hoog = min(L, 18), val2 = round(los * los * 8), K = '#a39ca8', D = '#7d7684';
      if (los < 1) { if (L > 0) { r(zx + 3, zy + 9 + val2, 1, 4, K); r(zx + 13, zy + 9 + val2, 1, 4, K); r(zx + 5, zy + 10 + val2, 7, 1, K); } for (let j = 0; j < hoog; j++) { const b = min(5, 4 + (j >> 2)), y = zy + 12 + j + val2; if (y < G + 12) { r(zx + 8 - b, y, b * 2 + 1, 1, K); r(zx + 8 - b + (j * 3) % (b * 2), y, 1, 1, D); } } }
      if (L > 18) { const l = (L - 18) * (1 + los * .1); r(zx + 2, G + 10, 12 + l, 3, K); r(zx + 2, G + 12, 12 + l, 1, D); for (let i = 0; i < l + 8; i += 5) r(zx + 5 + i, G + 11, 2, 1, D); if (los > 0) r(zx + 3, G + 8, 13, 2, K); }
      // Spinnenweb aan de zetel
      if (wacht > .5) { const wx = zx + 23, n = round((wacht - .5) * 18); for (let i = 0; i < n; i++) { r(wx + i, G - 8 - 0, 1, 1, 'rgba(255,255,255,.8)'); r(wx, G - 8 - i, 1, 1, 'rgba(255,255,255,.8)'); r(wx + i * .7, G - 8 - i * .7, 1, 1, 'rgba(255,255,255,.8)'); if (i % 3 === 2) for (let q = 0; q <= i; q++) r(wx + q, G - 8 - i + q, 1, 1, 'rgba(255,255,255,.55)'); } }
    },
    voor(t, f) {
      const { cx, G, x, y, val } = posKal(f, t);
      // Het blaadje valt mee, over de beer heen
      if (val > 0) { const z = f > .8 ? 9 : 0, by = y + z; if (!z) { r(x + 1, by - 2, 4, 3, '#fffdf6'); r(x + 9, by - 2, 4, 3, '#fffdf6'); r(x - 1, by, 16, 6, '#fffdf6'); } r(x - 4, by + (z ? 0 : 5), 22, z ? 4 : 6, '#fffdf6'); r(x - 8, by + (z ? 3 : 10), 30, z ? 5 : 6, '#fffdf6'); r(x - 8, y + 15, 30, 1, '#b9b3a6'); r(x - 3, y + 12, 1, 3, '#d9d3c4'); r(x + 17, y + 11, 1, 4, '#d9d3c4'); if (!z) schrijf('31', x + 7, by + 4, '#2a2540', 1); r(x - 8, y + 13, 4, 2, '#d8323f'); }
      if (f > .66 && f < .82) { const bx = cx - 50, by = G - 32; r(bx + 1, by, 11, 12, '#232533'); r(bx, by + 1, 13, 10, '#232533'); r(bx + 1, by + 1, 11, 10, '#fff'); r(bx + 5, by + 12, 3, 1, '#232533'); r(bx + 5, by + 2, 3, 5, '#d8323f'); r(bx + 5, by + 8, 3, 2, '#d8323f'); }
      if (f > .84) for (let i = 0; i < 3; i++) { const q = (t * .6 + i / 3) % 1; hart(cx - 44 + round(sin(q * 5 + i * 2) * 7), G - 16 - round(q * 16), i % 2 ? '#ff5f85' : '#ff2e55'); }
    }
  };

  /* ---------- 6. Boven de wolken ---------- */
  const posBallon = (f, t) => { const cx = midX(), H = h.H, op = uit(tus(f, 0, .3)), wieg = sin(t * 1.3); return { cx, H, x: cx + 14 + round(wieg * 2), y: round(H - (H < 170 ? 36 : 40) + (1 - op) * 90 + sin(t * 1.7) * 1.5) }; };
  const gm_ballon = {
    stil: true, zonderKoppel: true, val: null,
    midden: f => [midX() + 6, h.H - 62],
    beer: (f, t) => { const p = posBallon(f, t); return { x: p.x + 5, y: p.y - 11, hoed: 'geen' }; },
    teken(t, f) {
      const W = h.W, H = h.H, { cx, x, y } = posBallon(f, t); lucht(['#5b7fd6', '#8fa6e6', '#d3b4dc', '#ffc2b8', '#ffdfae'], H);
      // De zon is nu toch wakker
      const zx = cx - 40, zy = H - (H < 170 ? 78 : 92); disk(zx, zy, 17, 'rgba(255,240,170,.35)'); disk(zx, zy, 12, '#ffc83d'); disk(zx, zy - 1, 11, '#ffe46b'); for (const d of [-5, 3]) { r(zx + d, zy - 2, 1, 1, '#8a5a12'); r(zx + d + 1, zy - 3, 2, 1, '#8a5a12'); r(zx + d + 3, zy - 2, 1, 1, '#8a5a12'); } r(zx - 2, zy + 3, 5, 1, '#8a5a12'); r(zx - 3, zy + 2, 1, 1, '#8a5a12'); r(zx + 3, zy + 2, 1, 1, '#8a5a12'); r(zx - 9, zy - 11, 18, 3, '#fff'); r(zx - 7, zy - 14, 14, 3, '#7d6be0'); r(zx - 4, zy - 17, 10, 3, '#7d6be0'); r(zx + 5, zy - 16, 4, 3, '#5a4ab8'); r(zx + 8, zy - 13, 3, 3, '#fff');
      for (let i = 0; i < 6; i++) wolk((i * W * .23 + t * 2) % (W + 50) - 40, H - 34 + i % 3 * 5, 34, 'rgba(255,255,255,.75)', 'rgba(255,220,225,.8)');
      // Hartjesballon met mandje
      const laag = H < 170, hw = laag ? 38 : 48, hh = laag ? 33 : 42, tw = laag ? 23 : 27, top = y - tw - hh + 2; for (const d of [-13, -5, 5, 13]) for (let i = 0; i < tw; i++) r(x + d * (.35 + i / tw * .85), y - tw + i, 1, 1, '#8a5a30');
      { const R = hw / 2 + 2, half = j => { const u = j / hh; return u < .42 ? R * Math.sqrt(1 - ((.42 - u) / .43) ** 2) : mix(R, 5, ((u - .42) / .58) ** 1.7); };
        for (let j = 0; j < hh; j++) { const b = half(j), y0 = top + j; for (let k = 0; k < 7; k++) { const a = round(x + b * sin(-PI / 2 + k * PI / 7)), e = round(x + b * sin(-PI / 2 + (k + 1) * PI / 7)); r(a, y0, e - a, 1, k % 2 ? '#fff1d6' : '#e8394a'); } if (j > hh * .3 && j < hh * .62) { r(x - round(b), y0, round(b) * 2, 1, '#ffc83d'); if (j < hh * .3 + 1.01 || j > hh * .62 - 1.01) r(x - round(b), y0, round(b) * 2, 1, '#d8962a'); } r(x + round(b * .62), y0, round(b) - round(b * .62), 1, 'rgba(90,20,60,.2)'); r(x - round(b), y0, 1, 1, '#a3223a'); r(x + round(b) - 1, y0, 1, 1, '#8a1b33'); }
        r(x - round(half(0)), top - 1, round(half(0)) * 2, 1, '#a3223a'); hart(x - 5, top + round(hh * .46) - 4, '#d8213a', 2); r(x - round(R * .6), top + 6, 3, 6, 'rgba(255,255,255,.45)');
        r(x - 6, top + hh, 12, 2, '#8a1b33'); const vl = 4 + floor(t * 9) % 3; r(x - 2, top + hh + 7 - vl, 4, vl, '#ff9a2e'); r(x - 1, top + hh + 8 - vl, 2, vl - 1, '#fff0a0'); r(x - 3, top + hh + 7, 6, 2, '#5c637c'); }
      figuur('lang', x - 13, y - 15, { armen: f > .16 && f < .5 && floor(t * 3) % 2 ? 'hoog' : undefined });
      // Hij, piepklein op een bergtop in de verte
      const mx = cx - 46, my = H - 37; for (let j = 0; j < 40; j++) { const b = 2 + j * .85; r(mx - b, my + j, b * 2, 1, '#8f86b8'); r(mx + b * .1, my + j, b * .9, 1, '#7a719f'); if (j > 0 && j < 7) r(mx - b, my + j, b * (j % 3 ? 1.6 : 2), 1, '#eef1ff'); }
      const MINI = ['..hHH..', '.hHHHH.', '.HSSSH.', '.SkSkS.', '..SSS..', '.RRRRR.', '.TTTTR.', '.TTtTR.', '.TTtTT.', '..PPP..', '..P.P..', '..P.P..'], zw = floor(t * 4) % 2;
      sprite(MINI, { h: '#a87a4c', H: '#7a5232', S: '#f2c4a0', k: '#2a1a14', R: '#d8323f', T: '#ffffff', t: '#b9c0d4', P: '#2a2a33' }, mx - 3, my - 11);
      if (zw) { r(mx + 3, my - 8, 1, 4, '#fff'); r(mx + 3, my - 9, 1, 1, '#f2c4a0'); } else { r(mx + 3, my - 5, 2, 1, '#fff'); r(mx + 5, my - 6, 1, 1, '#f2c4a0'); }
      if (f > .3) for (let i = 0; i < 5; i++) { const p = (t * .28 + i / 5) % 1; if (p < tus(f, .3, .5) * 1.01) hart(round(mix(mx + 2, x - 14, p)), round(mix(my - 17, y - 20, p) - sin(p * PI) * 12), i % 2 ? '#ff5f85' : '#ff2e55'); }
      if (f > .6) { const u = (f - .6) / .4, kl = ['#ff2e55', '#ff5f85', '#fff', '#e02040', '#ff8fb5'], br = min(W * .46, 100); for (let i = 0; i < 26; i++) { const p = klem(u * 1.5 - rnd(i) * .5), a = i / 26 * PI * 2, d = uit(p); if (p > 0) { const q = x + cos(a) * d * br * (.55 + rnd(i + 8) * .45) + sin(t * 2 + i) * 2, z = y - 44 + sin(a) * d * 34 + p * p * 26; if (z > 50 && !(z > y - 22 && q > x - 18 && q < x + 24)) hart(round(q) - 2, round(z) - 2, kl[i % 5]); } } }
    },
    voor(t, f) {
      const W = h.W, H = h.H, { x, y } = posBallon(f, t); r(x - 18, y, 41, 14, '#8a5430'); for (let j = 0; j < 14; j += 3) for (let i = 0; i < 41; i += 6) r(x - 18 + i + (j / 3 % 2) * 3, y + j, min(4, 41 - i - (j / 3 % 2) * 3), 2, '#c98a4c'); r(x - 20, y - 1, 45, 3, '#6b3f22'); r(x - 20, y - 1, 45, 1, '#b57444');
      for (let i = 0; i < 7; i++) wolk((i * W * .18 - t * 4 + 900) % (W + 60) - 50, H - 10 + i % 2 * 4, 46, '#fff', '#ffe3df'); r(0, H - 6, W, 6, '#fff');
    }
  };

  /* ---------- 7. Toemaatje: de slak brengt een brief ---------- */
  const gm_brief = {
    stil: true, zonderKoppel: true, val: 'sneeuw', beer: () => WEG,
    midden: f => f < .5 ? [midX() - 34, h.G] : [midX() + 30, h.G - 8],
    teken(t, f) {
      const W = h.W, H = h.H, cx = midX(), G = h.G;
      lucht(['#6fa8e0', '#a8cdf0', '#e2d8ee', '#ffd9c8'], G); heuvels(G - 14, 7, .03, '#b4c6e6'); heuvels(G - 5, 5, .05, '#d3e0f5', 2); grond('#fbfdff', '#e3ecfa', '#c3d2ea');
      den(cx - 60, G - 1, 12, true); if (breed()) { den(cx - 104, G + 3, 14, true); den(cx - 82, G, 10, true); den(cx + 108, G + 3, 14, true); }
      // Gevel van haar huis
      const gx = cx + 14; r(gx, G - 36, 60, 41, '#c9705a'); for (let y = G - 36, j = 0; y < G + 5; y += 5, j++) { r(gx, y, 60, 1, '#b05c48'); for (let x = j % 2 * 5; x < 60; x += 10) r(gx + x, y, 1, min(5, G + 5 - y), '#b05c48'); } for (let j = 0; j < 14; j++) r(gx - 5 + j, G - 36 - j, 70 - j * 2, 1, '#7a3f4a'); for (let j = 0; j < 5; j++) r(gx + 2 + j, G - 45 - j, 56 - j * 2, 1, '#fff'); r(gx - 5, G - 36, 70, 2, '#fff');
      r(gx + 8, G - 25, 18, 30, '#fff'); r(gx + 10, G - 23, 14, 28, '#5a2f3a'); r(gx + 10, G - 23, 14, 28, 'rgba(255,214,120,.55)'); r(gx + 34, G - 24, 18, 14, '#fff'); r(gx + 36, G - 22, 14, 10, '#ffe9a8'); r(gx + 42, G - 22, 2, 10, '#fff'); r(gx + 33, G - 10, 20, 2, '#f4faff'); r(gx + 5, G + 5, 24, 3, '#9aa3ba'); r(gx + 5, G + 5, 24, 1, '#dfe5ee');
      // De slak, veel trager dan een duif
      const x = round(mix(cx - 66, cx - 17, tus(f, .02, .5))), y = G - 7, over = tus(f, .53, .58), bots = f > .5 && f < .53 ? 1 : 0;
      for (let q = cx - 70; q < x; q += 3) r(q, G + 10, 2, 1, '#a9d8f0'); reuzenslak(x, y - bots);
      const ex = cx + 26, hop = f > .72 ? round(abs(sin(t * 6)) * 4) : 0; figuur('lang', ex, G - 15 - hop, { flip: true, armen: over === 1 ? 'hoog' : undefined });
      if (over < 1) brief(mix(x + 4, ex, over), mix(y - 6, G - 24, over) - sin(over * PI) * 8);
      // De brief gaat open
      const u = uit(tus(f, .59, .64)); if (u > 0) { const b = round(31 * u), m = G - 47, hh = round(16 * u); r(cx + 14 - b, m - hh + 1, b * 2, hh * 2, 'rgba(40,20,70,.3)'); r(cx + 13 - b, m - hh, b * 2, hh * 2, '#cdbf9e'); r(cx + 14 - b, m - hh + 1, b * 2 - 2, hh * 2 - 2, '#fffaf0'); if (u > .9) { schrijf(h.brief, cx + 13, m - 14, '#2a2540', 1); const s = floor(t * 2.5) % 2; hart(cx + 13 - 5 - (s ? 2 : 0), m - (s ? 1 : 0), '#ff2e55', s ? 3 : 2); } }
    },
    voor(t, f) { const cx = midX(), G = h.G; if (f > .66) for (let i = 0; i < 12; i++) { const p = klem((f - .66) / .3 * 1.6 - rnd(i) * .6), a = i / 12 * PI * 2; if (p > 0 && p < 1) { const y = G - 38 + sin(a) * 26 * uit(p); const q = round(cx + 12 + cos(a) * 52 * uit(p)); if (y > 52 && y < G - 22 && (q < cx - 24 || q > cx + 46 || y > G - 30)) hart(q, round(y), i % 2 ? '#ff5f85' : '#ff2e55'); } } }
  };

  return { gm_zon, gm_film, gm_tv, gm_slaap, gm_duif, gm_kalender, gm_ballon, gm_brief };
});
