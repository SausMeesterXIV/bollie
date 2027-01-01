// Eenmalige trailer. De teksten staan versleuteld in kast.bin (zie "film" in cadeautjes.json).
const Film = (() => {
  const MAAT = 2.4, ACHTSTE = MAAT / 8; // 100 bpm, 4 tellen per maat
  const UUR = {
    nieuwjaar: [23, 23.5], winter: [8, 12], valentijn: [17, 20.2], lente: [7.5, 12], pasen: [10, 14], zomer: [16, 20.4], herfst: [15, 19.5], verjaardag: [12, 16], halloween: [22, 23], jubileum: [18.6, 20.6], sinterklaas: [21, 22], kerst: [17.5, 21],
    st_start: [12, 12.5], st_stapel: [12, 12.5], st_pauze: [12, 12.5], st_berg: [14, 17], st_feest: [21, 22],
    rs_druk: [10, 11], rs_koffer: [9, 10], rs_regen: [13, 14], rs_nat: [13, 14], rs_zee: [11, 14], rs_koe: [10, 13], rs_berg: [22, 23], rs_deur: [19.5, 20.5], rs_samen: [20.5, 21.5], rs_kus: [21.5, 22], rs_heli: [21, 21.5],
    gm_zon: [12, 12], gm_film: [12, 12], gm_tv: [12, 12], gm_slaap: [12, 12], gm_duif: [11, 13], gm_kalender: [12, 12], gm_ballon: [12, 12], gm_brief: [12, 12],
    sip_feest: [12, 12], sip_werk: [12, 12], sip_ruimte: [12, 12], sip_doek: [12, 12], sip_lek: [12, 12], sip_pijl: [12, 12], sip_rechter: [12, 12], sip_slot: [12, 12]
  };
  const KLOK = { nieuwjaar: 7, sinterklaas: 3, kerst: 21, zomer: 9 }; // begin van de animatie, zodat slee en boot in beeld komen

  /* ---------- Muziek: zelfgemaakte chiptune ---------- */
  const noot = { C: 48, D: 50, E: 52, F: 53, G: 55, A: 57, Bb: 58, B: 59 };
  const akkoord = n => { const m = n.endsWith('m'), g = noot[m ? n.slice(0, -1) : n]; return [g, g + (m ? 3 : 4), g + 7, g + 12, g + (m ? 15 : 16)]; };
  const STIJL = {
    jaar: {
      loop: 'C F G | C G | Am F | F C | C G | Am F | D A | Bm G | D A | Dm Bb | F C | F G | C Am | F G | G | C F G C'.split(/[ |]+/),
      sfeer: m => m < 3 ? 'intro' : m < 5 ? 'vol' : m < 7 ? 'klok' : m < 9 ? 'zacht' : m < 19 ? 'vol' : m < 21 ? 'spook' : m < 23 ? 'zacht' : m < 27 ? 'bel' : m < 29 ? 'zacht' : m === 29 ? 'opbouw' : m < 33 ? 'vol' : 'slot',
      montage: ['lente', 'zomer', 'herfst', 'pasen', 'verjaardag', 'kerst'],
      slot: 'nieuwjaar'
    },
    studeren: {
      loop: 'C F | C G | Am F | F C | F G | C F G C'.split(/[ |]+/),
      sfeer: m => m < 2 ? 'intro' : m < 4 ? 'zacht' : m < 6 ? 'klok' : m < 8 ? 'zacht' : m < 13 ? 'vol' : 'slot',
      montage: [],
      slot: 'st_feest'
    },
    reis: {
      loop: 'C G | C Am F | C F G | Am Em F | Am F G | F C G | C F C | Am F G | Am F G | F C F G | F G C | C | C F G C'.split(/[ |]+/),
      sfeer: m => m < 2 ? 'intro' : m < 5 ? 'zacht' : m < 8 ? 'bel' : m < 11 ? 'klok' : m < 14 ? 'bel' : m < 17 ? 'vol' : m < 20 ? 'bel' : m < 23 ? 'vol' : m === 24 ? 'klop' : m < 26 ? 'zacht' : m < 30 ? 'vol' : m < 32 ? 'zacht' : m === 32 ? 'slot' : m === 33 ? 'stil' : m < 37 ? 'vol' : 'slot',
      montage: [],
      slot: 'rs_samen'
    }
  };
  // Zelfde muziek als de studeerfilm: helemaal, dan nog eens, met hetzelfde slot. Bij "Einde" (-1) is het stil.
  const STUDEERMATEN = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, -1, 10, 11, 12, 13];
  STIJL.morgen = { loop: STUDEERMATEN.map(m => STIJL.studeren.loop[Math.max(0, m)]), sfeer: m => STUDEERMATEN[m] < 0 ? 'stil' : STIJL.studeren.sfeer(STUDEERMATEN[m]), tel: STUDEERMATEN, montage: [], slot: 'gm_ballon' };
  // Vijfde film: dezelfde studeermuziek, op de lengte van deze film
  const SIPMATEN = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 4, 5, 6, 7, 8, 9, 10, 11, 12, 9, 10, 11, 12, 9, 10, 11, 12, 13];
  STIJL.sip = { loop: SIPMATEN.map(m => STIJL.studeren.loop[m]), sfeer: m => STIJL.studeren.sfeer(SIPMATEN[m]), tel: SIPMATEN, montage: [], slot: 'sip_slot' };
  const MELODIE = [[2, , 3, 2, 1, , 2, ,], [3, , 2, 1, 0, , 1, 2], [0, 1, 2, 3, , 3, 2, ,], [4, , 3, , 2, , , ,]];
  function partituur(stijl = 'jaar') {
    const S = STIJL[stijl] || STIJL.jaar, e = [], zet = (t, soort, n, d, v) => e.push({ t, soort, n, d, v });
    S.loop.forEach((naam, m) => {
      const a = akkoord(naam), s = S.sfeer(m), t0 = m * MAAT, T = i => t0 + i * ACHTSTE;
      if (s === 'stil') return;
      if (s === 'intro') { a.slice(0, 4).forEach((n, i) => zet(T(i), 'klok', n + 12, 2, .5)); zet(t0, 'bas', a[0] - 12, MAAT, .7); if (stijl === 'jaar' && m === 2) for (let i = 0; i < 8; i++) zet(T(i), 'ruis', 0, .05, .08 + i * .04); return; }
      if (s === 'klop') { zet(t0, 'bas', a[0] - 12, MAAT, .5); for (const i of [1, 2, 3]) { zet(T(i), 'kick', 0, .15, .9); zet(T(i), 'ruis', 0, .05, .3); } return; } // klop klop klop
      if (s === 'slot') { a.forEach((n, i) => zet(T(i * .5), 'klok', n + 12, 3, .6)); zet(t0, 'bas', a[0] - 12, MAAT, .8); return; }
      for (let i = 0; i < 8; i++) {
        const mel = MELODIE[(S.tel ? S.tel[m] : m) % 4][i];
        if (s === 'opbouw') { zet(T(i), 'blok', a[i % 4] + 12 + (i > 3 ? 12 : 0), .2, .35); zet(T(i), 'ruis', 0, .06, .15 + i * .05); zet(T(i), 'bas', a[0] - 12, .25, .7); continue; }
        if (mel !== undefined) zet(T(i), s === 'klok' || s === 'zacht' || s === 'bel' ? 'klok' : 'lead', a[mel] + (s === 'spook' ? 0 : 12), s === 'klok' || s === 'zacht' ? 1.4 : .5, .55);
        zet(T(i), 'bas', a[i % 4 === 3 ? 2 : 0] - 12, .26, s === 'zacht' || s === 'klok' ? .4 : .7);
        if (s !== 'zacht') for (const h of [0, .5]) zet(T(i + h), 'arp', a[(i * 2 + h * 2) % 4] + 12, .12, s === 'klok' ? .1 : .17);
        if (s === 'vol' || s === 'bel') { if (i % 4 === 0) zet(T(i), 'kick', 0, .15, .8); if (i % 4 === 2 && s === 'vol') zet(T(i), 'ruis', 0, .12, .32); zet(T(i), 'hihat', 0, .04, s === 'bel' ? .22 : .1); if (s === 'bel') zet(T(i + .5), 'hihat', 0, .04, .12); }
        if (s === 'spook' && i % 4 === 0) zet(T(i), 'kick', 0, .2, .6);
      }
    });
    if (stijl === 'sip') {
      const VAN = [1, 4, 7, 11, 14, 17, 21, 26], op = (scene, f) => MAAT * (VAN[scene] + f * (scene === 7 ? 6 : VAN[scene + 1] - VAN[scene])), plof = (t, v = .8) => { zet(t, 'kick', 0, .25, v); zet(t, 'ruis', 0, .15, v * .5); };
      plof(op(0, .625), 1); for (let i = 0; i < 10; i++) zet(op(0, .67) + i * .07, 'klok', i % 2 ? 88 : 84, .12, .3);
      for (let i = 0; i < 6; i++) zet(op(1, .375) + i * .1, 'ruis', 0, .05, .25); plof(op(1, .5), .8);
      [84, 81, 77, 72, 69, 65].forEach((n, i) => zet(op(2, .47) + i * .16, 'klok', n, .5, .4));
      for (const k of [.57, .64, .71]) { zet(op(3, k), 'ruis', 0, .22, .35); zet(op(3, k) + .1, 'klok', 91, .15, .25); }
      zet(op(3, .845), 'lead', 46, .55, .8); zet(op(3, .91), 'lead', 43, .4, .8);
      for (let i = 0; i < 6; i++) zet(op(4, .04) + i * .3, 'klok', i % 2 ? 76 : 81, .3, .3);
      zet(op(4, .61), 'ruis', 0, .7, .4);
for (let i = 0; i < 18; i++) zet(op(5, .1 + i * .025), 'hihat', 0, .05, .12 + i * .012);
      zet(op(5, .6), 'ruis', 0, .9, .45); zet(op(5, .8), 'ruis', 0, .5, .35); zet(op(5, .85), 'klok', 64, .5, .5); zet(op(5, .85) + .2, 'klok', 60, .7, .5);
      for (const i of [0, 1, 2]) zet(op(6, .42 + i * .0233), 'klok', i < 2 ? 76 : 88, .2, .5);
      for (let i = 0; i < 6; i++) zet(op(6, .527) + i * .1, 'lead', 38 - i % 2, .14, .7);
      plof(op(6, .625), .9); [67, 72, 76, 79].forEach(n => zet(op(6, .63), 'klok', n, 1.5, .4));
      for (let i = 0; i < 11; i++) zet(op(6, .76) + i * .155, 'lead', i % 2 ? 73 : 76, .15, .4); zet(op(6, .905), 'klok', 60, .8, .6);
      for (const k of [.19, .222, .254]) plof(op(6, k), .9);
      zet(op(7, .05), 'ruis', 0, 1.3, .2); [.14, .21, .265, .32].forEach((f, n) => { plof(op(7, f), 1); [72, 76, 79].forEach((k, i) => zet(op(7, f) + .08 + i * .07, 'klok', k + n * 4, .8, .5)); });
    }
    if (stijl === 'reis') {
      const flits = MAAT * (11 + 3 * .52); zet(flits, 'ruis', 0, .3, 1); zet(flits + .12, 'hihat', 0, .08, .5); // klik van de flitspaal
      zet(MAAT * (30 + 3 * .36), 'ruis', 0, .4, .35); // walvis spuit
      const h0 = MAAT * 34, h1 = .42 * 9.6;
      for (let dt = 0, k = 0; dt < h1; dt += .1, k++) zet(h0 + dt, 'ruis', 0, .05, k % 2 ? .1 : .16);
      for (let dt = .08, k = 0; dt < 1.2; k++) {
        const u = dt / 1.2;
        zet(h0 + h1 + dt, 'ruis', 0, .05 + u * .02, (k % 2 ? .1 : .15) * (1 - u * .8));
        dt += .1 + .2 * u;
      }
      const kusT = MAAT * (34 + 4 * .64);
      [72, 76, 79, 84].forEach((n, i) => zet(kusT + i * .1, 'klok', n, 1.4, .5));
    }
    return e.sort((x, y) => x.t - y.t);
  }
  function maakMuziek(ctx) {
    const hoofd = ctx.createGain(), filter = ctx.createBiquadFilter(), pers = ctx.createDynamicsCompressor(), stil = ctx.createGain();
    filter.type = 'lowpass'; filter.frequency.value = 5200; hoofd.gain.value = .28;
    hoofd.connect(filter).connect(pers).connect(stil).connect(ctx.destination);
    const ruis = ctx.createBuffer(1, ctx.sampleRate / 2, ctx.sampleRate); ruis.getChannelData(0).forEach((_, i, d) => { d[i] = Math.random() * 2 - 1; });
    const speel = ({ soort, n, d, v }, t) => {
      const g = ctx.createGain(); let bron;
      if (soort === 'ruis' || soort === 'hihat') {
        bron = ctx.createBufferSource(); bron.buffer = ruis; const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = soort === 'hihat' ? 6000 : 1500; bron.connect(hp).connect(g);
      } else {
        bron = ctx.createOscillator(); bron.type = { bas: 'triangle', klok: 'triangle', kick: 'sine' }[soort] || 'square'; bron.connect(g);
        if (soort === 'kick') { bron.frequency.setValueAtTime(140, t); bron.frequency.exponentialRampToValueAtTime(45, t + .12); } else bron.frequency.value = 440 * 2 ** ((n - 69) / 12);
        if (bron.type === 'square') v *= .5;
      }
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .008); g.gain.exponentialRampToValueAtTime(.0008, t + d);
      g.connect(hoofd); bron.start(t); bron.stop(t + d + .02);
    };
    return { speel, stil };
  }

  /* ---------- Tijdlijn ---------- */
  function tijdlijn(f) {
    const S = STIJL[f.stijl || 'jaar'], l = []; let t = 0;
    const erbij = (d, x) => { l.push({ van: t, d, ...x }); t += d; };
    f.intro.forEach(([klein, groot, zin]) => erbij(MAAT, { klein, groot, zin }));
    // zin2 is de clou: die vervangt de zin halverwege de scène
    f.scenes.forEach(([thema, klein, zin, zin2, maten = 2, door, bij], i) => erbij(MAAT * maten, { thema, klein, zin, zin2, door, bij, soort: i % 2 ? 'blokjes' : 'iris' }));
    // De beer alleen, klikbaar voor een kus
    if (f.kus) erbij(MAAT * 2, { thema: 'lente', groot: f.kus[0], zin: f.kus[1], soort: 'iris', alleen: true, uur: [18.7, 20.2] });
    S.montage.forEach(thema => erbij(MAAT / 6, { thema, snel: true }));
    erbij(MAAT * (f.slot[4] || 2), { thema: S.slot, groot: f.slot[0], zin: f.slot[1], soort: 'iris', slot: 1 });
    erbij(MAAT * 2, { thema: S.slot, groot: f.slot[2], zin: f.slot[3], soort: 'iris', slot: 2 });
    if (f.na) erbij(MAAT * 3, { klein: f.na[0], groot: f.na[1], thema: f.na[2], soort: 'iris', na: true }); // toemaatje na het slot
    if (f.einde) erbij(MAAT, { groot: f.einde });
    if (f.toegift) { const [thema, klein, zin, zin2] = f.toegift; erbij(MAAT * 4, { thema, klein, zin, zin2, soort: 'iris', toegift: true }); }
    return { l, totaal: t };
  }

  function speel(f, klaar) {
    const $ = id => document.getElementById(id), smal = innerWidth < 600, { l, totaal } = tijdlijn(f), noten = partituur(f.stijl || 'jaar');
    let tikken = 0, ctx = null, muziek = null, t = 0, start = 0, volgende = 0, nu = null, clou = false, voorbij = false, sprong = 0;
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); ctx.resume(); muziek = maakMuziek(ctx); start = ctx.currentTime + .1; } catch { ctx = null; }

    const stop = () => {
      if (voorbij) return; voorbij = true;
      document.removeEventListener('visibilitychange', zicht); removeEventListener('keydown', toets);
      $('filmstop').onclick = $('filmgeluid').onclick = null;
      if (ctx) { muziek.stil.gain.setTargetAtTime(0, ctx.currentTime, .15); setTimeout(() => ctx.close(), 900); }
      Wereld.film(null); klaar();
    };
    const zicht = () => { if (ctx) document.hidden ? ctx.suspend() : ctx.resume(); };
    const toets = e => { if (e.key === 'Escape') stop(); };
    document.addEventListener('visibilitychange', zicht); addEventListener('keydown', toets);
    $('filmstop').onclick = stop;
    let uit = false;
    $('filmgeluid').onclick = () => { uit = !uit; if (ctx) muziek.stil.gain.setTargetAtTime(uit ? 0 : 1, ctx.currentTime, .05); Wereld.tekst($('filmgeluid'), uit ? 'Geluid aan' : 'Geluid uit'); };
    Wereld.tekst($('filmgeluid'), 'Geluid uit'); Wereld.tekst($('filmstop'), 'Overslaan');

    function toon(s) {
      nu = s; clou = false;
      const kaart = !s.thema, el = $('filmtekst');
      el.className = kaart ? 'kaart' : ''; el.replaceChildren();
      for (const [zin, px, kleur] of [[s.klein, smal ? 3 : 4, '#ffe46b'], [s.groot, kaart || s.slot || s.alleen ? (smal ? 4 : 7) : 4, '#fff'], [s.zin, smal ? 2 : 4, '#fff']]) {
        if (!zin) continue;
        const p = document.createElement('p'); Wereld.tekst(p, zin, { px: zin === s.groot && zin.length > 14 ? (smal ? 3 : 5) : px, kleur }); el.append(p);
      }
    }
    Wereld.film(dt => {
      t = (ctx && ctx.state === 'running' ? Math.max(0, ctx.currentTime - start) : t - sprong + dt) + sprong;
      if (muziek && ctx.state === 'running') while (volgende < noten.length && noten[volgende].t + start - sprong < ctx.currentTime + .4) { const n = noten[volgende++], op = n.t + start - sprong; if (op > ctx.currentTime - .02) muziek.speel(n, Math.max(op, ctx.currentTime)); }
      if (t >= totaal) { stop(); return null; }
      const s = l.findLast(x => t >= x.van) || l[0], f2 = (t - s.van) / s.d, p = t - s.van, rest = s.d - p;
      if (s !== nu) toon(s);
      if (s.zin2 && !clou && f2 >= (s.bij || .52)) { clou = true; const el = $('filmtekst'), q = document.createElement('p'); Wereld.tekst(q, s.zin2, { px: smal ? 2 : 4 }); el.lastElementChild.replaceWith(q); }
      if (!s.thema) return { zwart: true };
      // Handje komt aangevlogen (vanaf 1,1 s) en tikt twee keer op de beer
      const TIK = [2.1, 3.2], hand = s.alleen && p > 1.1 ? { f: Math.min(1, (p - 1.1) / .8), druk: TIK.some(x => p >= x && p < x + .25) } : null;
      if (!s.alleen) tikken = 0; else if (p >= TIK[tikken]) { tikken++; Wereld.aai(); }
      const [u1, u2] = s.uur || UUR[s.thema], deel = s.slot ? (f2 + s.slot - 1) / 2 : s.snel ? .5 : f2;
      // eerste helft van het slot loopt zonder overgang door in de tweede
      const zacht = u => u * u * (3 - 2 * u);
      let open = s.snel || s.slot === 2 || s.door === 'in' ? 1 : Math.min(1, p / .5);
      if (s.toegift && p < 1.9) {
        const u = p / 1.9;
        open = u <= .25 ? .31 * zacht(u / .25) : u <= .60 ? .31 : .31 + .69 * zacht((u - .60) / .40);
      }
      let dicht = s.snel || s.slot === 1 || s.door === 'uit' ? 1 : Math.min(1, rest / (s.slot ? 1.2 : .45));
      if (s.na && rest < 2.0) {
        const u = 1 - rest / 2.0;
        dicht = u <= .55 ? 1 - .60 * zacht(u / .55) : u <= .82 ? .40 : Math.max(0, .40 * (1 - (u - .82) / .18));
      } else if (s.toegift && rest < 1.3) {
        const u = 1 - rest / 1.3;
        dicht = u <= .55 ? 1 - .64 * zacht(u / .55) : u <= .78 ? .36 : Math.max(0, .36 * (1 - (u - .78) / .22));
      }
      return { brief: f.brief, thema: s.thema, f: deel, uur: u1 + (u2 - u1) * f2, klok: (KLOK[s.thema] ?? 5) + (s.slot === 2 ? l[l.indexOf(s) - 1].d : 0) + p, zicht: Math.min(open, dicht), soort: s.soort, hop: !!s.slot || !!s.alleen, alleen: s.alleen, hand };
    });
    return { stop, naar: x => { sprong += x - t; t = x; volgende = noten.findIndex(n => n.t >= x); if (volgende < 0) volgende = noten.length; }, totaal };
  }
  return { speel, partituur, maakMuziek };
})();
