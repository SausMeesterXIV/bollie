// Eenmalige trailer. De teksten staan versleuteld in kast.bin (zie "film" in cadeautjes.json).
const Film = (() => {
  const MAAT = 2.4, ACHTSTE = MAAT / 8; // 100 bpm, 4 tellen per maat
  const UUR = {
    nieuwjaar: [23, 23.5], winter: [8, 12], valentijn: [17, 20.2], lente: [7.5, 12], pasen: [10, 14], zomer: [16, 20.4], herfst: [15, 19.5], verjaardag: [12, 16], halloween: [22, 23], jubileum: [18.6, 20.6], sinterklaas: [21, 22], kerst: [17.5, 21],
    st_start: [12, 12.5], st_stapel: [12, 12.5], st_pauze: [12, 12.5], st_berg: [14, 17], st_feest: [21, 22]
  };
  const KLOK = { nieuwjaar: 7, sinterklaas: 3, kerst: 21, zomer: 9 }; // begin van de animatie, zodat slee en boot in beeld komen

  /* ---------- Muziek: zelfgemaakte chiptune ---------- */
  const noot = { C: 48, D: 50, F: 53, G: 55, A: 57, Bb: 58, B: 59 };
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
    }
  };
  const MELODIE = [[2, , 3, 2, 1, , 2, ,], [3, , 2, 1, 0, , 1, 2], [0, 1, 2, 3, , 3, 2, ,], [4, , 3, , 2, , , ,]];
  function partituur(stijl = 'jaar') {
    const S = STIJL[stijl] || STIJL.jaar, e = [], zet = (t, soort, n, d, v) => e.push({ t, soort, n, d, v });
    S.loop.forEach((naam, m) => {
      const a = akkoord(naam), s = S.sfeer(m), t0 = m * MAAT, T = i => t0 + i * ACHTSTE;
      if (s === 'intro') { a.slice(0, 4).forEach((n, i) => zet(T(i), 'klok', n + 12, 2, .5)); zet(t0, 'bas', a[0] - 12, MAAT, .7); if (stijl === 'jaar' && m === 2) for (let i = 0; i < 8; i++) zet(T(i), 'ruis', 0, .05, .08 + i * .04); return; }
      if (s === 'slot') { a.forEach((n, i) => zet(T(i * .5), 'klok', n + 12, 3, .6)); zet(t0, 'bas', a[0] - 12, MAAT, .8); return; }
      for (let i = 0; i < 8; i++) {
        const mel = MELODIE[m % 4][i];
        if (s === 'opbouw') { zet(T(i), 'blok', a[i % 4] + 12 + (i > 3 ? 12 : 0), .2, .35); zet(T(i), 'ruis', 0, .06, .15 + i * .05); zet(T(i), 'bas', a[0] - 12, .25, .7); continue; }
        if (mel !== undefined) zet(T(i), s === 'klok' || s === 'zacht' || s === 'bel' ? 'klok' : 'lead', a[mel] + (s === 'spook' ? 0 : 12), s === 'klok' || s === 'zacht' ? 1.4 : .5, .55);
        zet(T(i), 'bas', a[i % 4 === 3 ? 2 : 0] - 12, .26, s === 'zacht' || s === 'klok' ? .4 : .7);
        if (s !== 'zacht') for (const h of [0, .5]) zet(T(i + h), 'arp', a[(i * 2 + h * 2) % 4] + 12, .12, s === 'klok' ? .1 : .17);
        if (s === 'vol' || s === 'bel') { if (i % 4 === 0) zet(T(i), 'kick', 0, .15, .8); if (i % 4 === 2 && s === 'vol') zet(T(i), 'ruis', 0, .12, .32); zet(T(i), 'hihat', 0, .04, s === 'bel' ? .22 : .1); if (s === 'bel') zet(T(i + .5), 'hihat', 0, .04, .12); }
        if (s === 'spook' && i % 4 === 0) zet(T(i), 'kick', 0, .2, .6);
      }
    });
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
    f.scenes.forEach(([thema, klein, zin], i) => erbij(MAAT * 2, { thema, klein, zin, soort: i % 2 ? 'blokjes' : 'iris' }));
    // De beer alleen, klikbaar voor een kus
    if (f.kus) erbij(MAAT * 2, { thema: 'lente', groot: f.kus[0], zin: f.kus[1], soort: 'iris', alleen: true, uur: [18.7, 20.2] });
    S.montage.forEach(thema => erbij(MAAT / 6, { thema, snel: true }));
    erbij(MAAT * 2, { thema: S.slot, groot: f.slot[0], zin: f.slot[1], soort: 'iris', slot: 1 });
    erbij(MAAT * 2, { thema: S.slot, groot: f.slot[2], zin: f.slot[3], soort: 'iris', slot: 2 });
    return { l, totaal: t };
  }

  function speel(f, klaar) {
    const $ = id => document.getElementById(id), smal = innerWidth < 600, { l, totaal } = tijdlijn(f), noten = partituur(f.stijl || 'jaar');
    let tikken = 0, ctx = null, muziek = null, t = 0, start = 0, volgende = 0, nu = null, voorbij = false, sprong = 0;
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
      nu = s;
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
      if (!s.thema) return { zwart: true };
      // Handje komt aangevlogen (vanaf 1,1 s) en tikt twee keer op de beer
      const TIK = [2.1, 3.2], hand = s.alleen && p > 1.1 ? { f: Math.min(1, (p - 1.1) / .8), druk: TIK.some(x => p >= x && p < x + .25) } : null;
      if (!s.alleen) tikken = 0; else if (p >= TIK[tikken]) { tikken++; Wereld.aai(); }
      const [u1, u2] = s.uur || UUR[s.thema], deel = s.slot ? (f2 + s.slot - 1) / 2 : s.snel ? .5 : f2;
      // eerste helft van het slot loopt zonder overgang door in de tweede
      const open = s.snel || s.slot === 2 ? 1 : Math.min(1, p / .5), dicht = s.snel || s.slot === 1 ? 1 : Math.min(1, rest / (s.slot ? 1.2 : .45));
      return { thema: s.thema, f: deel, uur: u1 + (u2 - u1) * f2, klok: (KLOK[s.thema] ?? 5) + (s.slot === 2 ? s.d : 0) + p, zicht: Math.min(open, dicht), soort: s.soort, hop: !!s.slot || !!s.alleen, alleen: s.alleen, hand };
    });
    return { stop, naar: x => { sprong += x - t; t = x; volgende = noten.findIndex(n => n.t >= x); if (volgende < 0) volgende = noten.length; }, totaal };
  }
  return { speel, partituur, maakMuziek };
})();
