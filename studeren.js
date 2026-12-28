// Tweede pixelfilm: studeren. Voegt de vijf studeerscenes toe aan Wereld.
Wereld.voegToe(h => {
  const { r, disk, sprite, hart, rnd, heuvels, schrijf, breed, grond, boom, vuurwerk, lampjes, figuur, gloed } = h;
  const klem = (v, a, b) => Math.max(a, Math.min(b, v));

  // Zittende warmteknuffel-puppy (12x12) met hangende oren, lichte snuit en optionele warmtewolkjes
  const HONDJE = ['...oooooo...', '.oobbbbbboo.', 'oddbbbbbbddo', 'oddbkbbkbddo', 'oddbllllbddo', 'oddblkklbddo', '.oobllllboo.', '..obbbbbbo..', '.obbllllbbo.', '.obbllllbbo.', '.obbobbobbo.', '..ooo..ooo..'];
  const HP = { o: '#5a3a22', d: '#8f5f38', b: '#ecd2a4', l: '#fff5e0', k: '#22120a' };
  function hondje(x, y, t, { warm = true } = {}) {
    sprite(HONDJE, HP, Math.round(x), Math.round(y));
    if (warm) for (let i = 0; i < 2; i++) {
      const p = (t * .65 + i * .5) % 1, wx = Math.round(x) + 4 + i * 3 + Math.round(Math.sin(p * 7 + i * 2));
      r(wx, Math.round(y) - 1 - Math.round(p * 5), 1, 2, `rgba(255,180,100,${(.55 * (1 - p)).toFixed(2)})`);
    }
  }

  // Liggend boek van 4 px hoog met rug, bladzijden en hooglicht
  function boek(x, y, w, kleur) {
    const [k, d, l] = Array.isArray(kleur) ? kleur : [kleur, 'rgba(0,0,0,.28)', 'rgba(255,255,255,.3)'];
    r(x, y, w, 4, k); r(x, y, w, 1, l); r(x, y + 3, w, 1, d);
    r(x + 1, y + 1, 1, 2, l); r(x + 2, y + 1, w - 3, 2, '#f5ebd6'); r(x + 2, y + 2, w - 3, 1, '#d9cab0');
    r(x + 3, y + 1, 1, 2, '#c4b49a');
  }

  // Gezellige studeer- of woonkamer; avond en regen bepalen licht en raamhemel
  function kamer(t, avond, regen) {
    const W = h.W, H = h.H, G = h.G, cx = Math.round(W / 2);
    // Behang met subtiel streepje; bovenste 40 px blijven rustig voor tekst
    r(0, 0, W, G, avond ? '#5c4a64' : '#7fb8b4');
    for (let x = 4; x < W; x += 8) r(x, 0, 1, G - 4, avond ? '#524159' : '#74aba8');
    // Plint
    r(0, G - 4, W, 4, avond ? '#543422' : '#8a5634');
    r(0, G - 4, W, 1, avond ? '#6c442e' : '#ad7249');
    r(0, G - 1, W, 1, avond ? '#382115' : '#5e3820');
    // Houten plankenvloer
    r(0, G, W, H - G, avond ? '#6b442a' : '#b87a46');
    for (let y = G, rij = 0; y < H; y += 6, rij++) {
      r(0, y, W, 1, avond ? '#492c19' : '#8c572d');
      r(0, y + 1, W, 1, avond ? '#7d5235' : '#cd8f58');
      for (let x = (rij % 2) * 13 + 7; x < W; x += 26) r(x, y + 1, 1, 5, avond ? '#492c19' : '#8c572d');
    }
    // Raam met gordijnen (binnen W/2 ± 58)
    const wx = cx - 53, wy = G - 56, fw = 24, fh = 26;
    r(wx, wy, fw, fh, avond ? '#4a362c' : '#9c6640');
    r(wx + 1, wy + 1, fw - 2, fh - 2, avond ? '#8d796e' : '#fff4e0');
    r(wx + 2, wy + 2, fw - 4, fh - 4, avond ? '#17224d' : '#6bc8ff');
    r(wx + 2, wy + 13, fw - 4, fh - 15, avond ? '#2c3d75' : '#bdeaff');
    if (regen) {
      for (let i = 0; i < 12; i++) {
        const rx = wx + 3 + Math.floor(rnd(i * 3 + 1) * (fw - 6));
        const ry = wy + 2 + Math.floor(((rnd(i + 7) + t * (1.3 + rnd(i) * .5)) % 1) * (fh - 6));
        r(rx, ry, 1, 2, 'rgba(145,210,255,.65)');
      }
      for (let i = 0; i < 4; i++) {
        const dx = wx + 4 + i * 4 + (i > 1 ? 2 : 0), dy = wy + 3 + Math.floor(((rnd(i + 30) + t * .25) % 1) * (fh - 6));
        r(dx, dy, 1, 1, '#bfe6ff');
      }
    } else if (avond) {
      disk(wx + 17, wy + 6, 2, '#f7f0cf'); r(wx + 16, wy + 6, 1, 1, '#d9cfa3');
      for (const [sx, sy, f] of [[5, 6, 0], [10, 9, 2], [7, 15, 4]]) if (Math.sin(t * 2 + f) > -.4) r(wx + sx, wy + sy, 1, 1, '#fff6c9');
    } else {
      const mx = wx + 4 + Math.round((t * 1.4) % 10);
      r(mx, wy + 6, 6, 2, '#fff'); r(mx + 1, wy + 5, 4, 1, '#fff');
    }
    r(wx + 11, wy + 2, 2, fh - 4, avond ? '#8d796e' : '#fff4e0');
    r(wx + 2, wy + 12, fw - 4, 2, avond ? '#8d796e' : '#fff4e0');
    r(wx - 1, wy + fh, fw + 2, 2, avond ? '#7a645a' : '#e6d3b8');
    r(wx - 1, wy + fh + 2, fw + 2, 1, 'rgba(0,0,0,.22)');
    // Gordijnroede en geplooide gordijnen
    r(wx - 3, wy - 2, fw + 6, 1, avond ? '#3a271d' : '#6b4226');
    r(wx - 4, wy - 3, 2, 3, '#d99a12'); r(wx + fw + 2, wy - 3, 2, 3, '#d99a12');
    for (const [gx, s] of [[wx - 2, 1], [wx + fw - 3, -1]]) {
      const k1 = avond ? '#7e3848' : '#c85a68', k2 = avond ? '#99485a' : '#e27885', k3 = avond ? '#582330' : '#993c49';
      r(gx, wy, 5, fh - 1, k1); r(gx + (s > 0 ? 1 : 3), wy, 1, fh - 1, k2); r(gx + (s > 0 ? 3 : 0), wy, 1, fh - 1, k3);
      r(gx + (s > 0 ? 0 : 1), wy + 14, 4, 1, '#ffd23f');
    }
    // Ingelijst hartjesschilderij
    const fx = cx - 7, fy = G - 49;
    r(fx, fy, 14, 11, avond ? '#5a3622' : '#8a5430'); r(fx, fy, 14, 1, avond ? '#784b32' : '#b57444');
    r(fx + 2, fy + 2, 10, 7, avond ? '#d4c8b4' : '#f7eedc');
    hart(fx + 4, fy + 3, '#e0304a');
    // Boekenrek met gekleurde boeken
    const bx = cx + 26, by = G - 53;
    r(bx, by, 28, 23, avond ? '#4a2c1c' : '#6e4225');
    for (const sy of [by + 10, by + 21]) { r(bx - 1, sy, 30, 2, avond ? '#6e442c' : '#a86a3a'); r(bx - 1, sy, 30, 1, avond ? '#88563a' : '#c98852'); }
    const rek = [['#d8344a', 3, 8], ['#3f80c8', 2, 7], ['#ffd23f', 3, 9], ['#48a868', 2, 7], ['#9b6be0', 3, 8], ['#e07834', 3, 6], ['#52a8b8', 2, 8]];
    for (let s = 0; s < 2; s++) for (let i = 0, px = bx + 2; i < 6; i++) {
      const [k, bw, bh] = rek[(i + s * 3) % rek.length], sy = by + 10 + s * 11;
      r(px, sy - bh, bw, bh, k); r(px, sy - bh, 1, bh, 'rgba(255,255,255,.25)'); px += bw + 1 + (i === 2 ? 2 : 0);
    }
    // Kamerplant in terracotta pot
    const px = cx - 50, py = G + 10;
    r(px + 1, py - 5, 5, 5, '#c9643b'); r(px, py - 6, 7, 2, '#e38156'); r(px + 5, py - 5, 1, 5, '#964020'); r(px + 1, py - 6, 5, 1, '#4a2c18');
    const wieg = Math.round(Math.sin(t * 1.6));
    for (const [dx, dy, k] of [[3, -8, '#2f8f46'], [1 + wieg, -11, '#58c768'], [5, -10, '#2f8f46'], [0, -9, '#1d6b34'], [6 + wieg, -12, '#58c768'], [3, -13, '#58c768']]) {
      r(px + dx, py + dy, 2, 3, k);
    }
    // Extra aankleding aan de randen voor desktop
    if (breed()) {
      const kx = cx - 102, ky = G - 48;
      disk(kx, ky, 6, avond ? '#4a2c1c' : '#7a4a28'); disk(kx, ky, 4, avond ? '#dcd2c0' : '#fff8e8');
      r(kx, ky - 3, 1, 3, '#2a1230'); r(kx, ky, 2 + Math.floor(t) % 2, 1, '#e0304a');
      const sx = cx + 84, sy = G - 50;
      r(sx, sy, 18, 13, avond ? '#4a2c1c' : '#8a5430'); r(sx + 2, sy + 2, 14, 9, avond ? '#364a6b' : '#8ad0ff');
      r(sx + 2, sy + 7, 14, 4, avond ? '#264438' : '#58b85a'); r(sx + 11, sy + 3, 3, 3, '#ffe46b');
      const bx2 = cx + 116, by2 = G - 46;
      r(bx2, by2, 22, 52, avond ? '#4a2c1c' : '#6e4225');
      for (let j = 0; j < 3; j++) {
        r(bx2 - 1, by2 + 14 + j * 16, 24, 2, avond ? '#6e442c' : '#a86a3a');
        for (let i = 0; i < 5; i++) r(bx2 + 2 + i * 4, by2 + 6 + j * 16, 3, 8, rek[(i + j * 2) % rek.length][0]);
      }
    }
  }

  // Houten bureau (~76 breed) met lade, bureaulamp, mok, open boek en pennenbakje
  function bureau(cx, G, t, avond) {
    const dx = cx - 38, dy = G + 2;
    r(dx + 3, dy + 3, 3, 13, '#7a4421'); r(dx + 5, dy + 3, 1, 13, '#592f14');
    r(dx + 70, dy + 3, 3, 13, '#7a4421'); r(dx + 72, dy + 3, 1, 13, '#592f14');
    r(dx + 4, dy + 3, 68, 6, '#8a4f26'); r(dx + 4, dy + 8, 68, 1, '#6b3a1b');
    r(dx + 46, dy + 4, 22, 4, '#a86a38'); r(dx + 46, dy + 7, 22, 1, '#6b3a1b'); r(dx + 56, dy + 5, 2, 1, '#ffd23f');
    r(dx, dy, 76, 3, '#b5743c'); r(dx, dy, 76, 1, '#d99a5b'); r(dx, dy + 2, 76, 1, '#8a4f26');
    // Open boek in het midden voor haar
    r(cx - 7, dy - 1, 14, 2, '#4a3228');
    r(cx - 6, dy - 2, 5, 2, '#f7efe0'); r(cx + 1, dy - 2, 5, 2, '#f7efe0');
    r(cx - 1, dy - 2, 2, 2, '#cbbba0'); r(cx - 5, dy - 1, 3, 1, '#9aa2b5'); r(cx + 2, dy - 1, 3, 1, '#9aa2b5');
    // Pennenbakje
    r(cx - 15, dy - 5, 4, 5, '#4d88c7'); r(cx - 12, dy - 5, 1, 5, '#336299');
    r(cx - 15, dy - 7, 1, 2, '#ff5f6f'); r(cx - 14, dy - 8, 1, 3, '#ffd23f'); r(cx - 13, dy - 7, 1, 2, '#6be08a');
    // Mok met stoom
    r(cx + 8, dy - 4, 4, 4, '#e85a6b'); r(cx + 12, dy - 3, 1, 2, '#e85a6b'); r(cx + 9, dy - 4, 2, 1, '#4f2d16');
    for (let i = 0; i < 2; i++) { const p = (t * .8 + i * .5) % 1; r(cx + 9 + Math.round(Math.sin(p * 6)), dy - 5 - Math.round(p * 5), 1, 1, `rgba(255,255,255,${.8 * (1 - p)})`); }
    // Bureaulamp links
    const lx = dx + 3;
    r(lx, dy - 2, 5, 2, '#3b3f54'); r(lx + 1, dy - 11, 1, 9, '#5a607a'); r(lx + 2, dy - 13, 4, 2, '#5a607a');
    r(lx + 4, dy - 14, 5, 3, '#d8485a'); r(lx + 5, dy - 14, 3, 1, '#ff7a8a');
    if (avond) {
      gloed([lx + 6, dy - 11, 3, 1, '#ffe9a0'], () => {
        for (let j = 0; j < 11; j++) r(lx + 5 - Math.floor(j * .2), dy - 10 + j, 5 + j, 1, `rgba(255,232,140,${.17 * (1 - j / 14)})`);
      });
    }
  }

  return {
    // 1. Rustige regenachtige avond: warm lamplicht, net stapeltje boeken en knuffelhondje
    st_start: {
      stil: true,
      midden: () => [Math.round(h.W / 2), h.G - 2],
      beer: () => ({ x: Math.round(h.W / 2) + 25, y: h.G - 14, hoed: 'geen' }),
      teken(t) {
        const G = h.G, cx = Math.round(h.W / 2), dy = G + 2;
        kamer(t, true, true);
        const wip = Math.floor(t * 1.2) % 2;
        figuur('lang', cx - 6, G - 14 + wip);
        bureau(cx, G, t, true);
        hondje(cx - 27, dy - 12, t);
        // Schrijvend potlood en net stapeltje van 3 boeken rechts op het bureau
        const px = cx + 1 + Math.round(Math.sin(t * 10) * 2);
        r(px, dy - 3, 1, 2, '#ffd23f'); r(px, dy - 4, 1, 1, '#f2c4a0');
        for (const [i, k] of ['#d8344a', '#3f80c8', '#48a868'].entries()) boek(cx + 13, dy - 4 - i * 4, 11, k);
      }
    },

    // 2. Avond: boekenstapels groeien boven haar hoofd uit, hondje en beer rijzen mee
    st_stapel: {
      stil: true,
      midden: () => [Math.round(h.W / 2), h.G - 2],
      beer(f) {
        const G = h.G, cx = Math.round(h.W / 2);
        let rechts = 0, hop = 0;
        for (let k = 0; k < 6; k++) {
          const u = klem((f - (k * 2 + 1) * .06) / .14, 0, 1);
          if (u >= .72) { rechts++; if (u < 1) hop = -Math.round(Math.sin((u - .72) / .28 * Math.PI) * 3); }
        }
        return { x: cx + 13, y: G + 2 - rechts * 4 - 16 + hop, hoed: 'geen' };
      },
      teken(t, f) {
        const G = h.G, cx = Math.round(h.W / 2), dy = G + 2;
        kamer(t, true, true);
        figuur('lang', cx - 6, G - 14 + (Math.floor(t * 4) % 2 && f > .5 ? 1 : 0));
        bureau(cx, G, t, true);
        const kl = ['#d8344a', '#3f80c8', '#48a868', '#9b6be0', '#e07834', '#d99a12'];
        for (let i = 0; i < 12; i++) {
          const u = klem((f - i * .06) / .14, 0, 1);
          if (u <= 0) continue;
          const k = i >> 1, doelY = dy - (k + 1) * 4, startY = doelY - 46;
          const v = u < .72 ? (u / .72) ** 2 : 1 - Math.sin((u - .72) / .28 * Math.PI) * .12;
          boek(i % 2 ? cx + 13 : cx - 26, Math.round(startY + (doelY - startY) * v), 13, kl[(i * 5) % kl.length]);
        }
        // Knuffelhondje rijst mee op de linker boekenstapel
        let links = 0, hopL = 0;
        for (let k = 0; k < 6; k++) {
          const u = klem((f - k * 2 * .06) / .14, 0, 1);
          if (u >= .72) { links++; if (u < 1) hopL = -Math.round(Math.sin((u - .72) / .28 * Math.PI) * 3); }
        }
        hondje(cx - 25, dy - links * 4 - 12 + hopL, t);
        // Zweetdruppel en ? / ! naast haar hoofd (vrij van het hondje)
        const zy = G - 12 + Math.floor(t * 4) % 3;
        r(cx + 7, zy, 2, 2, '#6bc8ff'); r(cx + 7, zy - 1, 1, 1, '#bdeaff'); r(cx + 8, zy, 1, 1, '#fff');
        const fase = (t * 1.4) % 2;
        if (fase % 1 < .75) {
          const teken = fase < 1 ? '?' : '!', ty = G - 23 - Math.round(Math.sin((fase % 1) / .75 * Math.PI) * 3);
          gloed(() => schrijf(teken, cx - 9, ty, '#ffe46b'));
        }
      }
    },

    // 3. Pauze: gezellige avondzetel, koekjes, warme mok en slapende beer op het kleed
    st_pauze: {
      stil: true,
      midden: () => [Math.round(h.W / 2) - 10, h.G - 8],
      beer: () => ({ x: Math.round(h.W / 2) + 10, y: h.G - 2, slaap: true, hoed: 'geen' }),
      teken(t, f) {
        const W = h.W, G = h.G, cx = Math.round(W / 2);
        kamer(t, true);
        lampjes(6, Math.max(42, G - 64), W - 12, t, 8);
        // Staande lamp links
        const lx = cx - 46;
        r(lx - 2, G + 5, 7, 2, '#4a3020'); r(lx + 1, G - 24, 1, 29, '#6e4a30');
        r(lx - 3, G - 31, 9, 7, '#f2c47a'); r(lx - 2, G - 31, 7, 1, '#ffe4a8');
        gloed([lx - 2, G - 25, 7, 1, '#ffe9a0'], () => {
          for (let j = 0; j < 18; j++) r(lx - 3 - Math.floor(j * .2), G - 24 + j, 9 + Math.floor(j * .4), 1, `rgba(255,228,150,${.12 * (1 - j / 20)})`);
        });
        // Kleedje op de vloer
        const kx = cx - 28, ky = G + 7;
        r(kx, ky, 56, 9, '#b8563c'); r(kx + 2, ky + 1, 52, 7, '#d47a5a'); r(kx + 4, ky + 2, 48, 5, '#e6a078');
        for (let i = 0; i < 9; i += 2) { r(kx - 1, ky + i, 1, 1, '#ffe4a8'); r(kx + 56, ky + i, 1, 1, '#ffe4a8'); }
        // Dicht boek met bladwijzer op het kleed
        boek(cx - 24, G + 10, 11, '#3a6fb5');
        r(cx - 17, G + 13, 1, 2, '#e0304a'); r(cx - 16, G + 14, 1, 1, '#e0304a');
        // Zetel (rugleuning eerst, dan figuurtjes, dan voorkant + leuningen)
        const sx = cx - 24;
        r(sx + 2, G - 14, 36, 14, '#782b34'); r(sx + 3, G - 15, 34, 2, '#a8444e'); r(sx + 4, G - 13, 32, 10, '#c95d67');
        figuur('lang', cx - 19, G - 16);
        const loop = f < .35, px = loop ? cx + 66 - (f / .35) * 69 : cx - 3;
        figuur('kort', px, loop ? G - 14 : G - 17, { flip: true, stap: loop ? Math.floor(t * 7) % 2 : 0 });
        // Voorrand en armleuningen van de zetel over hun benen
        r(sx + 2, G - 1, 36, 5, '#a8444e'); r(sx + 3, G - 2, 17, 2, '#c95d67'); r(sx + 21, G - 2, 16, 2, '#c95d67');
        r(sx, G - 7, 4, 11, '#782b34'); r(sx + 1, G - 7, 3, 2, '#c95d67');
        r(sx + 36, G - 7, 4, 11, '#782b34'); r(sx + 36, G - 7, 3, 2, '#c95d67');
        r(sx + 2, G + 4, 2, 3, '#4a2c18'); r(sx + 36, G + 4, 2, 3, '#4a2c18');
        // Knuffelhondje op haar schoot, daarna warme mok bij haar en bordje koekjes bij hem
        hondje(cx - 20, G - 7, t);
        r(cx - 9, G - 6, 3, 3, '#fff'); r(cx - 8, G - 6, 1, 1, '#4f2d16');
        const st = (t * .8) % 1; r(cx - 8 + Math.round(Math.sin(st * 6)), G - 7 - Math.round(st * 4), 1, 1, `rgba(255,255,255,${.8 * (1 - st)})`);
        const bx = Math.round(px) - (loop ? 4 : 3), by = loop ? G - 4 : G - 5;
        r(bx, by, 7, 1, '#f2f2f7'); r(bx + 1, by + 1, 5, 1, '#cfd4e4');
        r(bx + 1, by - 1, 2, 1, '#c98a4a'); r(bx + 4, by - 1, 2, 1, '#c98a4a'); r(bx + 2, by - 2, 2, 1, '#e0a562');
        // Hartjes na het aanschuiven en kleine Z's boven slapende beer
        if (!loop) for (let i = 0; i < 2; i++) {
          const hf = (t * .45 + i * .5) % 1;
          hart(cx - 9 + Math.round(Math.sin(hf * 5 + i) * 3), G - 22 - Math.round(hf * 13), i ? '#ff9fb0' : '#ff4d6d');
        }
        for (let i = 0; i < 2; i++) {
          const zf = (t * .4 + i * .5) % 1, zx = cx + 22 + Math.round(zf * 4), zy = G - 6 - Math.round(zf * 11);
          r(zx, zy, 4, 1, '#ffe9a0'); r(zx + 2, zy + 1, 1, 1, '#ffe9a0'); r(zx + 1, zy + 2, 1, 1, '#ffe9a0'); r(zx, zy + 3, 4, 1, '#ffe9a0');
        }
      }
    },

    // 4. Berg van boeken beklimmen en juichen op de top
    st_berg: {
      stil: true,
      val: 'blaadjes',
      dag: ['#5fa8e8', '#ffe4b8'],
      midden(f) {
        const { gx, gy } = klim(f);
        return [Math.round(gx + 6), Math.round(gy + 10)];
      },
      beer(f) {
        const s = f <= .68 ? Math.max(0, (f / .68) * 6 - 2) : Math.min(6, 4 + ((f - .68) / .14) * 2);
        const { x, y, hop } = trapPos(s), na = f > .82 ? Math.round(Math.abs(Math.sin((f - .82) * 45)) * 3) : 0;
        return { x: Math.max(Math.round(h.W / 2) - 56, x - 4 - 10 * klem(s - 5, 0, 1)), y: y - 16 - hop - na, hoed: 'geen' };
      },
      teken(t, f) {
        const W = h.W, G = h.G, cx = Math.round(W / 2), base = G + 8;
        const th = Math.min(11, Math.max(5, Math.floor((base - 68) / 6))), topY = base - 6 * th;
        heuvels(G - 10, 7, .03, '#88c98e'); heuvels(G - 3, 5, .05, '#66ab6e', 2); grond('#98da72', '#64b856', '#4a9840');
        if (breed()) { boom(W * .1, G + 3, 13, ['#267a3e', '#42a858', '#78d482']); boom(W * .9, G + 3, 12, ['#267a3e', '#42a858', '#78d482']); }
        // 6 grote boeken als getrapte berg (binnen W/2 ± 55)
        const lagen = [
          [cx - 52, 105, '#c9384a', '#8f2030', '#eb6272', 0],
          [cx - 45, 91, '#3b78bd', '#254e82', '#6ba2e0', 1],
          [cx - 38, 77, '#3c9958', '#246638', '#6ac482', 0],
          [cx - 31, 63, '#d98a26', '#9c5a12', '#f5b556', 1],
          [cx - 24, 49, '#8858c2', '#58348a', '#b38ae6', 0],
          [cx - 17, 33, '#d44c7a', '#962b52', '#f282a8', 1]
        ];
        lagen.forEach(([x, w, k, d, l, rechts], i) => {
          const y = base - (i + 1) * th;
          r(x, y, w, th, k); r(x, y, w, 1, l); r(x, y + th - 1, w, 1, d);
          const rx = rechts ? x + w - 12 : x + 2;
          r(rx, y + 1, 10, th - 2, d); r(rx + 2, y + 2, 6, 1, '#ffd23f');
          if (th > 7) r(rx + 2, y + 4, 6, 1, 'rgba(255,255,255,.45)');
          const px = rechts ? x + 2 : x + 13, pw = w - 15;
          r(px, y + 1, pw, th - 2, '#f5ebd6'); r(px, y + th - 2, pw, 1, '#d9cab0');
          for (let j = 3; j < th - 2; j += 2) r(px + 2, y + j, pw - 4, 1, '#dfd2b8');
        });
        // Rode vlag met hartje op de top (blijft >= 44 px onder de bovenrand)
        const vx = cx + 14;
        r(vx, topY - 19, 1, 19, '#e8ecf5'); r(vx, topY - 20, 1, 1, '#ffd23f');
        for (let i = 0; i < 11; i++) { const w = Math.round(Math.sin(t * 5 + i * .5)); r(vx + 1 + i, topY - 19 + w, 1, 7, i % 4 === 3 ? '#a3142f' : '#e0304a'); }
        hart(vx + 3, topY - 18, '#fff');
        // Klimmende en juichende figuur
        const { gx, gy, opTop, stap } = klim(f);
        figuur('lang', gx, gy, opTop ? { armen: 'hoog' } : { stap });
        if (opTop) for (const [i, [dx, dy]] of [[-5, -3], [15, -4], [-3, 6], [14, 5]].entries()) if (Math.sin(t * 7 + i * 1.9) > 0) {
          r(gx + dx, gy + dy - 1, 1, 3, '#ffe46b'); r(gx + dx - 1, gy + dy, 3, 1, '#ffe46b');
        }
      }
    },

    // 5. Slotfeest in de avondweide met trofee, vuurwerk en juichende figuurtjes
    st_feest: {
      zonderKoppel: true,
      hoed: 'baret',
      val: 'confetti',
      nacht: true,
      teken(t) {
        const W = h.W, G = h.G;
        vuurwerk(t, .5);
        heuvels(G - 10, 7, .03, '#2d5a4a'); heuvels(G - 3, 5, .05, '#1f4438', 2); grond('#3f8a4c', '#2b6838', '#1e4d2a');
        boom(W * .08, G + 4, breed() ? 15 : 10, ['#1b4d32', '#2b6e44', '#4a9862']);
        boom(W * .91, G + 3, breed() ? 14 : 9, ['#1b4d32', '#2b6e44', '#4a9862']);
        if (breed()) boom(W * .19, G + 1, 9, ['#1b4d32', '#2b6e44', '#4a9862']);
        lampjes(0, 6, W, t, 12);
        // Nette boekenstapel met hartjestrofee rond W * .45
        const tx = Math.round(W * .45) - 7;
        gloed(() => {
          for (const [i, k] of ['#d8344a', '#3f80c8', '#48a868', '#9b6be0'].entries()) boek(tx, G + 6 - i * 4, 14 - i, k);
          r(tx + 3, G - 8, 6, 2, '#6b4226'); r(tx + 4, G - 9, 4, 1, '#ffd23f');
          r(tx + 5, G - 11, 2, 2, '#ffd23f'); hart(tx + 3, G - 16, '#ff4d6d');
          if (Math.floor(t * 4) % 2) r(tx + 4, G - 15, 1, 1, '#fff');
        });
        // Juichend koppel met baret op x ≈ W * .62 en knuffelhondje rechts op het gras
        gloed(() => {
          const wip = Math.floor(t * 2.4) % 2, kx = Math.round(W * .62), ky = G + 12;
          figuur('lang', kx, ky - 20 + 1 - wip, { hoed: 'baret', armen: 'hoog' });
          figuur('kort', kx + 12, ky - 21 + wip);
          hondje(kx + 26, ky - 12, t, { warm: false });
          const hf = (t * .4) % 1;
          hart(kx + 9 + Math.round(Math.sin(hf * 6) * 2), ky - 26 - Math.round(hf * 14), hf < .8 ? '#ff4d6d' : '#ff9fb0');
        });
      }
    }
  };

  // Positie langs de 6 traptreden van de boekenberg
  function trapPos(s) {
    const G = h.G, cx = Math.round(h.W / 2), base = G + 8, th = Math.min(11, Math.max(5, Math.floor((base - 68) / 6)));
    const treden = [[cx - 52, base], [cx - 50, base - th], [cx - 43, base - th * 2], [cx - 36, base - th * 3], [cx - 29, base - th * 4], [cx - 22, base - th * 5], [cx + 1, base - th * 6]];
    const k = Math.min(5, Math.floor(s)), p = s >= 6 ? 1 : s - k, [x0, y0] = treden[k], [x1, y1] = treden[k + 1];
    return { x: x0 + (x1 - x0) * p, y: y0 + (y1 - y0) * p, hop: s >= 6 ? 0 : Math.round(Math.sin(p * Math.PI) * 6) };
  }
  function klim(f) {
    const s = Math.min(6, (f / .68) * 6), { x, y, hop } = trapPos(s), opTop = f >= .68;
    const juich = opTop ? Math.round(Math.abs(Math.sin((f - .68) * 28)) * 4) : 0;
    return { gx: x, gy: y - 20 - hop - juich, opTop, stap: Math.floor(s * 2) % 2 };
  }
});
