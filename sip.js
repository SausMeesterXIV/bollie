// Vijfde pixelfilm. De woorden in beeld komen versleuteld mee met de film.
Wereld.voegToe(h => {
  const woord = i => (h.brief || [])[i] || '';
  const { r, disk, hart, rnd, heuvels, breed, grond, den, figuur, schrijf, sprite } = h, { walvis, BEER_RIJEN, BEER_PAL } = h.reis;
  const klem = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), tus = (f, a, b) => klem((f - a) / (b - a)), uit = u => 1 - (1 - u) ** 3, zacht = u => u * u * (3 - 2 * u), mix = (a, b, u) => a + (b - a) * u;
  const { round, floor, sin, cos, abs, max, min, PI } = Math, stapVan = t => floor(t * 7) % 2, midX = () => round(h.W / 2), WEG = { x: -200, y: 0, hoed: 'geen' };
  const boog = (f, a, b, hoog) => f >= a && f < b ? round(sin((f - a) / (b - a) * PI) * hoog) : 0;
  const rgb = k => [1, 3, 5].map(i => parseInt(k.slice(i, i + 2), 16)), meng = (a, b, u) => { const p = rgb(a), q = rgb(b); return `rgb(${p.map((v, i) => round(mix(v, q[i], u)))})`; };
  function lucht(kl, tot) {
    const W = h.W, N = 22;
    for (let i = 0; i < N; i++) { const q = i / (N - 1) * (kl.length - 1), j = min(kl.length - 2, floor(q)), y = round(i * tot / N), k = meng(kl[j], kl[j + 1], q - j); r(0, y, W, round(tot / N) + 2, k); if (i) for (let x = i % 2; x < W; x += 2) r(x, y - 1, 1, 1, k); }
  }
  const inBeeld = () => innerWidth / max(2, round(min(innerHeight / 190, innerWidth / 125)));
  const NACHT = ['#0d1238', '#18215a', '#2a3a80', '#4a5ea4'];
  const sterren = (t, tot, n = 50) => { for (let i = 0; i < n; i++) if (sin(t * 2 + i * 2) > -.7) r(floor(rnd(i) * h.W), floor(rnd(i + 70) * tot), 1, 1, i % 4 ? '#fff' : '#fff6c9'); };
  const KL = ['#e05a6d', '#ffd23f', '#58b87a', '#6bc8ff', '#c49bff'], DRUP = ['#8fdcff', '#4fb4ee', '#fff'];

  function sip(x, y, t, { huil = 0, ...opts } = {}) {
    x = round(x); y = round(y); figuur('lang', x, y, opts);
    r(x + 3, y + 3, 1, 1, '#5f3a22'); r(x + 4, y + 2, 1, 1, '#5f3a22'); r(x + 8, y + 3, 1, 1, '#5f3a22'); r(x + 7, y + 2, 1, 1, '#5f3a22');
    r(x + 4, y + 8, 1, 1, '#c2504f'); r(x + 7, y + 8, 1, 1, '#c2504f');
    for (let i = 0; i < huil; i++) for (const d of [3, 8]) { const p = (t * 1.1 + i / huil + d * .07) % 1; r(x + d, y + 6 + round(p * 13), 1, 2, i % 2 ? '#8fdcff' : '#4fb4ee'); }
  }
  function fontein(x, y, bodem, t, { ver = 26, hoog = 10, k = 1, dik = 2, kant = [-1, 1] } = {}) {
    for (const d of kant) for (let i = 0; i < 26 * k; i++) { const p = i / 26; r(x + d * (3 + ver * p), y + (bodem - y) * p * p - sin(p * PI) * hoog, dik + 1, dik, (i + 100 - floor(t * 9) % 100) % 5 < 2 ? '#fff' : i % 2 ? '#8fdcff' : '#6bc8ff'); }
  }
  const ALARM = (x, y) => { r(x + 1, y, 11, 12, '#232533'); r(x, y + 1, 13, 10, '#232533'); r(x + 1, y + 1, 11, 10, '#fff'); r(x + 5, y + 12, 3, 1, '#232533'); r(x + 5, y + 2, 3, 5, '#d8323f'); r(x + 5, y + 8, 3, 2, '#d8323f'); };
  const sokkel = (x, y, w) => { r(x, y, w, 1, 'rgba(40,20,40,.22)'); };
  function klokje(x, y, tijd, aan = true) { r(x - 1, y - 1, 34, 13, '#1b1d2b'); r(x, y, 32, 11, '#34384e'); r(x + 1, y + 1, 30, 9, '#12141f'); if (aan) schrijf(tijd, x + 16, y - 1, '#ff6a5a', 1); }

  function kamer(t, tijd, { deur = 0, raam = true } = {}) {
    const W = h.W, H = h.H, G = h.G, cx = midX();
    r(0, 0, W, G, '#e6c3cb'); for (let x = cx % 14 - 14; x < W; x += 14) { r(x, 0, 6, G, '#dfb7c1'); for (let y = 5; y < G - 16; y += 12) { r(x + 9, y, 2, 2, '#f3dbe0'); r(x + 10, y - 1, 1, 1, '#f3dbe0'); } }
    r(0, G - 13, W, 13, '#f6efe6'); r(0, G - 14, W, 2, '#fff'); for (let x = cx % 16; x < W; x += 16) r(x, G - 10, 1, 8, '#d9cdbf'); r(0, G - 1, W, 1, '#a9967f');
    r(0, G, W, H - G, '#9c6b4a'); for (let y = G, j = 0; y < H; y += 7, j++) { r(0, y, W, 1, '#7d5238'); for (let x = j % 2 * 15 + 4; x < W; x += 30) r(x, y, 1, 7, '#7d5238'); }
    r(cx - 48, G + 11, 88, 12, '#4f7f86'); r(cx - 45, G + 12, 82, 10, '#7fb0b3'); r(cx - 41, G + 14, 74, 6, '#dcebe6');
    for (let x = 0; x < W; x++) { const y = G - 65 + round(abs(sin((x - cx) / 62 * PI)) * 6); r(x, y, 1, 1, '#fff'); const m = (x + 900) % 9; if (m < 7) r(x, y + 1, 1, 6 - abs(m - 3) * 1.5, KL[floor((x + 900) / 9) % 5]); }
    klokje(cx - 16, G - 46, tijd);
    const rx = cx - 58; if (raam) { r(rx, G - 50, 32, 26, '#fff'); r(rx + 2, G - 48, 28, 22, '#1c2658'); for (let i = 0; i < 9; i++) r(rx + 3 + floor(rnd(i) * 26), G - 47 + floor(rnd(i + 20) * 14), 1, 1, '#fff'); r(rx + 2, G - 30, 28, 4, '#8fa0cc'); r(rx + 15, G - 48, 2, 22, '#fff'); r(rx - 2, G - 25, 36, 2, '#f3dbe0'); }
    const dx = cx + 33, dy = G - 35; r(dx - 3, dy - 3, 30, 38, '#fff'); r(dx, dy, 24, 35, '#18215a'); if (deur > 0) { for (let i = 0; i < 7; i++) r(dx + 2 + floor(rnd(i + 3) * 20), dy + 2 + floor(rnd(i + 30) * 20), 1, 1, '#fff'); r(dx, G - 8, 24, 8, '#dbe6f7'); }
    const b = round(24 * (1 - deur * .78)); r(dx + 24 - b, dy, b, 35, '#3f6f5f'); r(dx + 24 - b, dy, 1, 35, '#6fa08c'); if (b > 12) { r(dx + 4, dy + 4, 16, 11, '#345d50'); r(dx + 4, dy + 19, 16, 12, '#345d50'); } r(dx + 26 - b, dy + 17, 2, 3, '#ffd23f');
    if (breed()) {
      const px = cx - 98; r(px, G - 24, 26, 28, '#7a5236'); r(px, G - 24, 26, 2, '#a87a52'); for (let j = 0; j < 2; j++) { r(px + 2, G - 20 + j * 12, 22, 10, '#5a3a24'); for (let i = 0; i < 6; i++) r(px + 3 + i * 3, G - 18 + j * 12 + i % 2, 2, 8 - i % 2, KL[(i + j) % 5]); } r(px + 9, G - 34, 8, 10, '#c9643b'); disk(px + 13, G - 39, 6, '#4fa85a'); disk(px + 10, G - 41, 3, '#7fcf7a');
      const lx = cx + 82; r(lx, G - 34, 2, 40, '#5a4a3a'); r(lx - 3, G + 5, 8, 2, '#5a4a3a'); for (let j = 0; j < 9; j++) r(lx - 2 - j * .5, G - 43 + j, 6 + j, 1, '#ffd98a'); disk(lx + 1, G - 36, 13, 'rgba(255,225,140,.22)');
    }
  }

  const VAL = .585, LAND = .625;
  const gastY = (f, t) => f > .24 && f < VAL ? round(abs(sin(t * 6)) * 3) : 0;
  const sip_feest = {
    stil: true, zonderKoppel: true, val: null,
    midden: f => f < .5 ? [midX() + 30, h.G - 8] : [midX(), h.G - 2],
    beer: (f, t) => ({ x: midX() - 58, y: h.G - 10 - boog(f, LAND, LAND + .05, 4), hoed: 'feest' }),
    teken(t, f) {
      const cx = midX(), G = h.G, binnen = zacht(tus(f, .1, .27)), plof = boog(f, LAND, LAND + .05, 4);
      kamer(t, '22:30', { deur: tus(f, .05, .1) * (1 - tus(f, .29, .33)) });
      const hop = gastY(f, t), ix = round(mix(cx + 42, cx + 23, binnen)), ex = cx - 36;
      sokkel(ex + 1, G + 6, 10); figuur('lang', ex, G - 14 - hop - plof, { armen: f > .2 && f < VAL ? 'hoog' : undefined });
      sokkel(ix + 1, G + 6, 10); figuur('kort', ix, G - 15 - (binnen === 1 ? hop : 0) - plof, { flip: true, stap: binnen > 0 && binnen < 1 ? stapVan(t) : 0, armen: f > .3 && f < VAL ? 'hoog' : undefined });
      const hy = G - 21 - (binnen === 1 ? hop : 0) - plof; for (let j = 0; j < 7; j++) r(ix + 6 - ceil2(j), hy + j, 1 + ceil2(j) * 2, 1, j % 3 === 1 ? '#fff' : '#ff5f8f'); r(ix + 5, hy - 2, 3, 2, '#ffe46b');
    },
    voor(t, f) {
      const cx = midX(), G = h.G;
      const u = f > .24 && f < VAL ? max(0, sin(t * 5)) : 0, l = round(u * 9), bx = cx - 45, by = G - 2; r(bx, by, 3, 1, '#ffe46b'); for (let i = 0; i < l; i++) r(bx + 3 + i, by, 1, 2, i % 4 < 2 ? '#ff5f8f' : '#fff'); r(bx + 3 + l, by, 3, 3, '#ff5f8f');
      if (f > .24) for (let i = 0; i < 70; i++) { const p = (f - .24) * 2.6 - rnd(i + 5) * .55; if (p > 0) { const y = min(G + 5 + rnd(i) * 20, G - 62 + p * 75); r(cx - 62 + rnd(i + 99) * 124 + sin(p * 9 + i) * 3, y, i % 2 ? 2 : 1, i % 2 ? 1 : 2, KL[i % 5]); } }
      if (f > VAL) {
        const v = tus(f, VAL, LAND), y = round(mix(-30, G - 13, v * v)) - boog(f, LAND, LAND + .04, 5), tr = f > LAND + .04 ? floor(t * 14) % 2 : 0, x = cx - 20 + tr;
        r(x + 3, G + 9, 30, 1, 'rgba(40,20,40,.25)'); r(x + 4, y + 20, 5, 3, '#8a1b33'); r(x + 27, y + 20, 5, 3, '#8a1b33'); disk(x + 8, y - 2, 4, '#ffd23f'); disk(x + 28, y - 2, 4, '#ffd23f'); r(x + 16, y - 5, 4, 5, '#8a1b33');
        r(x + 1, y, 34, 21, '#8a1b33'); r(x, y + 2, 36, 17, '#8a1b33'); r(x + 1, y + 1, 34, 18, '#e0485a'); r(x + 2, y + 1, 32, 1, '#ff9aa6'); r(x + 3, y + 4, 30, 12, '#12141f'); schrijf(f < .76 ? '20:00' : floor(t * 2) % 2 ? '19:59' : '19 59', x + 18, y + 4, '#ffe46b', 1);
        if (v === 1 && f < LAND + .08) for (const d of [-1, 1]) for (let i = 0; i < 3; i++) r(cx + d * (22 + (f - LAND) * 90 + i * 3), G + 7 - i * 2, 3, 2, '#fff');
      }
    }
  };
  const ceil2 = j => Math.ceil(j / 2);

  function zit(soort, x, y, opts) {
    const n = 15, P = '#3a3a46', p = '#2a2a33', o = '#1c1c24';
    h.zoom(x - 1, y, 14, n, x - 1, y, 1, () => figuur(soort, x, y, opts));
    r(x + 1, y + n, 10, 2, P); r(x + 6, y + n, 1, 2, p); for (const d of [1, 7]) { r(x + d, y + n + 2, 4, 1, o); r(x + d, y + n + 3, 4, 1, p); r(x + d, y + n + 4, 4, 2, '#15151a'); }
  }
  function stoel(x, y, ijs, t) {
    r(x, y - 22, 16, 21, '#8a5430'); r(x + 2, y - 20, 12, 12, '#c98a4c'); r(x + 2, y - 20, 12, 1, '#e6b47a'); r(x - 1, y - 2, 18, 4, '#b57444'); r(x - 1, y - 2, 18, 1, '#e6b47a'); r(x, y + 2, 3, 9, '#7a4421'); r(x + 13, y + 2, 3, 9, '#7a4421');
    if (ijs > 0) { const n = round(18 * ijs); r(x + 8 - n / 2, y - 3, n, 2, '#f4faff'); for (let i = 0; i < 6; i++) r(x + i * 3, y + 1, 2, round((2 + i * 5 % 4) * ijs), i % 2 ? '#bfe4fb' : '#fff'); r(x, y - 23, n - 2, 2, '#f4faff'); for (let i = 0; i < 4; i++) if (sin(t * 4 + i * 2) > .3) { const a = x + 2 + i * 4, b = y - 17 + i * 5 % 9; r(a, b - 1, 1, 3, '#fff'); r(a - 1, b, 3, 1, '#fff'); } }
  }
  const sneeuwvlok = (x, y) => { r(x, y - 2, 1, 5, '#fff'); r(x - 2, y, 5, 1, '#fff'); r(x - 1, y - 1, 1, 1, '#bfe4fb'); r(x + 1, y + 1, 1, 1, '#bfe4fb'); };
  const posWerk = f => ({ weg: tus(f, .37, .47), bx: round(mix(midX() - 58, midX() - 16, zacht(tus(f, .55, .67)))) });
  const sip_werk = {
    stil: true, zonderKoppel: true, val: null,
    midden: f => f < .5 ? [midX() + 8, h.G - 6] : [midX() + 2, h.G - 6],
    beer: (f, t) => ({ x: posWerk(f).bx, y: h.G - 10, loopt: f > .55 && f < .67, hoed: 'geen' }),
    teken(t, f) {
      const cx = midX(), G = h.G, { weg } = posWerk(f), sx = cx + 3;
      kamer(t, '22:50', { deur: tus(f, .36, .39) * (1 - tus(f, .48, .5)) });
      (f > .4 ? sip : (x, y, _, o) => figuur('lang', x, y, o))(cx - 36, G - 14, t, {});
      stoel(sx, G - 3 - (f > .37 && f < .41 ? floor(t * 12) % 2 : 0), tus(f, .6, .72), t);
      const schrik = f > .26 ? boog(f, .26, .31, 5) : 0;
      if (weg === 0) zit('kort', sx + 2, G - 20 - schrik, { flip: true });
      else if (weg < 1) { const x = round(mix(sx + 6, cx + 40, weg * weg)); figuur('kort', x, G - 15, { stap: floor(t * 11) % 2 }); for (let i = 0; i < 5; i++) r(x - 6 - i * 4, G - 11 + i * 4 % 14, 5, 1, '#fff'); }
      if (f > .38 && f < .56) for (let i = 0; i < 6; i++) { const p = tus(f, .38 + i * .012, .5 + i * .012); if (p > 0 && p < 1) disk(round(cx + 14 + i * 5), round(G + 4 - p * 7), round(3 * (1 - p)) + 1, `rgba(255,255,255,${(.8 * (1 - p)).toFixed(2)})`); }
      const u = uit(tus(f, .1, .16)); if (u > .2 && f < .37) { const x = cx + 3, y = G - 47; if (f > .12) { disk(cx + 11, G - 24, 1, '#fff'); disk(cx + 10, G - 29, 2, '#fff'); } const b = round(26 * u); r(x - b, y - 7, b * 2, 21, '#fff'); r(x - b - 2, y - 4, b * 2 + 4, 14, '#fff'); r(x - b + 4, y - 9, b - 6, 2, '#fff'); r(x + 4, y - 10, b - 10, 3, '#fff'); r(x - b + 4, y + 14, b * 2 - 12, 1, '#d9dff0'); if (u > .9) { r(x - 17, y - 4, 4, 5, '#9fb4c9'); for (let j = 0; j < 8; j++) { const q = 2 + j * .7; r(x - 15 - q, y + 1 + j, q * 2, 1, j > 2 ? '#6bdc7a' : '#dcebf5'); } for (let i = 0; i < 3; i++) { const p = (t * .9 + i / 3) % 1; r(x - 16 + sin(i * 4 + p * 4) * 2, y - 1 - p * 7, 2, 2, '#9cf0a8'); } schrijf(woord(0), x + 9, y - 7, '#2a2540', 1); schrijf('24:00', x + 9, y + 2, '#d8323f', 1); } }
    },
    voor(t, f) {
      const cx = midX(), G = h.G, { bx } = posWerk(f);
      if (f > .27 && f < .37) ALARM(cx - 14, G - 31);
      if (f > .53) { const s = f < .67 ? stapVan(t) : 0, x = bx + 12, y = G - 4 + s; r(x, y, 9, 2, '#fff'); r(x + 7, y, 3, 2, '#4f9ee8'); r(x, y + 2, 9, 1, '#9aa8bd'); }
      const u = uit(tus(f, .71, .76)); if (u > .3) { const b = round(18 * u), x = cx, y = G - 41; r(x - b - 1, y - 8, b * 2 + 2, 22, '#232533'); r(x - b, y - 7, b * 2, 20, '#eaf5fd'); r(x - 9, y + 14, 4, 2, '#232533'); r(x - 8, y + 13, 2, 2, '#eaf5fd'); if (u > .9) { r(x - 11, y - 4, 4, 13, '#fff'); r(x - 11, y - 5, 4, 1, '#9aa8bd'); disk(x - 9, y + 9, 2, '#4f9ee8'); r(x - 10, y + 5, 2, 4, '#4f9ee8'); for (let i = 0; i < 4; i++) r(x - 7, y - 3 + i * 3, 2, 1, '#9aa8bd'); if (floor(t * 3) % 2) sneeuwvlok(x + 5, y + 3); else { sneeuwvlok(x + 2, y); sneeuwvlok(x + 9, y + 6); } } }
    }
  };

  const KNIP = .47;
  function regenwolk(x, y, t, n = 5) { x = round(x); y = round(y); r(x, y, 20, 6, '#8792ad'); r(x + 3, y - 3, 12, 3, '#8792ad'); r(x + 6, y - 5, 6, 2, '#a3adc4'); r(x + 3, y - 3, 5, 1, '#a3adc4'); r(x + 1, y + 5, 18, 1, '#6a7590'); for (let i = 0; i < n; i++) { const p = (t * 1.3 + i * .37) % 1; r(x + 2 + i * 4, y + 7 + round(p * 9), 1, 2, '#4fb4ee'); } }
  const KAART = new Map([[80, [-60, -20], [15, 25]], [75, [-60, -18], [55, 60], [90, 110]], [70, [-65, -25], [20, 30], [50, 120]], [65, [-90, -70], [-50, -38], [-22, -14], [12, 130]], [60, [-90, -65], [-48, -44], [6, 12], [16, 130]], [55, [-90, -60], [-6, -1], [9, 130]], [50, [-90, -58], [-5, 130]], [45, [-90, -65], [-2, 12], [16, 130]], [40, [-90, -74], [-9, 0], [14, 17], [21, 120]], [35, [-90, -76], [-6, 10], [26, 120]], [30, [-90, -82], [-10, 48], [52, 118]], [25, [-15, 35], [38, 56], [68, 115]], [20, [-17, 37], [42, 57], [73, 85]], [15, [-17, 39], [44, 50], [74, 80]], [10, [-15, 50], [76, 79]], [5, [-10, 47]], [0, [-80, -50], [9, 43]], [-5, [-80, -36], [12, 39]], [-10, [-78, -36], [13, 40]], [-15, [-75, -39], [12, 40], [46, 50]], [-20, [-70, -40], [13, 35], [44, 49]], [-25, [-70, -48], [15, 33], [44, 47]], [-30, [-71, -51], [17, 31]], [-35, [-72, -57], [19, 25]], [-40, [-73, -63]]].map(([b, ...l]) => [b, l]));
  const isLand = (lon, lat) => (KAART.get(round(lat / 5) * 5) || []).some(([a, b]) => lon >= a && lon <= b);
  function aarde(ax, ay, R, t) {
    const stap_ = R > 62 ? 2 : 1, draai = 14 + t * 1.1, kan = 27 * PI / 180, ck = cos(kan), sk = sin(kan), W = h.W, H = h.H, links = max(floor(ax - R), round(W / 2 - min(W, inBeeld() + 8) / 2));
    for (const [d, a] of [[6, .1], [4, .18], [2, .3]]) disk(ax, ay, round(R + d), `rgba(120,200,255,${a})`);
    for (let y = max(0, floor(ay - R)); y < min(H, ay + R); y += stap_) for (let x = links; x < min(W, ax + R); x += stap_) {
      const u = (x - ax) / R, q = (ay - y) / R, zz = 1 - u * u - q * q; if (zz <= 0) continue; const z = Math.sqrt(zz), lat = Math.asin(klem(q * ck + z * sk, -1, 1)) * 180 / PI, lon = Math.atan2(u, z * ck - q * sk) * 180 / PI + draai;
      const l = -u * .5 + q * .45 + z * .74 + ((x + y) / stap_ % 2 ? .035 : 0), toon = l > .72 ? 0 : l > .4 ? 1 : 2; let k = ['#4aa6ee', '#2f84d6', '#1f5aa8'][toon];
      if (isLand(lon, lat)) k = lat > 67 ? ['#ffffff', '#d5e4f5', '#8fa8cc'][toon] : lat < 31 && lat > 14 && lon < 60 ? ['#f0d58a', '#d6b568', '#8d7a55'][toon] : ['#74cf78', '#4fae5c', '#2f7a50'][toon]; else if (lat > 78) k = ['#ffffff', '#d5e4f5', '#8fa8cc'][toon];
      r(x, y, stap_, stap_, k);
    }
  }
  function ruimte(t, f) {
    const W = h.W, H = h.H, G = h.G, cx = midX(), zoom = uit(tus(f, KNIP, .6)), R = round(mix(150, 42, zoom)), ax = cx - 5, ay = G - 3, k = R / 42, kom = uit(tus(f, .58, .68));
    lucht(['#05071c', '#0a0e2e', '#141a48'], H); for (let i = 0; i < 90; i++) if (sin(t * 2 + i * 2) > -.8) r(floor(rnd(i) * W), floor(rnd(i + 70) * H), i % 9 ? 1 : 2, i % 9 ? 1 : 2, i % 4 ? '#fff' : '#fff6c9');
    aarde(ax, ay, R, t);
    const P = (x, y, w, hh, kl) => r(ax + x * k, ay + y * k, Math.ceil(w * k), Math.ceil(hh * k), kl), D = (x, y, s, kl) => disk(round(ax + x * k), round(ay + y * k), round(s * k), kl), bib = floor(t * 9) % 2, knip = t % 2.7 > 2.55;
    for (const d of [-1, 1]) {
      const e = d * 15; D(e, -5, 8, 'rgba(20,50,110,.28)'); D(e, -6, 7, '#dfeafa'); D(e, -7, 7, '#fff');
      if (knip) P(e - 5, -6, 11, 2, '#22375f'); else { D(e, -5, 4, '#22375f'); P(e - 3, -8, 3, 3, '#fff'); P(e + 1, -4, 2, 2, '#9fd4ff'); P(e - 4, -1, 9, 2, '#8fdcff'); }
      for (let i = 0; i < 6; i++) { const y = -22 + i * 1.5; D(e - d * 7 + d * i * 2.6, y + 1, 2, '#c6d6ee'); D(e - d * 7 + d * i * 2.6, y, 2, '#fff'); }
    }
    for (let i = -12; i <= 12; i++) { const y = 13 + i * i * .055 + (abs(i) < 8 ? (floor((i + 20) / 3) + bib) % 2 * .9 : 0); P(i, y + 1.5, 1.2, 3.5, '#c6d6ee'); P(i, y, 1.2, 3, '#fff'); } P(-4, 21 + bib, 9, 2, '#fff');
    for (const d of [-1, 1]) for (let i = 0; i < 46; i++) { const p = i / 46, hoek = (p * 62 + 2) * PI / 180, op = p < .62, x = op ? 15 + p * 18 : 26.2 + (p - .62) * 46, y = op ? 2 + p * 42 : 28 + (p - .62) * (p - .62) * 110 - (p - .62) * 10; const m = (i + 138 - floor(t * 10) % 138) % 6; P(d * x - 1.5, y, 4, 2, m < 2 ? '#fff' : m < 4 ? '#8fdcff' : '#5fb9f2'); }
    if (kom > 0) {
      const mx = round(cx - 48 - (1 - kom) * 40), my = round(G - 53 + sin(t * 1.1) * 1.5), weg = t % 3.4 > 2.3 ? -1 : 1; disk(mx, my, 11, 'rgba(255,245,200,.14)'); disk(mx, my, 9, '#d8cfa6'); disk(mx - 1, my - 1, 8, '#f7f0cf'); r(mx - 6, my - 5, 3, 2, '#d8cfa6'); r(mx + 3, my + 4, 3, 2, '#d8cfa6'); r(mx - 5, my + 4, 2, 1, '#d8cfa6');
      for (const d of [-3, 3]) { r(mx + d - 1, my - 2, 3, 3, '#fff'); r(mx + d + (weg > 0 ? 0 : -1), my - 1, 2, 2, '#4a3f2a'); } r(mx - 4, my - 4, 2, 1, '#8a7c50'); r(mx + 3, my - 4, 2, 1, '#8a7c50'); r(mx - 1, my + 3, 3, 1, '#8a7c50');
      const wijd = inBeeld() > 180, sx = round(wijd ? cx + 104 + (1 - kom) * 70 : cx + 4 + (1 - kom) * 110), sy = round((wijd ? G - 34 : G - 80) + sin(t * .9) * 1.5), wx = round(cx + 46 + (1 - kom) * 60), wy = round(G - 50 + sin(t * 1.4) * 2), vx = sx - (wijd ? 22 : -12), vy = sy + (wijd ? 2 : 6);
      for (let i = 0; i <= 40; i++) { const q = i / 40; r(mix(wx + (wijd ? 9 : 0), vx, q), mix(wy + (wijd ? 4 : -9), vy, q) + sin(q * PI) * (wijd ? 7 : 3) + sin(q * 9 + t) * 1.2, 1, 1, '#dfe5ee'); }
      station(sx, sy, t);
      disk(wx, wy, 11, '#eef3fa'); disk(wx, wy, 9, '#27407a'); disk(wx - 2, wy - 3, 4, '#33528f'); r(wx - 6, wy + 9, 13, 4, '#b9c4d6'); r(wx - 6, wy + 9, 13, 1, '#eef3fa'); r(wx - 1, wy + 10, 3, 2, '#d8323f');
      sprite(MINIWALVIS, { b: '#3d6da6', l: '#6ca2de', h: '#8ec2f5', w: '#d8ecff', p: '#ff8fb8', k: t % 2.6 > 2.42 ? '#6ca2de' : '#161b2e', m: '#1c2f54' }, wx - 7, wy - 5);
      const a = -PI / 2 + sin(t * 4) * .95; for (let i = 0; i < 5; i++) if ((t * .7 + i * .2) % 1 < .6) r(wx - 7 + floor(rnd(i + floor(t * .7 + i * .2) * 7) * 13), wy - 7 + floor(rnd(i + 30) * 10), 2, 1, '#8fdcff'); for (let i = 2; i < 12; i++) r(wx + cos(a) * i, wy + 9 + sin(a) * i, 1, 1, '#161b2e');
      for (let i = 0; i < 6; i++) { const q = (t * .45 + i / 6) % 1; r(mix(ax + 32, wx - 9, q), mix(ay + 8, wy + 3, q) + sin(q * PI) * 6, 2, 2, i % 2 ? '#8fdcff' : '#fff'); }
    }
  }
  const MINIWALVIS = ['....bbbbbb....', '..bbllhhllbb..', '.bllllllllllb.', '.bllkllllkllb.', '.bllkllllkllb.', '.blpplmmlpplb.', 'bblllllllllbbb', 'blbwwwwwwwwblb', '.bbwwwwwwwwbb.', '...bbbbbbbb...'];
  function station(x, y, t) {
    const paneel = (a, b) => { r(a, b, 15, 13, '#dfe5ee'); r(a + 1, b + 1, 13, 11, '#3566b8'); for (let i = 3; i < 13; i += 4) r(a + 1 + i, b + 1, 1, 11, '#7fa6e6'); r(a + 1, b + 6, 13, 1, '#7fa6e6'); r(a + 1, b + 1, 13, 1, '#5f8cd8'); };
    for (const d of [-39, -22, 8, 25]) { paneel(x + d, y - 15); paneel(x + d, y + 4); } r(x - 39, y, 79, 2, '#8a95ad'); r(x - 39, y, 79, 1, '#dfe5ee');
    r(x - 4, y - 16, 9, 34, '#c3ccdd'); r(x - 4, y - 16, 2, 34, '#f4f7fc'); r(x + 3, y - 16, 2, 34, '#8a95ad'); for (const d of [-10, 9]) r(x - 4, y + d, 9, 1, '#7a859d');
    r(x - 15, y - 4, 31, 10, '#dfe5ee'); r(x - 15, y - 4, 31, 2, '#fff'); r(x - 15, y + 4, 31, 2, '#98a3ba'); r(x - 17, y - 2, 2, 6, '#98a3ba'); r(x + 16, y - 2, 2, 6, '#98a3ba');
    for (const d of [-11, -5, 2, 8]) { r(x + d, y - 1, 4, 4, '#34405c'); r(x + d + 1, y, 2, 2, '#ffe9a0'); }
    r(x - 2, y - 20, 5, 4, '#f4f7fc'); r(x, y - 22, 1, 2, '#dfe5ee'); if (floor(t * 3) % 2) r(x - 1, y - 23, 3, 2, '#ff4d5f'); r(x - 3, y + 18, 7, 3, '#98a3ba');
  }
  const sip_ruimte = {
    stil: true, zonderKoppel: true, val: null,
    midden: f => f < .5 ? [midX() - 3, h.G - 6] : [midX() - 10, h.G - 4],
    beer: (f, t) => f < KNIP ? { x: midX() - 46, y: h.G - 10, hoed: 'geen' } : WEG,
    teken(t, f) {
      if (f >= KNIP) return ruimte(t, f);
      const cx = midX(), G = h.G; kamer(t, '22:51'); stoel(cx + 22, G - 3, 1, t);
      sokkel(cx - 8, G + 6, 10); sip(cx - 9, G - 14, t, { huil: f > .3 ? 1 : 0 });
      const u = tus(f, .14, .24); if (u > 0) regenwolk(cx - 13, G - 27 - 4 * u, t, u === 1 ? 5 : 0);
    },
    voor(t, f) { const d = 1 - abs(f - KNIP) / .022; if (d > 0) for (let y = 0, i = 0; y < h.H; y += 8) for (let x = 0; x < h.W; x += 8) if (rnd(++i) < d * 1.1) r(x, y, 8, 8, '#000'); }
  };

  const RUKKEN = [.57, .64, .71];
  function posDoek(f) {
    const cx = midX(), G = h.G, a = zacht(tus(f, .08, .2)), pak = zacht(tus(f, .36, .48)); let trek = 0; for (const k of RUKKEN) trek += uit(tus(f, k, k + .055)) / 3;
    const bx = round(mix(cx - 68, cx - 54, a)), ex = round(mix(mix(cx + 26, cx - 31, pak), cx + 30, trek)), eind = f < .48 ? bx + 20 : mix(bx + 20, ex + 3, tus(f, .48, .52));
    return { cx, G, a, pak, trek, bx, ex, eind: round(eind), loopt: a > 0 && a < 1, x0: bx + 7, toet: tus(f, .79, .84), rukt: RUKKEN.some(k => f > k && f < k + .05) };
  }
  function stofTop(p, x) { const s = klem((x - p.x0) / max(1, p.eind - p.x0)), d = min(8, max(0, p.eind - p.x0 - 14) * .3) * (p.rukt ? .55 : 1); return round(p.G - 4 + min(1, sin(s * PI) * 1.5) * d); }
  const ruit = (x, y, i, j) => r(x, y, 3, 3, ruitKleur(i, j)), ruitKleur = (i, j) => (i + j) % 2 ? '#fff' : i % 2 ? '#f08a92' : '#d8323f';
  const sip_doek = {
    stil: true, zonderKoppel: true, val: null,
    midden: f => f < .5 ? [midX() + 18, h.G - 6] : [midX() + 20, h.G - 4],
    beer: (f, t) => { const p = posDoek(f); return { x: p.bx, y: p.G - 10, loopt: p.loopt, hoed: 'geen' }; },
    teken(t, f) {
      const p = posDoek(f), { cx, G, pak, trek, ex, eind, x0, toet, rukt } = p, deur = cx - 53;
      kamer(t, '23:10', { raam: false });
      r(deur - 20, G - 38, 30, 38, '#fff'); r(deur - 17, G - 35, 24, 35, '#6a4a5a'); r(deur - 17, G - 35, 24, 12, '#553a4a'); r(deur - 14, G - 20, 12, 12, '#8a6a78'); r(deur - 14, G - 20, 12, 2, '#a98a96');
      const pl = 8 + round(tus(f, 0, .36) * 8); r(cx + 32 - pl, G + 6, pl * 2, 3, 'rgba(80,170,235,.75)'); r(cx + 35 - pl, G + 5, pl * 2 - 6, 1, '#8fdcff');
      const loopt = pak > 0 && pak < 1 || rukt, schok = toet === 1 ? floor(t * 12) % 2 : 0;
      sip(ex + schok, G - 14, t, { huil: f < .79 ? 2 : 0, stap: loopt ? stapVan(t) : 0 });
      const S = h.H; h.zoom(x0, 0, h.W - x0, S, x0, 0, 1, () => {
        r(x0 + 4, G + 13, max(0, eind - x0 - 8), 1, 'rgba(60,20,30,.3)');
        for (let x = eind - 1; x >= x0; x--) { const u = eind - 1 - x, top = stofTop(p, x), golf = rukt ? 0 : trek > 0 && u % 14 < 2 ? 1 : 0; for (let j = 0; j < 3; j++) r(x, top + j * 3 + golf, 1, 3, ruitKleur(floor(u / 3), j)); }
        const op = (u, teken) => { const x = eind - u, hupt = rukt ? round(abs(sin(t * 16 + u)) * 3) : 0; teken(x, stofTop(p, x) + 1 - hupt); };
        if (trek > 0) {
          op(20, (x, y) => { r(x - 4, y - 1, 10, 2, '#fff'); r(x - 3, y + 1, 8, 1, '#b9c0d0'); r(x - 1, y - 4, 5, 3, '#e8a05a'); r(x, y - 5, 3, 1, '#ffd08a'); });
          op(32, (x, y) => { r(x, y - 9, 4, 10, '#2f7a4f'); r(x + 1, y - 13, 2, 4, '#2f7a4f'); r(x + 1, y - 14, 2, 2, '#ffd23f'); r(x, y - 6, 4, 3, '#fff6dc'); });
          op(43, (x, y) => { r(x - 1, y - 1, 6, 2, '#d99a12'); r(x, y - 2, 4, 2, '#ffd23f'); r(x + 1, y - 9, 2, 7, '#fff'); r(x + 1, y - 11 - floor(t * 7) % 2, 2, 2, '#ffb03a'); });
          op(68, (x, y) => walvis(x, y - 12, t, {}));
        }
      });
    },
    voor(t, f) {
      const { G, bx, ex, toet, trek, rukt } = posDoek(f);
      if (rukt) for (let i = 0; i < 3; i++) r(ex + 14 + i * 2, G - 11 + i * 5, 4, 1, '#fff');
      if (trek > .3 && f < .8) { const p = (t * 1.1) % 1; r(bx + 15, G - 9 + round(p * 6), 2, 3, '#8fdcff'); }
      if (toet > 0) {
        const schok = toet === 1 ? floor(t * 12) % 2 : 0, nx = round(1 + 4 * toet), ny = round(3 + 3 * toet), yy = round(mix(G - 4, G - 9, toet)); for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) ruit(ex - 2 + i * 3 + schok, yy + j * 3, i, j);
        if (toet === 1) { const x = ex - 9; r(x, G - 31, 29, 13, '#232533'); r(x + 1, G - 30, 27, 11, '#fff'); r(ex + 5, G - 18, 3, 2, '#232533'); schrijf(woord(1), x + 15, G - 31, '#d8323f', 1); for (const [a, c] of [[-8, -12], [-10, -5], [17, -12], [19, -5]]) r(ex + a - schok, G + c, 4, 1, '#fff'); }
      }
    }
  };

  const OPEN = .59;
  function posLek(f) { const cx = midX(), G = h.G, rx = zacht(tus(f, .04, .22)), u = zacht(tus(f, .3, .38)), k = zacht(tus(f, .4, .52)); const wx = round(mix(cx - 130, cx - 62, rx)), ax = wx + 26, ay = G - 14, ex = cx + 12, ey = G - 27; return { cx, G, wx, rijdt: rx < 1, u, k, ax, ay, ex, ey, bx: round(mix(wx + 19, cx - 6, k)), by: round(mix(G - 29, G - 41, k)) }; }
  const sip_lek = {
    stil: true, zonderKoppel: true, val: null,
    midden: f => f < .5 ? [midX() + 20, h.G - 12] : [midX() + 27, h.G - 32],
    beer: (f, t) => { const p = posLek(f); return { x: p.bx, y: p.by, loopt: p.k > 0 && p.k < 1, hoed: 'geen' }; },
    teken(t, f) {
      const W = h.W, H = h.H, { cx, G, wx, rijdt, u, ax, ay, ex, ey } = posLek(f), open = f > OPEN, zw = floor(t * 4) % 2;
      lucht(NACHT, G); sterren(t, G * .7); heuvels(G - 14, 7, .03, '#5a6ba8'); grond('#dfe9f8', '#b7c8e6', '#93a8d0');
      if (breed()) { den(cx - 112, G + 3, 14, true); den(cx - 90, G, 10, true); den(cx + 100, G + 3, 14, true); }
      const gx = cx + 9, hg = 52; r(gx, G - hg, 62, hg + 4, '#c9705a'); for (let y = G - hg, j = 0; y < G + 4; y += 5, j++) { r(gx, y, 62, 1, '#b05c48'); for (let x = j % 2 * 5; x < 62; x += 10) r(gx + x, y, 1, 5, '#b05c48'); } for (let j = 0; j < 9; j++) r(gx - 5 + j, G - hg - j, 72 - j * 2, 1, j > 2 ? '#fff' : '#7a3f4a');
      const rx = cx + 15, ry = G - 46; r(rx - 2, ry - 2, 28, 25, '#fff'); r(rx, ry, 24, 21, '#ffe9a8'); const schuif = round(12 * (1 - uit(tus(f, OPEN, OPEN + .04))));
      if (open) { h.zoom(rx, ry, 24, 21, rx, ry, 1, () => sip(rx + 6, ry + 5, t, { armen: floor(t * 2) % 3 ? undefined : 'hoog' })); }
      for (const d of [0, 1]) { const b = max(3, schuif), x = d ? rx + 24 - b : rx; r(x, ry, b, 21, '#6b8fd0'); for (let i = 1; i < b; i += 3) r(x + i, ry, 1, 21, '#4f72b5'); } r(rx - 3, ry + 21, 30, 3, '#fff'); r(rx - 3, ry + 23, 30, 1, '#b9c0d0');
      r(gx + 38, G - 23, 17, 27, '#fff'); r(gx + 40, G - 21, 13, 25, '#3f6f5f'); r(gx + 50, G - 9, 2, 2, '#ffd23f'); r(gx + 43, G - 18, 7, 7, '#ffe9a8');
      const nat = tus(f, 0, .55); r(cx + 46 - 52 * nat, G + 5, 30 + 70 * nat, 4, '#6bc8ff'); r(cx + 50 - 52 * nat, G + 5, 22 + 64 * nat, 1, '#fff'); for (let i = 0; i < 4; i++) { const p = (t * 1.4 + i / 4) % 1; r(gx + 38 + i * 4, G + 3 + p * 3, 3, 2, i % 2 ? '#fff' : '#8fdcff'); }
      if (!open) for (let i = 0; i < 7; i++) { const p = (t * 1.1 + i * .31) % 1; r(rx + 1 + i * 4, ry + 24 + round(p * 27), 1, 3, '#8fdcff'); }
      const s = rijdt ? floor(t * 10) % 2 : 0; if (zw) disk(wx + 33, G - 17, 15, 'rgba(90,150,255,.28)'); r(wx, G - 13 - s, 40, 15, '#d8323f'); r(wx, G - 13 - s, 40, 1, '#ff8a90'); r(wx + 27, G - 20 - s, 13, 8, '#d8323f'); r(wx + 30, G - 18 - s, 9, 6, '#bfe4fb'); r(wx, G - 6 - s, 40, 2, '#fff'); r(wx + 30, G - 23 - s, 6, 3, zw ? '#8fc0ff' : '#2f6fe0'); r(wx + 38, G - 3 - s, 3, 2, '#ffe46b'); for (let i = 0; i < 3; i++) r(wx + 3 + i * 7, G - 12 - s, 5, 5, '#a01f2c'); for (const d of [7, 30]) { disk(wx + d, G + 3, 4, '#232533'); disk(wx + d, G + 3, 1, '#b9c0d0'); }
      const n = round(6 + 32 * u), a = { x: wx + 20, y: G - 14 - s }; for (let i = 0; i < n; i++) { const p = i / 38, x = a.x + (cx + 10 - a.x) * p, y = a.y + (G - 27 - a.y) * p; r(x, y, 2, 1, '#dfe5ee'); r(x, y + 4, 2, 1, '#9aa3ba'); if (i % 4 === 1) r(x, y, 1, 5, '#dfe5ee'); }
    },
    voor(t, f) {
      const { cx, G, bx, by, k } = posLek(f), s = k > 0 && k < 1 ? stapVan(t) : 0, x = bx, y = by + s;
      r(x + 1, y - 1, 12, 3, '#d8323f'); r(x + 3, y - 4, 8, 3, '#d8323f'); r(x + 6, y - 5, 2, 4, '#ffd23f'); r(x - 1, y + 2, 16, 1, '#a01f2c');
      r(x + 13, y + 9, 2, 1, '#9aa3ba'); r(x + 14, y + 6, 5, 7, '#4a4f66'); r(x + 15, y + 5, 3, 1, '#4a4f66'); r(x + 14, y + 6, 5, 1, '#8088a5');
      if (f > OPEN + .025) { const q = tus(f, OPEN + .025, OPEN + .09), ox = cx + 27; fontein(ox - 4, G - 36, by + 1, t, { ver: 22, hoog: 9, k: q, kant: [-1] }); fontein(ox + 3, G - 36, G + 6, t, { ver: 30, hoog: 12, k: q, kant: [1] }); if (q === 1) for (let i = 0; i < 7; i++) { const p = (t * 2 + i / 7) % 1; r(x + 7 + (i - 3) * 3 * p * 1.6, y - 4 - sin(p * PI) * 6 + p * 6, 2, 1, i % 2 ? '#fff' : '#8fdcff'); } }
    }
  };

  function reuzenpijl(x, y, t, vuur) {
    x = round(x); y = round(y); if (vuur) { const l = 9 + floor(t * 12) % 4; for (let j = 0; j < l; j++) { const b = round(8 * (1 - j / l)) + 1; r(x - b, y + j, b * 2, 1, '#ff7a2e'); if (j < l * .7) r(x - (b >> 1), y + j, b, 1, '#fff0a0'); } }
    for (const d of [-1, 1]) for (let j = 0; j < 15; j++) { const b = min(7, 1 + (j >> 1)); r(d < 0 ? x - 13 - b : x + 13, y - 16 + j, b, 1, j > 12 ? '#2a5aa8' : '#4d8ad8'); }
    for (let j = 0; j < 18; j++) { const b = 1 + round(j * .78); r(x - b, y - 60 + j, b * 2, 1, '#ffd23f'); r(x + b - (b >> 1), y - 60 + j, b >> 1, 1, '#e5a92a'); } r(x - 1, y - 63, 2, 4, '#fff');
    r(x - 13, y - 42, 26, 40, '#d8323f'); r(x - 13, y - 42, 3, 40, '#ff8a90'); r(x + 7, y - 42, 6, 40, '#a01f2c'); for (const d of [-40, -9]) { r(x - 13, y + d, 26, 4, '#fff'); r(x + 7, y + d, 6, 4, '#cfd5e6'); } r(x - 9, y - 2, 18, 3, '#5c637c');
    hart(x - 7, y - 31, '#ffd23f', 3);
  }
  function dorp(t, kl) {
    const W = h.W, G = h.G, cx = midX(); lucht(kl, G); sterren(t, G * .6, 40); heuvels(G - 12, 7, .03, '#3d4a86');
    for (let i = 0, x = cx % 19 - 19; x < W; i++, x += 19) { const q = floor((x - cx) / 19), hh = 13 + floor(rnd(q + 40) * 9); r(x, G - hh, 17, hh, q % 2 ? '#39406e' : '#444c80'); for (let j = 0; j < 6; j++) r(x - 1 + j * 1.6, G - hh - j, 19 - j * 3.2, 1, '#e6eefb'); for (let a = 3; a < 14; a += 7) if (rnd(q * 7 + a) > .3) r(x + a, G - hh + 5, 4, 4, '#ffd76b'); }
    grond('#eef4fd', '#c6d5ee', '#a3b6da');
  }
  const TSSS = .6, TSSS2 = .8, lontY = x => h.G + 11 + round(sin(x * .35) * 1.4);
  const traan = (x, y) => { x = round(x); y = round(y); r(x + 1, y - 1, 1, 1, '#fff'); r(x, y, 3, 1, '#8fdcff'); r(x - 1, y + 1, 5, 3, '#4fb4ee'); r(x, y + 4, 3, 1, '#4fb4ee'); r(x, y + 1, 1, 2, '#fff'); };
  const rookpluim = (x, y, f, a, b) => { for (let i = 0; i < 6; i++) { const q = tus(f, a + i * .008, b + i * .008); if (q > 0 && q < 1) disk(round(x + sin(i * 2.3 + q * 5) * 4), round(y - q * (16 + i * 2)), 1 + round(q * 3), `rgba(235,240,250,${(.85 * (1 - q)).toFixed(2)})`); } };
  const posLont = f => { const cx = midX(); return { cx, G: h.G, ex: cx - 9, vx: round(mix(cx - 42, cx - 3, tus(f, .1, .55))), bx: round(mix(cx - 60, cx - 30, zacht(tus(f, .67, .75)))), loopt: f > .67 && f < .75 }; };
  const sip_pijl = {
    stil: true, zonderKoppel: true, val: null,
    midden: f => f < .5 ? [midX() + 20, h.G - 14] : [midX() - 16, h.G - 4],
    beer: (f, t) => { const p = posLont(f); return { x: p.bx, y: p.G - 8, loopt: p.loopt, hoed: 'geen' }; },
    teken(t, f) {
      const { cx, G, ex, vx } = posLont(f), brandt = f < TSSS, tril = brandt && f > .36 ? floor(t * 13) % 2 : 0; dorp(t, NACHT);
      const kx = cx - 62; r(kx, G - 44, 18, 46, '#565f96'); r(kx + 14, G - 44, 4, 46, '#454d80'); for (let j = 0; j < 12; j++) r(kx + 9 - j * .8, G - 56 + j, 1 + j * 1.6, 1, j < 5 ? '#fff' : '#7a3f5a'); disk(kx + 8, G - 35, 6, '#232a55'); disk(kx + 8, G - 35, 5, '#fffaf0'); r(kx + 8, G - 39, 1, 5, '#232533'); r(kx + 7, G - 38, 1, 4, '#d8323f');
      r(cx + 16, G + 6, 40, 3, 'rgba(40,50,100,.3)'); reuzenpijl(cx + 36, G + 6, t, false);
      walvis(cx - 42 + tril, G - 7, t, { oog: brandt && f > .3 ? 'dicht' : 'auto' }); r(cx - 38 + tril, G - 11, 12, 4, '#b9c0d0'); r(cx - 36 + tril, G - 13, 8, 2, '#dfe5ee'); r(cx - 40 + tril, G - 7, 16, 1, '#7f88a0'); for (let i = 0; i < 4; i++) r(cx - 37 + i * 3 + tril, G - 10, 1, 1, '#6a7390');
      for (let x = cx - 42; x < cx + 30; x++) r(x, lontY(x), 1, 2, x < vx ? '#6a6f8c' : x % 4 < 2 ? '#e8c98a' : '#b08a4a');
      if (f > .1 && brandt) { const y = lontY(vx); disk(vx, y, 6, 'rgba(255,200,90,.25)'); r(vx - 1, y - 1, 4, 4, '#ff9a2e'); r(vx, y, 2, 2, '#fff8c8'); for (let i = 0; i < 6; i++) { const p = (t * 3 + i / 6) % 1, a = -PI * (.1 + i * .16); r(vx + cos(a) * p * 9, y + sin(a) * p * 9, 1, 1, i % 2 ? '#ffe46b' : '#fff'); } }
      sip(ex, G - 12, t, { huil: f < .5 ? 1 : 0, armen: brandt && f > .3 && f < .5 ? 'hoog' : undefined });
    },
    voor(t, f) {
      const { cx, G, ex, bx, loopt, vx } = posLont(f), s = loopt ? stapVan(t) : 0;
      if (f > .535 && f < TSSS) { const u = tus(f, .555, TSSS); traan(ex + 4, mix(G - 5, lontY(vx) - 3, u * u)); }
      rookpluim(vx, lontY(vx), f, TSSS, .7); if (f > TSSS && f < .67) schrijf(woord(2), vx, G + 14, '#2a3a80', 1);
      if (f > .665) { const x = bx + 13, y = G + 1 + s, aan = f < TSSS2; r(x, y, 7, 1, '#e8c98a'); r(x + 7, y, 2, 1, aan ? '#d8323f' : '#232533'); if (aan) { const q = floor(t * 8) % 2; disk(x + 8, y - 2, 4, 'rgba(255,200,90,.25)'); r(x + 7, y - 3 - q, 2, 3 + q, '#ff9a2e'); r(x + 7, y - 2, 1, 2, '#fff0a0'); } if (f > .76 && aan) { const u = tus(f, .765, TSSS2); traan(mix(ex + 2, x + 7, u), mix(G - 5, y - 4, u) - sin(u * PI) * 7); } rookpluim(x + 8, y - 2, f, TSSS2, .88); }
      if (f > .84) { const p = (t * 1.1) % 1; r(bx - 2, G - 7 + round(p * 6), 2, 3, '#8fdcff'); r(ex - 11, G - 30, 36, 13, '#232533'); r(ex - 10, G - 29, 34, 11, '#fff'); r(ex + 5, G - 17, 3, 2, '#232533'); schrijf(woord(3), ex + 8, G - 30, '#2a2540', 1); }
    }
  };

  const KLOP = [.19, .222, .254];
  const sip_rechter = {
    stil: true, zonderKoppel: true, val: null,
    midden: f => f < .5 ? [midX(), h.G - 30] : [midX() + 1, h.G - 32],
    beer: (f, t) => ({ x: midX() - 36, y: h.G - 8 - (KLOP.some(k => f > k && f < k + .02) ? 1 : 0), hoed: 'geen' }),
    teken(t, f) {
      const W = h.W, H = h.H, cx = midX(), G = h.G;
      r(0, 0, W, G, '#8a5a3c'); for (let x = cx % 18 - 18; x < W; x += 18) { r(x, 0, 1, G, '#6b4229'); r(x + 3, 8, 12, G - 26, '#7d5034'); r(x + 3, 8, 12, 1, '#a06c48'); } r(0, G - 14, W, 2, '#a87850'); r(0, G, W, H - G, '#b9a48a'); for (let y = G, j = 0; y < H; y += 8, j++) for (let x = cx % 16 - 16 + j % 2 * 8; x < W; x += 16) r(x, y, 8, 8, '#a38d72'); r(0, G, W, 1, '#5a3824');
      if (breed()) for (const d of [-104, 82]) { r(cx + d, G - 62, 22, 62, '#c9b79c'); r(cx + d + 4, G - 62, 2, 62, '#a8967c'); r(cx + d + 12, G - 62, 2, 62, '#a8967c'); r(cx + d - 2, G - 4, 26, 4, '#ddcdb4'); }
      const wx = cx - 10, wy = G - 38, sl = KLOP.some(k => f > k && f < k + .022); walvis(wx, wy, t, {}); r(wx + 3, wy - 3, 14, 4, '#f4f0e6'); r(wx + 5, wy - 5, 10, 2, '#fff'); for (const d of [-1, 17]) for (let i = 0; i < 4; i++) { r(wx + d, wy - 1 + i * 3, 4, 2, i % 2 ? '#fff' : '#e2dccb'); } for (let i = 0; i < 4; i++) r(wx + 5 + i * 3, wy - 2, 1, 2, '#d3ccb8');
      r(cx - 24, G - 26, 48, 30, '#6b3f26'); r(cx - 27, G - 28, 54, 3, '#a8713c'); r(cx - 27, G - 28, 54, 1, '#d09a5e'); r(cx - 20, G - 21, 40, 20, '#7d4c2e'); disk(cx, G - 11, 7, '#d99a12'); disk(cx, G - 11, 6, '#ffd23f'); hart(cx - 2, G - 13, '#d8323f');
      const hx = cx + 13, hy = sl ? G - 33 : G - 40; r(hx, hy, 9, 5, '#5a321c'); r(hx, hy, 9, 1, '#9c6a44'); r(hx - 4, hy + 2, 4, 1, '#c98a4c'); r(cx + 13, G - 29, 10, 1, '#4a2c18'); if (sl) for (const [a, b] of [[-3, -3], [11, -4], [12, 0]]) r(hx + a, hy + b, 2, 1, '#ffe46b');
      const ex = cx - 56, boos = f > .64, kw = f > .08 && f < .36 || boos; sip(ex, G - 12, t, { armen: kw && floor(t * 3) % 2 ? 'hoog' : undefined, huil: f < .37 ? 1 : 0 });
      h.zoom(cx + 34, 0, 26, G - 2, cx + 34, 0, 1, () => figuur('kort', cx + 40, G - 17 + round(uit(tus(f, .65, .675)) * 9), { flip: true })); r(cx + 34, G - 4, 25, 12, '#6b3f26'); r(cx + 33, G - 6, 27, 3, '#a8713c'); for (let i = 0; i < 4; i++) r(cx + 37 + i * 6, G - 1, 3, 8, '#4f2d1a'); if (f < .37 || boos) { const p = (t * .9) % 1; r(cx + 53, G - 14 + round(p * 6), 2, 3, '#8fdcff'); }
    },
    voor(t, f) {
      const cx = midX(), G = h.G, bx = cx - 36, by = G - 8;
      r(bx + 5, by + 10, 4, 5, '#fff'); r(bx + 7, by + 11, 1, 4, '#b9c0d0'); const l = round(18 + tus(f, .1, .5) * 12); r(bx + 13, by + 7, 9, l - 6, '#fffaf0'); r(bx + 13, by + 7, 9, 1, '#cdbf9e'); for (let i = 0; i < (l - 9) / 2; i++) r(bx + 15, by + 9 + i * 2, 3 + i * 7 % 4, 1, i % 4 ? '#8a8398' : '#d8323f');
      const u = uit(tus(f, .38, .42)); if (u > 0) {
        const hh = round(44 * u), y = round(G - 70 + (1 - u) * -6), x = cx - 40; r(x - 3, y, 86, 3, '#4a4f66'); r(x - 3, y, 86, 1, '#8088a5'); r(x, y + 3, 80, hh, '#fff'); r(x, y + 3 + hh, 80, 2, '#4a4f66');
        h.zoom(x + 2, y + 5, 76, max(0, hh - 4), x + 2, y + 5, 1, () => miniFilm(x + 2, y + 5, t, f));
      }
      if (f > .64 && f < .74) ALARM(cx - 56, G - 27);
    }
  };
  function miniFilm(a, b, t, f) {
    const m = a + 38, tel = tus(f, .42, .49);
    if (tel < 1) { r(a, b, 76, 40, '#efe2c4'); disk(m, b + 19, 15, '#cdbb94'); disk(m, b + 19, 13, '#efe2c4'); r(a, b + 19, 76, 1, '#cdbb94'); r(m, b, 1, 40, '#cdbb94'); schrijf(String(3 - min(2, floor(tel * 3))), m + 1, b + 5, '#2a2540', 3); return; }
    if (f < .6) {
      const brul = f > .525 && f < .58; r(a, b, 76, 40, '#12142a'); disk(m, b + 15, 15, '#b57f22'); disk(m, b + 15, 14, '#ffd23f'); disk(m, b + 15, 11, '#5a1f2c'); for (const d of [-1, 1]) for (let j = 0; j < 4; j++) r(m + d * (17 + j * 2) - (d < 0 ? 3 : 0), b + 20 + j * 2, 4, 2, j % 2 ? '#ffd23f' : '#d99a12');
      const x = m - 7 + (brul ? floor(t * 12) % 2 : 0), y = b + 7; sprite(BEER_RIJEN, BEER_PAL, x, y); if (brul) { r(x + 4, y + 7, 7, 4, '#5a1a22'); r(x + 5, y + 7, 1, 1, '#fff'); r(x + 9, y + 7, 1, 1, '#fff'); r(x + 6, y + 10, 3, 1, '#ff8a8a'); } schrijf(brul ? woord(4) : woord(5), m, b + 29, '#ffe46b', 1); return;
    }
    if (f < .73) {
      const u = uit(tus(f, .61, .64)); r(a, b, 76, 40, '#7a1420'); for (let i = 0; i < 12; i++) { const q = i / 12 * PI * 2 + t * .4; for (let d = 6; d < 42; d += 2) r(m + cos(q) * d, b + 22 + sin(q) * d, 3, 3, '#951c2a'); } for (const d of [0, 38]) { r(a, b + d, 76, 2, '#ffd23f'); }
      if (u > .2) { const y = b + 9 + round((1 - u) * -14); for (const [i, j] of [[1, 1], [1, 0], [0, 1], [-1, 0], [0, -1]]) schrijf(woord(6), m + i, y + j, '#3a0a12', 1); schrijf(woord(6), m, y, '#ffe46b', 1); } if (u === 1) for (let i = 0; i < 8; i++) { const q = (t * .9 + rnd(i)) % 1; r(a + 7 + i * 9, b + 23 + round(q * q * 12), 2, 3, '#8fdcff'); }
      return;
    }
    if (f > .905) { r(a, b, 76, 40, '#1a1433'); schrijf(woord(7), m, b + 13, '#fff', 1); return; }
    r(a, b, 76, 32, '#e6c3cb'); for (let i = 0; i < 76; i += 9) r(a + i, b, 4, 32, '#dfb7c1'); r(a, b + 32, 76, 8, '#9c6b4a');
    const wa = f > .76, x = m - 6, y = b + 15 + (wa ? floor(t * 9) % 2 : 0); r(x - 8, b + 35, 28, 2, '#6bc8ff'); sip(x, y, t, { huil: wa ? 0 : 1 });
    if (wa) { r(x + 4, y + 7, 4, 3, '#5a1a22'); r(x + 5, y + 9, 2, 1, '#ff8a8a'); r(x + 3, y + 5, 2, 1, '#2a1a14'); r(x + 7, y + 5, 2, 1, '#2a1a14'); fontein(x + 4, y + 5, b + 34, t, { ver: 17, hoog: 7, dik: 1, kant: [-1] }); fontein(x + 7, y + 5, b + 34, t, { ver: 17, hoog: 7, dik: 1, kant: [1] }); schrijf(woord(8), m + floor(t * 9) % 2, b + 1, '#d8323f', 1); }
  }

  function hartVuurwerk(x, y, p, k, s, t) { if (p <= 0 || p >= 1) return; const d = uit(min(1, p * 1.8)) * s; for (let i = 0; i < 34; i++) { const a = i / 34 * PI * 2; if (p > .6 && (i + floor(t * 12)) % 2) continue; const hx = 16 * sin(a) ** 3 / 16, hy = -(13 * cos(a) - 5 * cos(2 * a) - 2 * cos(3 * a) - cos(4 * a)) / 16; r(x + hx * d, y + hy * d + p * p * 7, 2, 2, i % 3 ? k : '#fff'); if (i % 2) r(x + hx * d * .6, y + hy * d * .6 + p * p * 7, 1, 1, '#ffe46b'); } }
  const KNAL = .14, CIJFER = { 1: ['.#.', '##.', '.#.', '.#.', '.#.', '.#.', '###'], 0: ['.###.', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.'], '.': ['.', '.', '.', '.', '.', '.', '#'] };
  const TEGOED = [[KNAL, '100'], [.21, '1.000'], [.265, '10.000'], [.32, '100.000']], WEGSPAT = .485;
  function tegoed(t, f) {
    const weg = tus(f, WEGSPAT, .56), nr = TEGOED.findLastIndex(q => f >= q[0]); if (nr < 0 || weg >= 1) return;
    const G = h.G, cx = midX(), laag = h.H < 170, [van, zin] = TEGOED[nr], cellen = [...zin].reduce((n, c) => n + CIJFER[c][0].length + 1, -1), s = min(laag ? 5 : 7, floor(min(230, inBeeld() - 8) / cellen)), onder = laag ? G - 38 : G - 41, B = cellen * s, x0 = cx - round(B / 2);
    const p = tus(f, van, van + .03), u = uit(p), tril = p < 1 ? floor(t * 14) % 2 * 2 - 1 : 0, top = onder - 7 * s + tril, mik = [cx, onder - 20], stil = p === 1 && weg === 0, klop = stil && floor(t * 3) % 2, vak = [];
    let cel = 0; [...zin].forEach((c, n) => { CIJFER[c].forEach((rij, j) => [...rij].forEach((q, i) => { if (q === '#') vak.push([x0 + (cel + i) * s, top + j * s, nr === 0 || n === zin.length - 1]); })); cel += CIJFER[c][0].length + 1; });
    if (weg === 0) for (const [x, y, nieuw] of vak) if (!nieuw || p === 1) r(x - 2, y - 2, s + 4, s + 4, '#1a1433');
    vak.forEach(([x, y, nieuw], i) => {
      const a = rnd(i) * PI * 2, w = nieuw ? u : 1, qx = mix(mik[0], x, w) + cos(a) * weg * 60, qy = mix(mik[1], y, w) + sin(a) * weg * 26 + weg * weg * 18, m = weg > 0 ? max(1, round((s - 1) * (1 - weg))) : max(2, round(s * w));
      r(qx, qy, m, m, weg > 0 && i % 3 === 0 ? '#ff5f85' : '#ffd23f'); if (m > 2) { r(qx, qy, m, 1, '#fff3a8'); r(qx, qy + m - 1, m, 1, '#f29a2e'); if (m > 3 && (i + (klop ? 1 : 0)) % 2) r(qx + 1, qy + 1, m - 2, m - 2, '#fff8d0'); }
    });
    if (p < 1) for (let i = 0; i < 20; i++) { const a = i / 20 * PI * 2, d = 8 + u * (B / 2); r(cx + cos(a) * d, onder - 3.5 * s + sin(a) * (6 + u * 22), 2, 2, KL[i % 5]); }
    if (weg === 0) {
      for (let i = 0; i < 16; i++) { const q = (t * .8 + rnd(i)) % 1, x = x0 - 8 + rnd(i + 20) * (B + 16), y = onder - 7 * s - 4 + rnd(i + 50) * (7 * s + 8); if (q < .35) { r(x, y - 1, 1, 3, '#fff'); r(x - 1, y, 3, 1, '#fff'); } }
      const z2 = woord(9); for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, 1], [-1, 1], [1, -1]]) schrijf(z2, cx + a, onder + b, '#1a1433', 1); schrijf(z2, cx, onder, '#fff', 1);
    }
  }
  const sip_slot = {
    stil: true, zonderKoppel: true, val: null,
    midden: () => [midX() + 2, h.G - 8],
    beer: (f, t) => ({ x: midX() - 38, y: h.G - 4 - (f > KNAL + .05 ? round(abs(sin(t * 5)) * 3) : 0), hoed: 'feest' }),
    teken(t, f) {
      const W = h.W, cx = midX(), G = h.G, laag = h.H < 170; dorp(t, ['#141040', '#2a1f68', '#5a3a8a', '#a0609a']);
      if (f > .57) { const br = breed() ? 92 : 40, hoogte = laag ? G - 49 : G - 62; for (let i = 0; i < 3; i++) { const c = t * .42 + i / 3, p = c % 1, q = floor(c) * 3 + i; hartVuurwerk(cx + (i - 1) * br + (rnd(q) - .5) * 18, hoogte + rnd(q + 7) * (laag ? 3 : 10), p * tus(f, .57, .6), KL[q % 5], i === 1 ? laag ? 16 : 24 : 15, t); } }
      if (f < KNAL) { const v = tus(f, .05, KNAL), y = G + 4 - v * v * 78; if (v > 0) for (let i = 0; i < 12; i++) { const q = y + 8 + i * 7; if (q < G + 6) disk(cx + round(sin(i * 2 + t) * 2), round(q), 3 + (i >> 1), `rgba(235,235,250,${(.7 - i * .05).toFixed(2)})`); } reuzenpijl(cx + (v > 0 || f < .02 ? 0 : floor(t * 13) % 2), y, t, v > 0); }
      for (let j = 0; j < 4; j++) for (let i = 0; i < 26 + j * 2; i++) ruit(cx - 39 - j * 3 + i * 3, G + 3 + j * 3, i + j, j);
      const blij = f > KNAL + .04, hop = blij ? round(abs(sin(t * 5.5)) * 2) : 0, bij = zacht(tus(f, .55, .64));
      (blij ? (x, y, _, o) => figuur('lang', x, y, o) : sip)(round(mix(cx - 15, cx - 12, bij)), G - 12 - hop, t, { armen: blij && f < .55 && floor(t * 3) % 3 ? 'hoog' : undefined });
      figuur('kort', round(mix(cx + 3, cx, bij)), G - 13 - (blij ? 2 - hop : 0), { flip: true }); walvis(cx + 22, G - 5 - (blij ? round(abs(sin(t * 5.2 + 1.1)) * 4) : 0), t, { oog: blij ? 'blij' : 'auto', hoed: true });
      tegoed(t, f);
      if (bij === 1) { const s = floor(t * 2.5) % 2; hart(cx - 5 - s, G - 29 - s, '#ff2e55', s ? 3 : 2); }
    },
    voor() {}
  };

  return { sip_feest, sip_werk, sip_ruimte, sip_doek, sip_lek, sip_pijl, sip_rechter, sip_slot };
});
