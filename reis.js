// Derde pixelfilm: de beer op reis. Voegt tien reisscenes toe aan Wereld.
Wereld.voegToe(h => {
  const { r, disk, sprite, hart, rnd, heuvels, breed, grond, boom, bloem, lampjes, figuur, gloed } = h;
  const klem = (v, a, b) => Math.max(a, Math.min(b, v));
  const stapVan = (loopt, t) => loopt ? Math.floor(t * 7) % 2 : 0;

  /* ---------- Gedeelde rekwisieten ---------- */

  // Schattige walvis (~20x14) met knipperende oogjes, wangen en kalme glimlach
  const WALVIS_LIJF = [
    '......bbbbbbbb......',
    '....bbllhhhhllbb....',
    '...bllllllllllllb...',
    '..bllllllllllllllb..',
    '..bllllllllllllllb..',
    '.bllllkllllllkllllb.',
    '.bllllkllllllkllllb.',
    '.bllppllmllmllppllb.',
    '.blllllllmmlllllllb.',
    'bbllbbwwwwwwwwbbllbb',
    'bllbbwwwwwwwwwwbbllb',
    '.bb.bwwwwwwwwwwb.bb.',
    '....bbwwwwwwwwbb....',
    '......bbbbbbbb......'
  ];

  function walvis(x, y, t, { spuit = false, hartSpuit = false, hoed = false, staart = false, clipY = null, scale = 1, oog = 'auto', mond = 'glimlach', wangen = false } = {}) {
    x = Math.round(x); y = Math.round(y);
    const s = scale;
    const knip = oog === 'dicht' || (oog === 'auto' && (t % 2.6) > 2.42);
    const pal = {
      b: '#3d6da6',
      l: '#6ca2de',
      h: '#8ec2f5',
      w: '#d8ecff',
      p: wangen ? '#ff70a3' : '#ff8fb8',
      m: mond === 'kus' ? '#6ca2de' : '#1c2f54',
      k: (knip || oog === 'blij') ? '#6ca2de' : '#161b2e'
    };

    // Optioneel klein staartje links of rechts
    if (staart) {
      const dir = staart === 'rechts' ? 1 : -1;
      const sx = staart === 'rechts' ? x + 18 * s : x + 1 * s;
      const delen = [
        [1, 9, '#3d6da6'], [2, 9, '#3d6da6'], [2, 8, '#3d6da6'], [3, 8, '#6ca2de'],
        [3, 7, '#3d6da6'], [4, 7, '#3d6da6'], [3, 6, '#6ca2de'], [4, 6, '#6ca2de'],
        [2, 5, '#3d6da6'], [3, 5, '#3d6da6'], [5, 5, '#3d6da6'], [5, 6, '#3d6da6']
      ];
      for (const [dx, dy, kl] of delen) {
        const py = y + dy * s;
        if (clipY == null || py < clipY) {
          const rh = clipY != null ? Math.min(s, clipY - py) : s;
          r(sx + dir * dx * s, py, s, rh, kl);
        }
      }
    }

    // Lijf tekenen met optionele afkapping voor water of heg
    WALVIS_LIJF.forEach((rij, j) => {
      const py = y + j * s;
      if (clipY != null && py >= clipY) return;
      const rh = clipY != null ? Math.min(s, clipY - py) : s;
      for (let i = 0; i < rij.length; i++) {
        const kl = pal[rij[i]];
        if (kl) r(x + i * s, py, s, rh, kl);
      }
      if (knip && j === 6) {
        r(x + 6 * s, py, s, rh, '#161b2e');
        r(x + 13 * s, py, s, rh, '#161b2e');
      }
    });

    // Extra blije oogboogjes, extra wangen of getuite kusmond (vooral op groot formaat)
    if (oog === 'blij') {
      for (const ex of [x + 6 * s, x + 13 * s]) {
        const ey = y + 5 * s + Math.floor(s / 2);
        if (clipY == null || ey + 2 < clipY) {
          r(ex - 1, ey + 1, 1, 1, '#161b2e');
          r(ex, ey, s + (s > 1 ? 0 : 1), 1, '#161b2e');
          r(ex + s, ey + 1, 1, 1, '#161b2e');
        }
      }
    }
    if (wangen && s > 1) {
      const wy = y + 7 * s;
      if (clipY == null || wy + s < clipY) {
        r(x + 3 * s + 1, wy + 1, s * 2 + 1, s, '#ff70a3');
        r(x + 14 * s - 1, wy + 1, s * 2 + 1, s, '#ff70a3');
      }
    }
    if (mond === 'kus') {
      const mx = x + 9 * s, my = y + 8 * s;
      if (clipY == null || my + s * 2 < clipY) {
        r(mx, my - 1, s * 2, s + 2, '#ff5f8f');
        r(mx - 1, my, s * 2 + 2, s, '#ff5f8f');
        r(mx + 1, my, Math.max(1, s * 2 - 2), Math.max(1, s), '#5e1a32');
      }
    }

    // Optioneel feesthoedje
    if (hoed) {
      for (let j = 0; j < 7; j++) {
        const hw = 1 + Math.floor(j / 2) * 2;
        const hx = x + (10 - Math.floor(hw / 2)) * s;
        const hy = y + (-6 + j) * s;
        if (clipY == null || hy < clipY) {
          const rh = clipY != null ? Math.min(s, clipY - hy) : s;
          r(hx, hy, hw * s, rh, j % 3 === 1 ? '#ffe46b' : '#4d7bff');
        }
      }
      if (clipY == null || y - 8 * s < clipY) r(x + 9 * s, y - 8 * s, 3 * s, 2 * s, '#ff5f8f');
    }

    // Optioneel waterstraaltje of hartjesfontein
    if (spuit) {
      const topY = hoed ? y - 8 * s : y;
      const sp = Math.floor(t * 6) % 3;
      r(x + 9 * s, topY - 4, 2 * s, 4, '#bfe8ff');
      r(x + 7 * s - sp, topY - 5 - (sp % 2), 2, 1, '#ffffff');
      r(x + 11 * s + sp, topY - 5 - (sp % 2), 2, 1, '#ffffff');
      r(x + 6 * s - sp, topY - 3, 1, 1, '#9be3ff');
      r(x + 13 * s + sp, topY - 3, 1, 1, '#9be3ff');
    }
    if (hartSpuit) {
      for (let i = 0; i < 3; i++) {
        const p = (t * .8 + i / 3) % 1;
        const hx = Math.round(x + 8 * s + (i - 1) * 5 * p + Math.sin(t * 3 + i) * 1.5);
        const hy = Math.round(y - 11 * s - p * 14);
        if (hy >= 48) hart(hx, hy, i % 2 ? '#ff4d6d' : '#ff8fb8', 1);
      }
    }
  }



  // Vriendelijke zwart-witte koe (~34x24) met bel, horens, roze snuit en zwiepende staart
  const KOE = [
    '.....hh...hh....................',
    '.....hd...dh....................',
    '....ooooooooo...................',
    '..ooowwwoooowoo.................',
    '...oowkkoooowoo.................',
    '..oowwwwkkoowooooooooooooooooo..',
    '..owwwwwwwwwwoowwwoooooowwwwooo.',
    '.owwwwwwwwwwwowwwoooooowwwwwwwo.',
    '.ollllwwwwwwwowwwoooooowwwwwwwo.',
    'ollmllmwppwwwowwwwwwwwwwoooowwo.',
    'oppppppppppwwoccwwwwwwwwoooowwo.',
    '.opppppppppwocyycwwwwwwwoooowwo.',
    '..oppppppppo..yy..wwwwwwwwwwwwo.',
    '...oooooooo..owwwwwwwwwwwwwwwgo.',
    '............owwwwwwwwwoooowwwgo.',
    '............owwwwwwwwooooowwwgo.',
    '............oggggggggggggppggoo.',
    '.............oooooooooooooooooo.',
    '.............ooo..ooo.pp.ooo.ooo',
    '.............oww..oww....oww.oww',
    '.............oww..oww....oww.oww',
    '.............ogg..ogg....ogg.ogg',
    '.............ooo..ooo....ooo.ooo',
    '.............ooo..ooo....ooo.ooo'
  ];
  const KOE_PAL = {
    o: '#232533', w: '#f6f7fc', g: '#cfd5e6',
    h: '#ffe48a', d: '#d9b24c',
    p: '#ff9ec0', l: '#ffc2d8', m: '#a63a62',
    k: '#161b2e', c: '#c9403a', y: '#ffd23f'
  };
  function koe(x, y, t, { openMond = false } = {}) {
    x = Math.round(x); y = Math.round(y);
    sprite(KOE, KOE_PAL, x, y);
    r(x + 6, y + 4, 1, 1, '#ffffff');
    // Zwiepende staart rechts
    const zwiep = Math.floor(t * 3.2) % 3;
    r(x + 30, y + 7, 2, 2, '#232533');
    r(x + 31 + (zwiep === 2 ? 1 : 0), y + 9, 1, 5, '#232533');
    r(x + 30 + zwiep, y + 14, 2, 3, '#232533');
    r(x + 30 + zwiep, y + 16, 2, 1, '#383b4f');
    // Kauwende onderkaak of open mond bij BOE
    if (openMond) {
      r(x + 1, y + 10, 4, 3, '#5e1a32');
      r(x + 1, y + 12, 3, 1, '#c9486e');
    } else if (Math.floor(t * 4) % 2) {
      r(x + 1, y + 12, 7, 1, '#ff9ec0');
      r(x + 2, y + 13, 6, 1, '#232533');
    }
  }

  // Pixelletters 5x7 voor BOE
  const BOE_FONT = {
    B: ['####.', '#...#', '#...#', '####.', '#...#', '#...#', '####.'],
    O: ['.###.', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.'],
    E: ['#####', '#....', '#....', '####.', '#....', '#....', '#####']
  };
  function schrijfBoe(x, y, kl) {
    x = Math.round(x); y = Math.round(y);
    ['B', 'O', 'E'].forEach((ch, idx) => {
      BOE_FONT[ch].forEach((rij, j) => {
        for (let i = 0; i < 5; i++) if (rij[i] === '#') r(x + idx * 7 + i, y + j, 1, 1, kl);
      });
    });
  }

  // Gesloten koffertje (11x8 romp plus 2 px handvat erbovenop)
  function koffer(x, y) {
    x = Math.round(x); y = Math.round(y);
    // Handvat
    r(x + 3, y, 5, 1, '#5e231d');
    r(x + 3, y + 1, 1, 1, '#5e231d');
    r(x + 7, y + 1, 1, 1, '#5e231d');
    // Romp met donkere randen en lichte bovenlijn
    r(x, y + 2, 11, 8, '#b5443a');
    r(x, y + 2, 11, 1, '#d96a5d');
    r(x, y + 2, 1, 8, '#8c3129');
    r(x + 10, y + 2, 1, 8, '#7a2821');
    r(x, y + 9, 11, 1, '#7a2821');
    r(x + 1, y + 4, 9, 1, '#8c3129');
    // Twee gouden sluitingen
    r(x + 2, y + 3, 1, 2, '#ffd23f');
    r(x + 8, y + 3, 1, 2, '#ffd23f');
    // Kleine roze hartjessticker
    r(x + 4, y + 5, 1, 1, '#ff8fb8');
    r(x + 6, y + 5, 1, 1, '#ff8fb8');
    r(x + 4, y + 6, 3, 1, '#ff8fb8');
    r(x + 5, y + 7, 1, 1, '#ff5f96');
  }

  // Open koffertje op dezelfde basispositie met deksel omhoog en zachte voering
  function kofferOpen(x, y) {
    x = Math.round(x); y = Math.round(y);
    // Openstaand deksel naar achteren
    r(x + 3, y - 3, 5, 1, '#5e231d');
    r(x + 3, y - 2, 1, 1, '#5e231d');
    r(x + 7, y - 2, 1, 1, '#5e231d');
    r(x, y - 1, 11, 5, '#8c3129');
    r(x, y - 1, 11, 1, '#d96a5d');
    r(x + 10, y - 1, 1, 5, '#7a2821');
    r(x + 1, y, 9, 4, '#fff2d8');
    r(x + 2, y + 1, 7, 2, '#f5e1be');
    // Onderbak met lichte rand
    r(x + 1, y + 4, 9, 1, '#fff2d8');
    r(x, y + 5, 11, 5, '#b5443a');
    r(x, y + 5, 11, 1, '#d96a5d');
    r(x, y + 5, 1, 5, '#8c3129');
    r(x + 10, y + 5, 1, 5, '#7a2821');
    r(x, y + 9, 11, 1, '#7a2821');
    r(x + 2, y + 5, 1, 1, '#ffd23f');
    r(x + 8, y + 5, 1, 1, '#ffd23f');
    r(x + 4, y + 6, 1, 1, '#ff8fb8');
    r(x + 6, y + 6, 1, 1, '#ff8fb8');
    r(x + 4, y + 7, 3, 1, '#ff8fb8');
    r(x + 5, y + 8, 1, 1, '#ff5f96');
  }

  // Gedragen koffertje in de rechterpoot van de beer (in voor-laag, gezicht blijft vrij)
  function draagKoffer(bx, by, stap) {
    const kx = bx + 11, ky = by + 7 - stap;
    koffer(kx, ky);
    // Kleine bruine poot die het handvat vasthoudt
    r(bx + 12, by + 8 - stap, 2, 1, '#b0703c');
    r(bx + 13, by + 7 - stap, 2, 1, '#4f2d16');
    r(bx + 13, by + 8 - stap, 2, 1, '#b0703c');
  }

  // Uitpuilend gesloten koffertje (2 px breder en hoger, licht rond, puntje kus steekt uit)
  function kofferBol(x, y) {
    x = Math.round(x); y = Math.round(y);
    // Handvat platgedrukt bovenop
    r(x + 3, y - 1, 5, 1, '#5e231d');
    // Uitpuilende ronde romp (13x10)
    r(x + 1, y, 9, 1, '#d96a5d');
    r(x, y + 1, 11, 1, '#b5443a');
    r(x, y + 1, 1, 1, '#8c3129');
    r(x + 10, y + 1, 1, 1, '#7a2821');
    r(x - 1, y + 2, 13, 7, '#b5443a');
    r(x - 1, y + 2, 1, 7, '#8c3129');
    r(x + 11, y + 2, 1, 7, '#7a2821');
    r(x, y + 9, 11, 1, '#7a2821');
    r(x, y + 4, 11, 1, '#8c3129');
    // Gouden sluitingen en hartjessticker
    r(x + 2, y + 3, 1, 2, '#ffd23f');
    r(x + 8, y + 3, 1, 2, '#ffd23f');
    r(x + 4, y + 6, 1, 1, '#ff8fb8');
    r(x + 6, y + 6, 1, 1, '#ff8fb8');
    r(x + 4, y + 7, 3, 1, '#ff8fb8');
    r(x + 5, y + 8, 1, 1, '#ff5f96');
    // Klein stukje van de rode kus steekt onder het deksel uit aan de rechterkant
    r(x + 10, y + 3, 2, 1, '#781026');
    r(x + 10, y + 4, 3, 2, '#e8294a');
    r(x + 12, y + 4, 1, 1, '#ff9ab0');
    r(x + 10, y + 6, 2, 1, '#781026');
  }

  // Grote glanzende rode pixelkus op elke breedte s (rijen berekend)
  function dikkeKus(x, y, s, customH) {
    x = Math.round(x); y = Math.round(y);
    const w = Math.max(5, Math.round(s));
    if (w <= 6) {
      const dx = w > 5 ? 1 : 0;
      hart(x + dx, y, '#e8294a', 1);
      if (w > 5) {
        r(x, y + 1, 1, 2, '#e8294a');
        r(x + 2, y + 4, 2, 1, '#e8294a');
      }
      r(x + 1 + dx, y + 1, 1, 1, '#ff9ab0');
      return;
    }
    const h = Math.max(5, Math.round(customH ?? w * .88));
    const rx = w * .27, ry = Math.max(2, h * .31), cyL = ry * .94;
    const grid = [];
    for (let j = 0; j < h; j++) {
      const row = new Uint8Array(w);
      const py = j + .5;
      if (py <= cyL) {
        const dy = (py - cyL) / ry;
        const dx = rx * Math.sqrt(Math.max(0, 1 - dy * dy));
        const cxL = rx, cxR = w - rx;
        for (let i = 0; i < w; i++) {
          const px = i + .5;
          if (Math.abs(px - cxL) <= dx || Math.abs(px - cxR) <= dx) row[i] = 1;
        }
      } else {
        const u = Math.min(1, (py - cyL) / Math.max(1, h - .5 - cyL));
        const hw = Math.max(.5, (w * .5) * (1 - Math.pow(u, 1.32)));
        const mid = w * .5;
        for (let i = 0; i < w; i++) {
          if (Math.abs(i + .5 - mid) <= hw) row[i] = 1;
        }
      }
      grid.push(row);
    }
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        if (!grid[j][i]) continue;
        const rand = j === 0 || j === h - 1 || i === 0 || i === w - 1 ||
          !grid[j - 1][i] || !grid[j + 1][i] || !grid[j][i - 1] || !grid[j][i + 1];
        let kl = '#e8294a';
        if (rand) kl = '#781026';
        else if (i > w * .55 && j > h * .45 && (!grid[j + 1]?.[i + 1] || !grid[j + 2]?.[i])) kl = '#c41838';
        r(x + i, y + j, 1, 1, kl);
      }
    }
    // Glanslicht linksboven op het binnenvlak
    const gx0 = Math.max(2, Math.round(w * .17));
    const gy0 = Math.max(2, Math.round(h * .18));
    const gw = Math.max(1, Math.round(w * .14));
    const gh = Math.max(1, Math.round(h * .14));
    for (let dj = 0; dj < gh; dj++) {
      for (let di = 0; di < gw; di++) {
        const li = gx0 + di, lj = gy0 + dj;
        if (li <= 0 || li >= w - 1 || lj <= 0 || lj >= h - 1 || !grid[lj][li]) continue;
        if (!grid[lj - 1][li] || !grid[lj + 1][li] || !grid[lj][li - 1] || !grid[lj][li + 1]) continue;
        const spec = gw >= 3 && gh >= 2 && di < gw - 1 && dj > 0;
        r(x + li, y + lj, 1, 1, spec ? '#ffd6e0' : '#ff85a1');
      }
    }
  }

  // Eenvoudige wolk van blokjes op (x, y)
  function wolk(x, y, w, k) {
    x = Math.round(x); y = Math.round(y);
    r(x, y + 2, w, 3, k);
    r(x + 2, y, w - 5, 2, k);
    r(x + 5, y - 1, Math.max(4, w - 12), 1, k);
  }

  // Grote vriendelijke slak (26x18) met oranje spiraalhuisje
  const REUZENSLAK = [
    '....oooooooooo............',
    '..oohhhhhhhhhhoo..........',
    '.ohhhccccccchhhho....d..d.',
    'ohhhcchhhhhhcchhho...w..w.',
    'ohhcchhoooochhchho...k..k.',
    'ohhchhoccccohhchho...t..t.',
    'ohhchhocohcohhchho...t..t.',
    'ohhcchhoooochhchho..tt..t.',
    '.ohhccchhhhhcchho..tttttt.',
    '.oohhhccccccchhoo.tttttttt',
    '..oohhhhhhhhhhoo..tttppttt',
    '...oooooooooooo..ttttttmmt',
    '.tttttttttttttttttttttttt.',
    'tttttttttttttttttttttttt..',
    'tttttttttttttttttttttt....',
    'mmmmmmmmmmmmmmmmmmmmm.....',
    '.mmmmmmmmmmmmmmmmmmmm.....',
    '..dddddddddddddddddd......'
  ];
  const SLAK_PAL = {
    o: '#5c2218', c: '#c24c24', h: '#f58b4c',
    t: '#e8cfa0', m: '#c9a870', d: '#6b482c',
    w: '#ffffff', k: '#161b2e', p: '#ff8fb8'
  };
  function reuzenslak(x, y) {
    x = Math.round(x); y = Math.round(y);
    sprite(REUZENSLAK, SLAK_PAL, x, y);
    r(x + 23, y + 11, 2, 1, '#5c2218');
  }

  // Echte rood-witte paraplu (32x11 koepel): x = midden van de stok, y = bovenkant koepel
  const PARA_KAP = [
    '............oooooooo............',
    '........oooorrwRRWrooooo........',
    '.....ooorrrwwwRRRRWWWRRdooo.....',
    '...oorrrrwWWWWWRRRRRRWWWWRRddo..',
    '..orrrrRwWWWWWRRRRRRWWWWWRRRddo.',
    '.orrRRRRwWWWWWRRRRRRWWWWWRRRRddo',
    '.orRRRRRWWWWWWRRRRRRWWWWWRRRRddo',
    'orRRRRRWWWWWWWRRRRRRWWWWWWWRRddo',
    'oRRRRRdWWWWWgRRRRRRdWWWWWgRRRddo',
    'oRooooodWoooogRooooodWoooogRoodo',
    '.o....oo....ooo....oo....oo...o.'
  ];
  const PARA_PAL = {
    o: '#5a1420', R: '#d82334', r: '#ff5266', d: '#a61726',
    W: '#f4f6fc', w: '#ffffff', g: '#cfd8e8'
  };
  function paraplu(x, y, { lengte = 22, kap = true, stok = true } = {}) {
    x = Math.round(x); y = Math.round(y);
    if (stok) {
      const poleTop = y + 9, hy = poleTop + lengte;
      r(x - 1, poleTop, 1, lengte, '#4f2a32');
      r(x, poleTop, 1, lengte, '#2c141a');
      // Gebogen J-handvat onderaan
      r(x - 1, hy, 2, 2, '#5a1420');
      r(x, hy + 1, 1, 1, '#8c4c2e');
      r(x, hy + 2, 4, 1, '#5a1420');
      r(x + 1, hy + 2, 2, 1, '#8c4c2e');
      r(x + 1, hy + 3, 2, 1, '#5a1420');
      r(x + 3, hy + 1, 2, 2, '#5a1420');
      r(x + 3, hy + 1, 1, 1, '#8c4c2e');
    }
    if (kap) {
      r(x - 1, y - 2, 2, 2, '#5a1420');
      r(x - 1, y - 1, 1, 1, '#8f3844');
      sprite(PARA_KAP, PARA_PAL, x - 16, y);
    }
  }

  // Gesloten paraplu (~8x24), schuin leunend, J-handvat bovenop
  // Gedeelde regenachtergrond voor rs_nat en rs_regen
  function regenAchtergrond(t) {
    const W = h.W, G = h.G, cx = Math.round(W / 2);
    // Dicht wolkendek: geen zon als het regent
    for (let i = 0; i < 12; i++) r(0, Math.floor(i * G / 12), W, Math.ceil(G / 12) + 1, `rgb(${[93, 111, 140].map((a, j) => Math.round(a + [76, 73, 60][j] * i / 11))})`);
    for (let i = 0; i < 7; i++) {
      const wx = ((i * W * .19 + t * 1.4) % (W + 44)) - 22;
      wolk(wx, 7 + (i % 3) * 7, 28 + (i % 2) * 10, i % 2 ? '#61728a' : '#74869e');
    }

    heuvels(G - 10, 7, .03, '#6e8378');
    heuvels(G - 3, 5, .05, '#586d64', 2);
    grond('#768868', '#5b6d54', '#465642');

    // Kale takkenbomen aan de zijkanten
    const kaleBoom = (tx, ty, s) => {
      r(tx - 1, ty - s, 3, s, '#4d3a2c');
      r(tx - 5, ty - s + 3, 4, 1, '#4d3a2c');
      r(tx + 2, ty - s + 5, 4, 1, '#4d3a2c');
      r(tx - 6, ty - s + 1, 2, 2, '#5c4635');
      r(tx + 5, ty - s + 3, 2, 2, '#5c4635');
      r(tx - 6, ty - s, 1, 1, '#7a6e3e');
    };
    kaleBoom(Math.round(W * .1), G + 3, breed() ? 22 : 16);
    kaleBoom(Math.round(W * .91), G + 2, breed() ? 20 : 15);
    if (breed()) kaleBoom(Math.round(W * .24), G + 1, 14);

    // Modderpad over de volle breedte
    r(0, G + 4, W, 10, '#6e5642');
    r(0, G + 4, W, 1, '#856a52');
    r(0, G + 13, W, 1, '#574232');

    // Plassen met weerspiegeling en regenkringen
    for (const [i, px] of [cx - 46, cx + 8, cx + 38].entries()) {
      const py = G + 7 + (i % 2) * 3;
      r(px, py, 12, 3, '#6d87a8');
      r(px + 2, py + 1, 8, 1, '#98b3d1');
      const rp = (t * 2 + i * .4) % 1;
      if (rp < .7) {
        const rw = Math.round(rp * 6);
        r(px + 6 - rw, py + 1, 1, 1, '#cfe4fa');
        r(px + 6 + rw, py + 1, 1, 1, '#cfe4fa');
      }
    }
  }

  /* ---------- Gedeelde posities per scene ---------- */

  function posDruk(f, t) {
    const cx = Math.round(h.W / 2), G = h.G;
    const floorY = G + 6;
    const bx = cx - 35;
    const hop = f >= .80 && f < .88 ? Math.round(Math.sin(((f - .80) / .08) * Math.PI) * 4) : 0;
    const by = floorY - 16 - hop;
    const bob = f < .50 ? Math.floor(t * 6) % 2 : 0;
    let hx = cx + 17, stap = 0, flip = false;
    if (f >= .52 && f < .68) {
      const u = (f - .52) / .16;
      hx = Math.round(cx + 17 - 29 * u);
      stap = stapVan(true, t);
      flip = true;
    } else if (f >= .68) {
      hx = cx - 12;
      flip = true;
    }
    const hy = floorY - 21 + bob;
    return { cx, G, floorY, bx, by, hop, hx, hy, stap, flip };
  }

  function posKoffer(f, t) {
    const cx = Math.round(h.W / 2), G = h.G;
    const kx = cx + 5, ky = G;
    const baseBx = cx - 20, baseY = G - 7;
    const onTopBx = kx - 1;
    const tril = f >= .86 ? (Math.floor(t * 14) % 2 ? 1 : 0) : 0;

    // Grootte en positie van de dikke kus boven/in het koffertje
    let kusW = 5, kusH = 5, kusBottom = ky - 4;
    if (f >= .1 && f < .42) {
      const drop = f > .36 ? (f - .36) / .06 : 0;
      kusBottom = Math.round(ky - 4 + drop * 11 + Math.sin(t * 4) * (1 - drop) * 1.5);
    } else if (f >= .42 && f < .55) {
      const u = (f - .42) / .13;
      const k = Math.min(2, Math.floor(u * 3));
      const p = klem(u * 3 - k, 0, 1);
      const elast = p + Math.sin(p * Math.PI) * .28 * (1 - p);
      const maten = [5, 12, 19, 26];
      kusW = Math.round(maten[k] + (maten[k + 1] - maten[k]) * elast);
      kusH = Math.max(5, Math.round(kusW * .88));
      kusBottom = ky + 7;
    } else if (f >= .55 && f < .82) {
      if (f < .64) { kusW = 26; kusH = 23; kusBottom = ky + 7; }
      else if (f < .73) { kusW = 28; kusH = 15; kusBottom = ky + 8; }
      else { kusW = 25; kusH = 9; kusBottom = ky + 8; }
    }

    // Drie paraboolsprongen van de beer bovenop het hart (landingen op .64, .73, .82)
    let bx = baseBx, by = baseY;
    if (f >= .58 && f < .64) {
      const u = (f - .58) / .06;
      const y1 = ky + 8 - 15 - 16; // landing op geplet hart (top ky - 7)
      bx = Math.round(baseBx + (onTopBx - baseBx) * u);
      by = Math.round(baseY + (y1 - baseY) * u - Math.sin(u * Math.PI) * 14);
    } else if (f >= .64 && f < .73) {
      const u = (f - .64) / .09;
      const y1 = ky + 8 - 15 - 16;
      const y2 = ky + 8 - 9 - 16;
      bx = onTopBx;
      by = Math.round(y1 + (y2 - y1) * u - Math.sin(u * Math.PI) * 15);
    } else if (f >= .73 && f < .82) {
      const u = (f - .73) / .09;
      const y2 = ky + 8 - 9 - 16;
      const y3 = ky - 16;
      bx = onTopBx;
      by = Math.round(y2 + (y3 - y2) * u - Math.sin(u * Math.PI) * 14);
    } else if (f >= .82) {
      const settel = f < .86 ? Math.round(Math.sin((f - .82) / .04 * Math.PI) * 2) : 0;
      bx = onTopBx + tril;
      by = ky - 16 - settel;
    }

    return { cx, G, bx, by, kx, ky, tril, kusW, kusH, kusBottom };
  }

  function posNat(f, t) {
    const cx = Math.round(h.W / 2), G = h.G;
    const loopt = f < .4;
    const bx = loopt ? Math.round(cx - 44 + 20 * (f / .4)) : cx - 24;
    const hop = f >= .795 && f < .855 ? Math.round(Math.sin(((f - .795) / .06) * Math.PI) * 2) : 0;
    const by = G - 6 - hop;
    return { cx, G, bx, by, loopt, stap: stapVan(loopt, t) };
  }

  function posRegen(f, t) {
    const cx = Math.round(h.W / 2), G = h.G;
    const roadY = G + 11;
    const syBase = roadY - 18; // bovenkant slakkenhuis op syBase + 1 = G - 6
    const uRide = klem(f / .48, 0, 1);
    const bob = f < .48 ? Math.floor(t * 2.5) % 2 : 0;

    // Beer rijdt vanaf het begin traag mee op de slak van cx - 44 naar cx - 18 (stopt bij f .48)
    const bx = Math.round(cx - 44 + 26 * uRide);
    const sx = bx - 6;
    const sy = syBase + bob;
    const by = sy - 15; // voeten op by + 16 = sy + 1 (slakkenhuisje)

    return {
      cx, G, bx, by, sx, sy,
      kofX: sx - 3, kofY: sy + 2,
      bob, paraX: bx + 7, paraY: by - 14,
      signX: cx + 22, signY: G - 18,
      camX: cx + 44, boxX: cx + 38, boxY: G - 29
    };
  }

  function posZee(f, t) {
    const cx = Math.round(h.W / 2), G = h.G;
    const bx = Math.round(cx - 12 + 18 * f);
    const wieg = Math.round(Math.sin(t * 2.6) * 1.4);
    const by = G - 12 + wieg;
    return { cx, G, bx, by, wieg, bootX: bx - 2, bootY: by + 11 };
  }

  function posKoe() {
    const cx = Math.round(h.W / 2), G = h.G;
    return { cx, G, bx: cx - 50, by: G - 10, koeX: cx - 14, koeY: G - 18 };
  }

  // Rotswand als grillige vlakken (dichtstbijzijnde punt per pixel), één keer berekend per schermmaat
  let rotsMaat = '', rotsLijst = [];
  function rotsVlakken(cx, G, H, W, P, treden) {
    const maat = [W, H, G].join(); if (maat === rotsMaat) return rotsLijst;
    rotsMaat = maat; rotsLijst = [];
    const TOON = ['#4d4766', '#5f5980', '#736c97', '#8a83ad', '#a29bc2'], B = 26, HO = 17;
    for (let y = P + 2; y < H; y++) {
      let begin = -1, vorige = null;
      for (let x = cx - 58; x <= W; x++) {
        let k = null;
        const top = x >= cx - 26 ? P : treden.reduce((m, q) => q.lx <= x ? Math.min(m, q.y) : m, H);
        if (x < W && y >= top + 2) {
          let a = 1e9, a2 = 1e9, toon = 0, rx = 0, ry = 0;
          const gx = Math.floor(x / B), gy = Math.floor(y / HO);
          for (let j = gy - 1; j <= gy + 1; j++) for (let i = gx - 1; i <= gx + 1; i++) {
            const q = i * 31 + j * 57, dx = (x - (i + rnd(q)) * B) * .8 + (y - (j + .5) * HO) * .35, dy = (y - (j + rnd(q + 9)) * HO) * 1.25, d = dx * dx + dy * dy;
            if (d < a) { a2 = a; a = d; toon = rnd(q + 4); rx = dx; ry = dy; } else if (d < a2) a2 = d;
          }
          const rand = Math.sqrt(a2) - Math.sqrt(a);
          let l = 1 + Math.floor(toon * 2.4) + (rx * .7 + ry < -3.5 ? 1 : rx * .7 + ry > 4.5 ? -1 : 0);
          if (rand < .8 && toon < .5) l -= 1;
          k = TOON[Math.max(0, Math.min(4, l))];
        }
        if (k !== vorige) { if (vorige) rotsLijst.push([begin, y, x - begin, vorige]); begin = x; vorige = k; }
      }
    }
    return rotsLijst;
  }

  function posBerg(f, t) {
    const cx = Math.round(h.W / 2), G = h.G, H = h.H, P = G - 18;
    const treden = [];
    for (let k = 0; k < 7; k++) {
      const lx = k === 0 ? cx - 58 : cx - 53 + (k - 1) * 4;
      const rx = cx - 50 + k * 4;
      const y = Math.round(P + (7 - k) * (H - P) / 8);
      treden.push({ lx, rx, y });
    }

    const klimDuur = .46 / 7;
    let bx = cx - 24, by = P - 16;
    if (f < .46) {
      const i = Math.min(6, Math.floor(f / klimDuur));
      const u = (f - i * klimDuur) / klimDuur;
      const vanX = treden[i].lx + 1, vanY = treden[i].y - 16;
      const naarX = i < 6 ? treden[i + 1].lx + 1 : cx - 24;
      const naarY = (i < 6 ? treden[i + 1].y : P) - 16;
      if (u < .12) {
        bx = vanX; by = vanY;
      } else if (u < .28) {
        bx = vanX; by = vanY + 1;
      } else {
        const p = (u - .28) / .72;
        bx = Math.round(vanX + (naarX - vanX) * p);
        by = Math.round(vanY + (naarY - vanY) * p - Math.sin(p * Math.PI) * 5);
      }
    } else if (f < .78) {
      const bob = Math.floor(t * 5) % 2;
      by = P - 16 - bob;
    }

    return {
      cx, G, H, P, treden, klimDuur,
      bx, by, stap: 0,
      hijgt: f >= .46 && f < .78,
      staart: f >= .80
    };
  }

  function posDeur(f, t) {
    const cx = Math.round(h.W / 2), G = h.G;
    const loopt = f < .33;
    let bx = loopt ? Math.round(cx - 48 + 44 * (f / .33)) : cx - 4;
    let klopt = false;
    for (const k of [9 / 24, 10 / 24, 11 / 24]) {
      if (f >= k && f < k + .02) klopt = true;
    }
    if (klopt) bx += 2;
    // Stapje achteruit als de deur opengaat, tot waar hij in de finale staat
    bx -= Math.round(10 * klem((f - .79) / .05, 0, 1));
    return { cx, G, bx, by: G - 11, loopt, stap: stapVan(loopt, t), klopt };
  }

  function posSamen(f, t) {
    const cx = Math.round(h.W / 2), G = h.G;
    const knuffel = f >= .46;
    const wieg = knuffel ? Math.round(Math.sin(t * 2.5)) : 0;
    const hop = f >= .2 && f < .36 ? Math.round(Math.abs(Math.sin(t * 6)) * 4) : 0;
    const bx = cx - 14 + wieg;
    let meidX = cx + 6;
    if (f >= .36 && f < .46) {
      const u = (f - .36) / .10;
      meidX = Math.round(cx + 6 - 8 * u);
    } else if (f >= .46) {
      meidX = cx - 2 + wieg;
    }
    return { cx, G, bx, by: G - 11, kx: cx - 5, ky: G + 8, meidX, meidY: G - 15 - hop, wieg };
  }

  function posKus(f) {
    const cx = Math.round(h.W / 2), H = h.H, G = h.G;
    const waterY = Math.min(H - 14, G + 6);
    const wyBase = waterY - 38;
    let wy = wyBase;
    if (f < .04) wy = waterY + 6;
    else if (f < .20) {
      const u = (f - .04) / .16;
      const op = Math.sin(u * Math.PI * .72) / Math.sin(Math.PI * .72);
      wy = Math.round(waterY + 6 - (waterY + 6 - wyBase) * op);
    } else if (f >= .30 && f < .36) {
      const u = Math.min(1, (f - .30) / .03);
      wy = wyBase + Math.round(u * 2);
    }
    return { cx, H, G, waterY, wyBase, wx: cx - 30, wy };
  }

  function posHeli(f, t) {
    const cx = Math.round(h.W / 2), G = h.G;
    const hyStart = Math.min(65, G - 26);
    const hxStart = cx - 63, hxLand = cx - 58, hyLand = G - 15;
    let hx = hxStart, hy = hyStart;
    if (f < .16) {
      hy = hyStart + Math.round(Math.sin(t * 3.5));
    } else if (f < .42) {
      const u = (f - .16) / .26;
      const e = 1 - Math.pow(1 - u, 3);
      hx = Math.round(hxStart + (hxLand - hxStart) * e + Math.sin(u * Math.PI) * 14);
      hy = Math.round(hyStart + (hyLand - hyStart) * e);
    } else {
      hx = hxLand;
      hy = hyLand;
    }
    let manX = cx - 26, stap = 0;
    if (f >= .46 && f < .62) {
      const u = (f - .46) / .16;
      manX = Math.round(cx - 26 + 20 * u);
      stap = stapVan(true, t);
    } else if (f >= .62) {
      manX = cx - 6;
    }
    let meidX = cx + 5, meidStap = 0;
    if (f >= .58 && f < .62) {
      const u = (f - .58) / .04;
      meidX = Math.round(cx + 5 - 2 * u);
      meidStap = stapVan(true, t);
    } else if (f >= .62) {
      meidX = cx + 3;
    }
    return { cx, G, hx, hy, manX, manY: G - 16, stap, meidX, meidY: G - 15, meidStap };
  }

  /* ---------- Gedeeld huisje voor rs_deur en rs_samen ---------- */

  function huisjeVoor(t, { open = false, deurLicht = false, slinger = false, raam = 1, feest = false, wip = 0 } = {}) {
    const W = h.W, G = h.G, cx = Math.round(W / 2);
    heuvels(G - 9, 6, .03, '#4f6d5c');
    heuvels(G - 3, 4, .05, '#3b5848', 2);
    grond('#589c4c', '#3d7838', '#2a5828');

    // Stenen pad van links naar de voordeur
    const padY = G + 3;
    r(0, padY, cx + 34, 11, '#4b554b');
    for (let i = 0, sx = 2; sx < cx + 30; i++) {
      const sw = 6 + (i % 3) * 2, sy = padY + 1 + (i % 2) * 4;
      r(sx, sy, sw, 4, '#8e94a4');
      r(sx, sy, sw, 1, '#b4bac9');
      r(sx, sy + 3, sw, 1, '#696f7d');
      sx += sw + 2;
    }

    // Boom links en extra aankleding op brede schermen
    boom(W * .09, G + 4, breed() ? 14 : 9, ['#1e5232', '#2f7544', '#509e5a']);
    if (breed()) {
      boom(W * .21, G + 1, 9, ['#1e5232', '#2f7544', '#509e5a']);
      // Tuinhekje rechts naast het huisje
      const fx = cx + 60;
      r(fx, G + 1, 40, 1, '#7a4a28');
      r(fx, G - 4, 40, 1, '#9c6238');
      for (let x = fx + 2; x < fx + 38; x += 6) {
        r(x, G - 7, 2, 11, '#9c6238');
        r(x, G - 7, 1, 11, '#bd804e');
      }
    }

    // Gezellig huisje rechts (muur cx + 5 .. cx + 59)
    const hx = cx + 5, hw = 54, doorBottom = G + 5, wallTop = G - 31;
    r(hx, wallTop, hw, doorBottom - wallTop, '#e6c89c');
    r(hx + hw - 5, wallTop, 5, doorBottom - wallTop, '#cfa878');
    // Houten plint en sierbalken
    r(hx, doorBottom - 4, hw, 4, '#7a482c');
    r(hx, wallTop, hw, 2, '#6b4226');
    // Schoorsteen en pannendak
    r(cx + 42, wallTop - 21, 6, 12, '#8a4a3a');
    r(cx + 41, wallTop - 22, 8, 2, '#6b362a');
    for (let i = 0; i < 3; i++) {
      const rf = (t * .35 + i / 3) % 1;
      disk(cx + 45 + Math.round(Math.sin(rf * 5 + i) * 2 + rf * 4), wallTop - 25 - Math.round(rf * 14), 1 + (rf > .4 ? 1 : 0), `rgba(220,225,240,${(.55 * (1 - rf)).toFixed(2)})`);
    }
    for (let j = 0; j < 16; j++) {
      const rw = hw + 6 - j * 2;
      if (rw <= 0) break;
      r(hx - 3 + j, wallTop - 1 - j, rw, 1, j % 3 === 0 ? '#b54d3a' : '#943b2c');
    }

    // Deur op cx + 14 .. cx + 30 (16x26)
    const dx = cx + 14, doorTop = doorBottom - 26;
    r(dx - 1, doorTop - 1, 18, 27, '#5a321c');
    // Deurmat
    r(dx + 1, doorBottom + 1, 14, 3, '#a86b3e');
    r(dx + 2, doorBottom + 2, 12, 1, '#c98855');

    if (open) {
      // Warm licht valt uit de open deur over het pad
      gloed(() => {
        r(dx, doorTop, 16, 26, '#ffd26b');
        r(dx + 2, doorTop + 2, 12, 24, '#ffe89c');
        // Open deurblad naar binnen geklapt
        r(dx + 12, doorTop, 4, 26, '#7c4424');
        r(dx + 12, doorTop, 1, 26, '#5a321c');
        for (let j = 0; j < 12; j++) {
          r(dx - Math.round(j * 1.4), doorBottom + j, 16 + Math.round(j * 2.1), 1, `rgba(255,226,130,${(.38 * (1 - j / 14)).toFixed(2)})`);
        }
      });
    } else {
      r(dx, doorTop, 16, 26, '#7c4424');
      r(dx, doorTop, 16, 1, '#9c5c36');
      for (const px of [dx + 4, dx + 8, dx + 12]) r(px, doorTop + 1, 1, 25, '#633318');
      // Deurklink
      r(dx + 13, doorTop + 14, 2, 2, '#ffd23f');
      // Deurraampje
      r(dx + 4, doorTop + 4, 8, 7, '#4a2818');
      if (deurLicht) {
        gloed(
          [dx + 5, doorTop + 5, 6, 5, '#ffe690'],
          [dx, doorBottom - 1, 16, 1, '#ffe690'],
          [dx + 1, doorBottom, 14, 1, 'rgba(255,230,144,.45)']
        );
      } else {
        r(dx + 5, doorTop + 5, 6, 5, '#242a44');
      }
    }

    // Gloeiende lantaarn links naast de deur
    const lx = dx - 5, ly = doorTop + 7;
    r(lx, ly - 1, 4, 1, '#2d2838');
    r(lx + 3, ly, 2, 1, '#2d2838');
    r(lx, ly, 4, 5, '#2d2838');
    gloed([lx + 1, ly + 1, 2, 3, '#ffe9a0'], () => disk(lx + 2, ly + 2, 5, 'rgba(255,220,120,.2)'));

    // Groot raam met de walvis erachter; raam = 0: gordijnen dicht met zijn schaduw erop, 1: open
    const rx = cx + 35, ry = doorTop + 2, rb = 21, rh = 17, gord = Math.round(11 - 8 * raam);
    r(rx - 1, ry - 1, rb + 2, rh + 2, '#5a321c');
    gloed(() => h.zoom(rx, ry, rb, rh, rx, ry, 1, () => {
      r(rx, ry, rb, rh, '#fff3b8'); r(rx, ry + rh - 3, rb, 3, '#ffe288');
      const wy = ry + (feest ? 6 : 3) - wip;
      if (raam > 0) {
        walvis(rx + 1, wy, t, { hoed: feest });
        if (!feest) { // tas thee
          r(rx + 14, ry + 12, 4, 4, '#fff'); r(rx + 18, ry + 13, 1, 2, '#fff'); r(rx + 14, ry + 12, 4, 1, '#8a4f26'); r(rx + 14, ry + 14, 4, 1, '#ff8fb5');
          const st = (t * .7) % 1; r(rx + 15 + Math.round(Math.sin(st * 6)), ry + 11 - Math.round(st * 5), 1, 1, `rgba(255,255,255,${(1 - st).toFixed(2)})`);
        }
      }
      for (let x = 0; x < gord; x++) for (const gx of [rx + x, rx + rb - 1 - x]) r(gx, ry, 1, rh, x % 3 === 2 ? '#c24a5c' : '#e0707e');
      if (raam === 0) { // schaduw van iemand met een straaltje op zijn hoofd
        const sy = ry + 6 + Math.floor(t * 1.5) % 2, k = 'rgba(70,20,50,.42)';
        [4, 6, 7, 8, 8, 8, 8, 9, 9, 8].forEach((b, q) => r(rx + 10 - b, sy + q, b * 2 + 1, 1, k));
        r(rx + 10, sy - 3, 1, 3, k); r(rx + 8, sy - 4, 2, 1, k); r(rx + 11, sy - 4, 2, 1, k);
      }
    }));
    r(rx - 2, ry - 2, rb + 4, 1, '#d99a12');
    r(rx - 1, ry + rh, rb + 2, 2, '#cfa878');

    // Bloempotten naast deur en onder het raam
    for (const [px, kl] of [[dx - 6, '#ff5f7f'], [dx + 18, '#ffe46b'], [cx + 46, '#ff8fb8']]) {
      r(px, doorBottom - 4, 5, 4, '#c9643b');
      r(px - 1, doorBottom - 5, 7, 1, '#e38156');
      r(px + 4, doorBottom - 4, 1, 4, '#964020');
      r(px + 1, doorBottom - 7, 3, 2, '#3f9f4a');
      r(px + 1, doorBottom - 8, 1, 1, kl);
      r(px + 3, doorBottom - 8, 1, 1, kl);
    }

    if (slinger) lampjes(hx + 1, wallTop + 2, hw - 2, t, 4);
  }

  /* ---------- De acht scenes ---------- */

  // 1. Drukke werkdag binnen: hij heeft het te druk en stuurt zijn beer met het koffertje
  const rs_druk = {
    stil: true,
    zonderKoppel: true,
    midden: f => {
      const p = posDruk(f, 0);
      return [Math.round((p.bx + 7 + p.hx + 6) / 2), p.G - 4];
    },
    beer(f, t) {
      const { bx, by } = posDruk(f, t);
      return { x: bx, y: by, loopt: false, hoed: 'geen' };
    },
    teken(t, f) {
      const W = h.W, H = h.H, { cx, G, hx, hy, stap, flip } = posDruk(f, t);

      // Zacht grijsgroen dagbehang met subtiel streepje
      r(0, 0, W, G, '#d8e6df');
      for (let x = 4; x < W; x += 8) r(x, 0, 1, G - 4, '#c9dbd2');
      // Plint en houten vloer
      r(0, G - 4, W, 4, '#8a5634');
      r(0, G - 4, W, 1, '#ad7249');
      r(0, G - 1, W, 1, '#5e3820');
      r(0, G, W, H - G, '#b87a46');
      for (let y = G, rij = 0; y < H; y += 6, rij++) {
        r(0, y, W, 1, '#8c572d');
        r(0, y + 1, W, 1, '#cd8f58');
        for (let x = (rij % 2) * 13 + 7; x < W; x += 26) r(x, y + 1, 1, 5, '#8c572d');
      }

      // Raam met daglucht links op de muur (bovenkant >= 50)
      const wx = cx - 50, wy = Math.max(50, G - 54), fw = 22, fh = 22;
      r(wx, wy, fw, fh, '#9c6640');
      r(wx + 1, wy + 1, fw - 2, fh - 2, '#fff4e0');
      r(wx + 2, wy + 2, fw - 4, fh - 4, '#6bc8ff');
      r(wx + 2, wy + 11, fw - 4, fh - 13, '#bdeaff');
      wolk(wx + 4, wy + 5, 10, '#ffffff');
      r(wx + 10, wy + 2, 2, fh - 4, '#fff4e0');
      r(wx + 2, wy + 10, fw - 4, 2, '#fff4e0');
      r(wx - 1, wy + fh, fw + 2, 2, '#e6d3b8');
      for (const [gx, s] of [[wx - 2, 1], [wx + fw - 3, -1]]) {
        r(gx, wy, 5, fh - 1, '#688ea8');
        r(gx + (s > 0 ? 1 : 3), wy, 1, fh - 1, '#8ab2cc');
      }

      // Muurklok met snel draaiende wijzers
      const klX = cx - 12, klY = Math.max(56, G - 45);
      disk(klX, klY, 6, '#7a4421');
      disk(klX, klY, 5, '#fff8e6');
      for (const [dx, dy] of [[0, -4], [4, 0], [0, 4], [-4, 0]]) r(klX + dx, klY + dy, 1, 1, '#5e3820');
      const angM = t * 8, angU = t * 1.4;
      for (let d = 1; d <= 4; d++) r(Math.round(klX + Math.cos(angM) * d), Math.round(klY + Math.sin(angM) * d), 1, 1, '#232533');
      for (let d = 1; d <= 2; d++) r(Math.round(klX + Math.cos(angU) * d), Math.round(klY + Math.sin(angU) * d), 1, 1, '#c9403a');
      r(klX, klY, 1, 1, '#232533');

      // Kamerplant op brede schermen
      if (breed()) {
        const px = cx - 82, py = G + 8;
        r(px + 1, py - 5, 5, 5, '#c9643b');
        r(px, py - 6, 7, 2, '#e38156');
        r(px + 2, py - 11, 3, 5, '#3f9f4a');
        r(px, py - 10, 2, 3, '#58c768');
        r(px + 5, py - 10, 2, 3, '#58c768');
      }

      // Figuur ('kort') eerst tekenen zodat het bureau over zijn benen valt
      const armen = f >= .78 && Math.floor(t * 2.5) % 2 === 0 ? 'hoog' : undefined;
      figuur('kort', hx, hy, { flip, stap, armen });
      if (f >= .52 && f < .70) {
        const kx = f >= .68 ? cx - 20 : hx - 6;
        const ky = f >= .68 ? hy + 9 : hy + 8;
        koffer(kx, ky);
      }

      // Stevig houten bureau (40 breed, 13 hoog) op cx + 2 .. cx + 42
      const dx = cx + 2, dw = 40, deskBot = G + 11, deskTop = deskBot - 13;
      r(dx, deskBot, dw, 1, 'rgba(0,0,0,.2)');
      r(dx, deskTop, dw, 3, '#c9884d');
      r(dx, deskTop, dw, 1, '#df9e62');
      r(dx, deskTop + 2, dw, 1, '#9c5a2c');
      r(dx, deskTop + 3, dw, 10, '#6b3b1e');
      r(dx + 12, deskTop + 3, 16, 8, '#542d15');
      for (const lbx of [dx + 1, dx + 28]) {
        r(lbx, deskTop + 3, 11, 10, '#8c522b');
        for (const ly of [deskTop + 4, deskTop + 9]) {
          r(lbx + 1, ly, 9, 4, '#a36438');
          r(lbx + 1, ly + 3, 9, 1, '#6b3b1e');
          r(lbx + 4, ly + 1, 3, 1, '#ffd23f');
        }
      }

      // Spullen op het bureau (nooit voor zijn gezicht)
      const sy = deskTop + 1;
      // Open laptop van opzij/achteren aan de linkerkant
      const lx = dx + 2;
      r(lx, sy - 1, 9, 2, '#9aa2b8');
      r(lx, sy - 1, 9, 1, '#cfd5e6');
      r(lx, sy - 6, 2, 5, '#7d8599');
      r(lx + 1, sy - 7, 2, 5, '#b5bfd4');
      r(lx + 2, sy - 5, 1, 2, '#6bc8ff');

      // Trillende telefoon met belstreepjes
      const ring = f < .52 && (t * 1.8) % 1 < .65;
      const sx = ring ? (Math.floor(t * 24) % 2 ? 1 : -1) : 0;
      const psy = ring ? (Math.floor(t * 18) % 2 ? -1 : 0) : 0;
      const px = dx + 12 + sx, py = sy - 2 + psy;
      r(px, py, 5, 3, '#232b45');
      r(px + 1, py - 1, 3, 1, '#3d486e');
      r(px + 1, py + 1, 2, 1, '#6bc8ff');
      if (ring && Math.floor(t * 12) % 2) {
        r(px - 2, py - 1, 1, 2, '#ffe46b');
        r(px + 6, py - 1, 1, 2, '#ffe46b');
        r(px - 3, py - 2, 1, 1, '#fff');
        r(px + 7, py - 2, 1, 1, '#fff');
      }

      // Scheve papieren toren aan de rechterkant, groeit in 5 zichtbare stapjes (f 0-.5)
      const tx = dx + 29;
      for (let b = 0; b < 3; b++) {
        r(tx, sy - 1 - b, 8, 1, b % 2 ? '#dfe5f0' : '#ffffff');
      }
      const nVol = f < .50 ? Math.min(4, Math.floor(f / .10)) : 5;
      for (let i = 0; i < nVol; i++) {
        const lean = Math.floor(i / 2);
        const yy = sy - 5 - i * 2;
        r(tx + lean, yy, 8, 1, '#ffffff');
        r(tx + lean, yy + 1, 8, 1, '#c8d2e6');
      }
      if (f < .50) {
        const step = Math.min(4, Math.floor(f / .10));
        const u = (f - step * .10) / .10;
        const lean = Math.floor(step / 2);
        const targetY = sy - 5 - step * 2;
        const drop = u < .55 ? Math.round(Math.pow(1 - u / .55, 2) * 8) : u < .68 ? -1 : 0;
        const yy = Math.max(49, targetY - drop);
        r(tx + lean, yy, 8, 1, '#ffffff');
        r(tx + lean, yy + 1, 8, 1, '#c8d2e6');
      }

      // Werkactie f 0-.5: rondvliegende blaadjes, zweetdruppel, gedachtewolk
      if (f < .50) {
        for (let i = 0; i < 3; i++) {
          const p = (t * .85 + i * .34) % 1;
          if (p > .85) continue;
          const vx = Math.round(dx + 14 + i * 5 + Math.sin(p * 6 + i) * 4);
          const vy = Math.round(sy - 5 - Math.sin((p / .85) * Math.PI) * 12);
          if (vy >= 49) {
            r(vx, vy, 3, 2, '#ffffff');
            r(vx, vy + 1, 3, 1, '#c8d2e6');
          }
        }
        const zDrop = Math.floor((t * 2.4) % 3);
        const zx = hx + 12, zy = hy + 2 + zDrop;
        r(zx, zy, 1, 1, '#ffffff');
        r(zx - 1, zy + 1, 3, 2, '#6bc8ff');
        r(zx, zy + 1, 1, 1, '#ffffff');
        r(zx, zy + 3, 1, 1, '#3d6da6');

        if (f >= .30) {
          disk(cx + 22, hy - 3, 1, '#ffffff');
          if (f >= .32) disk(cx + 23, hy - 7, 2, '#ffffff');
          if (f >= .34) {
            const cTop = Math.max(49, hy - 22);
            const cX = cx + 15, cW = 17, cH = 13;
            r(cX + 2, cTop + 1, cW - 4, cH - 2, '#ffffff');
            r(cX + 4, cTop, cW - 8, cH, '#ffffff');
            r(cX, cTop + 3, cW, cH - 6, '#ffffff');
            r(cX + 3, cTop + cH - 1, cW - 6, 1, '#b8cbe0');
            hart(cX + 6, cTop + 4, '#e8294a', 1);
          }
        }
      }
    },
    voor(t, f) {
      const { cx, G, bx, by, hop } = posDruk(f, t);
      if (f >= .70 && f < .78) {
        const u = (f - .70) / .08;
        const kx = Math.round(cx - 20 + ((bx + 11) - (cx - 20)) * u);
        const ky = Math.round((G - 6) + ((by + 7) - (G - 6)) * u - Math.sin(u * Math.PI) * 3);
        koffer(kx, ky);
      } else if (f >= .78) {
        draagKoffer(bx, by, hop > 0 ? 1 : 0);
        const u = (f - .78) / .22;
        const hx = Math.round(cx - 18 + Math.sin(t * 3));
        const hy = Math.max(49, Math.round(G - 16 - u * 18));
        hart(hx, hy, '#ff4d6d', 1);
      }
    }
  };

  // 2. Gezellig beerkamertje: een veel te dikke kus in het koffertje stampen
  const rs_koffer = {
    stil: true,
    zonderKoppel: true,
    midden: f => { const p = posKoffer(f, 0); return [p.bx + 7, p.by + 8]; },
    beer(f) {
      const { bx, by } = posKoffer(f, 0);
      return { x: bx, y: by, loopt: false, hoed: 'geen' };
    },
    teken(t, f) {
      const W = h.W, H = h.H, { cx, G, kx, ky, tril, kusW, kusH, kusBottom } = posKoffer(f, t);
      // Warm ochtendbehang met subtiel streepje
      r(0, 0, W, G, '#f2dec4');
      for (let x = 4; x < W; x += 8) r(x, 0, 1, G - 4, '#ead0b0');
      // Plint en houten vloer
      r(0, G - 4, W, 4, '#8a5634');
      r(0, G - 4, W, 1, '#ad7249');
      r(0, G - 1, W, 1, '#5e3820');
      r(0, G, W, H - G, '#b87a46');
      for (let y = G, rij = 0; y < H; y += 6, rij++) {
        r(0, y, W, 1, '#8c572d');
        r(0, y + 1, W, 1, '#cd8f58');
        for (let x = (rij % 2) * 13 + 7; x < W; x += 26) r(x, y + 1, 1, 5, '#8c572d');
      }

      // Raam met ochtendzon rechts op de muur
      const wx = cx + 26, wy = Math.max(50, G - 54), fw = 24, fh = 24;
      r(wx, wy, fw, fh, '#9c6640');
      r(wx + 1, wy + 1, fw - 2, fh - 2, '#fff4e0');
      r(wx + 2, wy + 2, fw - 4, fh - 4, '#6bc8ff');
      r(wx + 2, wy + 12, fw - 4, fh - 14, '#bdeaff');
      disk(wx + 17, wy + 6, 3, '#ffe46b');
      r(wx + 16, wy + 5, 2, 2, '#fff6b8');
      r(wx + 11, wy + 2, 2, fh - 4, '#fff4e0');
      r(wx + 2, wy + 11, fw - 4, 2, '#fff4e0');
      r(wx - 1, wy + fh, fw + 2, 2, '#e6d3b8');
      for (const [gx, s] of [[wx - 2, 1], [wx + fw - 3, -1]]) {
        r(gx, wy, 5, fh - 1, '#d8785a');
        r(gx + (s > 0 ? 1 : 3), wy, 1, fh - 1, '#f09578');
      }

      // Schilderijtje met hart aan de muur
      const fx = cx - 9, fy = Math.max(52, G - 48);
      r(fx, fy, 14, 11, '#8a5430');
      r(fx, fy, 14, 1, '#b57444');
      r(fx + 2, fy + 2, 10, 7, '#f7eedc');
      hart(fx + 4, fy + 3, '#e0304a');

      // Vloerkleed onder beer en koffertje
      const rx = cx - 22, ry = G + 3;
      r(rx, ry, 48, 10, '#c95d4c');
      r(rx + 2, ry + 1, 44, 8, '#e8956b');
      r(rx + 5, ry + 3, 38, 4, '#f5d0a9');
      for (let j = 1; j < 10; j += 2) {
        r(rx - 1, ry + j, 1, 1, '#fff2d8');
        r(rx + 48, ry + j, 1, 1, '#fff2d8');
      }

      // Klein bedje links met lappendeken
      const bedX = cx - 54, bedY = G - 4;
      r(bedX, bedY - 10, 3, 18, '#7a4421');
      r(bedX + 27, bedY - 4, 3, 12, '#7a4421');
      r(bedX + 2, bedY + 2, 26, 4, '#9c5a2c');
      r(bedX + 3, bedY - 3, 24, 5, '#fff5e4');
      r(bedX + 3, bedY - 5, 7, 3, '#ffffff');
      const lap = ['#e05a6d', '#ffd23f', '#58b87a', '#6bc8ff'];
      for (let i = 0; i < 4; i++) {
        r(bedX + 10 + (i % 2) * 9, bedY - 3 + Math.floor(i / 2) * 3, 9, 3, lap[i]);
      }

      // Extra kamerplant op brede schermen
      if (breed()) {
        const px = cx - 82, py = G + 8;
        r(px + 1, py - 5, 5, 5, '#c9643b');
        r(px, py - 6, 7, 2, '#e38156');
        r(px + 2, py - 11, 3, 5, '#3f9f4a');
        r(px, py - 10, 2, 3, '#58c768');
        r(px + 5, py - 10, 2, 3, '#58c768');
      }

      // Open koffertje met zachte kus erop, daarna dichtgeklapt en uitpuilend
      if (f < .82) {
        kofferOpen(kx, ky);
        if (f >= .1) {
          const hx = Math.round(kx + 5.5 - kusW / 2);
          const hy = kusBottom - kusH;
          dikkeKus(hx, hy, kusW, kusH);
          // Klein fonkeltje naast de kus voor de eerste sprong
          if (f < .45 && Math.sin(t * 9) > 0) {
            r(hx + kusW + 1, hy + 1, 1, 3, '#fffbe0');
            r(hx + kusW, hy + 2, 3, 1, '#fffbe0');
          }
          // Voorbakje van het open koffertje voor de onderkant langs als de kus erin zakt
          if (f >= .42) {
            r(kx, ky + 6, 11, 4, '#b5443a');
            r(kx, ky + 6, 1, 4, '#8c3129');
            r(kx + 10, ky + 6, 1, 4, '#7a2821');
            r(kx, ky + 9, 11, 1, '#7a2821');
            r(kx + 4, ky + 6, 1, 1, '#ff8fb8');
            r(kx + 6, ky + 6, 1, 1, '#ff8fb8');
            r(kx + 4, ky + 7, 3, 1, '#ff8fb8');
            r(kx + 5, ky + 8, 1, 1, '#ff5f96');
          }
        }
      } else {
        kofferBol(kx + tril, ky);
      }
    },
    voor(t, f) {
      const { kx, ky } = posKoffer(f, t);
      // Kleine schokstreepjes bij de drie landingen (.64, .73, .82)
      for (const l of [.64, .73, .82]) {
        if (f >= l && f < l + .035) {
          r(kx - 7, ky + 2, 2, 1, '#ffe46b');
          r(kx - 6, ky, 1, 1, '#ffffff');
          r(kx + 16, ky + 2, 2, 1, '#ffe46b');
          r(kx + 16, ky, 1, 1, '#ffffff');
        }
      }
    }
  };

  // 3. Regenachtige dag: beer zonder paraplu herinnert zich dat die nog thuis ligt
  const rs_nat = {
    stil: true,
    zonderKoppel: true,
    dag: ['#5d6f8c', '#a9b8c8'],
    midden: f => { const p = posNat(f, 0); return [p.bx + 7, p.by + 8]; },
    beer(f, t) {
      const { bx, by, loopt } = posNat(f, t);
      return { x: bx, y: by, loopt, hoed: 'geen' };
    },
    teken(t, f) {
      const { G, bx } = posNat(f, t);
      regenAchtergrond(t);

      // Groeiende plas rond zijn voeten vanaf f .54
      if (f >= .54) {
        const uP = klem((f - .54) / .46, 0, 1);
        const pw = Math.round(8 + 16 * uP);
        const px = bx + 7 - Math.round(pw / 2);
        r(px + 1, G + 9, pw - 2, 1, '#5b7fa8');
        r(px, G + 10, pw, 2, '#5b7fa8');
        r(px + 2, G + 10, Math.max(2, pw - 4), 1, '#92b4db');
        const rp = (t * 2.6) % 1;
        if (rp < .7) {
          const rw = Math.round(rp * (pw * .38));
          r(bx + 7 - rw, G + 10, 1, 1, '#d8ecff');
          r(bx + 7 + rw, G + 10, 1, 1, '#d8ecff');
        }
      }
    },
    voor(t, f) {
      const W = h.W, H = h.H, { cx, G, bx, by, stap } = posNat(f, t);

      // Gedragen koffertje in de rechterpoot
      draagKoffer(bx, by, stap);

      // Schuine regen over de volle breedte (vanaf f .54 zwaarder); spetters op hoofd en oren
      const zwaar = f >= .54;
      const aantal = zwaar ? 165 : 100;
      const snel = zwaar ? 2.1 : 1.65;
      for (let i = 0; i < aantal; i++) {
        const p = (rnd(i + 50) + t * (snel + rnd(i) * .7)) % 1;
        const ry = Math.round(-6 + p * (H + 8));
        const rx = Math.round(((rnd(i * 3 + 11) * (W + 40) - p * 36) % W + W) % W);
        if (rx >= bx && rx <= bx + 13 && ry >= by - 1 && ry <= by + 3) {
          r(rx - 1, by - 1, 1, 1, '#d8ecff');
          r(rx + 1, by - 2, 1, 1, '#ffffff');
          continue;
        }
        r(rx, ry, 1, zwaar ? 3 : 2, 'rgba(205,225,245,.72)');
        r(rx - 1, ry + (zwaar ? 3 : 2), 1, 1, 'rgba(205,225,245,.45)');
      }

      // Vanaf f .54 druipt zijn vacht (blauwe druppels van oren en kin)
      if (zwaar) {
        for (const [idx, dx, dy0, len] of [[0, bx, 3, 6], [1, bx + 13, 3, 6], [2, bx + 6, 9, 5]]) {
          const dp = (t * 2.4 + idx * .37) % 1;
          const dy = Math.round(by + dy0 + dp * len);
          r(dx, dy, 1, 2, '#6bc8ff');
          r(dx, dy, 1, 1, '#ffffff');
        }
      }

      // Nieswolkje bij f .8
      if (f >= .80 && f < .89) {
        const u = (f - .80) / .09;
        const px = Math.round(bx + 12 + u * 5);
        const py = Math.round(by + 6 - u * 2);
        const a = u < .65 ? .95 : Math.max(0, .95 * (1 - (u - .65) / .35));
        r(px, py, 3, 2, `rgba(255,255,255,${a.toFixed(2)})`);
        r(px + 1, py - 1, 2, 1, `rgba(235,245,255,${a.toFixed(2)})`);
        r(px + 3, py + 1, 1, 1, `rgba(255,255,255,${(a * .7).toFixed(2)})`);
      }

      // f .42-.52: uitroepteken boven zijn hoofd
      if (f >= .42 && f <= .52) {
        const ex = bx + 6, ey = Math.max(50, by - 13);
        r(ex - 1, ey, 4, 7, '#1e2438');
        r(ex - 1, ey + 8, 4, 3, '#1e2438');
        r(ex, ey + 1, 2, 5, '#ffe46b');
        r(ex, ey + 1, 2, 1, '#ffffff');
        r(ex, ey + 9, 2, 1, '#ffe46b');
      }

      // f .54-.95+: grote gedachtewolk rechtsboven met zijn droge knusse kamer en paraplu
      if (f >= .54) {
        const baseBy = G - 6;
        // Twee kleine wolkjes van zijn hoofd naar de gedachtewolk
        disk(bx + 15, baseBy - 1, 2, '#2a416b');
        disk(bx + 15, baseBy - 1, 1, '#fdf6e3');
        if (f >= .56) {
          disk(bx + 19, baseBy - 6, 3, '#2a416b');
          disk(bx + 19, baseBy - 6, 2, '#fdf6e3');
        }
        if (f >= .58) {
          const cw = 56, ch = Math.min(44, Math.max(32, G - 52));
          const uOpen = klem((f - .58) / .05, 0, 1);
          const uBounce = f >= .63 && f < .69 ? Math.sin(((f - .63) / .06) * Math.PI) : 0;
          const dw = Math.round(cw * (.45 + .55 * uOpen));
          const dh = Math.round(ch * (.45 + .55 * uOpen));
          const wx = cx - 2 + Math.round((cw - dw) / 2);
          const targetY = Math.max(50, Math.min(G - ch - 2, baseBy - ch + 2));
          const wy = Math.max(50, targetY + Math.round((ch - dh) / 2) - Math.round(uBounce * 3));

          // Licht crèmekleurige wolk met dunne donkerblauwe rand
          r(wx + 2, wy + 1, dw - 4, dh - 2, '#2a416b');
          r(wx + 5, wy, dw - 10, dh, '#2a416b');
          r(wx, wy + 4, dw, dh - 8, '#2a416b');
          r(wx + 3, wy + 2, dw - 6, dh - 4, '#fdf6e3');
          r(wx + 6, wy + 1, dw - 12, dh - 2, '#fdf6e3');
          r(wx + 1, wy + 5, dw - 2, dh - 10, '#fdf6e3');

          // Binnenkamer (zodra wolk bijna open is)
          if (uOpen > .85) {
            const ix = wx + 4, iy = wy + 4, iw = dw - 8, ih = dh - 8;
            const cr = (x, y, w, hh, kl) => {
              const x0 = Math.max(ix, Math.round(x)), y0 = Math.max(iy, Math.round(y));
              const x1 = Math.min(ix + iw, Math.round(x) + w), y1 = Math.min(iy + ih, Math.round(y) + hh);
              if (x1 > x0 && y1 > y0) r(x0, y0, x1 - x0, y1 - y0, kl);
            };
            const floorY = iy + ih - 9;

            // Warm behang met subtiel streepje
            cr(ix, iy, iw, floorY - iy, '#f2d6b3');
            for (let x = ix + 3; x < ix + iw; x += 6) cr(x, iy, 1, floorY - iy - 2, '#e8c79e');
            // Plint en houten vloer
            cr(ix, floorY - 2, iw, 2, '#8a5634');
            cr(ix, floorY - 2, iw, 1, '#ad7249');
            cr(ix, floorY, iw, ih - (floorY - iy), '#b87a46');
            cr(ix, floorY, iw, 1, '#8c572d');
            cr(ix, floorY + 1, iw, 1, '#cd8f58');
            cr(ix, floorY + 5, iw, 1, '#8c572d');
            cr(ix, floorY + 6, iw, 1, '#cd8f58');

            // Piepklein knus lampje rechts
            const lx = ix + iw - 5, ly = iy + 10;
            disk(lx + 2, ly + 2, 5, 'rgba(255,224,130,.28)');
            cr(lx + 1, ly + 4, 2, floorY - (ly + 4), '#7a4421');
            cr(lx, floorY - 1, 4, 1, '#5e3418');
            cr(lx, ly, 4, 4, '#ffd25a');
            cr(lx + 1, ly + 1, 2, 2, '#fff5c0');

            // Dezelfde open paraplu als bij de slak, kurkdroog op de vloer
            const ux = ix + Math.round(iw / 2) - 3, uy = floorY - 20;
            paraplu(ux, uy, { lengte: 10 });

            // Twee fonkeltjes rond de droge paraplu
            if (Math.sin(t * 6) > -.3) {
              cr(ux - 13, uy + 13, 1, 3, '#fffbe0');
              cr(ux - 14, uy + 14, 3, 1, '#fffbe0');
            }
            if (Math.cos(t * 6) > -.3) {
              cr(ux + 11, uy + 15, 1, 3, '#fffbe0');
              cr(ux + 10, uy + 16, 3, 1, '#fffbe0');
            }
          }
        }
      }
    }
  };

  // 4. Regenachtige dag: beer rijdt mee op de reuzenslak met paraplu en wordt geflitst
  const BEER_RIJEN = [
    '.ooo......ooo.',
    'obbboooooobbbo',
    'obllbbbbbbllbo',
    '.obbbbbbbbbbo.',
    'obbbbkbbbbkbbo',
    'obbbbkbbbbkbbo',
    'obbbbblkklbbbo',
    'obbpbllllllbpo',
    'obbbbllllllbbo',
    '.obbbbbbbbbbo.',
    '..oobbbbbboo..',
    '.obbblllbbbbo.',
    '.obbblllbbbbo.',
    '.obbbbbbbbbbo.',
    '.obbo....obbo.',
    '.oooo....oooo.'
  ];
  const BEER_PAL = { o: '#4f2d16', b: '#b0703c', l: '#e6b981', k: '#22120a', p: '#f08a8a' };

  // Slakkenkop en nek op schaal 2 voor de kleurenfoto (13x23 -> 26x46)

  const rs_regen = {
    stil: true,
    zonderKoppel: true,
    dag: ['#5d6f8c', '#a9b8c8'],
    midden: f => [posRegen(f, 0).bx + 7, h.G - 2],
    beer(f, t) {
      const { bx, by } = posRegen(f, t);
      return { x: bx, y: by, loopt: false, hoed: 'geen' };
    },
    teken(t, f) {
      const { G, sx, sy, kofX, kofY, paraX, paraY, signX, signY, camX, boxX, boxY } = posRegen(f, t);
      regenAchtergrond(t);

      // Rond verkeersbord "30" op cx + 22 (15 px breed, witte schijf, dikke rode rand)
      r(signX - 1, signY + 7, 2, G + 5 - (signY + 7), '#7d8599');
      r(signX - 1, signY + 7, 1, G + 5 - (signY + 7), '#a4adc2');
      r(signX - 2, G + 5, 4, 1, '#505666');
      disk(signX, signY, 7, '#d8232f');
      disk(signX, signY, 5, '#ffffff');
      const DRIE = ['###', '..#', '###', '..#', '###'];
      const NUL = ['###', '#.#', '#.#', '#.#', '###'];
      [DRIE, NUL].forEach((cijf, idx) => {
        cijf.forEach((rij, j) => {
          for (let i = 0; i < 3; i++) if (rij[i] === '#') r(signX - 3 + idx * 4 + i, signY - 2 + j, 1, 1, '#161b2e');
        });
      });

      // Flitspaal op cx + 44 (13x16 grijze kast op paal, donkere lens, rood lampje, geel-zwarte streep)
      r(camX - 1, boxY + 16, 3, G + 5 - (boxY + 16), '#687085');
      r(camX - 1, boxY + 16, 1, G + 5 - (boxY + 16), '#9aa2b8');
      r(camX - 3, G + 5, 7, 1, '#454b5c');
      r(boxX - 1, boxY + 1, 1, 2, '#555c70');
      r(boxX, boxY, 13, 16, '#8c95ab');
      r(boxX, boxY, 13, 1, '#b5bfd4');
      r(boxX, boxY, 1, 16, '#a6aec2');
      r(boxX + 12, boxY, 1, 16, '#555c70');
      r(boxX, boxY + 15, 13, 1, '#454b5c');
      // Donkere lens (5x5) met blauwe glinstering
      r(boxX + 2, boxY + 2, 5, 5, '#161b2e');
      r(boxX + 3, boxY + 3, 3, 3, '#232b45');
      r(boxX + 4, boxY + 3, 2, 1, '#6bc8ff');
      r(boxX + 5, boxY + 3, 1, 1, '#ffffff');
      r(boxX + 3, boxY + 5, 1, 1, '#3d6da6');
      // Rood waarschuwingslampje (knippert twee keer tussen f .44 en .51)
      const lampAan = (f >= .44 && f < .465) || (f >= .48 && f < .505);
      if (lampAan) {
        r(boxX + 7, boxY + 2, 5, 5, 'rgba(255,60,80,.45)');
        r(boxX + 8, boxY + 3, 3, 3, '#ff384c');
        r(boxX + 9, boxY + 4, 1, 1, '#fffbe0');
      } else {
        r(boxX + 8, boxY + 3, 3, 3, '#5c1820');
        r(boxX + 9, boxY + 4, 1, 1, '#942b34');
      }
      // Geel-zwarte waarschuwingsstreep
      for (let j = 0; j < 3; j++) {
        for (let i = 1; i < 12; i++) {
          r(boxX + i, boxY + 11 + j, 1, 1, ((i + j) % 4) < 2 ? '#ffd23f' : '#1b1d28');
        }
      }

      // Glanzend slijmspoor achter de slak vanaf het begin
      const spoorEnd = sx + 2;
      if (spoorEnd > 0) {
        r(0, G + 10, spoorEnd, 1, 'rgba(205,236,255,.65)');
        for (let x = 2; x < spoorEnd; x += 5) r(x, G + 10, 2, 1, '#ffffff');
      }

      // Grote vriendelijke slak + koffertje achterop + paraplusteel achter de beer
      reuzenslak(sx, sy);
      koffer(kofX, kofY);
      paraplu(paraX, paraY, { lengte: 22, kap: false });
      r(paraX - 2, sy + 2, 4, 1, '#5c2218');
    },
    voor(t, f) {
      const W = h.W, H = h.H, { cx, G, paraX, paraY, boxX, boxY } = posRegen(f, t);

      // Echte rood-witte paraplukoepel boven beer en slak
      paraplu(paraX, paraY, { lengte: 22, stok: false });

      // Piepklein lieveheersbeestje haalt hen in tussen f .1 en .45
      if (f >= .1 && f <= .45) {
        const u = (f - .1) / .35;
        const lx = Math.round(cx - 58 + 114 * u);
        const ly = G + 11;
        const poot = Math.floor(t * 10) % 2;
        r(lx, ly + 1, 4, 2, '#e8294a');
        r(lx + 1, ly, 2, 1, '#e8294a');
        r(lx + 4, ly + 1, 1, 2, '#161b2e');
        r(lx + 1, ly + 1, 1, 1, '#161b2e');
        r(lx + 2, ly + 2, 1, 1, '#161b2e');
        r(lx + poot, ly + 3, 1, 1, '#161b2e');
        r(lx + 2 + poot, ly + 3, 1, 1, '#161b2e');
      }

      // Schuine regen over de volle breedte, behalve onder de paraplu (spetters op koepel)
      const kapL = paraX - 16, kapR = paraX + 15;
      for (let i = 0; i < 115; i++) {
        const p = (rnd(i + 50) + t * (1.7 + rnd(i) * .7)) % 1;
        const ry = Math.round(-6 + p * (H + 8));
        const rx = Math.round(((rnd(i * 3 + 11) * (W + 40) - p * 36) % W + W) % W);
        if (rx >= kapL && rx <= kapR) {
          const dakY = paraY + Math.round(9 * ((rx - paraX) / 16) ** 2);
          if (ry >= dakY - 2 && ry <= dakY + 3) {
            r(rx - 1, dakY - 1, 1, 1, '#d8ecff');
            r(rx + 1, dakY - 2, 1, 1, '#ffffff');
          }
          if (ry >= dakY) continue;
        }
        r(rx, ry, 1, 2, 'rgba(205,225,245,.68)');
        r(rx - 1, ry + 2, 1, 1, 'rgba(205,225,245,.45)');
      }

      // Vanaf net voor de flits: grote schrikogen en open mond, die staan dus ook op de foto
      if (f >= .5) {
        const { bx, by } = posRegen(f, t);
        for (const ex of [bx + 4, bx + 9]) { r(ex - 1, by + 3, 3, 4, '#fff'); r(ex, by + 4, 1, 2, '#161b2e'); }
        r(bx + 6, by + 8, 2, 2, '#22120a');
      }

      // FLITS (f .52-.56): lens vuurt witte lichtflits met stralen, daarna heel scherm wit (alpha 1 -> 0 in .05 f)
      const lensX = boxX + 4, lensY = boxY + 4;
      if (f >= .52 && f < .56) {
        const p = (f - .52) / .04;
        const straalR = Math.round(12 + 24 * p);
        disk(lensX, lensY, 4 + Math.round(p * 4), '#ffffff');
        for (let a = 0; a < 8; a++) {
          const ang = a * Math.PI / 4 + .15;
          for (let d = 4; d <= straalR; d++) {
            r(Math.round(lensX + Math.cos(ang) * d), Math.round(lensY + Math.sin(ang) * d), 2, 2, d < straalR * .6 ? '#ffffff' : 'rgba(255,255,255,.7)');
          }
        }
      }
      if (f >= .545 && f < .595) {
        const alpha = klem(1 - (f - .545) / .05, 0, 1);
        r(0, 0, W, H, `rgba(255,255,255,${alpha.toFixed(2)})`);
      }

      // FLITSFOTO (f .57-1): het beeld van het flitsmoment zelf, twee keer vergroot en bevroren
      if (f >= .57) {
        const onder = 18, frameW = 104, maxBot = Math.min(H - 2, G + 38), frameH = Math.min(112, maxBot - 54);
        const doel = maxBot - frameH, frameX = cx - 52;
        const frameY = f < .64 ? Math.round(-frameH + (doel + frameH) * ((f - .57) / .07) ** 2) : f < .69 ? doel - Math.round(Math.sin((f - .64) / .05 * Math.PI) * 5) : doel;
        r(frameX + 3, frameY + 3, frameW, frameH, 'rgba(16,20,34,.45)');
        r(frameX - 1, frameY - 1, frameW + 2, frameH + 2, '#242736');
        r(frameX, frameY, frameW, frameH, '#f7f5ee');
        const px = frameX + 5, py = frameY + 5, pw = 94, ph = frameH - 5 - onder, tF = t - (f - .515) * 7.2, m = posRegen(.515, tF);
        r(px - 1, py - 1, pw + 2, ph + 2, '#3a3e4d');
        h.zoom(px, py, pw, ph, m.sx - 11, Math.round(G + 12 - ph / 2), 2, () => {
          rs_regen.teken(tF, .515);
          sprite(BEER_RIJEN, BEER_PAL, m.bx, m.by);
          rs_regen.voor(tF, .515);
        });
        // Overbelicht door de flits, het felst aan de kant van de paal
        r(px, py, pw, ph, 'rgba(255,255,255,.12)');
        for (let i = 0; i < 14; i++) r(px + pw - 14 + i, py, 1, ph, `rgba(255,255,255,${(i * .03).toFixed(2)})`);
        h.schrijf('4 KM/U', cx, py + ph - 2, '#9e1929', 2);
      }
    }
  };

  // 4. Zonnige zee met piepklein bootje en walvis die mee wil
  const rs_zee = {
    stil: true,
    zonderKoppel: true,
    dag: ['#3a9cf0', '#c2f0ff'],
    midden: f => [posZee(f, 0).bx + 7, h.G - 4],
    beer(f, t) {
      const { bx, by } = posZee(f, t);
      return { x: bx, y: by, loopt: false, hoed: 'geen' };
    },
    teken(t, f) {
      const W = h.W, H = h.H, { cx, G, bx, by, bootY } = posZee(f, t);
      const zeeTop = G - 22;

      // Zee over volle breedte van G - 22 tot onderaan
      r(0, zeeTop, W, H - zeeTop, '#227cc4');
      r(0, zeeTop, W, 8, '#2d92dc');
      r(0, zeeTop, W, 1, '#9be3ff');

      // Rustige golven vooraan tot de onderrand
      for (let y = G + 12, j = 0; y < H; y += 5, j++) for (let i = 0; i < W / 17; i++) r(((i * 17 + rnd(i + j * 31) * 12 + t * (3 + j)) % (W + 10)) - 8, y, 6 + j, 1, (i + j) % 3 ? '#3a96da' : '#6cc0f0');

      // Klein eilandje met palm ver weg aan de horizon (links)
      const ex = cx - 44;
      r(ex - 5, zeeTop - 2, 11, 2, '#f2d28b');
      r(ex - 3, zeeTop - 3, 7, 1, '#ffe4a8');
      for (let j = 0; j < 6; j++) r(ex + Math.floor(j / 3), zeeTop - 3 - j, 1, 1, '#7a4f28');
      r(ex - 2, zeeTop - 9, 3, 1, '#3fa85a');
      r(ex + 2, zeeTop - 9, 3, 1, '#3fa85a');
      r(ex - 1, zeeTop - 10, 4, 1, '#58c768');

      // Meerdere golfrijen op verschillende snelheden en schitteringen
      for (let rij = 0; rij < 6; rij++) {
        const y = zeeTop + 3 + rij * 5;
        if (y >= H) break;
        const v = (rij % 2 ? 1 : -1) * (3 + rij * 1.3);
        for (let i = 0; i < W / 12; i++) {
          const x = Math.round(((i * 13 + rnd(rij * 30 + i) * 7 + t * v) % W + W) % W);
          r(x, y, 4 + (i % 3), 1, rij < 2 ? '#8fdcff' : '#52b2ee');
          if ((i + Math.floor(t * 3 + rij)) % 5 === 0) r(x + 1, y, 1, 1, '#fff');
        }
      }

      // Meeuwen in de lucht (onder y = 48 waar mogelijk)
      for (let i = 0; i < 3; i++) {
        const mx = Math.round(((cx - 50 + i * 38 + t * (4 + i)) % (W + 30) + W + 30) % (W + 30) - 15);
        const my = Math.max(49, zeeTop - 14 - i * 4) + (Math.floor(t * 4 + i) % 2);
        r(mx, my, 1, 1, '#fff');
        r(mx - 1, my - 1, 1, 1, '#fff');
        r(mx + 1, my - 1, 1, 1, '#fff');
      }

      // Mast en opgelapt zeil met hartje (achter de beer, in sync met de boot)
      const mastX = bx + 2, mastTop = Math.max(49, by - 14);
      r(mastX, mastTop, 1, bootY - mastTop, '#6b4226');
      for (let j = 0; j < 13; j++) {
        const zw = 3 + Math.min(9, Math.round(j * .85));
        r(mastX + 1, mastTop + 1 + j, zw, 1, '#fff4de');
        r(mastX + zw, mastTop + 1 + j, 1, 1, '#dfd0b4');
      }
      r(mastX + 2, mastTop + 8, 3, 3, '#d9b88c');
      r(mastX + 2, mastTop + 8, 1, 1, '#8a5a34');
      hart(mastX + 4, mastTop + 3, '#e0304a', 1);
    },
    voor(t, f) {
      const W = h.W, { G, bx, bootX, bootY } = posZee(f, t);

      // Koffertje op de boeg in balans (rechts van de beer, gezicht blijft vrij)
      koffer(bx + 14, bootY - 9);

      // Piepkleine houten bootromp (~22 px breed, bedekt berenbenen)
      r(bootX, bootY, 22, 1, '#c9884d');
      r(bootX, bootY + 1, 23, 1, '#9c5a2c');
      r(bootX + 1, bootY + 2, 21, 1, '#9c5a2c');
      r(bootX + 2, bootY + 3, 19, 1, '#78401c');
      r(bootX + 3, bootY + 4, 16, 1, '#5e3014');
      r(bootX + 4, bootY + 5, 13, 1, '#ffffff');

      const waterY = G + 2;

      // Eerste optreden rechts van de boot (minstens 6 px ruimte naast koffer): f .16 - .54
      if (f >= .16 && f <= .54) {
        let surf = 1;
        if (f < .23) surf = (f - .16) / .07;
        else if (f > .47) surf = (0.54 - f) / .07;
        const wx = bx + 32;
        const wy = waterY - Math.round(surf * 11);
        walvis(wx, wy, t, { spuit: f >= .31 && f <= .43, clipY: waterY });
        r(wx - 1, waterY, 22, 1, '#9be3ff');
      }

      // Vanaf f .55 duikt de walvis op ACHTER/links van de boot en zwemt vrolijk mee
      if (f >= .55) {
        const u = klem((f - .55) / .09, 0, 1);
        const pop = u < 1 ? Math.sin(u * Math.PI * .75) / Math.sin(Math.PI * .75) : 1;
        const wx = bootX - 25;
        const bob = Math.round(Math.sin(t * 2.4) * .8);
        const wy = waterY - Math.round(pop * 11) + bob;
        walvis(wx, wy, t, { spuit: f >= .60, staart: 'links', clipY: waterY });
        if (f >= .61) {
          const hy = wy - 13 - Math.round(Math.sin(t * 3.5) * 1.5);
          if (hy >= 48) hart(wx + 8, hy, '#ff4d6d', 1);
        }
        r(wx - 4, waterY, 26, 1, '#9be3ff');
      }

      // Golfrij voor de romp langs
      const gy = bootY + 5;
      for (let i = 0; i < W / 11; i++) {
        const x = Math.round(((i * 11 + t * 6) % W + W) % W);
        r(x, gy, 5, 1, '#7fd4ff');
        r(x + 1, gy + 1, 3, 1, '#2b8cd4');
      }
    }
  };

  // Walvis in een koeienpakje: m = midden, y = bovenkant van de kap (30 breed, 24 hoog)
  const PAK = [6, 9, 11, 12, 13, 13, 14, 14, 14, 14, 14, 14, 14, 14, 14, 14, 14, 14, 13, 13, 12, 11, 8];
  const SNOET = [6, 8, 9, 10, 10, 10, 10, 9, 8, 6];
  function walvisInKoeienpak(m, y, f, t) {
    const Z = '#232533', WIT = '#f6f7fc', GRIJS = '#cfd4e4', BL = '#6ca2de', BD = '#3d6da6', betrapt = f >= .76, zak = f >= .82 ? 2 : 0;
    const rij = (yy, half, k) => r(m - half, yy, half * 2, 1, k);
    r(m - 13, y + 23, 27, 1, 'rgba(0,0,0,.2)');
    // Blauwe walvisstaart die achteraan uit het pakje steekt
    r(m + 12, y + 16, 5, 4, BD); r(m + 13, y + 17, 4, 2, BL); r(m + 16, y + 12, 3, 6, BD); r(m + 17, y + 13, 1, 4, BL);
    r(m + 13, y + 10, 4, 3, BD); r(m + 14, y + 11, 3, 1, BL); r(m + 18, y + 10, 4, 3, BD); r(m + 18, y + 11, 3, 1, BL);
    // Koeienoren en hoorntjes; het rechterhoorntje zakt scheef
    for (const d of [-1, 1]) {
      const ox = d < 0 ? m - 18 : m + 11; r(ox, y + 2, 7, 4, Z); r(ox + 1, y + 3, 5, 2, '#ff9ec0');
      const hx = d < 0 ? m - 9 : m + 6 + zak, hy = y - 3 + (d > 0 ? zak : 0);
      r(hx, hy, 3, 5, '#d9b24c'); r(hx, hy, 2, 4, '#ffe48a'); r(hx + (d < 0 ? -1 : 2), hy - 1, 2, 2, '#ffe48a');
    }
    // Pakje met schaduw onderaan
    PAK.forEach((b, i) => { rij(y + i, b + 1, Z); rij(y + i, b, i > 18 ? GRIJS : WIT); });
    rij(y - 1, 5, Z); rij(y + 23, 7, Z);
    // Zwarte vlekken
    for (const [a, b, w, hh] of [[-11, 3, 5, 3], [-12, 5, 3, 3], [3, 1, 5, 2], [4, 3, 3, 1], [9, 16, 5, 4], [7, 18, 4, 3], [-13, 17, 4, 3]]) r(m + a, y + b, w, hh, Z);
    // Blauw walvisgezicht in de opening van de kap
    SNOET.forEach((b, i) => { rij(y + 6 + i, b, BD); rij(y + 6 + i, b - 1, BL); });
    rij(y + 6, 5, '#8ec2f5');
    const knip = !betrapt && (t % 2.6) > 2.42;
    for (const ex of [m - 6, m + 4]) {
      if (knip) r(ex, y + 10, 2, 1, Z);
      else if (betrapt) { r(ex - 1, y + 9, 4, 3, '#fff'); r(ex - 1, y + 9, 2, 3, Z); }
      else { r(ex, y + 9, 2, 3, Z); r(ex, y + 9, 1, 1, '#fff'); }
    }
    r(m - 8, y + 12, 2, 1, '#ff8fb8'); r(m + 6, y + 12, 2, 1, '#ff8fb8');
    if (betrapt) r(m - 1, y + 13, 2, 1, Z); else { r(m - 2, y + 12, 1, 1, Z); r(m - 1, y + 13, 2, 1, Z); r(m + 1, y + 12, 1, 1, Z); }
    // Halsband met bel en roze uier
    rij(y + 16, 7, '#c9403a'); r(m - 2, y + 17, 4, 3, '#ffd23f'); r(m - 2, y + 19, 4, 1, '#d99a12'); r(m, y + 18, 1, 1, Z);
    r(m - 5, y + 21, 10, 2, '#ff9ec0'); r(m - 4, y + 23, 2, 1, '#e87fa6'); r(m + 2, y + 23, 2, 1, '#e87fa6');
    // Betrapt: een straaltje water door de kap en een zweetdruppel
    if (betrapt) {
      if (f < .92) { const sp = Math.floor(t * 7) % 2; r(m - 1, y - 6, 2, 5, '#dff4ff'); r(m - 4 - sp, y - 7, 3, 1, '#fff'); r(m + 1 + sp, y - 7, 3, 1, '#fff'); r(m - 5 - sp, y - 5, 1, 1, '#fff'); r(m + 4 + sp, y - 5, 1, 1, '#fff'); }
      const d = Math.round((f - .76) / .24 * 4); r(m - 17, y + 8 + d, 1, 1, '#fff'); r(m - 18, y + 9 + d, 3, 2, '#4fb4ee');
    }
  }

  // 5. Zonnige weide: een koe en "de andere koe" in opzichtige vermomming
  const rs_koe = {
    stil: true,
    zonderKoppel: true,
    val: null,
    dag: ['#4fb2f5', '#cff2ff'],
    midden: () => [posKoe().bx + 7, posKoe().by + 8],
    beer() {
      const { bx, by } = posKoe();
      return { x: bx, y: by, loopt: false, hoed: 'geen' };
    },
    teken(t, f) {
      const W = h.W, { cx, G, bx, by, koeX, koeY } = posKoe();
      heuvels(G - 14, 7, .03, '#88ba78');
      heuvels(G - 7, 5, .05, '#6da862', 2);

      // Groene heg + houten weidehek over de volle breedte
      const hegTop = G - 8;
      r(0, hegTop, W, 9, '#3a7a38');
      r(0, hegTop, W, 2, '#5aa84f');
      for (let x = 2; x < W; x += 6) {
        r(x, hegTop - 1, 4, 2, '#6ec25a');
        r(x + 1, hegTop + 3, 2, 2, '#2b5e2a');
      }
      r(0, hegTop + 4, W, 1, '#8c5a32');
      for (let x = (cx % 14); x < W; x += 14) r(x, hegTop + 1, 2, 8, '#7a4a28');

      // Zonnige bloemenwei
      grond('#7ad45a', '#4fa642', '#3a8732');
      const boomKl = ['#2a783e', '#48a858', '#80d478'];
      boom(W * .08, G + 4, breed() ? 14 : 9, boomKl);
      boom(W * .92, G + 3, breed() ? 14 : 9, boomKl);
      for (const [dx, dy, kl] of [[-42, 9, '#fff27a'], [-22, 12, '#ff6b8b'], [8, 11, '#fff'], [38, 13, '#ffb0c8'], [46, 8, '#fff27a']]) {
        bloem(cx + dx, G + dy, kl, 1);
      }

      // Koffertje naast de beer op het gras
      koffer(bx + 15, by + 6);

      // Grote vriendelijke zwart-witte koe in het midden (cx - 14 .. cx + 20)
      const stilFase = f >= .66;
      const schud = f >= .22 && f < .5 ? (Math.floor(t * 18) % 2 ? 1 : 0) : 0;
      koe(koeX + schud, koeY, stilFase ? 0 : t, { openMond: f >= .22 && f < .5 });
      if (f >= .69 && f <= .73) {
        r(koeX + 6, koeY + 4, 2, 1, '#f6f7fc');
        r(koeX + 6, koeY + 5, 2, 1, '#161b2e');
      }

      // f .06-.2: vraagtekenballonnetje boven de beer
      if (f >= .06 && f <= .2) {
        const bbx = bx - 2, bby = Math.max(49, by - 22);
        r(bbx + 1, bby, 17, 16, '#232533');
        r(bbx, bby + 1, 19, 14, '#232533');
        r(bbx + 1, bby + 1, 17, 14, '#ffffff');
        r(bbx + 6, bby + 16, 4, 2, '#232533');
        r(bbx + 7, bby + 15, 2, 2, '#ffffff');
        r(bbx + 3, bby + 3, 13, 10, '#f5e4b8');
        r(bbx + 4, bby + 4, 4, 3, '#8bc47a');
        r(bbx + 10, bby + 8, 5, 4, '#6bc8ff');
        const Q = ['..###..', '.#####.', '.##.##.', '....##.', '...##..', '...##..', '.......', '...##..'];
        Q.forEach((rij, j) => {
          for (let i = 0; i < rij.length; i++) {
            if (rij[i] === '#') r(bbx + 6 + i, bby + 4 + j, 1, 1, '#221b38');
          }
        });
        for (const [qx, qy] of [[2, 1], [3, 1], [4, 1], [4, 2], [3, 3], [3, 4], [3, 6]]) {
          r(bbx + 6 + qx, bby + 4 + qy, 1, 1, '#ffd23f');
        }
      }

      // f .22-.5: grote witte tekstballon boven de koe met BOE
      if (f >= .22 && f < .5) {
        const cbx = koeX + 1, cby = Math.max(49, koeY - 19);
        r(cbx + 1, cby, 29, 15, '#232533');
        r(cbx, cby + 1, 31, 13, '#232533');
        r(cbx + 1, cby + 1, 29, 13, '#ffffff');
        r(cbx + 7, cby + 15, 4, 2, '#232533');
        r(cbx + 8, cby + 14, 2, 2, '#ffffff');
        schrijfBoe(cbx + 6, cby + 4, '#1a1e2e');
      }

      // Vanaf f .5 schuifelt "de andere koe" in beeld: de walvis in een koeienpakje
      if (f >= .5) {
        const u = klem((f - .5) / .14, 0, 1), startX = Math.max(cx + 82, Math.round(W * .5 + 82));
        walvisInKoeienpak(Math.round(startX + (cx + 37 - startX) * u), G - 13 - (u < 1 ? Math.floor(t * 9) % 2 : 0), f, t);
      }
    },
    voor(t, f) {
      // Vanaf f .76 een kleine zweetdruppel bij de onbewogen beer
      if (f >= .76) {
        const { bx, by } = posKoe();
        const zy = by + 1 + Math.round(((f - .76) / .24) * 2);
        r(bx - 3, zy, 1, 1, '#ffffff');
        r(bx - 4, zy + 1, 3, 2, '#6bc8ff');
        r(bx - 3, zy + 1, 1, 1, '#ffffff');
        r(bx - 3, zy + 3, 1, 1, '#3d6da6');
      }
    }
  };

  // 6. Close-up van de hoge bergtop 's nachts: beer klimt omhoog, walvis komt met de bus
  const rs_berg = {
    stil: true,
    zonderKoppel: true,
    nacht: true,
    midden: f => { const p = posBerg(f, 0); return [p.bx + 7, p.by + 8]; },
    beer(f, t) {
      const { bx, by } = posBerg(f, t);
      return { x: bx, y: by, loopt: false, hoed: 'geen' };
    },
    teken(t, f) {
      const W = h.W, { cx, G, H, P, treden } = posBerg(f, t);

      // Verberg het standaard maantje van de engine zodat er maar één maan is
      const emx = Math.round(W * .84), emy = Math.round(H * (breed() ? .12 : .03)) + 7;
      gloed(() => {
        for (let y = Math.max(0, emy - 8); y <= emy + 8; y++) {
          const band = Math.min(9, Math.floor(y / G * 9));
          const c0 = [11, 16, 48], c1 = [51, 69, 138];
          const rgb = c0.map((v, i) => Math.round(v + (c1[i] - v) * (band / 9)));
          r(emx - 8, y, 17, 1, `rgb(${rgb})`);
        }
      });

      // Grote maan links (onder de ondertitels y = 48)
      const mx = cx - 40, my = 66;
      gloed(() => {
        disk(mx, my, 11, 'rgba(247,240,207,.16)');
        disk(mx, my, 9, '#f7f0cf');
        r(mx - 4, my - 2, 2, 2, '#d9cfa3');
        r(mx + 3, my + 2, 3, 2, '#d9cfa3');
        r(mx - 1, my - 5, 2, 1, '#d9cfa3');
      });

      // Verre rijen besneeuwde bergtoppen laag in beeld (toppen rond P + 6 .. P + 20)
      for (let x = 0; x < cx - 20; x++) {
        const w1 = Math.abs(((x * .07 + .4) % 2) - 1);
        const w2 = Math.abs(((x * .13 + 1.2) % 2) - 1);
        const yBack = Math.round(P + 6 + (w1 * .65 + w2 * .35) * 10);
        r(x, yBack, 1, H - yBack, '#3b4a78');
        r(x, yBack, 1, Math.min(4, H - yBack), w1 < .42 ? '#91a7d9' : '#6c82b8');
      }
      for (let x = 0; x < cx - 24; x++) {
        const w1 = Math.abs(((x * .09 + 1.1) % 2) - 1);
        const w2 = Math.abs(((x * .16 + .3) % 2) - 1);
        const yFront = Math.round(P + 13 + (w1 * .6 + w2 * .4) * 9);
        r(x, yFront, 1, H - yFront, '#2a365c');
        r(x, yFront, 1, Math.min(3, H - yFront), w1 < .38 ? '#768dc2' : '#566ca1');
      }

      // Diepe nevel en langzaam drijvende lichte wolken rond P + 22 .. P + 34 (hoogtegevoel links van de klif)
      r(0, P + 28, cx - 26, H - (P + 28), '#232e54');
      for (let i = 0; i < 6; i++) {
        const cw = 20 + (i % 3) * 8;
        const span = cx + 10;
        const wx = Math.round(((i * 34 + t * (1.2 + (i % 2) * .5)) % (span + 40)) - 30);
        const wy = Math.round(P + 22 + (i % 3) * 4);
        wolk(wx, wy, cw, i % 2 ? 'rgba(220,232,255,.72)' : 'rgba(188,206,242,.55)');
      }

      // Hogere, donkere bergkam achter het plateau, met een puntige sneeuwrand
      for (let x = cx + 6; x < W; x++) {
        const d = x - cx - 6, top = P - Math.round(Math.min(d * .7, 24 + d * .12, 44) + Math.abs((d * .11) % 2 - 1) * 6 * Math.min(1, d / 14)), sn = 5 + Math.round(Math.abs((d * .23) % 2 - 1) * 6);
        r(x, top, 1, P - top, (d + 9) % 38 < 19 ? '#4b5c94' : '#3c4a7c');
        r(x, top, 1, Math.min(sn, P - top), (d + 9) % 38 < 19 ? '#c3d3f2' : '#92a7d6');
      }

      // Voorgrond: rotsmassief van grillige brokken, met de treden als linkerrand
      for (const [x, y, w, k] of rotsVlakken(cx, G, H, W, P, treden)) r(x, y, w, 1, k);

      // Eén klein krom dennenboompje dat uit de rotswand groeit
      const bxD = cx - 10, byD = P + 17;
      if (byD + 4 < H) {
        r(bxD, byD - 2, 2, 3, '#5a3824');
        r(bxD - 1, byD - 4, 2, 2, '#5a3824');
        r(bxD - 3, byD - 6, 5, 2, '#25593f');
        r(bxD - 2, byD - 8, 4, 2, '#357554');
        r(bxD - 1, byD - 10, 2, 2, '#357554');
        r(bxD - 3, byD - 6, 3, 1, '#e6f2ff');
        r(bxD - 2, byD - 8, 2, 1, '#e6f2ff');
      }

      // Sneeuw op alle 7 treden + ijspegels
      for (let k = 0; k < 7; k++) {
        const tr = treden[k];
        const sw = tr.rx - tr.lx + 1;
        r(tr.lx, tr.y, sw, 1, '#f0f7ff');
        r(tr.lx, tr.y + 1, sw, 1, '#c8daf5');
        r(tr.lx - 1, tr.y + 1, 1, 1, '#dce8fa');
        if (k % 2 === 1 && tr.y + 5 < H) {
          r(tr.lx, tr.y + 2, 2, 1, '#d9efff');
          r(tr.lx, tr.y + 3, 1, 2, '#8cb8e8');
        }
      }

      // 3 px sneeuw op het vlakke plateau (cx - 26 .. W) met druipers over de rand
      r(cx - 26, P, W - (cx - 26), 1, '#f0f7ff');
      r(cx - 26, P + 1, W - (cx - 26), 1, '#d5e4fa');
      r(cx - 26, P + 2, W - (cx - 26), 1, '#b3c7e6');
      r(cx - 27, P + 1, 1, 2, '#d5e4fa');
      r(cx - 27, P + 3, 2, 2, '#d9efff');
      r(cx - 27, P + 5, 1, 2, '#8cb8e8');
      r(cx - 24, P + 3, 2, 1, '#c8daf5');
      for (let x = cx - 25; x < W; x++) {
        const diep = Math.round(2 + 2.2 * Math.sin(x * .31) + 1.8 * Math.sin(x * .13 + 2) + rnd(x >> 2) * 2);
        if (diep > 0) { r(x, P + 3, 1, diep, '#dbe8fb'); r(x, P + 2 + diep, 1, 1, '#9fb6de'); }
      }
      // Sneeuwbulten achter de weg, zodat de top niet zo vlak is
      for (let x = cx + 8; x < W; x++) { const b = Math.round(1.5 + 2 * Math.sin(x * .12) + Math.sin(x * .29)); if (b > 0) r(x, P - b, 1, b, '#cfdef6'); }

      // Echte bushalte op cx - 2 (grijze paal 24 hoog, blauw bord 11x9 met witte bus, dienstregeling)
      const hx = cx - 2, hy = P - 24;
      gloed(() => {
        r(hx, hy, 1, 24, '#b8c0d4');
        r(hx - 1, P - 1, 3, 1, '#8891a8');
        // Blauw bord met afgeronde hoeken (11x9 op hx - 5 .. hx + 5)
        const sx = hx - 5;
        r(sx + 1, hy, 9, 1, '#3a7be0');
        r(sx, hy + 1, 11, 7, '#2364c8');
        r(sx + 1, hy + 8, 9, 1, '#16428a');
        // Eenvoudig wit buspictogram (7x5)
        r(sx + 3, hy + 2, 5, 1, '#ffffff');
        r(sx + 2, hy + 3, 7, 3, '#ffffff');
        r(sx + 3, hy + 3, 2, 1, '#2364c8');
        r(sx + 6, hy + 3, 2, 1, '#2364c8');
        r(sx + 3, hy + 5, 1, 1, '#16428a');
        r(sx + 7, hy + 5, 1, 1, '#16428a');
        r(sx + 3, hy + 6, 1, 1, '#ffffff');
        r(sx + 7, hy + 6, 1, 1, '#ffffff');
        // Kleine witte dienstregeling onder het bord
        r(hx - 1, P - 14, 3, 5, '#f2f6ff');
        r(hx, P - 13, 1, 1, '#586685');
        r(hx - 1, P - 11, 2, 1, '#586685');
      });

      // Van f .50 tot .72 komt de bus (48x21, naar LINKS gericht) van rechts en stopt op cx + 9
      if (f >= .50) {
        const stopX = cx + 9;
        const startX = Math.round(cx + Math.max(72, W * (breed() ? .42 : .31)));
        let busX = stopX;
        if (f < .72) {
          const u = (f - .50) / .22;
          const ease = 1 - Math.pow(1 - u, 3);
          busX = Math.round(startX + (stopX - startX) * ease);
        }
        const remDip = f >= .72 && f < .75 ? 1 : 0;
        const busY = P - 21;
        const bodyY = busY + remDip;

        // Uitlaatpufje rechts achter de bus bij het remmen (f .72 .. .84)
        if (f >= .72 && f < .84) {
          const ep = (f - .72) / .12;
          const ex = busX + 48 + Math.round(ep * 9);
          const ey = P - 3 - Math.round(ep * 4);
          const alpha = (.7 * (1 - ep)).toFixed(2);
          r(ex, ey, 3, 2, `rgba(215,222,240,${alpha})`);
          r(ex + 2, ey - 1, 2, 2, `rgba(235,240,255,${alpha})`);
        }

        gloed(() => {
          // Koplampstraal naar links die tot op de voeten van de beer schijnt
          for (let i = 0; i < 35; i++) {
            const lx = busX - 1 - i;
            const cyL = bodyY + 12 + i * .24;
            const halfH = 2 + Math.floor(i / 4);
            const top = Math.round(cyL - halfH * .65);
            const bot = Math.min(P + 1, Math.round(cyL + halfH * .45));
            if (bot > top) {
              r(lx, top, 1, bot - top, `rgba(255,244,160,${(.40 * (1 - i / 38)).toFixed(2)})`);
            }
          }

          // Walvis (schaal 1) steekt kalm en spuitend uit het dakluik, beweegt mee met de bus
          const wx = busX + 15, wy = bodyY - 10;
          const knipNu = f >= .80 && ((f >= .82 && f < .86) || (f >= .91 && f < .95));
          walvis(wx, wy, t, {
            spuit: true,
            clipY: bodyY,
            oog: f >= .80 ? (knipNu ? 'dicht' : 'open') : 'auto'
          });
          // Open dakluik op de bus
          r(wx - 1, bodyY - 1, 22, 2, '#e8961c');
          r(wx + 20, bodyY - 3, 5, 2, '#ffe98a');

          // Eén klein hartje stijgt op uit de walvis van f .80 tot 1
          if (f >= .80) {
            const hp = (f - .80) / .20;
            const hxH = Math.round(wx + 8 + Math.sin(hp * Math.PI * 2) * 1.5);
            const hyH = Math.round(Math.max(49, wy - 10 - hp * 10));
            hart(hxH, hyH, '#ff4d6d', 1);
          }

          // Grote gele bus (48x21 incl. wielen, neus aan de LINKERKANT)
          r(busX + 2, bodyY, 44, 1, '#ffe98a');
          r(busX + 1, bodyY + 1, 46, 3, '#ffd23f');
          r(busX, bodyY + 4, 48, 12, '#ffd23f');
          // Lijnnummerbordje boven de voorruit (linksboven)
          r(busX + 2, bodyY + 1, 8, 2, '#26293b');
          r(busX + 3, bodyY + 1, 2, 1, '#ffe98a');
          r(busX + 6, bodyY + 1, 3, 1, '#ffb830');
          // Oranje streep en grijze onderrand
          r(busX, bodyY + 11, 48, 2, '#e8961c');
          r(busX, bodyY + 13, 48, 3, '#4a4e66');
          // Koplamp links en achterlicht rechts
          r(busX, bodyY + 11, 2, 2, '#fffbe0');
          r(busX + 47, bodyY + 11, 1, 2, '#ff3b4e');

          // Voorruit links met chauffeur
          r(busX + 1, bodyY + 3, 6, 7, '#fff6c4');
          r(busX + 2, bodyY + 5, 3, 5, '#4a3854');
          r(busX + 3, bodyY + 4, 2, 1, '#4a3854');

          // Deur direct achter de voorkant: schuift open vanaf f .78 met warm licht
          const dx = busX + 8;
          const deurOpen = klem((f - .78) / .06, 0, 1);
          const schuif = Math.round(deurOpen * 4);
          // Warm verlichte opening achter de deur
          r(dx, bodyY + 3, 8, 12, '#fff7cc');
          r(dx + 1, bodyY + 4, 6, 10, '#ffe07d');
          if (deurOpen > .2) {
            r(dx, P, 8, 1, `rgba(255,236,150,${(.45 * deurOpen).toFixed(2)})`);
          }
          // Deurpanelen die opzij schuiven
          const deurW = 8 - schuif;
          if (deurW > 0) {
            r(dx + schuif, bodyY + 3, deurW, 6, '#fff6c4');
            r(dx + schuif, bodyY + 9, deurW, 6, '#e8961c');
            r(dx + schuif, bodyY + 3, 1, 12, '#c97812');
          }

          // Vier verlichte raampjes rechts met kleine passagierssilhouetten
          for (let i = 0; i < 4; i++) {
            const rxW = busX + 18 + i * 7;
            r(rxW, bodyY + 3, 5, 6, '#fff6c4');
            if (i !== 2) {
              r(rxW + 1, bodyY + 5, 3, 4, '#4a3854');
              r(rxW + 2, bodyY + 4, 1, 1, '#4a3854');
            }
          }

          // Twee wielen exact op P (onderkant op P - 1)
          for (const wPos of [busX + 8, busX + 35]) {
            r(wPos, P - 5, 5, 5, '#1b1d28');
            r(wPos + 1, P - 4, 3, 3, '#9aa2b8');
            r(wPos + 2, P - 3, 1, 1, '#5c637a');
          }
        });
      }

      // Lichte sneeuwval (kleine trage vlokjes, nooit boven y = 48)
      gloed(() => {
        for (let i = 0; i < 14; i++) {
          const fx = Math.round(((rnd(i + 23) * W + Math.sin(t * .9 + i) * 3) % W + W) % W);
          const fy = Math.round(50 + ((rnd(i + 71) * (H - 50) + t * (4 + rnd(i + 13) * 3)) % Math.max(1, H - 50)));
          r(fx, fy, 1, 1, 'rgba(238,246,255,.78)');
        }
      });
    },
    voor(t, f) {
      const { cx, P, treden, klimDuur, bx, by, stap, hijgt, staart } = posBerg(f, t);
      draagKoffer(bx, by, stap);

      // Klein sneeuwpufje bij elke landing tijdens de klim
      for (let j = 0; j < 7; j++) {
        const fLand = (j + 1) * klimDuur;
        const dtLand = f - fLand;
        if (dtLand >= 0 && dtLand < .042) {
          const p = dtLand / .042;
          const lx = j < 6 ? treden[j + 1].lx + 1 : cx - 24;
          const ly = j < 6 ? treden[j + 1].y : P;
          const sp = Math.round(p * 3);
          const op = Math.round(p * 2);
          r(lx + 1 - sp, ly - 1 - op, 2, 1, '#eef6ff');
          r(lx + 11 + sp, ly - 1 - op, 2, 1, '#eef6ff');
        }
      }

      // Bovenop hijgt de beer eerst (2 zweetdruppels + ademwolkjes)
      if (hijgt) {
        const drop = Math.floor(t * 4) % 2;
        r(bx - 2, by + 1 + drop, 2, 3, '#9be3ff');
        r(bx - 2, by + 1 + drop, 1, 1, '#ffffff');
        r(bx + 15, by + 2 + (1 - drop), 2, 3, '#9be3ff');
        r(bx + 15, by + 2 + (1 - drop), 1, 1, '#ffffff');

        for (let i = 0; i < 2; i++) {
          const q = (t * 1.5 + i * .5) % 1;
          const ax = Math.round(bx + 13 + q * 6);
          const ay = Math.round(by + 6 - q * 4);
          r(ax, ay, 2, q < .5 ? 2 : 1, `rgba(225,240,255,${(.75 * (1 - q)).toFixed(2)})`);
        }
      }

      // Vanaf f .8 staart de beer onbewogen met één grote zweetdruppel
      if (staart) {
        const sy = by + 1 + (Math.floor(t * 2) % 2);
        r(bx + 15, sy, 1, 1, '#ffffff');
        r(bx + 14, sy + 1, 3, 2, '#6bc8ff');
        r(bx + 15, sy + 1, 1, 1, '#ffffff');
        r(bx + 14, sy + 3, 3, 1, '#3d6da6');
        r(bx + 15, sy + 4, 1, 1, '#3d6da6');
      }
    }
  };

  // 7. Avond bij het huisje: klop klop klop, de walvis was er al
  const rs_deur = {
    stil: true,
    zonderKoppel: true,
    midden: f => { const p = posDeur(f, 0); return [p.bx + 7, p.by + 8]; },
    beer(f, t) {
      const { bx, by, loopt } = posDeur(f, t);
      return { x: bx, y: by, loopt, hoed: 'geen' };
    },
    teken(t, f) {
      const { cx, G, by, klopt } = posDeur(f, t);
      // Eerst de zin, dan pas het gordijn, dan de deur
      huisjeVoor(t, { open: f >= .81, deurLicht: f >= .76, raam: klem((f - .61) / .06, 0, 1) });
      // Ze komt naar buiten, tot waar ze in de finale begint
      if (f >= .81) {
        const u = klem((f - .85) / .08, 0, 1);
        gloed(() => figuur('lang', Math.round(cx + 16 - 10 * u), G - 15, { flip: true, stap: u > 0 && u < 1 ? Math.floor(t * 7) % 2 : 0 }));
      }

      // Duidelijke gele klopstrepen bij de deur
      if (klopt) {
        gloed(() => {
          r(cx + 14, by + 4, 2, 3, '#fffbe0');
          r(cx + 16, by + 1, 3, 1, '#ffe46b');
          r(cx + 17, by, 2, 1, '#fffbe0');
          r(cx + 17, by + 5, 4, 1, '#fffbe0');
          r(cx + 16, by + 9, 3, 1, '#ffe46b');
          r(cx + 17, by + 10, 2, 1, '#fffbe0');
        });
      }
    },
    voor(t, f) {
      const { bx, by, stap } = posDeur(f, t);
      draagKoffer(bx, by, stap);
      // Hij had het kunnen weten: zweetdruppel zodra de gordijnen open zijn
      if (f >= .69) { const d = Math.round((f - .69) / .31 * 4); r(bx - 3, by + 1 + d, 1, 1, '#fff'); r(bx - 4, by + 2 + d, 3, 3, '#6bc8ff'); }
    }
  };

  // 8. Finale (9,6 s): deur open, grote kus zweeft en spat uiteen in hartjessneeuw, knuffel samen
  const rs_samen = {
    stil: true,
    zonderKoppel: true,
    midden: f => { const p = posSamen(f, 0); return [p.cx - 4, p.by + 8]; },
    beer(f, t) {
      const { bx, by } = posSamen(f, t);
      return { x: bx, y: by, loopt: false, hoed: 'geen' };
    },
    teken(t, f) {
      const W = h.W, { cx, G, kx, ky, meidX, meidY } = posSamen(f, t);
      // De walvis viert mee achter het raam en wipt op bij de knal
      const wip = f >= .56 && f < .66 ? Math.round(Math.sin((f - .56) / .10 * Math.PI) * 3) : Math.floor(t * 2.5) % 2;
      huisjeVoor(t, { open: true, slinger: true, feest: true, wip });

      // Zijn hartjes komen door de schoorsteen naar buiten
      if (f >= .56) gloed(() => {
        for (let i = 0; i < 4; i++) { const q = (t * .3 + i / 4) % 1; hart(cx + 43 + Math.round(Math.sin(q * 6 + i) * 3 + q * 5), G - 58 - Math.round(q * 15), i % 2 ? '#ff5f85' : '#ff8fb5'); }
      });

      // Vuurvliegjes in de avondtuin (onder y = 48)
      gloed(() => {
        for (let i = 0; i < 10; i++) {
          if (Math.sin(t * 3.2 + i * 2.1) < -.1) continue;
          const vx = Math.round(W * (.12 + rnd(i + 40) * .76) + Math.sin(t * 1.1 + i) * 5);
          const vy = Math.round(Math.max(50, G - 18 + rnd(i + 90) * 24 + Math.cos(t * 1.4 + i) * 3));
          r(vx, vy, 1, 1, i % 2 ? '#eaff8a' : '#ffe46b');
        }
      });

      // Doelmaat en -positie van de grote kus: minstens 4 px boven hoofdjes, bovenkant >= y 50
      const availH = Math.max(12, G - 19 - 50);
      const targetW = Math.min(34, Math.max(12, Math.floor(availH / .88)));
      const targetH = Math.round(targetW * .88);
      const targetCX = cx - 2;
      const targetTop = Math.max(50, G - 19 - targetH);
      const targetCY = targetTop + Math.round(targetH / 2);
      const kleuren = [
        [255, 46, 85], [255, 95, 133], [255, 143, 181], [224, 32, 64], [255, 184, 208]
      ];
      const klAlpha = (idx, hy) => {
        const [cr, cg, cb] = kleuren[idx % kleuren.length];
        const a = hy > G - 2 ? Math.max(0, 1 - (hy - (G - 2)) / 10) : 1;
        return `rgba(${cr},${cg},${cb},${a.toFixed(2)})`;
      };

      gloed(() => {
        // Vanaf f .56: cirkeluitbarsting van 24 hartjes die als sneeuw omlaag dwarrelen achter de figuren
        if (f >= .56) {
          const u = (f - .56) / .44;
          const exp = 1 - Math.pow(1 - Math.min(1, u / .24), 2);
          const breedte = Math.min(W, Math.max(130, Math.round(W * .78)));
          for (let i = 0; i < 24; i++) {
            const a = (i / 24) * Math.PI * 2;
            const ringR = 24 + (i % 3) * 6;
            const spreidX = Math.cos(a) * (ringR + (breedte * .42 - ringR) * Math.min(1, u * 1.5));
            const valY = u > .14 ? Math.pow((u - .14) / .86, 1.05) * (G + 14 - targetCY) : 0;
            const hx = Math.round(targetCX + spreidX * exp + Math.sin(t * 2.2 + i * 1.3) * 3 * u);
            const hy = Math.round(targetCY + Math.sin(a) * ringR * exp * .65 + valY);
            if (hy < 48 || hy > G + 7) continue;
            hart(hx - 2, hy - 2, klAlpha(i, hy), 1);
          }
          // Rustige stroom kleine hartjes blijft omlaag dwarrelen tot het einde
          if (f >= .62) {
            for (let i = 0; i < 16; i++) {
              const p = ((f - .62) * 1.35 + rnd(i + 77)) % 1;
              const hx = Math.round(cx + (rnd(i + 150) - .5) * breedte + Math.sin(t * 2 + i) * 3);
              const hy = Math.round(50 + p * (G - 40));
              if (hy > G + 7) continue;
              hart(hx - 2, hy - 2, klAlpha(i + 2, hy), 1);
            }
          }
        }

        // Het meisje: juicht voor de deur, loopt naar de beer en staat tegen hem aan
        const stap = f >= .36 && f < .46 ? Math.floor(t * 7) % 2 : 0;
        const armen = f >= .2 && f < .36 ? 'hoog' : undefined;
        figuur('lang', meidX, meidY, { flip: true, armen, stap });

        // f .14-.56: de grote kus stijgt uit het koffertje, zwelt en klopt twee keer voor hij knalt
        if (f >= .14 && f < .56) {
          let s = targetW, hK = targetH;
          let kcx = targetCX, kcy = targetCY;
          if (f < .36) {
            const u = (f - .14) / .22;
            const e = 1 - Math.pow(1 - u, 3);
            const elast = e + Math.sin(u * Math.PI * 2.5) * .12 * (1 - u);
            s = Math.max(5, Math.round(5 + (targetW - 5) * elast));
            hK = Math.max(5, Math.round(s * .88));
            kcx = Math.round((kx + 5) + (targetCX - (kx + 5)) * e);
            kcy = Math.round((ky + 2) + (targetCY - (ky + 2)) * e);
          } else if (f >= .50) {
            const beat = f < .53 ? (f - .50) / .03 : (f - .53) / .03;
            s = targetW + Math.round(Math.sin(beat * Math.PI) * 4);
            hK = Math.round(s * .88);
          } else {
            kcy += Math.round(Math.sin(t * 2.8));
          }
          const kxTop = Math.max(50, kcy - Math.round(hK / 2));
          dikkeKus(kcx - Math.round(s / 2), kxTop, s, hK);
        }
      });
    },
    voor(t, f) {
      const p = posSamen(f, t), kx = p.kx, ky = p.ky;
      if (f < .14) {
        const intens = f >= .04 ? (f - .04) / .10 : 0;
        const schud = f >= .04 ? (Math.floor(t * (10 + intens * 18)) % 2 ? 1 : -1) * (intens > .45 ? 1 : (Math.floor(t * 14) % 2 ? 1 : 0)) : 0;
        kofferBol(kx + schud, ky);
      } else {
        const klap = f < .17 ? 1 : 0;
        kofferOpen(kx, ky - klap);
      }
    }
  };

  // 9. Epiloog (7,2 s): grote walvis in het maanlicht spuit een dikke kus omhoog
  const rs_kus = {
    stil: true,
    zonderKoppel: true,
    nacht: true,
    midden: f => { const p = posKus(f); return [p.cx, p.wy + 21]; },
    beer: () => ({ x: -200, y: 0, hoed: 'geen' }),
    teken(t, f) {
      const W = h.W, { cx, H, waterY, wyBase, wx, wy } = posKus(f);

      // Kalme donkerblauwe nachtzee over de volle breedte
      r(0, waterY, W, H - waterY, '#10244d');
      r(0, waterY, W, 3, '#1a3870');
      r(0, waterY, W, 1, '#3b64a6');
      for (let rij = 0; rij < 4; rij++) {
        const y = waterY + 5 + rij * 5;
        if (y >= H) break;
        for (let i = 0; i < W / 16; i++) {
          const rx = Math.round(((i * 16 + rnd(rij * 20 + i) * 9 + t * (rij % 2 ? 2 : -2)) % W + W) % W);
          r(rx, y, 5 + (i % 3), 1, rij % 2 ? '#234785' : '#183263');
        }
      }

      // Waterringen rond de grote walvis wanneer hij bovenkomt en dobbert
      if (f >= .04) {
        const ringU = f < .30 ? (f - .04) / .26 : ((t * .4) % 1);
        const rw = Math.round(ringU * 14);
        r(wx - 4 - rw, waterY, 7 + rw, 1, '#7fd4ff');
        r(wx + 57, waterY, 7 + rw, 1, '#7fd4ff');
        r(wx + 6, waterY + 2, 48, 1, 'rgba(155,227,255,.55)');
      }

      // Grote walvis (x3 = 60x42) met blije spuitkus uit het spuitgat via gloed
      gloed(() => {
        let oog = 'open';
        if (f >= .24 && f <= .28) oog = 'dicht';
        else if (f >= .30 && f < .36) oog = 'dicht';
        else if (f >= .50) oog = 'blij';

        walvis(wx, wy, t, {
          scale: 3,
          hoed: false,
          clipY: waterY,
          oog,
          mond: 'glimlach',
          wangen: f >= .50
        });

        // f .3-.36: hij knijpt, 2-3 piepkleine druppeltjes uit het spuitgat
        if (f >= .30 && f < .36) {
          const u = (f - .30) / .06;
          for (const [dx, peak, phase] of [[-2, 5, 0], [1, 7, .15], [3, 4, .25]]) {
            const dp = klem((u - phase) / (1 - phase), 0, 1);
            if (dp > 0 && dp < 1) {
              const dy = Math.round(wy - Math.sin(dp * Math.PI) * peak);
              if (dy >= 48) r(cx + dx, dy, 1, 2, '#bfe8ff');
            }
          }
        }

        // f .36-1: dikke waterstraal (6 px breed) tilt het groeiende rode hart omhoog
        if (f >= .36) {
          const boven = breed() ? 56 : 50; // onder de tekst blijven
          const availH = Math.max(8, wyBase - 8 - boven);
          const targetW = Math.min(30, Math.max(8, Math.floor(availH / .88)));
          const targetH = Math.max(5, Math.round(targetW * .88));
          const jetHMax = Math.max(8, Math.min(18, wyBase - boven - targetH));

          let s = targetW, hK = targetH, heartTop, heartX;
          if (f < .50) {
            const u = klem((f - .36) / .14, 0, 1);
            const e = 1 - Math.pow(1 - u, 2);
            s = Math.max(5, Math.round(5 + (targetW - 5) * e));
            hK = Math.max(5, Math.round(s * .88));
            const jetH = Math.round(jetHMax * e);
            heartTop = Math.max(boven, wy - jetH - hK);
            heartX = cx - Math.round(s / 2);
          } else {
            const danceY = Math.round(Math.sin(t * 7) * 1.5);
            const danceX = Math.round(Math.cos(t * 4.5));
            heartTop = Math.max(boven, wy - jetHMax - hK + danceY);
            heartX = cx - Math.round(s / 2) + danceX;
          }
          const heartBot = heartTop + hK;

          // Dikke waterstraal (6 px breed: lichtblauw met witte kern en flikkerende randen)
          r(cx - 4, wy - 1, 8, 1, '#9be3ff');
          const jetTop = Math.max(50, heartBot - 1);
          for (let jy = jetTop; jy < wy; jy++) {
            r(cx - 2, jy, 4, 1, '#bfe8ff');
            r(cx - 1, jy, 2, 1, (jy + Math.floor(t * 14)) % 5 === 0 ? '#e6f7ff' : '#ffffff');
            if ((jy + Math.floor(t * 18)) % 3 !== 0) r(cx - 3, jy, 1, 1, '#8fdcff');
            if ((jy + Math.floor(t * 18) + 1) % 3 !== 0) r(cx + 2, jy, 1, 1, '#8fdcff');
          }

          // Vanaf f .50 splitst de straal in bogen links/rechts, kleine hartjes vallen en dobberen op zee
          if (f >= .50) {
            for (const dir of [-1, 1]) {
              for (let k = 0; k < 5; k++) {
                const cxC = cx + dir * (2 + k * 2);
                const cyC = Math.round(heartBot - 1 + k * .6 + (k > 2 ? (k - 2) : 0));
                if (cyC >= 50) r(cxC, cyC, 2, 2, k < 2 ? '#ffffff' : '#bfe8ff');
              }
              for (let i = 0; i < 7; i++) {
                const p = (t * 1.4 + i / 7) % 1;
                const px = Math.round(cx + dir * (3 + p * 32));
                const py = Math.round(heartBot + p * p * (waterY - heartBot) - Math.sin(p * Math.PI) * 7);
                if (py >= 50 && py < waterY) r(px, py, 2, p < .35 ? 2 : 1, p < .3 ? '#ffffff' : '#9be3ff');
              }
              for (let i = 0; i < 3; i++) {
                const p = ((f - .50) * 1.8 + i / 3) % 1;
                const hx = Math.round(cx + dir * (5 + p * 34));
                const hy = Math.round(heartBot + p * p * (waterY - 4 - heartBot) - Math.sin(p * Math.PI) * 7);
                if (hy >= 50 && hy <= waterY - 4) hart(hx - 2, hy - 2, i % 2 ? '#ff4d6d' : '#ff8fb8', 1);
              }
            }
            if (f >= .62) {
              for (const [i, sx] of [[0, cx - 44], [1, cx - 35], [2, cx + 32], [3, cx + 42]]) {
                const sy = waterY - 3 + Math.round(Math.sin(t * 3 + i * 1.7));
                hart(sx, sy, i % 2 ? '#ff8fb8' : '#ff4d6d', 1);
                r(sx - 1, waterY, 7, 1, '#7fd4ff');
              }
            }
          }

          dikkeKus(heartX, heartTop, s, hK);
        }
      });
    }
  };

  // 10. Toegift (9,6 s): hij komt zelf per helikopter naar haar huisje
  const rs_heli = {
    stil: true,
    zonderKoppel: true,
    midden: f => {
      const p = posHeli(f, 0);
      if (f < .46) return [p.hx + 29, p.hy + 9];
      if (f < .62) return [p.manX + 6, p.G - 10];
      if (f < .64) {
        const u = (f - .62) / .02;
        return [Math.round(p.cx + 4 * u), p.G - 10];
      }
      return [p.cx + 4, p.G - 10];
    },
    beer(f, t) {
      const { cx, G } = posHeli(f, t);
      const hop = f >= .64 && f < .74 ? Math.round(Math.sin((f - .64) / .10 * Math.PI) * 4) : 0;
      return { x: cx + 15, y: G - 11 - hop, loopt: false, hoed: 'geen' };
    },
    teken(t, f) {
      const W = h.W, { cx, G, hx, hy, manX, manY, stap, meidX, meidY, meidStap } = posHeli(f, t);
      const wip = f >= .64 && f < .74 ? Math.round(Math.sin((f - .64) / .10 * Math.PI) * 3) : Math.floor(t * 2.5) % 2;
      huisjeVoor(t, { open: true, slinger: true, feest: true, wip });

      gloed(() => {
        // Vuurvliegjes in de avondtuin (onder y = 48)
        for (let i = 0; i < 8; i++) {
          if (Math.sin(t * 3.2 + i * 2.1) < -.1) continue;
          const vx = Math.round(W * (.12 + rnd(i + 40) * .76) + Math.sin(t * 1.1 + i) * 5);
          const vy = Math.round(Math.max(50, G - 18 + rnd(i + 90) * 24 + Math.cos(t * 1.4 + i) * 3));
          r(vx, vy, 1, 1, i % 2 ? '#eaff8a' : '#ffe46b');
        }

        // Schaduw onder de helikopter tijdens de landing en op de grond
        const hoog = Math.max(0, G - 15 - hy);
        const sw = Math.max(12, Math.round(28 - hoog * .3));
        r(hx + 26 - Math.round(sw / 2), G + 7, sw, 1, 'rgba(0,0,0,.22)');

        // Wind bij het laag vliegen (laatste deel van landing, f .32-.46): gras, blaadjes, stof
        if (f >= .32 && f <= .46) {
          const w = 1 - Math.abs((f - .39) / .07);
          for (let i = 0; i < 8; i++) {
            const gx = hx + 6 + i * 5;
            const bend = (i < 4 ? -1 : 1) * (1 + Math.floor(t * 12 + i) % 2);
            r(gx, G + 5, 1, 2, '#3d7838');
            r(gx + bend, G + 4, 1, 1, '#589c4c');
          }
          for (let i = 0; i < 5; i++) {
            const dir = i % 2 ? 1 : -1;
            const p = (t * 2.8 + i * .23) % 1;
            const lx = Math.round(hx + 24 + dir * (10 + p * 20));
            const ly = Math.round(G + 5 - Math.sin(p * Math.PI) * 5);
            if (lx < cx + 4) r(lx, ly, 2, 1, i % 3 ? '#589c4c' : '#d4c85a');
          }
          for (const dir of [-1, 1]) {
            const p = (t * 3 + (dir > 0 ? .4 : 0)) % 1;
            const px = Math.round(hx + 24 + dir * (12 + p * 14));
            const py = Math.round(G + 6 - p * 3);
            if (px < cx + 4) r(px, py, 2, 2, `rgba(225,215,195,${(.65 * w * (1 - p)).toFixed(2)})`);
          }
        }

        // Schattige rode helikopter (40x22 excl. rotor, naar RECHTS gericht)
        // Grijze skids (onderkant op hy + 22)
        r(hx + 18, hy + 17, 2, 4, '#7d8599');
        r(hx + 32, hy + 17, 2, 4, '#7d8599');
        r(hx + 15, hy + 20, 22, 1, '#9aa2b8');
        r(hx + 15, hy + 21, 22, 1, '#555c70');
        r(hx + 37, hy + 19, 1, 2, '#9aa2b8');

        // Staartboom + staartvin + klein wit hartje + witte streep
        r(hx + 3, hy + 8, 13, 5, '#d82334');
        r(hx + 3, hy + 8, 13, 1, '#ff5c6c');
        r(hx + 3, hy + 12, 13, 1, '#a61726');
        r(hx + 7, hy + 7, 9, 7, '#d82334');
        r(hx + 7, hy + 13, 9, 1, '#a61726');
        r(hx + 1, hy + 4, 4, 7, '#d82334');
        r(hx + 2, hy + 4, 3, 1, '#ff5c6c');
        r(hx + 3, hy + 10, 4, 1, '#ffffff');
        hart(hx + 9, hy + 7, '#ffffff', 1);

        // Staartrotor + knipperlichtje
        const blink = Math.floor(t * 4) % 2;
        r(hx + 2, hy + 2, 2, 2, blink ? '#ff384c' : '#ffe46b');
        r(hx + 1, hy + 6, 2, 2, '#4a4e66');
        if (f < .55) {
          if (Math.floor(t * 20) % 2) r(hx + 1, hy + 4, 1, 6, '#cfd8e8');
          else r(hx - 1, hy + 6, 6, 1, '#ffffff');
        } else {
          r(hx + 1, hy + 4, 1, 6, '#9aa2b8');
        }

        // Rode cabine (afgerond) + witte streep
        r(hx + 16, hy + 2, 20, 1, '#ff5c6c');
        r(hx + 15, hy + 3, 23, 13, '#e02b3c');
        r(hx + 14, hy + 5, 25, 10, '#e02b3c');
        r(hx + 16, hy + 16, 20, 1, '#a61726');
        r(hx + 37, hy + 7, 3, 7, '#e02b3c');
        r(hx + 15, hy + 13, 7, 1, '#ffffff');

        // Grote lichtblauwe glazen bol met ZIJN hoofd en schouders (geclipt met h.zoom)
        const bubX = hx + 21, bubY = hy + 3, bubW = 16, bubH = 13;
        r(bubX + 2, bubY, bubW - 4, bubH, '#5fa8d3');
        r(bubX + 1, bubY + 1, bubW - 2, bubH - 2, '#5fa8d3');
        r(bubX, bubY + 2, bubW, bubH - 4, '#5fa8d3');
        r(bubX + 2, bubY + 1, bubW - 4, bubH - 2, '#a8e2ff');
        r(bubX + 1, bubY + 2, bubW - 2, bubH - 4, '#a8e2ff');
        if (f < .46) {
          h.zoom(bubX + 1, bubY + 1, bubW - 2, bubH - 2, bubX + 1, bubY + 1, 1, () => {
            figuur('kort', bubX + 2, bubY + 1);
          });
        }
        // Glansje op de bovenhoek van het glas, nooit over zijn gezicht
        r(bubX + 12, bubY + 2, 2, 1, '#ffffff');
        r(bubX + 13, bubY + 3, 1, 2, '#e6f7ff');

        // Hoofdrotor: mast + draaiende/vertragende bladen
        const rx = hx + 26, ry = hy;
        r(rx - 1, ry, 2, 2, '#555c70');
        r(rx - 1, ry - 1, 3, 1, '#ffd23f');
        if (f < .42) {
          if (Math.floor(t * 24) % 2 === 0) {
            r(rx - 22, ry, 44, 1, 'rgba(230,238,255,.78)');
            r(rx - 14, ry, 28, 1, '#cfd8e8');
          } else {
            r(rx - 19, ry, 15, 1, '#ffffff');
            r(rx + 4, ry, 15, 1, '#ffffff');
            r(rx - 22, ry + 1, 44, 1, 'rgba(200,215,240,.45)');
          }
        } else {
          const u = klem((f - .42) / .13, 0, 1);
          const phase = u * (1 - u * .5) * Math.PI * 5;
          const bLen = Math.max(4, Math.round(Math.abs(Math.cos(phase)) * 22));
          const leftKl = Math.sin(phase) >= 0 ? '#ffffff' : '#9aa2b8';
          const rightKl = Math.sin(phase) >= 0 ? '#9aa2b8' : '#ffffff';
          r(rx - bLen, ry, bLen, 1, leftKl);
          r(rx + 1, ry, bLen, 1, rightKl);
          r(rx - bLen, ry + 1, bLen * 2 + 1, 1, 'rgba(130,145,170,.45)');
        }

        // Het meisje buiten voor het huisje (links kijkend)
        const armenMeid = f >= .20 && f < .42 ? 'hoog' : undefined;
        figuur('lang', meidX, meidY, { flip: true, armen: armenMeid, stap: meidStap });

        // Hij loopt vanaf f .46 van de helikopter naar haar toe
        if (f >= .46) {
          const bob = f >= .64 ? Math.round(Math.sin(t * 2.5) * .5) : 0;
          figuur('kort', manX, manY + bob, { flip: false, stap });
        }

        // f .64: de kus! Elastische dikkeKus + hartjesring + stijgende hartjes
        if (f >= .64) {
          const availH = Math.max(12, G - 19 - 50);
          const targetW = Math.min(26, Math.max(12, Math.floor(availH / .88)));
          const targetH = Math.round(targetW * .88);
          const kcx = cx + 4;
          const targetTop = Math.max(50, G - 19 - targetH);

          let s = targetW, hK = targetH, kxTop = targetTop;
          if (f < .76) {
            const u = (f - .64) / .12;
            const e = 1 - Math.pow(1 - u, 3);
            const elast = e + Math.sin(u * Math.PI * 2.5) * .18 * (1 - u);
            s = Math.max(5, Math.round(5 + (targetW - 5) * elast));
            hK = Math.max(5, Math.round(s * .88));
            kxTop = Math.max(50, targetTop + Math.round((targetH - hK) / 2));
          } else {
            kxTop = Math.max(50, targetTop + Math.round(Math.sin(t * 3)));
          }
          const kcy = kxTop + Math.round(hK / 2);

          // Uitbarstende hartjesring uit de kus
          if (f >= .67) {
            const u = (f - .67) / .33;
            const exp = 1 - Math.pow(1 - Math.min(1, u / .35), 2);
            for (let i = 0; i < 14; i++) {
              const a = (i / 14) * Math.PI * 2;
              const ringR = 14 + (i % 2) * 5;
              const hxH = Math.round(kcx + Math.cos(a) * (ringR + 18 * u) * exp);
              const hyH = Math.round(kcy + Math.sin(a) * ringR * exp * .85 - u * 16);
              if (hyH >= 48 && hyH <= G + 7) {
                hart(hxH - 2, hyH - 2, i % 2 ? '#ff4d6d' : '#ff8fb8', 1);
              }
            }
          }

          // Blijvende stroom stijgende hartjes tot het einde
          for (let i = 0; i < 10; i++) {
            const p = ((f - .64) * 1.6 + rnd(i + 33)) % 1;
            const hxH = Math.round(kcx + (rnd(i + 81) - .5) * 44 + Math.sin(t * 2.2 + i) * 2);
            const hyH = Math.round(G - 14 - p * (G - 62));
            if (hyH >= 49 && hyH <= G + 4) {
              hart(hxH - 2, hyH - 2, i % 3 ? '#ff5f85' : '#ffb3c7', 1);
            }
          }

          dikkeKus(kcx - Math.round(s / 2), kxTop, s, hK);
        }
      });
    }
  };

  // Vaste figuren voor de volgende films
  h.reis = { walvis, dikkeKus, reuzenslak, BEER_RIJEN, BEER_PAL };
  return { rs_druk, rs_koffer, rs_nat, rs_regen, rs_zee, rs_koe, rs_berg, rs_deur, rs_samen, rs_kus, rs_heli };
});
