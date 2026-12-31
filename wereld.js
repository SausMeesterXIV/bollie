// Pixelwereld: tekent een geblokt landschap dat met de kalender en de klok meeverandert.
// Uitproberen: zet ?thema=lente of ?thema=kerst&uur=22 achter het adres.
const Wereld = (() => {
  const rustig = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const zoek = new URLSearchParams(location.search);
  const maak = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });

  /* ---------- Pixelletters (5x7, kolom per kolom) ---------- */
  const FONT = ('0000000000 00005F0000 0007000700 147F147F14 242A7F2A12 2313086462 3649562050 0008070300 001C224100 0041221C00 ' +
    '2A1C7F1C2A 08083E0808 0080703000 0808080808 0000606000 2010080402 3E5149453E 00427F4000 7249494946 2141494D33 1814127F10 ' +
    '2745454539 3C4A494931 4121110907 3649494936 464949291E 0000140000 0040340000 0008142241 1414141414 0041221408 0201590906 ' +
    '3E415D594E 7C1211127C 7F49494936 3E41414122 7F4141413E 7F49494941 7F09090901 3E41415173 7F0808087F 00417F4100 2040413F01 ' +
    '7F08142241 7F40404040 7F021C027F 7F0408107F 3E4141413E 7F09090906 3E4151215E 7F09192946 2649494932 03017F0103 3F4040403F ' +
    '1F2040201F 3F4038403F 6314081463 0304780403 6159494D43 007F414141 0204081020 004141417F 0402010204 4040404040 0003070800 ' +
    '2054547840 7F28444438 3844444428 384444287F 3854545418 00087E0902 18A4A49C78 7F08040478 00447D4000 2040403D00 7F10284400 ' +
    '00417F4000 7C04780478 7C08040478 3844444438 FC18242418 18242418FC 7C08040408 4854545424 04043F4424 3C4040207C 1C2040201C ' +
    '3C4030403C 4428102844 4C9090907C 4464544C44').split(' ');
  const ACCENT = { '\u0301': [[2, 1], [3, 0]], '\u0300': [[1, 0], [2, 1]], '\u0308': [[1, 1], [3, 1]], '\u0302': [[1, 1], [2, 0], [3, 1]] };
  function glyph(ch) {
    if (ch === '←') return [8, 28, 42, 8, 8];
    const g = FONT[ch.charCodeAt(0) - 32];
    if (!g) return null;
    const k = g.match(/../g).map(x => parseInt(x, 16));
    if (ch === ' ') return [0, 0, 0];
    while (k.length > 1 && !k[0]) k.shift();
    while (k.length > 1 && !k.at(-1)) k.pop();
    return k;
  }
  // Geeft [[x,y],...] en de breedte; y=0..1 is ruimte voor accenten
  function letters(tekst) {
    const p = []; let x = 0, vorige = 0;
    for (const ch of tekst.normalize('NFD')) {
      if (ACCENT[ch]) { for (const [ax, ay] of ACCENT[ch]) p.push([vorige + ax, ay + (/[a-z]/.test(ch) ? 0 : 1)]); continue; }
      const g = glyph(ch);
      if (!g) continue;
      vorige = x + (g.length < 4 ? -1 : 0);
      g.forEach((kol, i) => { for (let b = 0; b < 8; b++) if (kol >> b & 1) p.push([x + i, b + 2]); });
      x += g.length + 1;
    }
    return { p, w: Math.max(1, x - 1) };
  }
  function woord(tekst, kleur, rand) {
    const { p, w } = letters(tekst), c = maak(w + 2, 12), x = c.getContext('2d');
    if (rand) { x.fillStyle = rand; for (const [a, b] of p) x.fillRect(a, b, 3, 3); }
    x.fillStyle = kleur;
    for (const [a, b] of p) x.fillRect(a + 1, b + 1, 1, 1);
    return c;
  }
  function emoji(teken, maat = 12) {
    const c = maak(maat, maat), x = c.getContext('2d', { willReadFrequently: true });
    x.font = `${maat - 2}px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif`;
    x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillText(teken, maat / 2, maat / 2 + 1);
    const d = x.getImageData(0, 0, maat, maat);
    for (let i = 3; i < d.data.length; i += 4) d.data[i] = d.data[i] > 90 ? 255 : 0;
    x.putImageData(d, 0, 0);
    return c;
  }
  // Zet pixeltekst in een element; schermlezers krijgen de gewone tekst
  function tekst(el, zin, { px = 2, kleur = '#fff', rand = '#1a1433' } = {}) {
    const vol = document.createElement('span'), beeld = document.createElement('span');
    vol.className = 'sr'; vol.textContent = zin;
    beeld.className = 'px'; beeld.setAttribute('aria-hidden', 'true');
    beeld.style.columnGap = px * 2 + 'px';
    for (const w of zin.split(/\s+/).filter(Boolean)) {
      const c = /\p{Extended_Pictographic}/u.test(w) ? emoji(w) : woord(w, kleur, rand);
      c.style.width = c.width * px + 'px';
      beeld.append(c);
    }
    el.replaceChildren(vol, beeld);
  }

  /* ---------- Tekenhulpjes ---------- */
  let W = 0, H = 0, G = 0, S = 4, c = null; // c = huidige tekenlaag, G = bovenkant van de grond
  const r = (x, y, w, h, k) => { c.fillStyle = k; c.fillRect(Math.round(x), Math.round(y), w, h); };
  const disk = (cx, cy, s, k) => { for (let y = -s; y <= s; y++) { const w = Math.floor(Math.sqrt(s * s + s * .8 - y * y)); r(cx - w, cy + y, w * 2 + 1, 1, k); } };
  const sprite = (rijen, pal, x, y, flip) => rijen.forEach((rij, j) => { for (let i = 0; i < rij.length; i++) { const k = pal[rij[flip ? rij.length - 1 - i : i]]; if (k) r(x + i, y + j, 1, 1, k); } });
  const HART = ['.#.#.', '#####', '#####', '.###.', '..#..'];
  const hart = (x, y, k, s = 1) => HART.forEach((rij, j) => [...rij].forEach((v, i) => v === '#' && r(x + i * s, y + j * s, s, s, k)));
  const rnd = n => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
  const heuvels = (basis, amp, f, k, fase = 0) => { for (let x = 0; x < W; x++) { const y = Math.round(basis - amp * (Math.sin(x * f + fase) * .6 + Math.sin(x * f * 2.3 + fase * 2) * .4)); r(x, y, 1, H - y, k); } };
  const schrijf = (zin, x, y, k, s = 1) => { const { p, w } = letters(zin); x -= Math.round(w * s / 2); for (const [a, b] of p) r(x + a * s, y + b * s, s, s, k); };
  const breed = () => W > 190;

  /* ---------- Bouwstenen ---------- */
  function grond(boven, midden, onder) {
    r(0, G, W, H - G, midden); r(0, G, W, 2, boven);
    for (let i = 0; i < W * 1.2; i++) { const x = Math.floor(rnd(i) * W), y = G + 4 + Math.floor(rnd(i + 900) * (H - G - 5)); r(x, y, 2, 1, i % 3 ? onder : boven); }
  }
  function boom(x, y, s, [donker, mid, licht], stam = '#6b4226') {
    r(x - 2, y - s * 2, 4, s * 2, stam); r(x + 1, y - s * 2, 1, s * 2, '#4a2c18');
    disk(x - s * .7, y - s * 2, Math.round(s * .75), donker); disk(x + s * .7, y - s * 2, Math.round(s * .75), donker);
    disk(x, y - s * 2.6, s, mid); disk(x - s * .5, y - s * 2.1, Math.round(s * .55), mid);
    disk(x - s * .3, y - s * 2.9, Math.round(s * .5), licht);
    for (let i = 0; i < s; i++) r(x + (rnd(i + x) - .5) * s * 2, y - s * 2.5 + (rnd(i * 7 + x) - .5) * s * 1.6, 2, 1, i % 2 ? licht : donker);
  }
  function den(x, y, s, sneeuw, groen = ['#1d6b3a', '#14502b']) {
    r(x - 1, y - 3, 3, 3, '#5a3820');
    for (let l = 0; l < 3; l++) for (let j = 0; j < s; j++) {
      const w = Math.floor((j + 1) * (1 + l * .35) * .8), yy = y - 3 - (3 - l) * s * .72 - s * .28 + j;
      r(x - w, yy, w * 2 + 1, 1, groen[0]); r(x + Math.ceil(w / 2), yy, Math.floor(w / 2) + 1, 1, groen[1]);
      if (sneeuw && j < 2) r(x - w, yy, w * 2 + 1, 1, '#f4faff');
    }
  }
  function huis(x, y, t, { muur = '#b5533c', dak = '#7a2f2a', sneeuw = false, rook = true } = {}) {
    r(x, y - 16, 26, 16, muur); r(x + 20, y - 16, 6, 16, 'rgba(0,0,0,.15)');
    for (let j = 0; j < 11; j++) r(x + 13 - 5 - j, y - 27 + j, 10 + j * 2, 1, sneeuw && j < 8 ? '#f4faff' : dak);
    r(x + 19, y - 31, 4, 9, '#8a4a3a'); if (sneeuw) r(x + 18, y - 32, 6, 2, '#f4faff');
    r(x + 10, y - 9, 6, 9, '#5a3018'); r(x + 14, y - 5, 1, 1, '#ffd23f');
    raam(x + 3, y - 12); raam(x + 18, y - 12);
    if (rook) for (let i = 0; i < 4; i++) { const f = (t * .35 + i / 4) % 1; disk(x + 21 + Math.sin(f * 5 + i) * 2 + f * 5, y - 34 - f * 18, f < .5 ? 1 : 2, `rgba(235,235,245,${.75 * (1 - f)})`); }
  }
  const raam = (x, y) => { r(x, y, 5, 5, '#3b2a3a'); licht.push([x + 1, y + 1, 3, 3, '#ffd76b']); };
  function bloem(x, y, k, open) {
    r(x, y - 4 * open, 1, Math.ceil(4 * open), '#2f8f3f');
    if (open > .7) { r(x - 1, y - 5, 3, 1, k); r(x, y - 6, 1, 3, k); r(x, y - 5, 1, 1, '#ffe46b'); }
  }
  function ballon(x, y, k) { disk(x, y, 4, k); r(x - 2, y - 2, 1, 2, '#fff'); r(x, y + 5, 1, 1, k); for (let i = 0; i < 9; i++) r(x + Math.round(Math.sin(i * .9)), y + 6 + i, 1, 1, '#eee'); }
  function pompoen(x, y, t) {
    r(x + 1, y - 7, 9, 7, '#e8751a'); r(x, y - 6, 11, 5, '#e8751a'); r(x + 3, y - 7, 1, 7, '#c25a0e'); r(x + 7, y - 7, 1, 7, '#c25a0e'); r(x + 5, y - 9, 1, 2, '#3f7a2a');
    const k = Math.sin(t * 5 + x) > -.6 ? '#ffe36b' : '#ffc53a';
    licht.push([x + 2, y - 5, 2, 2, k], [x + 7, y - 5, 2, 2, k], [x + 2, y - 2, 7, 1, k], [x + 4, y - 1, 1, 1, k]);
  }
  function lantaarn(x, y) { r(x, y - 26, 2, 26, '#2f2a3d'); r(x - 2, y - 1, 6, 1, '#2f2a3d'); r(x - 2, y - 32, 6, 6, '#2f2a3d'); licht.push([x - 1, y - 31, 4, 4, '#ffe9a0']); }

  function kerstboom(x, y, s, t) {
    den(x, y, s, false, ['#1f8a45', '#146a34']);
    for (const [h, b, d] of [[1.7, .5, 2], [1, .8, 3], [.38, 1.1, 3]]) {
      for (let i = -b * s; i <= b * s; i += 1) r(x + i, y - s * h + Math.round(Math.cos(i / (b * s) * Math.PI / 2) * d), 1, 1, '#ffd23f');
      for (let i = 0, n = Math.round(b * s / 2.2); i < n; i++) { const q = -b * s * .8 + i * (b * s * 1.6 / Math.max(1, n - 1)); if ((Math.floor(t * 2) + i) % 4) licht.push([x + q, y - s * h + 4 - i % 2 * 2, 2, 2, ['#ff4d5f', '#ffe46b', '#6bc8ff', '#ff9fd0'][i % 4]]); }
    }
    const sy = y - 5 - Math.round(s * 2.44); licht.push([x - 3, sy, 7, 1, '#ffe46b'], [x, sy - 3, 1, 7, '#ffe46b'], [x - 1, sy - 1, 3, 3, '#fff3a8']);
    for (const [d, k, l] of [[-19, '#d8232f', '#ffd23f'], [-10, '#3a8fe0', '#fff'], [6, '#6b4fd0', '#ff9fc0'], [15, '#ffd23f', '#d8232f']]) licht.push(() => { r(x + d, y - 4, 8, 7, k); r(x + d + 3, y - 4, 2, 7, l); r(x + d + 2, y - 6, 4, 2, l); });
  }
  function kersthuis(x, y, t, stijl) {
    huis(x, y, t, { sneeuw: true, ...stijl });
    for (let j = 1; j < 11; j += 2) for (const k of [x + 7 - j, x + 18 + j]) if ((Math.floor(t * 2) + j) % 3) licht.push([k, y - 26 + j, 1, 2, ['#ff4d5f', '#ffe46b', '#6be08a', '#6bc8ff'][(j >> 1) % 4]]);
    licht.push(() => { r(x + 11, y - 8, 4, 4, '#2f9f4a'); r(x + 12, y - 7, 2, 2, '#5a3018'); r(x + 12, y - 5, 2, 1, '#ff4d5f'); });
  }
  function kerstkraam(x, y, t) {
    r(x + 1, y - 22, 2, 22, '#6b4226'); r(x + 33, y - 22, 2, 22, '#6b4226'); r(x + 3, y - 17, 30, 10, '#4a2c1c');
    for (let i = 0; i < 9; i++) { r(x + i * 4, y - 24, 4, 6, i % 2 ? '#fff' : '#d8232f'); r(x + i * 4 + 1, y - 18, 2, 1, i % 2 ? '#fff' : '#d8232f'); }
    r(x - 1, y - 26, 38, 2, '#f4faff'); r(x, y - 7, 36, 7, '#9a6238'); r(x, y - 7, 36, 1, '#c98a55'); r(x + 12, y - 7, 1, 7, '#7a4a28'); r(x + 24, y - 7, 1, 7, '#7a4a28');
    licht.push([x + 17, y - 16, 2, 2, '#ffe9a0'], [x + 6, y - 16, 2, 2, '#ffe9a0'], [x + 28, y - 16, 2, 2, '#ffe9a0']);
    licht.push(() => { for (let i = 0; i < 3; i++) { r(x + 4 + i * 5, y - 10, 3, 3, '#d8232f'); r(x + 4 + i * 5, y - 10, 3, 1, '#fff'); const f = (t * .6 + i / 3) % 1; r(x + 5 + i * 5 + Math.round(Math.sin(f * 6)), y - 11 - f * 5, 1, 1, `rgba(255,255,255,${1 - f})`); } r(x + 22, y - 9, 4, 2, '#c98a4a'); r(x + 28, y - 10, 3, 3, '#c98a4a'); r(x + 29, y - 9, 1, 1, '#fff'); });
  }
  const zuurstok = (x, y) => { for (let j = 0; j < 9; j++) r(x, y - j, 2, 1, j % 4 < 2 ? '#e0304a' : '#fff'); r(x + 1, y - 10, 4, 2, '#fff'); r(x + 2, y - 10, 1, 2, '#e0304a'); r(x + 4, y - 9, 2, 3, '#e0304a'); };

  /* ---------- Figuurtjes ---------- */
  const LANG = ['...HHHHHH...', '..HHHhhHHH..', '.HHhHHHHhHH.', '.HHSSSSSSHH.', '.HHSkSSkSHH.', '.HHSkSSkSHH.', '.HHrSSSSrHH.', '.HHSSmmSSHH.', '.HhHSSSSHhH.', '.HHTTTTTTHH.', '.HHTTTTTTHH.', '.THTTTTTTHT.', '.TTTTTTTTTT.', '.S.TTTTTT.S.', '...PPPPPP...', '..PPPPPPPP..', '..PPPppPPP..', '..PPPppPPP..', '..PPP..PPP..', '..ZZZ..ZZZ..'];
  const KORT = ['....hhhHH...', '...hhhhHHH..', '..HHhhhHHH..', '..HHHHHHHH..', '..HSSSSSSH..', '..SSkSSkSS..', '..SSkSSkSS..', '..SrSSSSrS..', '...SSmmSS...', '....SSSS....', '..TTTWWTTT..', '.TTTTtTTTTT.', '.TTTTtTTTTT.', '.TTTTtTTTTT.', '.S.TTtTTT.S.', '...PPPPPP...', '...PPPPPP...', '...PPPPPP...', '...PP..PP...', '...PP..PP...', '..ZZZ..ZZZ..'];
  function koppel(x, y, t) {
    if (!extra.poppetjes) return; // pas zichtbaar na het geheime woord
    licht.push(() => { const wip = Math.floor(t * 1.6) % 2, b = { k: '#2a1a14', m: '#c2504f', r: '#f2a08e' };
    sprite(KORT, { ...b, ...extra.poppetjes.kort }, x, y - 21 + wip);
    sprite(LANG, { ...b, ...extra.poppetjes.lang }, x + 11, y - 20 + 1 - wip);
    const f = (t * .4) % 1; hart(x + 9 + Math.round(Math.sin(f * 6) * 2), y - 26 - Math.round(f * 14), f < .8 ? '#ff4d6d' : '#ff9fb0'); });
  }
  function figuur(soort, x, y, { flip, slaap, hoed, armen, stap } = {}) {
    if (!extra.poppetjes?.[soort]) return;
    const lang = soort === 'lang', pal = { k: '#2a1a14', m: '#c2504f', r: '#f2a08e', ...extra.poppetjes[soort] }, rijen = [...(lang ? LANG : KORT)];
    if (slaap) { const i = lang ? 4 : 5; rijen[i] = rijen[i].replaceAll('k', 'S'); }
    if (armen === 'hoog') {
      if (lang) {
        for (const i of [4, 5]) rijen[i] = 'S' + rijen[i].slice(1, 11) + 'S';
        for (const i of [6, 7, 8, 9, 10]) rijen[i] = 'T' + rijen[i].slice(1, 11) + 'T';
        rijen[11] = '..HTTTTTTH..'; rijen[12] = '..TTTTTTTT..'; rijen[13] = '...TTTTTT...';
      } else {
        for (const i of [4, 5]) rijen[i] = '.S' + rijen[i].slice(2, 10) + 'S.';
        for (const i of [6, 7, 8, 9]) rijen[i] = '.T' + rijen[i].slice(2, 10) + 'T.';
        rijen[10] = '.TTTTWWTTTT.';
        for (const i of [11, 12, 13, 14]) rijen[i] = '...TTtTTT...';
      }
    }
    if (stap === 1) {
      if (lang) { rijen[18] = '.PPP....PPP.'; rijen[19] = '.ZZZ....ZZZ.'; }
      else { rijen[18] = '..PP....PP..'; rijen[19] = '..PP....PP..'; rijen[20] = '.ZZZ....ZZZ.'; }
    }
    c.save(); c.translate(Math.round(x) + (flip ? 12 : 0), Math.round(y)); c.scale(flip ? -1 : 1, 1);
    sprite(rijen, pal, 0, 0);
    if (hoed === 'baret') { r(2, -3, 8, 1, '#2c2c40'); r(5, -3, 2, 1, '#ffd23f'); r(1, -2, 10, 1, '#1b1b2b'); r(3, -1, 6, 2, '#1b1b2b'); r(10, -1, 1, 3, '#ffd23f'); }
    c.restore();
  }
  const BEER = ['.ooo......ooo.', 'obbboooooobbbo', 'obllbbbbbbllbo', '.obbbbbbbbbbo.', 'obbbbkbbbbkbbo', 'obbbbkbbbbkbbo', 'obbbbblkklbbbo', 'obbpbllllllbpo', 'obbbbllllllbbo', '.obbbbbbbbbbo.', '..oobbbbbboo..', '.obbblllbbbbo.', '.obbblllbbbbo.', '.obbbbbbbbbbo.'];
  const HAND = ['..kk......', '.kwwk.....', '.kwwk.....', '.kwwkkk...', '.kwwkwwkk.', 'kkwwkwwkwk', 'kwkwwwwwwk', 'kwwwwwwwwk', '.kwwwwwwgk', '..kwwwwgk.', '..kwwwwgk.', '..kkkkkkk.'];
  const POTEN = [['.obbo....obbo.', '.oooo....oooo.'], ['..obbo..obbo..', '..oooo..oooo..']];
  const BP = { o: '#4f2d16', b: '#b0703c', l: '#e6b981', k: '#22120a', p: '#f08a8a' };
  const EGEL = ['...dDdDd....', '..DdDdDdD...', '.dDdDdDdDll.', '.DdDdDdDlkl.', '.dDdDdDdlllk', '..o..o..o...'];
  const HAAS = ['.....ww.ww', '.....wp.wp', '.....wp.wp', '.....wwww.', '.....wkwk.', '..wwwwwpw.', '.wwwwwwww.', 'wwwwwwww..', '.www..ww..'];
  const KRAB = ['r.......r', 'rr.k.k.rr', '.rrrrrrr.', '.rrrrrrr.', 'r.r.r.r.r'];

  const PAARD = ['..........r...........', '.........rYr..........', '.........rYr..........', '........rYYYr.........', '.........rYr..........', '.........YYY..........', '.........ssk..........', '........BBss..........', '........BBBB.....ww...', '.......rrBBr....wwww..', '......rrrBrrr..mwwkww.', '......rrrrrssr.mwwwwww', '.....rrrrrrr..mmwwwggw', '.....rrrrrrr..mwww....', 'm...wrrrrrrwwwwwww....', 'mm.wwrrrrrwwwwwww.....', 'm.mwwrrrrwwwwwwww.....', 'm..wwwrrrwwwwwwww.....', '...wwwwwwwwwwwwg......', '...wwwgggggggwww......'];
  const HOEVEN = [['...ww.ww....ww.ww.....', '...ww.ww....ww.ww.....', '...gg.gg....gg.gg.....'], ['....www......www......', '...ww.ww....ww.ww.....', '..gg...gg..gg...gg....']];
  const PAARDPAL = { r: '#d8232f', Y: '#ffd23f', s: '#f2c4a0', k: '#22140f', B: '#ffffff', w: '#f6f7fc', g: '#b9bfd2', m: '#cfd4e4' };
  function sintTePaard(x, y, t) {
    const f = Math.floor(t * 5) % 2; y -= f;
    sprite(PAARD, PAARDPAL, x, y - 23); sprite(HOEVEN[f], PAARDPAL, x, y - 3);
    r(x + 13, y - 23, 1, 17, '#ffd23f'); r(x + 13, y - 25, 3, 1, '#ffd23f'); r(x + 16, y - 24, 1, 2, '#ffd23f'); r(x + 14, y - 22, 2, 1, '#ffd23f');
  }
  // Pietje met roetvegen, baret en pluim
  const PIET = ['.....f', '.ccccf', 'cccccc', '.hsssh', '.hkskv', '.svsss', '.wwww.', 'cccccc', 'sccccs', '.cccc.'];
  const pietje = (x, y, k, pluim, t) => { const h = Math.floor(t * 4) % 2; sprite(PIET, { f: pluim, c: k, h: '#4a2c18', s: '#f2c4a0', k: '#22140f', v: '#8d7466', w: '#fff' }, x, y - 10); r(x + (h ? 6 : 5), y - (h ? 6 : 4), 1, 2, '#f2c4a0'); };

  const HOED = {
    sjaal: () => { r(2, 9, 10, 2, '#d8344a'); r(3, 9, 2, 1, '#fff'); r(8, 9, 2, 1, '#fff'); r(9, 11, 2, 4, '#d8344a'); r(9, 14, 2, 1, '#fff'); },
    krans: () => { for (let i = 0; i < 6; i++) { r(2 + i * 2, 1, 2, 2, ['#ff7fb0', '#ffe46b', '#fff'][i % 3]); } r(1, 2, 12, 1, '#3f9f4a'); },
    bril: () => { r(2, 4, 11, 1, '#1b1b2b'); r(4, 4, 3, 2, '#1b1b2b'); r(9, 4, 3, 2, '#1b1b2b'); r(4, 4, 1, 1, '#7fd4ff'); r(9, 4, 1, 1, '#7fd4ff'); },
    blad: () => { r(5, -3, 3, 1, '#e8751a'); r(4, -2, 6, 2, '#e8751a'); r(5, 0, 4, 1, '#c2450e'); r(7, -4, 1, 5, '#8a3a0e'); },
    feest: () => { for (let j = 0; j < 7; j++) r(7 - Math.ceil(j / 2), -6 + j, 1 + Math.ceil(j / 2) * 2, 1, j % 3 === 1 ? '#ffe46b' : '#4d7bff'); r(6, -8, 3, 2, '#ff5f8f'); },
    kerst: () => { r(4, -3, 7, 3, '#d8232f'); r(5, -5, 6, 2, '#d8232f'); r(8, -6, 4, 2, '#d8232f'); r(12, -5, 2, 4, '#d8232f'); r(12, -1, 3, 3, '#fff'); r(2, 0, 10, 2, '#fff'); },
    strik: () => { r(4, 9, 3, 3, '#ff3d64'); r(8, 9, 3, 3, '#ff3d64'); r(7, 10, 1, 1, '#a3123a'); },
    oren: () => { for (const x of [3, 9]) { r(x, -7, 3, 8, '#fff'); r(x + 1, -6, 1, 6, '#ffb3c7'); } },
    heks: () => { r(0, 0, 14, 2, '#2b1a47'); r(3, -3, 8, 3, '#3a2460'); r(3, -1, 8, 1, '#ff8a1f'); r(5, -6, 5, 3, '#3a2460'); r(7, -8, 4, 2, '#3a2460'); },
    mijter: () => { for (let j = 0; j < 8; j++) { const w = Math.min(4, j + 1); r(7 - w, -7 + j, w * 2, 1, '#d8232f'); } r(6, -6, 2, 7, '#ffd23f'); r(4, -3, 6, 2, '#ffd23f'); r(3, 0, 8, 1, '#ffd23f'); },
    baret: () => { r(2, -3, 10, 1, '#2c2c40'); r(6, -3, 2, 1, '#ffd23f'); r(1, -2, 12, 1, '#1b1b2b'); r(4, -1, 6, 2, '#1b1b2b'); r(11, -1, 1, 3, '#ffd23f'); },
    geen: () => {}
  };

  /* ---------- Thema's ---------- */
  const DAG = ['#4fa9ee', '#c9ecff'], NACHT = ['#0b1030', '#33458a'], SCHEMER = ['#4c4a9e', '#ffa06e'];
  const vuurwerk = (t, hoog) => {
    for (let i = 0; i < 5; i++) {
      const p = t / 2.6 + i / 5, n = Math.floor(p) * 5 + i, f = p % 1, x = W * (.08 + rnd(n) * .84), y = H * (.08 + rnd(n + 50) * hoog), k = ['#ff5f8f', '#ffe46b', '#6be0ff', '#9cff8a', '#d59bff'][n % 5];
      if (f < .25) { r(x, G - 10 - (G - 10 - y) * (f / .25), 1, 4, '#ffe9a0'); continue; }
      const g = (f - .25) / .75; if (g > .85) continue;
      for (let a = 0; a < 16; a++) for (const s of [1, .6]) { const h = a / 16 * Math.PI * 2, d = Math.sqrt(g) * 22 * s; if (g < .6 || (a + Math.floor(t * 12)) % 2) r(x + Math.cos(h) * d, y + Math.sin(h) * d + g * g * 8, 1, 1, s === 1 ? k : '#fff'); }
    }
  };
  const vleermuis = (x, y, t) => { const o = Math.floor(t * 6) % 2; r(x, y, 3, 2, '#1a1026'); r(x, y - 1, 1, 1, '#1a1026'); r(x + 2, y - 1, 1, 1, '#1a1026'); for (const s of [-1, 1]) { r(x + 1 + s * 3 - 1, y - (o ? 1 : 0), 3, 1, '#1a1026'); r(x + 1 + s * 5 - 1, y + (o ? -2 : 1), 2, 1, '#1a1026'); } };
  const vlinder = (x, y, k, t) => { const o = Math.floor(t * 7) % 2; r(x, y, 1, 3, '#3a2a2a'); r(x - (o ? 2 : 1), y - 1, o ? 2 : 1, 3, k); r(x + 1, y - 1, o ? 2 : 1, 3, k); };
  const lentebasis = t => {
    heuvels(G - 10, 7, .03, '#9ad6a0'); heuvels(G - 3, 5, .05, '#74c27c', 2); grond('#a2e27a', '#6cc05a', '#4fa347');
    const bl = ['#e87fae', '#f7a8c9', '#ffd5e5'];
    boom(W * .1, G + 4, breed() ? 16 : 11, bl); boom(W * .92, G + 2, breed() ? 14 : 9, bl); if (breed()) boom(W * .23, G + 1, 9, bl);
    for (let i = 0; i < W / 9; i++) bloem(Math.floor(4 + i * 9 + rnd(i) * 5), G + 9 + Math.floor(rnd(i + 40) * 14), ['#ff5f7f', '#fff', '#b98aff', '#ff9f3f'][i % 4], rustig ? 1 : Math.min(1, Math.max(.2, 1.4 + Math.sin(t * .5 + i * 1.7) * 1.4)));
  };
  const herfstbasis = () => {
    heuvels(G - 10, 7, .03, '#c98a4a'); heuvels(G - 3, 5, .05, '#a8682f', 2); grond('#c9a03f', '#8f7a35', '#6f5a28');
    const o = [['#b8430f', '#e0701a', '#ffa83a'], ['#8f2a12', '#c9401a', '#f0752a'], ['#b8860f', '#e0b01a', '#ffd95a']];
    boom(W * .09, G + 4, breed() ? 16 : 11, o[0]); boom(W * .92, G + 3, breed() ? 15 : 10, o[1]); if (breed()) { boom(W * .22, G + 1, 10, o[2]); boom(W * .8, G + 1, 9, o[0]); }
  };
  const winterbasis = t => {
    heuvels(G - 12, 8, .028, '#a9c6e8'); heuvels(G - 4, 5, .05, '#cfe1f5', 2); grond('#ffffff', '#e6f0fb', '#c6d8ee');
    den(W * .06, G + 3, 12, true); den(W * .95, G + 4, 13, true); if (breed()) { den(W * .16, G + 1, 9, true); den(W * .68, G, 8, true); }
    huis(W * (breed() ? .78 : .66), G + 2, t, { sneeuw: true });
  };
  const paddenstoel = (x, y) => { r(x + 2, y - 3, 3, 3, '#f5e6cf'); r(x, y - 5, 7, 2, '#d8344a'); r(x + 1, y - 6, 5, 1, '#d8344a'); r(x + 1, y - 5, 1, 1, '#fff'); r(x + 4, y - 6, 1, 1, '#fff'); };
  const lampjes = (x, y, w, t, door) => { for (let i = 0; i < w; i += 5) if ((Math.floor(t * 2) + i) % 3) licht.push([x + i, y + Math.round(Math.sin(i / w * Math.PI) * door), 2, 2, ['#ffe46b', '#ff5f6f', '#6be08a', '#6bc8ff'][i / 5 % 4]]); };

  const THEMA = {
    winter: { hoed: 'sjaal', val: 'sneeuw', dag: ['#7fb2dd', '#e4f1fb'], teken(t) {
      winterbasis(t);
      const x = Math.round(W * (breed() ? .28 : .24)), y = G + 7; disk(x, y - 4, 5, '#fff'); disk(x, y - 12, 4, '#fff'); r(x - 5, y - 1, 11, 1, '#c6d8ee');
      r(x - 3, y - 21, 7, 5, '#2b2b3b'); r(x - 5, y - 16, 11, 1, '#2b2b3b'); r(x - 3, y - 17, 7, 1, '#d8344a'); r(x - 2, y - 13, 1, 1, '#222'); r(x + 2, y - 13, 1, 1, '#222'); r(x, y - 12, 4, 1, '#ff8a1f'); r(x, y - 6, 1, 1, '#222'); r(x, y - 3, 1, 1, '#222');
    } },
    lente: { hoed: 'krans', val: 'bloesem', teken(t) { lentebasis(t); for (let i = 0; i < 4; i++) vlinder(W * (.2 + i * .2) + Math.sin(t * .7 + i * 2) * 16, G - 14 + Math.sin(t * 1.3 + i) * 9, ['#ffb03a', '#7fb8ff', '#ff8ac0', '#fff27a'][i], t + i); } },
    zomer: { hoed: 'bril', val: null, dag: ['#2f9df0', '#bdf0ff'], teken(t) {
      const z = G - 26; r(0, z, W, 27, '#1f86d0'); r(0, z, W, 1, '#9be3ff');
      for (let j = 0; j < 7; j++) for (let i = 0; i < W / 14; i++) r((i * 14 + rnd(j) * 14 + Math.sin(t * .8 + j) * 5 + W) % W, z + 3 + j * 3, 4 + j % 3, 1, j % 2 ? '#4fb4ee' : '#8fdcff');
      const bx = (t * 5) % (W + 40) - 20, by = z + 6 + Math.round(Math.sin(t * 1.5)); r(bx, by, 16, 3, '#b5442f'); r(bx + 2, by + 3, 12, 1, '#8a2f20'); r(bx + 8, by - 15, 1, 15, '#5a3820'); for (let j = 0; j < 12; j++) { r(bx + 9, by - 14 + j, Math.ceil(j * .6), 1, '#fff'); r(bx + 7 - Math.ceil(j * .4), by - 12 + j * .9, Math.ceil(j * .4), 1, '#ffd23f'); }
      grond('#fff0b8', '#f4d88a', '#dfbb68'); for (let x = 0; x < W; x++) r(x, G - 2 + Math.round(Math.sin(x * .15 + t) + Math.sin(t * .9) * 1.5), 1, 2, '#f4fdff');
      const px = Math.round(W * .1); for (let j = 0; j < 32; j++) r(px + Math.round(j * j * .008), G + 7 - j, 3, 1, j % 4 ? '#9a6a3a' : '#7a4f28');
      const tx = px + 9, ty = G - 25; for (const [dx, dy] of [[-1, .1], [1, .1], [-.8, -.45], [.8, -.45], [-.5, .8], [.6, .8]]) for (let i = 0; i < 15; i++) r(tx + dx * i, ty + dy * i * .7 + i * i * .035 + Math.sin(t * 1.4) * i * .06, 2, 2, i % 3 ? '#2f9f4a' : '#58c768'); disk(tx - 1, ty + 3, 1, '#6b4226'); disk(tx + 3, ty + 4, 1, '#6b4226');
      const ux = Math.round(W * .88); r(ux, G - 14, 1, 24, '#eee'); for (let j = 0; j < 8; j++) { const w = 3 + Math.round(Math.sqrt(j) * 4.5); for (let i = -w; i <= w; i++) r(ux + i, G - 20 + j, 1, 1, Math.floor((i + 30) / 4) % 2 ? '#ff5f6f' : '#fff'); } r(ux - 12, G + 9, 22, 3, '#4fb4ee'); r(ux - 12, G + 10, 22, 1, '#fff');
      sprite(KRAB, { r: '#e8442a', k: '#111' }, W * .5 + Math.sin(t * .35) * W * .25, G + 7 + Math.floor(t * 6) % 2);
    } },
    herfst: { hoed: 'blad', val: 'bladeren', dag: ['#7fb4d8', '#ffe6bd'], teken(t) {
      herfstbasis(); paddenstoel(W * .3, G + 9); paddenstoel(W * .34, G + 13); paddenstoel(W * .72, G + 8);
      const p = (t * 4) % (W + 60) - 20; sprite(EGEL, { d: '#5a3a24', D: '#8a6038', l: '#e6c08f', k: '#1a1010', o: '#5a3a24' }, p, G + 6);
    } },
    nieuwjaar: { hoed: 'feest', val: null, nacht: true, teken(t) {
      vuurwerk(t, .5);
      for (let i = 0, x = -3; x < W; i++) { const w = 12 + Math.floor(rnd(i) * 12), h = 16 + Math.floor(rnd(i + 20) * 30); r(x, G - h, w, h + 2, i % 2 ? '#232a55' : '#2d3566'); for (let a = 2; a < w - 3; a += 4) for (let b = 3; b < h - 3; b += 5) if (rnd(i * 91 + a * 7 + b) > .45) licht.push([x + a, G - h + b, 2, 2, rnd(i + a + b) > .5 ? '#ffd76b' : '#ffb24d']); x += w + 1; }
      grond('#6b76b0', '#414a80', '#353d6e');
      const n = new Date(); const jaar = String(n.getFullYear() + (n.getMonth() > 5 ? 1 : 0)); licht.push(() => schrijf(jaar, Math.round(W * (breed() ? .2 : .25)), G + 3, Math.floor(t * 2) % 2 ? '#ffe46b' : '#ff8ab0', breed() ? 2 : 1));
      koppel(Math.round(W * (breed() || film ? .62 : .37)), G + 12, t);
    } },
    valentijn: { hoed: 'strik', val: 'hartjes', dag: ['#ff8fb8', '#ffe3ec'], nachtLucht: ['#3a1450', '#c2487f'], teken(t) {
      heuvels(G - 10, 7, .03, '#f29abb'); heuvels(G - 3, 5, .05, '#e57aa2', 2); grond('#ffc2d6', '#e888ab', '#d06a92');
      const b = ['#c22f5f', '#f0608f', '#ff9fbd']; boom(W * .08, G + 4, breed() ? 15 : 10, b); boom(W * .93, G + 3, breed() ? 13 : 9, b);
      for (let i = 0; i < 4; i++) { const f = (t * .035 + i / 4) % 1, x = W * (.14 + i * .24) + Math.sin(t + i) * 3, y = G - f * (G + 24); hart(x - 5, y - 5, i % 2 ? '#ff3d64' : '#ff7fa5', 2); r(x - 3, y - 2, 1, 2, '#fff'); for (let j = 0; j < 9; j++) r(x + Math.round(Math.sin(j)), y + 5 + j, 1, 1, '#fff'); }
      const x = Math.round(W * .5) - 18; lantaarn(x - 10, G + 9); r(x, G - 6, 36, 2, '#8a5a34'); r(x, G - 2, 36, 2, '#8a5a34'); r(x, G + 3, 36, 2, '#a86f42'); r(x + 2, G - 7, 2, 19, '#4a3020'); r(x + 32, G - 7, 2, 19, '#4a3020');
      koppel(x + 6, G + 11, t);
    } },
    pasen: { hoed: 'oren', val: 'bloesem', teken(t) {
      lentebasis(t);
      for (let i = 0; i < 6; i++) { const x = Math.round(W * (.17 + i * .135)), y = G + 8 + Math.floor(rnd(i + 5) * 12), k = ['#ff7fb0', '#6bc8ff', '#ffd23f', '#b98aff'][i % 4]; r(x + 1, y - 6, 3, 1, k); r(x, y - 5, 5, 4, k); r(x + 1, y - 1, 3, 1, k); r(x, y - 4, 5, 1, '#fff'); r(x - 2, y, 9, 1, '#3f9040'); }
      for (let i = 0; i < 2; i++) { const s = t * .9 + i * 1.7, f = s % 1, x = (Math.floor(s) + Math.min(1, f * 1.6)) * 12 % (W + 30) - 15; sprite(HAAS, { w: i ? '#c9a27a' : '#fff', p: '#ffb3c7', k: '#222' }, x, G + 1 + i * 6 - Math.round(Math.sin(Math.min(1, f * 1.6) * Math.PI) * 7)); }
    } },
    halloween: { hoed: 'heks', val: null, nacht: true, nachtLucht: ['#1a0b33', '#8a3a6b'], maan: 13, teken(t) {
      heuvels(G - 10, 8, .03, '#3a2350'); heuvels(G - 3, 5, .05, '#2b1a40', 2);
      huis(W * (breed() ? .76 : .68), G + 1, t, { muur: '#3f2f55', dak: '#22163a', rook: false }); grond('#5a4a6b', '#3f3352', '#2f2540');
      const x = Math.round(W * .1); r(x, G - 24, 4, 30, '#1a1026'); for (const [s, h, l] of [[1, -20, 10], [-1, -15, 9], [1, -11, 6]]) for (let i = 0; i < l; i++) r(x + 1 + s * i, G + h - i * .7, 2, 2, '#1a1026');
      pompoen(W * .2, G + 11, t); pompoen(W * .27, G + 15, t); pompoen(W * .9, G + 12, t); if (breed()) pompoen(W * .6, G + 9, t);
      for (let i = 0; i < 5; i++) vleermuis((t * (9 + i * 2) + i * 57) % (W + 30) - 15, H * (.1 + i * .09) + Math.sin(t * 2 + i) * 5, t + i * .3);
      const gx = W * .48 + Math.sin(t * .4) * W * .16, gy = G - 13 + Math.sin(t * 1.7) * 3; licht.push(() => { disk(gx, gy, 5, '#f4f0ff'); r(gx - 5, gy, 11, 9, '#f4f0ff'); for (let i = 0; i < 3; i++) r(gx - 5 + i * 4 + Math.floor(t * 4) % 2, gy + 9, 2, 1, '#f4f0ff'); r(gx - 2, gy - 1, 1, 2, '#2b1a40'); r(gx + 2, gy - 1, 1, 2, '#2b1a40'); r(gx - 3, gy + 2, 1, 1, '#ffa8bd'); r(gx + 3, gy + 2, 1, 1, '#ffa8bd'); r(gx, gy + 2, 1, 1, '#2b1a40'); });
    } },
    sinterklaas: { hoed: 'mijter', val: 'pepernoten', nacht: true, maan: 9, teken(t) {
      const nok = []; // midden en hoogte van elk dak, daar loopt het paard over
      for (let i = 0, x = -4; x < W + 24; i++) {
        const w = 17 + Math.floor(rnd(i + 3) * 6), h = 20 + Math.floor(rnd(i + 8) * 8), y = G - 12 - h, k = ['#8f3f35', '#5f4a6b', '#a86a3a', '#3f5a72'][i % 4];
        r(x + w - 6, y - 10, 3, 9, '#4a2f35'); r(x + w - 7, y - 11, 5, 1, '#e6eefb'); // schouw staat tot in het dak
        r(x, y, w, h, k); for (let j = 0; j < 4; j++) r(x + 2 + j * 2, y - 2 - j * 2, w - 4 - j * 4, 2, k);
        for (let a = 3; a < w - 4; a += 6) for (let b = 4; b < h - 4; b += 8) raam(x + a, y + b);
        nok.push([x + w / 2, y - 8]); x += w;
      }
      const px = Math.round((t * 6 + W * .1) % (W + 50) - 25), m = px + 10, n = Math.max(1, nok.findIndex(q => q[0] >= m)), [ax, ay] = nok[n - 1], [bx, by] = nok[n], f = Math.max(0, Math.min(1, (m - ax) / (bx - ax)));
      const py = Math.round(ay + (by - ay) * f - Math.sin(f * Math.PI) * 3); licht.push(() => sintTePaard(px, py, t));
      r(0, G - 12, W, 14, '#24508a'); for (let i = 0; i < W / 10; i++) r((i * 10 + Math.sin(t + i) * 3 + W) % W, G - 9 + i % 4 * 3, 5, 1, '#4f7fc0');
      const x = Math.round((t * 5 + W * .55) % (W + 90) - 68), y = G - 4 + Math.round(Math.sin(t * 1.5));
      licht.push(() => {
        for (let i = 0; i < 5; i++) { const q = (t * .3 + i / 5) % 1; disk(x + 35 - q * 22, y - 33 - q * 12, 1 + Math.floor(q * 3), `rgba(225,225,240,${.7 * (1 - q)})`); }
        pietje(x + 10, y - 8, '#7a3fc0', '#ffd23f', t); pietje(x + 51, y - 8, '#1f8f5a', '#ff5f6f', t + .4);
        r(x + 17, y - 16, 29, 8, '#fff3dc'); r(x + 16, y - 17, 31, 1, '#ffd23f'); for (let i = 0; i < 4; i++) { r(x + 19 + i * 7, y - 14, 4, 4, '#7a2430'); r(x + 20 + i * 7, y - 13, 2, 2, '#ffd76b'); }
        r(x + 31, y - 30, 8, 13, '#d8232f'); r(x + 31, y - 30, 8, 2, '#22222e'); r(x + 34, y - 27, 2, 8, '#ffd23f'); r(x + 32, y - 25, 6, 2, '#ffd23f'); // schouw met gouden kruis
        r(x + 19, y - 21, 5, 4, '#6bc8ff'); r(x + 21, y - 21, 1, 4, '#fff'); r(x + 24, y - 23, 5, 6, '#ff7fae'); r(x + 26, y - 23, 1, 6, '#ffd23f'); r(x + 41, y - 21, 5, 4, '#3fa85a'); r(x + 43, y - 21, 1, 4, '#fff');
        r(x - 2, y - 9, 66, 2, '#ffd23f'); r(x, y - 7, 62, 6, '#b3202c'); r(x + 2, y - 1, 58, 3, '#7a1420'); r(x + 4, y + 2, 54, 1, '#dfeaff'); r(x + 60, y - 11, 5, 3, '#ffd23f');
        for (let i = 0; i < 7; i++) r(x + 4 + i * 5, y - 5, 2, 2, '#ffe9a0'); schrijf('SINT', x + 49, y - 9, '#fff');
      });
      grond('#a3a7b5', '#767b8f', '#5f6478'); lantaarn(W * .06, G + 10); lantaarn(W * .94, G + 10);
    } },
    kerst: { hoed: 'kerst', val: 'sneeuw', dag: ['#6f7fc8', '#ffdcc4'], teken(t) {
      heuvels(G - 12, 8, .028, '#b9bfe6'); heuvels(G - 4, 5, .05, '#d9dcf4', 2); grond('#ffffff', '#eef0fb', '#cfd3ea');
      const b = breed();
      if (b) { kersthuis(W * .015, G + 1, t, { muur: '#3f7a5a', dak: '#2a5540' }); kersthuis(W * .7, G + 1, t, {}); kerstkraam(Math.round(W * .43), G + 9, t); }
      kersthuis(W * (b ? .87 : .73), G + 2, t, { muur: '#c98a3a', dak: '#8a4a2a' });
      kerstboom(Math.round(W * (b ? .22 : .2)), G + 9, b ? 24 : 15, t); koppel(Math.round(W * (b ? .585 : film ? .45 : .38)), G + 12, t);
      for (let i = 0; i < W / 26; i++) licht.push(() => zuurstok(Math.round(8 + i * 26), H - 3));
      // Dennenslinger met lichtjes en strikken bovenaan
      const boog = q => Math.round(Math.abs(Math.sin(q / W * Math.PI * (b ? 4 : 2))) * 8);
      licht.push(() => { for (let q = 0; q < W; q++) { r(q, boog(q), 1, 3 + q % 2, q % 3 ? '#1f7a40' : '#2f9f55'); if (q % 7 === 3 && (Math.floor(t * 2) + (q - 3) / 7) % 4) r(q, boog(q) + 3, 2, 2, ['#ff4d5f', '#ffe46b', '#6bc8ff'][(q - 3) / 7 % 3]); } for (let i = 0; i <= (b ? 4 : 2); i++) { const q = Math.round(W / (b ? 4 : 2) * i); r(q - 5, 0, 4, 4, '#e0304a'); r(q + 1, 0, 4, 4, '#e0304a'); r(q - 1, 1, 2, 2, '#ffd23f'); r(q - 3, 4, 2, 4, '#c21f35'); r(q + 1, 4, 2, 4, '#c21f35'); } });
      const p = (t % 19) / 13; if (p < 1) licht.push(() => { const sx = p * (W + 100) - 90, zy = H * .13 + Math.sin(p * 7) * 5; for (let i = 0; i < 3; i++) { const q = sx + 30 + i * 15, z = zy + Math.sin(t * 6 + i) * 1.5; r(q, z, 8, 3, '#7a4f2f'); r(q + 7, z - 3, 3, 3, '#7a4f2f'); r(q + 7, z - 6, 1, 3, '#e6cfa0'); r(q + 10, z - 2, 1, 1, i === 2 ? '#ff3030' : '#222'); const l = Math.floor(t * 6 + i) % 2; r(q + l, z + 3, 1, 3, '#5a3820'); r(q + 6 + l, z + 3, 1, 3, '#5a3820'); r(q - 7, z + 1, 7, 1, '#e6cfa0'); } r(sx, zy, 20, 5, '#d8232f'); r(sx - 1, zy - 4, 3, 5, '#d8232f'); r(sx - 1, zy + 7, 24, 1, '#ffd23f'); r(sx + 3, zy - 7, 6, 7, '#8a5a34'); r(sx + 11, zy - 6, 5, 6, '#c21f2a'); r(sx + 11, zy - 9, 5, 3, '#f5cfae'); r(sx + 11, zy - 7, 5, 2, '#fff'); r(sx + 11, zy - 11, 4, 2, '#c21f2a'); });
    } },
    verjaardag: { hoed: 'feest', val: 'confetti', dag: ['#6bbcf5', '#ffe9c9'], teken(t) {
      herfstbasis();
      for (let x = 0; x < W; x++) { const y = 4 + Math.round(Math.abs(Math.sin(x / W * Math.PI * (breed() ? 3 : 2))) * 9); r(x, y, 1, 1, '#fff'); if (x % 9 < 7) r(x, y + 1, 1, 7 - Math.abs(x % 9 - 3) * 2, ['#ff5f8f', '#ffd23f', '#6bc8ff', '#8ae08a'][Math.floor(x / 9) % 4]); }
      const x = Math.round(W * (breed() ? .5 : .54)); r(x - 14, G + 1, 30, 3, '#fff'); r(x - 14, G + 4, 30, 4, '#ff9fc0'); r(x - 11, G + 8, 2, 5, '#8a5a34'); r(x + 11, G + 8, 2, 5, '#8a5a34');
      r(x - 9, G - 7, 20, 8, '#ffd9e6'); r(x - 9, G - 7, 20, 2, '#ff5f8f'); for (let i = 0; i < 5; i++) r(x - 8 + i * 4, G - 5, 2, 1 + i % 2, '#ff5f8f'); r(x - 6, G - 13, 14, 6, '#fff3d6'); r(x - 6, G - 13, 14, 2, '#8a4a2f');
      for (let i = 0; i < 4; i++) { r(x - 4 + i * 3, G - 17, 1, 4, ['#6bc8ff', '#ffd23f'][i % 2]); licht.push([x - 4 + i * 3, G - 19 - Math.floor(t * 8 + i) % 2, 1, 2, '#ffb03a']); }
      koppel(Math.round(W * (breed() ? .33 : .16)), G + 12, t); for (const [i, k] of ['#ff5f6f', '#6bc8ff', '#ffd23f'].entries()) ballon(W * (breed() ? .66 : .8) + i * 9, G - 16 - i % 2 * 6 + Math.sin(t * 1.5 + i) * 2, k);
    } },
    jubileum: { hoed: 'strik', val: 'hartjes', dag: ['#6a5ac0', '#ffc08a'], nachtLucht: ['#1a1040', '#a0487f'], teken(t) {
      heuvels(G - 10, 7, .03, '#b0608a'); heuvels(G - 3, 5, .05, '#86487a', 2); grond('#c98fae', '#7f5a86', '#694a72');
      const b = ['#a82a50', '#e0507a', '#ff8fae']; boom(W * .1, G + 4, breed() ? 16 : 11, b); hart(W * .1 - 2, G - 8, '#ffd9b0'); boom(W * .92, G + 3, breed() ? 14 : 9, b);
      koppel(Math.round(W / 2) - 12, G + 11, t); lampjes(0, 6, W, t, 12); for (let i = 0; i < W / 12; i++) bloem(Math.floor(5 + i * 12), G + 15 + i % 3 * 4, ['#ff5f7f', '#fff'][i % 2], 1);
    } }
  };

  /* ---------- Kalender ---------- */
  let extra = {};
  function pasen(j) { const a = j % 19, b = Math.floor(j / 100), d = j % 100, e = (19 * a + b - Math.floor(b / 4) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30, f = (32 + 2 * (b % 4) + 2 * Math.floor(d / 4) - e - d % 4) % 7, m = Math.floor((a + 11 * e + 22 * f) / 451), n = e + f - 7 * m + 114; return Date.UTC(j, Math.floor(n / 31) - 1, n % 31 + 1); }
  function kiesThema(nu = new Date()) {
    if (THEMA[zoek.get('thema')]) return zoek.get('thema');
    const m = nu.getMonth() + 1, d = nu.getDate(), md = m * 100 + d, mmdd = String(md).padStart(4, '0');
    if (extra.verjaardag?.slice(-5).replace('-', '') === mmdd) return 'verjaardag';
    if (extra.samen?.slice(-5).replace('-', '') === mmdd) return 'jubileum';
    const vanPasen = Math.round((Date.UTC(nu.getFullYear(), m - 1, d) - pasen(nu.getFullYear())) / 864e5);
    if (vanPasen >= -6 && vanPasen <= 1) return 'pasen';
    if (md >= 1230 || md <= 102) return 'nieuwjaar';
    if (md >= 207 && md <= 214) return 'valentijn';
    if (md >= 1024 && md <= 1031) return 'halloween';
    if (md >= 1201 && md <= 1206) return 'sinterklaas';
    if (md >= 1207) return 'kerst';
    return m <= 2 ? 'winter' : m <= 5 ? 'lente' : m <= 8 ? 'zomer' : 'herfst';
  }
  function samen(nu = new Date()) {
    if (!extra.samen) return '';
    const [j, m, d] = extra.samen.split('-').map(Number), dagen = Math.round((Date.UTC(nu.getFullYear(), nu.getMonth(), nu.getDate()) - Date.UTC(j, m - 1, d)) / 864e5);
    const jaren = nu.getFullYear() - j - (nu.getMonth() + 1 < m || (nu.getMonth() + 1 === m && nu.getDate() < d) ? 1 : 0);
    return { dagen, jaren };
  }

  /* ---------- Lucht ---------- */
  // Echte zonsopgang en -ondergang van vandaag, berekend voor het midden van België
  function zon(d) {
    const g = Math.PI / 180, sin = x => Math.sin(x * g), cos = x => Math.cos(x * g), breedte = 50.85, lengte = 4.35;
    const n = Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5 - 10957 - lengte / 360, M = (357.5291 + .98560028 * n) % 360;
    const L = M + 1.9148 * sin(M) + .02 * sin(2 * M) + .0003 * sin(3 * M) + 282.9372, top = n + .0053 * sin(M) - .0069 * sin(2 * L), hel = Math.asin(sin(L) * sin(23.44)) / g;
    const boog = Math.acos((sin(-.833) - sin(breedte) * sin(hel)) / (cos(breedte) * cos(hel))) / g / 360;
    const uur = x => { const q = new Date((x + 10957.5) * 864e5); return q.getHours() + q.getMinutes() / 60; };
    return { op: uur(top - boog), on: uur(top + boog) };
  }
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), meng = (a, b, f) => a.map((v, i) => v + (b[i] - v) * f);
  function tijd() {
    if (film) return { u: film.uur, op: 7, on: 19.5, licht: Math.max(0, Math.min(1, (film.uur - 7) / 1.4 + .5, (19.5 - film.uur) / 1.4 + .5)) };
    const n = new Date(), u = zoek.has('uur') ? +zoek.get('uur') : n.getHours() + n.getMinutes() / 60, { op, on } = zon(n);
    const stap = v => Math.max(0, Math.min(1, v / 1.4 + .5));
    return { u, op, on, licht: Math.min(stap(u - op), stap(on - u)) };
  }
  let luchtCache = null, luchtSleutel = '';
  function lucht(T, naam, t) {
    const k = tijd(), l = T.nacht ? 0 : k.licht, sleutel = [naam, W, H, l.toFixed(2), Math.floor(k.u * 6)].join();
    if (sleutel !== luchtSleutel) {
      luchtSleutel = sleutel; luchtCache = maak(W, H); const vorig = c; c = luchtCache.getContext('2d');
      const n = T.nachtLucht || NACHT, d = T.dag || DAG, s = SCHEMER, kl = i => (l < .5 ? meng(rgb(n[i]), rgb(s[i]), l * 2) : meng(rgb(s[i]), rgb(d[i]), l * 2 - 1));
      const boven = kl(0), beneden = kl(1), N = 9, css = i => `rgb(${meng(boven, beneden, Math.min(N, i) / N).map(Math.round)})`;
      for (let y = 0; y < G + 6; y++) { const f = y / G * N, i = Math.floor(f); r(0, y, W, 1, css(i)); if (f - i > .6) { c.fillStyle = css(i + 1); for (let x = y % 2; x < W; x += 2) c.fillRect(x, y, 1, 1); } }
      const p = (k.u - k.op) / (k.on - k.op);
      if (l > .3) { const x = Math.round(W * (.08 + Math.max(0, Math.min(1, p)) * .84)), y = Math.round(G * (.62 - Math.sin(Math.max(0, Math.min(1, p)) * Math.PI) * .5)); disk(x, y, 9, 'rgba(255,240,150,.35)'); disk(x, y, 7, '#ffe46b'); disk(x - 1, y - 1, 5, '#fff3a8'); }
      else { const s2 = T.maan || 7, x = Math.round(W * .84), y = Math.round(H * (breed() ? .12 : .03)) + s2; disk(x, y, s2, '#f7f0cf'); r(x - s2 * .5, y - 2, 2, 2, '#d9cfa3'); r(x + s2 * .3, y + 2, 3, 2, '#d9cfa3'); r(x, y - s2 * .6, 2, 1, '#d9cfa3'); }
      c = vorig;
    }
    c.drawImage(luchtCache, 0, 0);
    if (l < .5) for (let i = 0; i < W / 4; i++) if (Math.sin(t * (1 + rnd(i)) + i) > -.5) r(rnd(i + 1) * W, rnd(i + 300) * G * .8, 1, 1, i % 4 ? '#dfe6ff' : '#fff6c9');
    if (l > .3 && naam !== 'halloween') for (let i = 0; i < 4; i++) { const x = (t * (1.5 + i * .5) + i * W * .31) % (W + 50) - 30, y = Math.round(H * (.06 + i * .1)), k = `rgba(255,255,255,${.35 + l * .45})`; r(x, y, 22, 4, k); r(x + 4, y - 3, 13, 3, k); r(x + 8, y - 5, 6, 2, k); }
    return 1 - l;
  }

  /* ---------- Vallende dingetjes ---------- */
  const vallen = Array.from({ length: 90 }, (_, i) => ({ x: rnd(i), y: rnd(i + 200), v: .6 + rnd(i + 400), i }));
  function val(soort, t) {
    const n = { sneeuw: 90, bloesem: 34, bladeren: 30, hartjes: 14, confetti: 70, pepernoten: 34, blaadjes: 26 }[soort] || 0;
    for (const f of vallen.slice(0, n)) {
      const snel = { sneeuw: .05, bloesem: .04, bladeren: .05, hartjes: .03, confetti: .1, pepernoten: .16, blaadjes: .03 }[soort];
      const y = ((f.y + t * snel * f.v) % 1) * (H + 10) - 5, x = ((f.x * W + Math.sin(t * f.v + f.i) * 7) % W + W) % W, om = Math.floor(t * 3 * f.v + f.i) % 2;
      if (soort === 'sneeuw') { const s = f.i % 4 ? 1 : 2; r(x, y, s, s, '#fff'); }
      if (soort === 'bloesem') r(x, y, om ? 2 : 1, om ? 1 : 2, f.i % 2 ? '#ffc2da' : '#fff');
      if (soort === 'bladeren') { const k = ['#e0701a', '#c9401a', '#ffc23a'][f.i % 3]; r(x, y, om ? 3 : 2, om ? 1 : 2, k); r(x + (om ? 1 : 0), y + (om ? 1 : -1), 1, 1, k); }
      if (soort === 'hartjes') hart(x, H - y, f.i % 2 ? '#ff5f85' : '#ffb3c7');
      if (soort === 'confetti') r(x, y, om ? 2 : 1, om ? 1 : 2, ['#ff5f8f', '#ffd23f', '#6bc8ff', '#8ae08a', '#d59bff'][f.i % 5]);
      if (soort === 'pepernoten') { r(x, y, 3, 2, '#a8662f'); r(x, y, 2, 1, '#cf8d4f'); }
      if (soort === 'blaadjes') { r(x, y, 4, 5, '#fff'); r(x + 1, y + 1, 2, 1, '#b9c0d0'); r(x + 1, y + 3, 2, 1, '#b9c0d0'); }
    }
  }

  /* ---------- De bolliebeer ---------- */
  const beer = { x: 30, r: 1, sprong: -9, stil: 0, hartjes: [] };
  function tekenBeer(T, t, dt) {
    const b = film && T.beer ? T.beer(film.f, t) : null;
    if (b) { beer.r = 1; beer.stil = 0; beer.x = b.x; }
    else if (film) { beer.r = 1; beer.stil = 0; beer.x = cam + V * (film.alleen ? .5 : film.hop ? .3 : .42 + film.f * .22) - (film.alleen ? 7 : 0); }
    else if (!rustig) {
      if (beer.stil > 0) beer.stil -= dt;
      else { beer.x += beer.r * dt * 9; const eind = W - 22; if (beer.x > eind) beer.r = -1; if (beer.x < 6) beer.r = 1; beer.x = Math.max(4, Math.min(eind + 4, beer.x)); if (Math.random() < dt * .12) beer.stil = 1.5 + Math.random() * 2; if (Math.random() < dt * .04) beer.r *= -1; }
    }
    const loopt = b ? !!b.loopt : beer.stil <= 0 && (film ? !film.hop : !rustig), s = klok - beer.sprong, hoog = b ? 0 : film?.hop && !film.alleen && s >= .6 ? Math.round(Math.abs(Math.sin(t * 5.2)) * 7) : s < .6 ? Math.round(Math.sin(s / .6 * Math.PI) * 13) : 0, stap = loopt ? Math.floor(t * (film ? 7 : 5)) % 2 : 0;
    const x = Math.round(beer.x), y = b ? Math.round(b.y) : H - 21 - hoog;
    if (!b) r(x + 1, H - 5, 12, 1, 'rgba(0,0,0,.25)');
    c.save(); c.translate(x + (beer.r < 0 ? 14 : 0), y + stap); c.scale(beer.r, 1);
    sprite(BEER, BP, 0, 0);
    if (b?.slaap) { r(5, 4, 1, 1, '#b0703c'); r(10, 4, 1, 1, '#b0703c'); r(4, 5, 2, 1, '#22120a'); r(10, 5, 2, 1, '#22120a'); }
    HOED[b ? b.hoed || 'geen' : T.hoed]?.(); c.translate(0, -stap); sprite(POTEN[stap], BP, 0, 14);
    c.restore();
    beer.hartjes = beer.hartjes.filter(h => klok - h.t < 1.6);
    for (const h of beer.hartjes) if (klok >= h.t) hart(x + h.x + Math.sin((klok - h.t) * 5 + h.f) * 3, y - 6 - (klok - h.t) * 20, h.f % 2 ? '#ff4d6d' : '#ff9fb5');
    // In de film doet een handje het voor
    if (film?.hand) {
      const q = 1 - (1 - film.hand.f) ** 3, hx = x + 7 + (1 - q) * 55, hy = H - 13 - (1 - q) * 34 + (film.hand.druk ? 2 : 0);
      sprite(HAND, { k: '#2a1230', w: '#fff', g: '#d5cfe6' }, Math.round(hx) - 3, Math.round(hy));
      if (film.hand.druk) for (const [i, j] of [[-6, -1], [-4, -4], [5, -4], [7, -1]]) r(hx + i, hy + j, 2, 1, '#ffe46b');
    }
    knop.style.transform = `translate(${(x - cam - 2) * S}px, ${(y - 5) * S + (parseInt(doek.style.top) || 0)}px)`;
  }

  /* ---------- Scheurkalender met de walvis: één blaadje per dag ---------- */
  const WALVIS = ['......bbbbbbbb......', '....bbllhhhhllbb....', '...bllllllllllllb...', '..bllllllllllllllb..', '..bllllllllllllllb..', '.bllllkllllllkllllb.', '.bllllkllllllkllllb.', '.bllppllmllmllppllb.', '.blllllllmmlllllllb.', 'bbllbbwwwwwwwwbbllbb', 'bllbbwwwwwwwwwwbbllb', '.bb.bwwwwwwwwwwb.bb.', '....bbwwwwwwwwbb....', '......bbbbbbbb......'];
  const WP = { b: '#3d6da6', l: '#6ca2de', h: '#8ec2f5', w: '#d8ecff', p: '#ff8fb8', m: '#1c2f54', k: '#161b2e' };
  // Verkleedkleren: [achter de walvis, ervoor]
  const PAK = {
    nieuwjaar: [, () => { r(4, 0, 12, 1, '#12142a'); r(6, -7, 8, 7, '#232742'); r(6, -7, 8, 1, '#4a5080'); r(6, -2, 8, 2, '#ffd23f'); r(6, 9, 3, 3, '#ffd23f'); r(11, 9, 3, 3, '#ffd23f'); r(9, 10, 2, 1, '#d99a12'); }],
    winter: [, () => { r(5, -2, 10, 3, '#3fa85a'); r(6, -4, 8, 2, '#3fa85a'); for (let i = 0; i < 4; i++) r(6 + i * 2, -3, 1, 2, '#8adf96'); r(4, 0, 12, 2, '#fff'); r(8, -7, 4, 3, '#fff'); r(1, 3, 3, 4, '#ff9f3f'); r(16, 3, 3, 4, '#ff9f3f'); }],
    valentijn: [() => { for (const d of [-1, 1]) { const x = d < 0 ? -5 : 18; r(x, 2, 7, 3, '#fff'); r(x + (d < 0 ? 1 : 0), 5, 6, 2, '#ffe3ec'); r(x + (d < 0 ? 3 : 0), 7, 4, 2, '#fff'); } }, () => { r(6, -4, 8, 1, '#ffd23f'); r(5, -3, 1, 1, '#ffd23f'); r(14, -3, 1, 1, '#ffd23f'); r(6, -2, 8, 1, '#d99a12'); hart(8, 9, '#ff2e55'); }],
    lente: [() => { r(-3, 4, 5, 4, '#e8f6ff'); r(18, 4, 5, 4, '#e8f6ff'); r(-2, 3, 3, 1, '#e8f6ff'); r(19, 3, 3, 1, '#e8f6ff'); }, () => { r(4, 9, 12, 1, '#ffd23f'); r(4, 10, 12, 1, '#2b2b3b'); r(4, 11, 12, 1, '#ffd23f'); r(5, 12, 10, 1, '#2b2b3b'); r(6, 1, 8, 1, '#ffd23f'); r(6, -2, 1, 3, '#2b2b3b'); r(13, -2, 1, 3, '#2b2b3b'); r(5, -4, 2, 2, '#ffd23f'); r(13, -4, 2, 2, '#ffd23f'); }],
    pasen: [, () => { r(2, 10, 16, 4, '#fff6dc'); r(4, 14, 12, 1, '#e8d5a8'); for (let i = 0; i < 4; i++) { r(2 + i * 4, 9, 2, 1, '#fff6dc'); r(3 + i * 4, 12, 2, 1, ['#ff7fb0', '#6bc8ff', '#ffd23f', '#b98aff'][i]); } r(6, -3, 8, 1, '#fff6dc'); r(5, -2, 10, 2, '#fff6dc'); for (let i = 0; i < 3; i++) r(5 + i * 4, 0, 2, 1, '#fff6dc'); r(9, -2, 2, 1, '#ff7fb0'); }],
    zomer: [, () => { r(3, 4, 14, 4, '#ff9f3f'); r(4, 5, 5, 2, '#bff0ff'); r(11, 5, 5, 2, '#bff0ff'); r(6, 5, 1, 2, '#161b2e'); r(13, 5, 1, 2, '#161b2e'); r(0, -4, 2, 10, '#ff5f6f'); r(0, -4, 2, 2, '#fff'); r(0, 10, 20, 3, '#ff5f6f'); for (let i = 0; i < 3; i++) r(2 + i * 7, 10, 3, 3, '#fff'); }],
    herfst: [, () => { r(1, 1, 18, 2, '#e8b52e'); r(4, -3, 12, 4, '#ffd23f'); r(5, -4, 10, 1, '#ffe887'); r(4, 0, 12, 1, '#d99a12'); r(4, 9, 12, 4, '#ffd23f'); r(6, 13, 8, 1, '#d99a12'); r(9, 9, 1, 4, '#d99a12'); r(11, 10, 1, 1, '#8a5a12'); r(11, 12, 1, 1, '#8a5a12'); }],
    verjaardag: [, t => { r(5, -2, 10, 3, '#a8682f'); for (let i = 0; i < 5; i++) r(5 + i * 2, -2, 1, 3, '#e0a562'); r(4, -4, 12, 2, '#ff9fc0'); r(6, -6, 8, 2, '#ffd9e6'); r(5, -4, 1, 1, '#6bc8ff'); r(9, -5, 1, 1, '#ffd23f'); r(13, -4, 1, 1, '#8ae08a'); r(9, -10, 2, 4, '#6bc8ff'); r(9, -12 - Math.floor(t * 6) % 2, 2, 2, '#ffb03a'); }],
    halloween: [() => { r(-2, 4, 24, 10, '#1a1026'); r(-3, 1, 5, 6, '#1a1026'); r(18, 1, 5, 6, '#1a1026'); r(-1, 3, 3, 9, '#b3202c'); r(18, 3, 3, 9, '#b3202c'); }, () => { r(8, 9, 1, 2, '#fff'); r(11, 9, 1, 2, '#fff'); r(6, 0, 8, 1, '#1a1026'); r(5, 1, 10, 1, '#1a1026'); r(9, 2, 2, 2, '#1a1026'); }],
    jubileum: [() => { r(-1, 7, 22, 7, '#b3202c'); r(-2, 11, 24, 3, '#d8344a'); }, () => { r(5, -2, 10, 3, '#ffd23f'); for (const x of [5, 9, 13]) r(x, -5, 2, 3, '#ffd23f'); r(5, 0, 10, 1, '#d99a12'); r(9, -1, 2, 1, '#ff2e55'); r(4, 9, 12, 1, '#fff'); r(6, 9, 1, 1, '#2b2b3b'); r(12, 9, 1, 1, '#2b2b3b'); }],
    sinterklaas: [, () => { r(4, -1, 12, 2, '#7a3fc0'); r(3, -4, 13, 3, '#8f52d8'); r(5, -5, 9, 1, '#8f52d8'); r(4, 0, 12, 1, '#ffd23f'); r(15, -8, 2, 6, '#ff5f6f'); r(16, -9, 2, 4, '#ff8f9a'); for (let i = 0; i < 6; i++) r(4 + i * 2, 9 + i % 2, 2, 2, '#fff'); }],
    kerst: [() => { for (const d of [-1, 1]) { const x = d < 0 ? 5 : 13; r(x, -7, 2, 8, '#8a5a34'); r(x + d * 3, -6, 2, 3, '#8a5a34'); r(x + (d < 0 ? -2 : 1), -4, 3, 2, '#8a5a34'); } }, t => { r(8, 6, 4, 3, '#e0304a'); r(8, 6, 1, 1, '#ffb0b8'); r(4, 9, 12, 1, '#2f9f4a'); r(9, 10, 2, 2, Math.floor(t * 2) % 2 ? '#ffe46b' : '#ffd23f'); }]
  };
  const kal = { tik: -9, soort: '', van: 0, dag: null, winkel: { lees: () => null, schrijf: () => {} }, knop: null };
  const kalX = () => W - (breed() ? 70 : 51);
  // Welk blaadje hangt er? Wie nog nooit scheurde, begint met het blaadje van gisteren.
  function kalStand() {
    const n = samen()?.dagen; if (!(n > 0)) return null;
    if (kal.dag === null) { const g = parseInt(kal.winkel.lees(), 10); kal.dag = Number.isInteger(g) && g >= 0 ? g : n - 1; }
    if (kal.dag > n) kal.dag = n;
    return { n, nieuw: kal.dag < n };
  }
  function kalTik() {
    const s = kalStand(); if (!s) return; kal.tik = klok;
    if (s.nieuw) { kal.soort = 'scheur'; kal.van = kal.dag; kal.dag = s.n; kal.winkel.schrijf(s.n); } else kal.soort = 'nee';
    if (kal.knop) kal.knop.setAttribute('aria-label', `${kal.dag} dagen samen`);
    if (rustig) { kal.tik = klok - 9; teken(0); }
  }
  // Per thema: lijst, lijst donker, kop, kop licht, papier, inkt, tweede inkt, motiefje (5x5) met zijn kleuren
  const KP = {
    nieuwjaar: ['#4a5490', '#232a55', '#6b76b0', '#ffd76b', '#dfe3f6', '#232a55', '#5a659c', ['..a..', '..a..', 'aabaa', '..a..', '..a..'], '#d9a52e', '#fff'],
    winter: ['#8a9bb8', '#5f7396', '#5b8fc9', '#d8ecff', '#f6fbff', '#2f4f7a', '#6f93bd', ['a.a.a', '.aaa.', 'aabaa', '.aaa.', 'a.a.a'], '#8fbbe6', '#fff'],
    valentijn: ['#c2587f', '#8f3358', '#e0507f', '#ffc2d6', '#ffeaf1', '#8f2f55', '#c9648c', ['.a.a.', 'abaaa', 'aaaaa', '.aaa.', '..a..'], '#ff6f95', '#fff'],
    lente: ['#7fae5a', '#4f7f3a', '#e87fae', '#ffd5e5', '#f8fbe8', '#3f6b35', '#6f9f55', ['.a.a.', 'aabaa', '.bbb.', 'aabaa', '.a.a.'], '#f7a8c9', '#ffd23f'],
    pasen: ['#b79be0', '#7f63b0', '#7cc6ea', '#fff', '#fffbe8', '#5a4590', '#8a72bd', ['..a..', '.aaa.', 'bbbbb', 'aaaaa', '.aaa.'], '#ff9cc2', '#ffe46b'],
    zomer: ['#d9ad66', '#a87a3c', '#2f94d8', '#bdeaff', '#fff7dc', '#1f6a9c', '#4f9cc4', ['.a.a.', 'ababa', 'ababa', '.aaa.', '..a..'], '#ff9f7a', '#ffd9b8'],
    herfst: ['#8a5a30', '#5a3820', '#c9581f', '#ffc98a', '#f8e8c6', '#6b3616', '#a8682f', ['..a..', 'a.a.a', 'aabaa', '.aaa.', '..b..'], '#e0701a', '#8f3a12'],
    verjaardag: ['#b5743a', '#7f4a22', '#ff7fa5', '#ffe46b', '#fff4e0', '#8a3f5a', '#c9703f', ['..b..', '..a..', '.aaa.', 'babab', 'aaaaa'], '#ff8fb0', '#6bc8ff'],
    halloween: ['#4a3563', '#1f1430', '#c9601a', '#ffb45a', '#cdbfdc', '#2b1a40', '#6b4a8a', ['a...a', 'aa.aa', 'aaaaa', 'ababa', '..a..'], '#3a2460', '#ff8a1f'],
    jubileum: ['#94557f', '#5f3560', '#c2487f', '#ffd9b0', '#fbe6e6', '#6b2f5f', '#a35a86', ['.a.a.', 'abaaa', 'aaaaa', '.aaa.', '..a..'], '#e0507a', '#ffd9b0'],
    sinterklaas: ['#6b4a50', '#3f2a35', '#a3242f', '#ffd23f', '#e6d6b4', '#5a2a2a', '#8a6038', ['..a..', '.aba.', 'abbba', 'aabaa', 'aaaaa'], '#c22a35', '#ffd23f'],
    kerst: ['#3f8a5a', '#235a3a', '#c22f42', '#fff', '#fbfaf2', '#1f5a38', '#b0404a', ['..b..', '..a..', '.aaa.', '.aaa.', 'aaaaa'], '#2f9f55', '#ffd23f']
  };
  // Los blaadje (24x18) met een rafelrand bovenaan
  const bladen = new Map();
  function kalBlad(dag, naam) {
    const s = dag + naam; if (bladen.has(s)) return bladen.get(s); if (bladen.size > 12) bladen.clear();
    const [, , , , pap, inkt, twee, ico, ka, kb] = KP[naam] || KP.winter, vorig = c, uit = maak(24, 18); c = uit.getContext('2d');
    r(0, 0, 24, 18, pap); schrijf(String(dag), 12, 0, inkt); r(2, 13, 6, 1, twee); r(16, 13, 6, 1, twee); sprite(ico, { a: ka, b: kb }, 10, 11);
    r(0, 17, 24, 1, 'rgba(60,40,70,.18)'); r(23, 0, 1, 18, 'rgba(60,40,70,.1)'); for (let x = 0; x < 24; x++) if (rnd(x + dag * 3) < .5) c.clearRect(x, 0, 1, rnd(x + 77) < .3 ? 2 : 1);
    c = vorig; bladen.set(s, uit); return uit;
  }
  // Blaadje in kolommen tekenen: zo kan het scheef hangen, doorbuigen en plat vallen
  function kalGolf(b, x, y, dy, hoogte = 1) { for (let i = 0; i < 24; i++) c.drawImage(b, i, 0, 1, 18, Math.round(x) + i, Math.round(y + dy(i)), 1, Math.max(2, Math.round(18 * hoogte))); }
  const SCHEUR = .75, VAL = 1.5;
  // Eén helft van een middendoor gescheurd blaadje, rij per rij, met een rafelige rand
  function kalHelft(b, kant, x, y, dx, hoogte = 1) {
    for (let k = 0, vorig = -1; k < 18; k++) { const yy = Math.round(y + k * hoogte); if (yy === vorig) continue; vorig = yy; const m = 12 + Math.floor(rnd(k + 7) * 4) - 2; if (kant < 0) c.drawImage(b, 0, k, m, 1, Math.round(x + dx(k)), yy, m, 1); else c.drawImage(b, m, k, 24 - m, 1, Math.round(x + dx(k)) + m, yy, 24 - m, 1); }
  }
  const PROP = ['..www..', '.wwgww.', 'wgwwwgw', 'wwwgwww', 'wwgwwgg', '.wwwgg.', '..ggg..'], VLIEGER = ['.........gg', '......ggwwg', '...ggwwwwgg', 'ggwwwwwddd.', '..ddddddd..', '....ddd....'];
  // Klein plaatje draaien zonder dat de pixels vaag worden
  function kalDraai(rijen, kl, x, y, hoek) { const h = rijen.length, b = rijen[0].length, co = Math.cos(hoek), si = Math.sin(hoek); for (let j = -7; j <= 7; j++) for (let i = -7; i <= 7; i++) { const k = kl[rijen[Math.round(-i * si + j * co + (h - 1) / 2)]?.[Math.round(i * co + j * si + (b - 1) / 2)]]; if (k) r(Math.round(x) + i, Math.round(y) + j, 1, 1, k); } }
  // Vier manieren van scheuren, elke dag een andere: dwarrelen, middendoor, propje, vliegtuigje
  function kalScheur(b, x, y, grond, a, i, wijze, pap) {
    if (a <= 0) return void c.drawImage(b, x, y);
    const kl = { w: pap, g: '#b9b0c4', d: '#8f86a3' }, na = a - SCHEUR, weg = (t, f) => { const al = t < 0 ? 1 : 1 - t / .5; if (al > 0) { c.save(); c.globalAlpha = al; f(); c.restore(); } };
    if (wijze === 1) {
      const p = Math.min(1, a / SCHEUR), q = Math.min(1, Math.max(0, na / 1.2)), plat = Math.max(0, (q - .75) / .25);
      return weg(na - 2.2, () => { for (const kant of [-1, 1]) kalHelft(b, kant, x + kant * (q * (kant < 0 ? 12 : 3) + Math.sin(q * 7) * 2 * (1 - plat)), y + (grond - 5 + i - y) * q * q, k => kant * Math.max(0, p * 18 - k) * .32 * (1 - plat * .6), 1 - plat * .75); });
    }
    if (wijze > 1 && na >= 0) {
      const vouw = na / .4;
      if (vouw < 1) { const br = Math.round(24 - vouw * 15), hh = Math.round(18 - vouw * 11), ril = Math.floor(na * 14) % 2; c.drawImage(b, 0, 0, 24, 18, x + Math.round((24 - br) / 2) - ril, y + 6 + Math.round((18 - hh) / 2), br, hh); r(x + 9 + ril, y + 13, 7, 1, kl.g); r(x + 11 - ril, y + 16, 5, 1, kl.d); return; }
      let t = na - .4;
      if (wijze === 2) { // stuitert op het hoofd van de walvis en rolt dan weg
        const punten = [[x + 12, y + 14, 0, 0], [x - 12, grond - 24, .5, 12], [x - 29 - i * 3, grond - 4, .55, 10], [x - 34 - i * 3, grond - 4, .3, 5], [x - 37 - i * 3, grond - 4, .25, 2]];
        for (let n = 1; n < punten.length; n++) { const [px, py, d, hoog] = punten[n], [vx, vy] = punten[n - 1]; if (t < d) { const u = t / d; return kalDraai(PROP, kl, vx + (px - vx) * u, vy + (py - vy) * u - Math.sin(u * Math.PI) * hoog, -Math.floor((na + n) * 5) * Math.PI / 4); } t -= d; }
        return weg(t - .7, () => kalDraai(PROP, kl, punten[4][0], punten[4][1], 0));
      }
      const x1 = x - 18, y1 = y - 2; // vliegtuigje: aanloop, looping, weg
      if (t < .45) { const u = t / .45; return kalDraai(VLIEGER, kl, x + 12 + (x1 - x - 12) * u, y + 14 + (y1 - y - 14) * u, .35 * (1 - u)); }
      t -= .45; if (t < .95) { const h = t / .95 * Math.PI * 2; return kalDraai(VLIEGER, kl, x1 - 12 * Math.sin(h), y1 - 12 + 12 * Math.cos(h), h); }
      t -= .95; return weg(t - 1.1, () => kalDraai(VLIEGER, kl, x1 - t * 48, y1 - t * 9 + Math.sin(t * 5) * 2, .2));
    }
    if (a < SCHEUR) { const p = a / SCHEUR, los = 24 * (1 - p * p * (3 - 2 * p)); return kalGolf(b, x, y, k => (k > los ? (k - los) * (.18 + p * .4) : 0)); } // de scheur loopt van rechts naar links
    const q = Math.min(1, (a - SCHEUR) / VAL), z = Math.sin(q * 8), plat = Math.max(0, (q - .72) / .28), eind = grond - 5 + i * 2;
    const alfa = a > SCHEUR + VAL + 1 ? Math.max(0, 1 - (a - SCHEUR - VAL - 1) / .6) : 1; if (!alfa) return;
    c.save(); c.globalAlpha = alfa; kalGolf(b, x - 12 * q - z * 8 * (1 - plat) - i * 5, y + (eind - y) * q * (.55 + q * .45), k => (k - 12) * .6 * Math.cos(q * 8) * (1 - plat) + 9 * (1 - q) + Math.sin(k * .3 + a * 9) * (1 - plat), 1 - plat * .72); c.restore();
  }
  // Versiering op de lijst zelf, per thema
  function kalVersier(naam, x, y, t) {
    const sneeuw = () => { for (let i = -2; i < 26; i++) { const d = Math.round(1.5 + Math.sin(i * .9) + rnd(i + 9)); r(x + i, y - 4, 1, 1 + d, '#fff'); } r(x, y - 5, 9, 1, '#fff'); r(x + 14, y - 5, 8, 1, '#fff'); };
    if (naam === 'winter' || naam === 'kerst') sneeuw();
    if (naam === 'kerst') { r(x + 8, y - 4, 3, 2, '#2f9f4a'); r(x + 13, y - 4, 3, 2, '#2f9f4a'); r(x + 11, y - 4, 2, 2, '#ff4d5f'); }
    if (naam === 'nieuwjaar' || naam === 'verjaardag') for (let i = 0; i < 5; i++) if ((Math.floor(t * 2) + i) % 3) r(x - 1 + i * 6 - i % 2, y - 3, 2, 2, ['#ffd76b', '#ff8ab0', '#8fd0ff'][i % 3]);
    if (naam === 'lente' || naam === 'pasen') for (const [d, k] of [[-2, '#ff8fb8'], [22, '#fff'], [3, '#ffe46b']]) { r(x + d, y - 4, 4, 2, '#58a84a'); r(x + d + 1, y - 5, 2, 3, k); r(x + d, y - 4, 4, 1, k); r(x + d + 1, y - 4, 1, 1, '#ff9f3f'); }
    if (naam === 'zomer') { for (let i = 0; i < 3; i++) { r(x - 2, y + 2 + i * 6, 1, 1, '#8a6230'); r(x + 25, y + 2 + i * 6, 1, 1, '#8a6230'); } r(x + 21, y - 4, 5, 2, '#ff7a5a'); r(x + 22, y - 5, 3, 1, '#ff7a5a'); }
    if (naam === 'herfst') for (const [d, k] of [[-3, '#e0701a'], [1, '#c9401a'], [22, '#ffa83a']]) { r(x + d, y - 4, 4, 2, k); r(x + d + 1, y - 5, 2, 4, k); }
    if (naam === 'halloween') { for (let i = 0; i < 6; i++) { r(x + 24 - i, y - 1 + 5 - i, 1, 1, 'rgba(235,225,250,.7)'); r(x + 24 - i, y - 1, 1, 1, 'rgba(235,225,250,.7)'); r(x + 24, y - 1 + i, 1, 1, 'rgba(235,225,250,.7)'); } }
    if (naam === 'valentijn' || naam === 'jubileum') { hart(x - 4, y - 5, '#ff5f85'); hart(x + 23, y - 5, '#ff5f85'); }
    if (naam === 'sinterklaas') { r(x + 9, y - 4, 6, 2, '#ffd23f'); r(x + 11, y - 6, 2, 6, '#ffd23f'); }
  }
  let kalLaag = null;
  function tekenKalender(naam, t, donker) {
    const s = film ? null : kalStand(); if (kal.knop) kal.knop.hidden = !s; if (!s) return;
    const hoofd = c; if (!kalLaag || kalLaag.width !== W || kalLaag.height !== H) kalLaag = maak(W, H); c = kalLaag.getContext('2d'); c.clearRect(0, 0, W, H);
    const a = klok - kal.tik, extraTijd = Math.min(3, Math.max(0, kal.dag - kal.van - 1)) * .3, na = a - SCHEUR - extraTijd, scheurt = kal.soort === 'scheur' && a < 5.6, trekt = scheurt && na < 0, feest = kal.soort === 'scheur' && na >= 0 && na < 2.4, nee = kal.soort === 'nee' && a < 1.6;
    const voet = G + Math.min(24, H - G - 9), kx = kalX() + 22, ky = voet - 27, [lijst, rand, kop, kopLicht, pap] = KP[naam] || KP.winter;
    // De walvis; bij het scheuren trekt hij mee
    const hop = feest ? Math.round(Math.abs(Math.sin(na * 5.5)) * 7 * (1 - na / 2.4)) : s.nieuw && t % 4 < .5 ? Math.round(Math.sin(t % 4 / .5 * Math.PI) * 3) : 0, schud = nee && a < .9 ? Math.round(Math.sin(a * 22) * 1.5) : trekt ? -Math.floor(a * 9) % 2 : 0;
    const wx = kalX() + schud, wy = voet - 15 - hop, dicht = feest || trekt || (t + 1) % 3.1 > 2.92, [achter, voor] = PAK[naam] || [];
    r(wx + 3, voet - 1, 14, 1, 'rgba(0,0,0,.2)'); c.save(); c.translate(wx, wy); achter?.(t); sprite(WALVIS, dicht ? { ...WP, k: WP.l } : WP, 0, 0); voor?.(t);
    if (dicht && naam !== 'zomer') for (const x of [5, 12]) if (feest) { r(x, 6, 1, 1, WP.k); r(x + 1, 5, 1, 1, WP.k); r(x + 2, 6, 1, 1, WP.k); } else r(x, 6, 3, 1, WP.k);
    c.restore();
    // Lijst op pootjes, met de vaste kop waar de blaadjes aan hangen
    r(kx - 1, voet - 1, 28, 1, 'rgba(0,0,0,.2)'); r(kx + 2, ky + 23, 2, 4, rand); r(kx + 20, ky + 23, 2, 4, rand); r(kx - 2, ky - 2, 28, 26, rand); r(kx - 1, ky - 1, 26, 24, lijst);
    c.drawImage(kalBlad(kal.dag, naam), kx, ky + 4); r(kx, ky, 24, 4, kop); for (let x = 1; x < 24; x += 4) r(kx + x, ky + 1 + (x >> 2) % 2, 2, 1, kopLicht); r(kx, ky + 4, 24, 1, 'rgba(40,20,50,.2)');
    if (!s.nieuw) for (let x = 0; x < 24; x++) if (rnd(x + kal.dag * 5) < .4) r(kx + x, ky + 4, 1, rnd(x + 31) < .35 ? 2 : 1, pap); // rafels van het vorige blaadje
    if (s.nieuw) { const o = Math.floor(t * 3) % 2; r(kx + 20, ky + 20 - o, 4, 2 + o, lijst); r(kx + 20, ky + 18 - o, 3, 2, '#fff'); r(kx + 20, ky + 20 - o, 2, 1, '#fff'); }
    kalVersier(naam, kx, ky, t);
    const wijze = (kal.dag + 3) % 4; if (scheurt) for (let n = Math.min(4, kal.dag - kal.van), i = n - 1; i >= 0; i--) kalScheur(kalBlad(kal.van + i, naam), kx, ky + 4, voet + 4, a - i * .3, i, wijze, pap);
    if (trekt || scheurt && na < .3) for (let i = 0; i < 6; i++) { const p = (a * 1.6 + i / 6) % 1, x = wijze === 1 ? kx + 12 : kx + 24 * (1 - Math.min(1, a / SCHEUR)); r(x + (rnd(i) - .3) * 10, ky + 5 + p * 12, 1, 1, pap); } // papiersnippers
    if (feest) for (let i = 0; i < 5; i++) { const p = na / 1.8 - i * .1; if (p > 0 && p < 1) hart(wx + 8 + Math.sin(p * 5 + i * 2) * 8, wy - 12 - p * 24, i % 2 ? '#ff9fb5' : '#ff4d6d'); }
    if (feest && (kal.dag % 100 === 0 || naam === 'jubileum')) for (let i = 0; i < 40; i++) { const p = na / 2.4, h = rnd(i) * Math.PI * 2, d = Math.sqrt(p) * (18 + rnd(i + 50) * 34); if (p < .9) r(kx + 10 + Math.cos(h) * d, ky + 6 - Math.abs(Math.sin(h)) * d + p * p * 34, i % 2 ? 2 : 1, i % 2 ? 1 : 2, ['#ff5f8f', '#ffd23f', '#6bc8ff', '#8ae08a'][i % 4]); }
    // Mee donker worden met de avond
    if (donker > 0) { c.globalCompositeOperation = 'source-atop'; c.fillStyle = `rgba(14,16,62,${donker * .3})`; c.fillRect(0, 0, W, H); c.globalCompositeOperation = 'source-over'; }
    const ballon = (x, y, b, hh) => { r(x + 1, y, b - 2, hh, rand); r(x, y + 1, b, hh - 2, rand); r(x + 1, y + 1, b - 2, hh - 2, pap); };
    if (s.nieuw) { const o = Math.floor(t * 2) % 2; ballon(kx + 8, ky - 18 - o, 9, 12); r(kx + 11, ky - 7 - o, 3, 1, rand); r(kx + 11, ky - 16 - o, 3, 5, kop); r(kx + 11, ky - 10 - o, 3, 2, kop); }
    if (nee) { const x = kx - 16; ballon(x, ky - 19, 43, 13); r(x + 6, ky - 6, 3, 1, rand); schrijf('Morgen', x + 21, ky - 19, KP[naam]?.[5] || '#2a1230'); }
    c = hoofd; c.drawImage(kalLaag, 0, 0);
    if (kal.knop) { kal.knop.style.width = 50 * S + 'px'; kal.knop.style.height = 36 * S + 'px'; kal.knop.style.transform = `translate(${(kalX() - 1) * S}px, ${(ky - 7) * S}px)`; }
  }

  /* ---------- Alles samen ---------- */
  let film = null, regie = null, cam = 0, V = 0, doek, laag, knop, licht = [], pauze = false, laatste = 0, klok = 0, huidig = '';
  function maat() {
    S = Math.max(2, Math.round(Math.min(innerHeight / 190, innerWidth / 125)));
    // In de film is de wereld breder dan het scherm, zodat de camera kan meelopen, en komen er zwarte balken
    const balk = regie ? Math.round(innerHeight / S * .1) : 0;
    V = Math.ceil(innerWidth / S); W = regie ? Math.round(V * (V < 190 ? 1.75 : 1.3)) : V; H = Math.ceil(innerHeight / S) - balk * 2; cam = 0;
    doek.style.top = balk * S + 'px'; doek.style.left = '0'; document.documentElement.style.setProperty('--balk', balk * S + 'px');
    G = H - Math.max(34, Math.min(46, Math.round(H * .2)));
    doek.width = W; doek.height = H; doek.style.width = W * S + 'px'; doek.style.height = H * S + 'px';
    laag = maak(W, H); knop.style.width = 18 * S + 'px'; knop.style.height = 22 * S + 'px';
    document.documentElement.style.setProperty('--grond', (H - G) * S + 'px');
    beer.x = Math.min(beer.x, W - 18); luchtSleutel = '';
    teken(0);
  }
  function teken(dt) {
    if (film?.zwart) { doek.style.visibility = knop.style.visibility = 'hidden'; return; }
    doek.style.visibility = knop.style.visibility = '';
    const t = film ? film.klok : klok, naam = film ? film.thema : kiesThema(), T = THEMA[naam], hoofd = doek.getContext('2d');
    if (film) { cam = T.stil ? Math.round((W - V) / 2) : Math.round((W - V) * film.f); doek.style.left = -cam * S + 'px'; }
    else if (naam !== huidig) { huidig = naam; document.documentElement.dataset.thema = naam; dispatchEvent(new CustomEvent('thema', { detail: naam })); }
    c = hoofd; const donker = lucht(T, naam, t);
    c = laag.getContext('2d'); c.clearRect(0, 0, W, H); licht = [];
    T.teken(t, film ? film.f : 0);
    if (film && !film.alleen && !T.beer && !T.zonderKoppel && !['nieuwjaar', 'valentijn', 'verjaardag', 'jubileum', 'kerst'].includes(naam)) koppel(Math.round(cam + V * (.42 + film.f * .22)) - 32, H - 5, t * 2.4);
    // 's Nachts wordt het landschap donkerder, maar lampjes blijven branden
    if (donker > 0) { c.globalCompositeOperation = 'source-atop'; c.fillStyle = `rgba(14,16,62,${donker * (T.nacht ? .22 : .5)})`; c.fillRect(0, 0, W, H); c.globalCompositeOperation = 'source-over'; }
    for (const l of licht) typeof l === 'function' ? l() : r(...l);
    c = hoofd; c.drawImage(laag, 0, 0);
    tekenKalender(naam, t, donker); val(T.val, t); tekenBeer(T, t, dt); if (film) { T.voor?.(t, film.f); overgang(T, t); }
  }
  // Beeld gaat open en dicht: als een cirkel rond de beer, of in blokjes
  function overgang(T, t) {
    const z = film.zicht; if (z >= 1) return;
    if (film.soort === 'blokjes') { for (let y = 0, i = 0; y < H; y += 8) for (let x = 0; x < V + 8; x += 8) if (rnd(++i) >= z) r(cam + x, y, 8, 8, '#000'); return; }
    const [mx, my] = T.midden ? T.midden(film.f, t) : [beer.x + 7, H - 14], s = z * z * Math.hypot(V, H);
    for (let y = 0; y < H; y++) { const d = s * s - (y - my) ** 2, w = d > 0 ? Math.round(Math.sqrt(d)) : 0; if (!w) { r(cam, y, V + 1, 1, '#000'); continue; } r(cam, y, Math.max(0, Math.round(mx - w - cam)), 1, '#000'); r(mx + w, y, V + 80, 1, '#000'); }
  }
  // regisseur(dt) geeft per beeldje door wat er te zien is; null stopt de film
  function speelFilm(regisseur) {
    const liep = !rustig || regie; regie = regisseur; film = regisseur ? { zwart: true } : null;
    document.documentElement.classList.toggle('film', !!regisseur);
    beer.sprong = -9; beer.hartjes = []; if (!regisseur) { beer.x = V * .3; huidig = ''; }
    maat(); if (regisseur && !liep) requestAnimationFrame(lus);
  }
  function lus(nu) {
    if (rustig && !regie) return;
    requestAnimationFrame(lus);
    if (pauze || nu - laatste < 80) return; // ongeveer 12 beeldjes per seconde, zoals vroeger
    const dt = Math.min(.2, (nu - laatste) / 1000); laatste = nu; klok += dt;
    if (regie) { film = regie(dt); if (!regie) return; }
    teken(dt);
  }
  function aai() {
    beer.sprong = klok; beer.stil = 1.2;
    for (let i = 0; i < 4; i++) beer.hartjes.push({ x: [4, -5, 13, 4][i], t: klok + [0, .1, .2, .45][i], f: i });
    if (rustig && !regie) teken(0);
  }
  function start() {
    doek = document.getElementById('wereld'); knop = document.getElementById('beer');
    knop.addEventListener('click', aai);
    kal.knop = document.getElementById('kalender'); kal.knop?.addEventListener('click', kalTik);
    beer.x = Math.round(innerWidth / 4 * .3); klok = 7;
    maat(); addEventListener('resize', maat);
    if (rustig) setInterval(() => teken(0), 60000); else requestAnimationFrame(lus);
  }

  /* ---------- Pakjes ---------- */
  const IP = { Y: '#ffd23f', y: '#d99a12', R: '#e0304a', w: '#ffffff', g: '#2f9f4a', G: '#1d6b3a', b: '#7a4a28', P: '#ff7fae', B: '#6bc8ff', c: '#fff3d6', k: '#2a1230' };
  // Getekende icoontjes: gebruik de naam of de emoji in cadeautjes.json. Andere emoji's worden verkleind.
  const ICOON = {
    oorbel: ['..Y.....Y..', '.Y.Y...Y.Y.', '...Y.....Y.', '..Y.....Y..', '..Y.....Y..', '.YYY...YYY.', 'YRRRY.YRRRY', 'YRwRY.YRwRY', 'YRRRY.YRRRY', '.YYY...YYY.', '..y.....y..'],
    boom: ['.....Y.....', '....YYY....', '.....g.....', '....ggG....', '...gRggG...', '....ggG....', '...gggYG...', '..gYggggG..', '...ggRgG...', '.ggggggYGG.', '.....b.....'],
    hart: ['...........', '.RR.....RR.', 'RwRR...RRRR', 'RwRRRRRRRRR', 'RRRRRRRRRRR', '.RRRRRRRRR.', '..RRRRRRR..', '...RRRRR...', '....RRR....', '.....R.....', '...........'],
    taart: ['.....Y.....', '.....R.....', '.....w.....', '..PPPPPPP..', '..PwPwPwP..', '..ccccccc..', 'PPPPPPPPPPP', 'PwPPwPPwPPP', 'ccccccccccc', 'cPcPcPcPcPc', 'ccccccccccc'],
    foto: ['...........', '...kkk.....', '.wwwwwwwww.', 'wwwwBBBwwRw', 'wwwBkkkBwww', 'wwBkkBkkBww', 'wwBkBwkkBww', 'wwBkkkkkBww', 'wwwBkkkBwww', '.wwwBBBwww.', '...........']
  };
  const ALIAS = { '🎄': 'boom', '❤': 'hart', '🎂': 'taart', '📷': 'foto', '📸': 'foto' };
  const KLEUR = [['#e0304a', '#a3142f', '#ff7a86'], ['#ff7fae', '#c9447a', '#ffc2d8'], ['#8a6be0', '#5a3fae', '#c2adff'], ['#4fb4ee', '#2a78b8', '#b0e2ff'], ['#3fa85a', '#237040', '#8adf96']];
  const RAND = '#2a1230', GOUD = '#ffd23f', DOF = '#d99a12';
  const icoonCache = {};
  function icoonBeeld(naam) {
    if (icoonCache[naam]) return icoonCache[naam];
    const vorig = c, rijen = ICOON[ALIAS[naam.replace(/\uFE0F/g, '')] || naam], uit = maak(15, 15); let vorm;
    if (rijen) { vorm = maak(15, 15); c = vorm.getContext('2d'); sprite(rijen, IP, 2, 2); } else { vorm = maak(15, 15); vorm.getContext('2d').drawImage(emoji(naam, 13), 1, 1); }
    const rand = maak(15, 15), q = rand.getContext('2d'); q.drawImage(vorm, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = RAND; q.fillRect(0, 0, 15, 15);
    c = uit.getContext('2d'); for (const i of [-1, 0, 1]) for (const j of [-1, 0, 1]) c.drawImage(rand, i, j); c.drawImage(vorm, 0, 0);
    c = vorig; return icoonCache[naam] = uit;
  }
  // f = 0 dicht, 1 helemaal open; bekend = al eens geopend, dan staat het icoontje op het pakje
  function pakje(doek, { icoon, kleur, bekend, f = 0, t = 0 }) {
    const [k, d, l] = KLEUR[kleur % 5], vorig = c, X = 3, Y = 10;
    c = doek.getContext('2d'); c.clearRect(0, 0, 34, 46); c.save(); c.translate(X, Y);
    if (f > 0) {
      const op = Math.min(1, f * 2.5), puls = .62 + Math.sin(t * 2.4) * .16;
      for (let j = 0; j < 11; j++) { const u = j >> 1; r(5 - u, 19 - j, 18 + u * 2, 1, `rgba(255,228,120,${Math.max(0, op * puls * (1 - j / 11))})`); }
      const g = Math.max(0, Math.min(1, (f - .3) / .7)), uit = 1 - (1 - g) ** 3;
      if (g > 0) c.drawImage(icoonBeeld(icoon), 6, Math.round(20 - uit * 18 + (f === 1 ? Math.sin(t * 2) * 1.2 : 0)));
      if (f === 1) for (const [i, [a, b]] of [[2, 11], [25, 6], [23, 14], [4, 2]].entries()) if (Math.sin(t * 3 + i * 1.7) > 0) { r(a, b - 1, 1, 3, '#fffbe0'); r(a - 1, b, 3, 1, '#fffbe0'); }
    }
    r(3, 20, 22, 16, RAND); r(4, 20, 20, 15, k); r(21, 20, 3, 15, d); r(4, 20, 20, 1, d); r(5, 22, 1, 10, l);
    if (bekend && f === 0) c.drawImage(icoonBeeld(icoon), 6, 21); else { r(12, 20, 4, 15, GOUD); r(15, 20, 1, 15, DOF); }
    if (f > 0) r(3, 19, 22, 1, RAND);
    if (f < .6) {
      const v = f / .6; c.globalAlpha = v > .7 ? (1 - v) / .3 : 1; c.translate(Math.round(v * v * 6), -Math.round(Math.sin(v * Math.PI / 2) * 17));
      r(2, 14, 24, 7, RAND); r(3, 15, 22, 5, k); r(3, 15, 22, 1, l); r(22, 16, 3, 4, d); r(12, 15, 4, 5, GOUD); r(15, 15, 1, 5, DOF);
      r(6, 8, 7, 6, RAND); r(15, 8, 7, 6, RAND); r(7, 9, 5, 4, GOUD); r(16, 9, 5, 4, GOUD); r(9, 10, 2, 2, DOF); r(17, 10, 2, 2, DOF); r(11, 10, 6, 5, RAND); r(12, 11, 4, 3, GOUD);
    }
    c.restore(); c = vorig;
  }

  function beeldje(canvas, thema, f = .6) {
    const T = THEMA[thema];
    if (!T) return;
    canvas.width = 130; canvas.height = 96;
    const v = { W, V, H, G, S, cam, doek, laag, knop, film, licht, luchtCache, c, beer: { ...beer } };
    try {
      W = V = 130; H = 96; G = 64; S = 1; cam = 0;
      doek = canvas; laag = maak(130, 96); knop = { style: {} };
      film = { thema, f, uur: T.nacht ? 21.5 : 12, klok: 9, zicht: 1 };
      luchtSleutel = ''; beer.sprong = -9; beer.hartjes = [];
      teken(0);
    } finally {
      ({ W, V, H, G, S, cam, doek, laag, knop, film, licht, luchtCache, c } = v);
      Object.assign(beer, v.beer);
      luchtSleutel = '';
      canvas.style.left = canvas.style.visibility = '';
    }
  }

  const hulp = { get brief() { return film?.brief || ''; }, den, r, disk, sprite, hart, rnd, heuvels, schrijf, breed, grond, boom, bloem, ballon, vlinder, vuurwerk, lampjes, koppel, figuur, gloed: (...l) => licht.push(...l), zoom: (x, y, w, hh, ox, oy, s, fn) => { c.save(); c.beginPath(); c.rect(x, y, w, hh); c.clip(); c.translate(x, y); c.scale(s, s); c.translate(-ox, -oy); fn(); c.restore(); }, get W() { return W; }, get H() { return H; }, get G() { return G; } };
  return { zon, kiesThema, teken, start, tekst, pakje, film: speelFilm, aai, samen, thema: () => huidig, zet: e => { extra = e || {}; if (doek) teken(0); }, pauzeer: p => { pauze = p; }, kalender: w => { kal.winkel = w; kal.dag = null; }, voegToe: maak => Object.assign(THEMA, maak(hulp)), beeldje };
})();
