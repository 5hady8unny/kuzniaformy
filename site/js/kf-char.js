/* Kuźnia Formy — postać trenera: renderer warstw (ciało, twarz, włosy, strój), animacja i charakter.
   Wspólne dla kreatora (kreator.html) i aplikacji (asystent, ekran Dziś). Dane: localStorage "kf.trainer". */
"use strict";
(function () {
  const M = window.KF_MANIFEST, BASE = "img/kf/";
  const W = 450, H = 830, HEAD = 30; // HEAD: zapas nad głową (kucyk / irokez nie są ucinane)
  const KEY = "kf.trainer";
  const MOODS = [["neutral", "Spokój"], ["motivated", "Motywacja"], ["happy", "Radość"], ["laugh", "Śmiech"], ["warning", "Ostrzega"], ["irritated", "Irytacja"], ["angry", "Złość"], ["sleepy", "Senność"]];
  const MOOD_IDS = MOODS.map((m) => m[0]);
  const POSES = [["idle", "Stoi"], ["wave", "Macha"], ["flex", "Pręży"]];
  const TONES = { light: [1.07, 1, 0.93, 0.86], dark: [1.12, 1, 0.88, 0.78] };
  const PERS = {
    kumpel: ["Kumpel", "Luz, wsparcie, piątka po serii.", "happy"],
    sierzant: ["Sierżant", "Krótko, głośno, bez wymówek.", "angry"],
    mentor: ["Mentor", "Spokój, technika, oddech.", "motivated"],
    zartownis: ["Żartowniś", "Trening z przymrużeniem oka.", "happy"],
  };
  const VOICES = [["niski", "Niski", 0.7, 0.95], ["sredni", "Średni", 1, 1], ["wysoki", "Wysoki", 1.35, 1.05], ["szybki", "Energiczny", 1.1, 1.25]];
  const DEF = { sex: "m", build: "ath", pose: "idle", skin: "light", tone: 1, face: "m1", mood: "motivated", eyes: "#46301A", brows: "normal", browcol: null, hair: "m-undercut", haircol: "#46301F", beard: "stubble",
    tattoos: ["sleeve"], ink: "#1C1A1E", top: "none", topcol: "#121417", bottom: "briefs", bottomcol: "#121417", hands: "gloves", handcol: "#FF4D1F", feet: "sneakers", feetcol: "#F4F4F2", headband: null, earrings: false,
    voice: "sredni", pitch: 1, rate: 1, pers: "kumpel", name: "Bartek" };

  function load() { try { const s = JSON.parse(localStorage.getItem(KEY) || "null"); return s && s.sex ? Object.assign({}, DEF, s) : null; } catch (e) { return null; } }
  function save(st) { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) { /* brak */ } emit(); }
  const subs = [];
  function onChange(fn) { subs.push(fn); }
  function emit() { subs.forEach((f) => { try { f(); } catch (e) { /* brak */ } }); }
  window.addEventListener("storage", (e) => { if (e.key === KEY) emit(); });

  // ---------- obrazy ----------
  const IM = {}, waiters = [];
  function img(p) {
    if (!IM[p]) { const i = new Image(); i.decoding = "async"; i.onload = i.onerror = () => { i._done = true; tick(); }; i.src = p; IM[p] = i; }
    return IM[p];
  }
  const ok = (i) => i && i.complete && i.naturalWidth > 0;
  function tick() { for (let k = waiters.length - 1; k >= 0; k--) { const w = waiters[k]; if (w.list.every((i) => i._done || i.complete)) { waiters.splice(k, 1); w.res(); } } dirtyAll(); }
  const TC = {};
  function tinted(p, col, mode) {
    const k = p + "|" + col + "|" + mode; if (TC[k]) return TC[k];
    const i = img(p); if (!ok(i)) return null;
    const c = document.createElement("canvas"); c.width = i.naturalWidth; c.height = i.naturalHeight; const x = c.getContext("2d");
    x.drawImage(i, 0, 0);
    if (mode === "fill") { x.globalCompositeOperation = "source-in"; x.fillStyle = col; x.fillRect(0, 0, c.width, c.height); }
    else { x.globalCompositeOperation = "multiply"; x.fillStyle = col; x.fillRect(0, 0, c.width, c.height); x.globalCompositeOperation = "destination-in"; x.drawImage(i, 0, 0); }
    return (TC[k] = c);
  }
  const bkey = (st, pose) => `${st.sex}-${st.build}-${pose || st.pose}`;
  const L = (k, n) => `${BASE}body/${k}-${n}.webp`;
  const F = (n) => `${BASE}face/${n}.webp`;
  function paths(st, opt) {
    opt = opt || {}; const out = [];
    const poses = opt.poses || [st.pose], moods = opt.moods || MOOD_IDS;
    for (const p of poses) { const k = bkey(st, p), B = M.bodies[k]; if (!B) continue;
      out.push(L(k, "body-" + st.skin)); (st.tattoos || []).forEach((t) => B.layers["tat-" + t] && out.push(L(k, "tat-" + t)));
      out.push(L(k, "briefs")); if (st.bottom === "fightshorts") out.push(L(k, "fightshorts")); if (st.sex === "f") out.push(L(k, "bra"));
      if (st.top === "tank") out.push(L(k, "tank")); if (st.hands !== "none") out.push(L(k, st.hands)); if (st.feet !== "none") out.push(L(k, st.feet)); }
    for (const m of moods) { out.push(F(`face-${st.face}-${m}-${st.skin}`), F(`iris-${st.face}-${m}`), F(`brow-${st.brows}-${st.face}-${m}`)); if (st.beard && st.sex === "m") out.push(F(`beard-${st.beard}-${st.face}-${m}`)); }
    if (st.beard && st.sex === "m") out.push(F(`beard-${st.beard}-${st.face}-talk`));
    out.push(F(`patch-blink-${st.face}-${st.skin}`), F(`patch-talk-${st.face}-${st.skin}`));
    if (st.hair) out.push(F(`hair-${st.hair}-${st.face}`));
    if (st.headband) out.push(F(`acc-${st.face[0]}-headband-${st.face}`)); if (st.earrings) out.push(F(`acc-${st.face[0]}-earrings-${st.face}`));
    return out;
  }
  function preload(st, opt) {
    const list = paths(st, opt).map(img);
    return new Promise((res) => { if (list.every((i) => i._done || i.complete)) return res(); waiters.push({ list, res }); setTimeout(res, 15000); });
  }

  // ---------- głowa ----------
  const PADC = 32; // włosy mają 32 px zapasu nad komórką twarzy (kucyk, koki, irokez)
  const HC = document.createElement("canvas"); HC.width = 224; HC.height = 224 + PADC; const hx = HC.getContext("2d");
  const FC = document.createElement("canvas"); FC.width = FC.height = 224; const fx = FC.getContext("2d");
  const MC = document.createElement("canvas"); MC.width = MC.height = 224; const mx = MC.getContext("2d");
  const MOUTH = { m1: [79, 145, 124, 164], m2: [79, 145, 121, 161], f1: [79, 145, 125, 165], f2: [79, 145, 126, 166] };
  // v1.0: mówienie w każdym nastroju — usta z twarzy danej emocji „otwierają się” (dolna część ust rozciągnięta w dół z miękką maską)
  function talkMood(st, m) {
    const b = MOUTH[st.face] || MOUTH.m1, x0 = b[0] + 4, x1 = b[1] - 4, y0 = b[2] + 6, y1 = b[3] + 2, h = y1 - y0, w = x1 - x0, cy = y0 + h * 0.35;
    mx.clearRect(0, 0, 224, 224);
    mx.drawImage(FC, x0, cy, w, y1 - cy, x0, cy, w, (y1 - cy) * 1.32);
    mx.globalCompositeOperation = "destination-in";
    const g = mx.createRadialGradient((x0 + x1) / 2, cy + h * 0.35, 2, (x0 + x1) / 2, cy + h * 0.35, w * 0.55);
    g.addColorStop(0, "rgba(0,0,0,1)"); g.addColorStop(0.6, "rgba(0,0,0,.95)"); g.addColorStop(1, "rgba(0,0,0,0)");
    mx.fillStyle = g; mx.fillRect(0, 0, 224, 224); mx.globalCompositeOperation = "source-over";
    // lekko przyciemniony środek = otwarta jama ust
    mx.globalCompositeOperation = "source-atop"; mx.fillStyle = m === "laugh" ? "rgba(40,10,10,.10)" : "rgba(60,15,15,.16)";
    mx.beginPath(); mx.ellipse((x0 + x1) / 2, cy + h * 0.42, w * 0.28, h * 0.22, 0, 0, 7); mx.fill(); mx.globalCompositeOperation = "source-over";
    fx.drawImage(MC, 0, 0);
  }
  const NMK = {};
  function neckMask(hw) {
    if (NMK[hw]) return NMK[hw];
    const c = document.createElement("canvas"); c.width = 224; c.height = 224; const x = c.getContext("2d");
    const gr = x.createLinearGradient(0, 0, 224, 0);
    gr.addColorStop(0, "rgba(0,0,0,1)"); gr.addColorStop((112 - hw - 12) / 224, "rgba(0,0,0,1)"); gr.addColorStop((112 - hw) / 224, "rgba(0,0,0,0)");
    gr.addColorStop((112 + hw) / 224, "rgba(0,0,0,0)"); gr.addColorStop((112 + hw + 12) / 224, "rgba(0,0,0,1)"); gr.addColorStop(1, "rgba(0,0,0,1)");
    x.fillStyle = gr; x.fillRect(0, 0, 224, 224);
    x.globalCompositeOperation = "destination-in";
    const vg = x.createLinearGradient(0, 156, 0, 168); vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(1, "rgba(0,0,0,1)");
    x.fillStyle = vg; x.fillRect(0, 0, 224, 224);
    return (NMK[hw] = c);
  }
  function drawHead(st, o) {
    const g = st.face, m = o.mood || st.mood, grp = st.skin, br = TONES[grp][st.tone];
    hx.clearRect(0, 0, 224, 224 + PADC); fx.clearRect(0, 0, 224, 224);
    const face = img(F(`face-${g}-${m}-${grp}`)); if (!ok(face)) return false;
    fx.filter = `brightness(${br})`; fx.drawImage(face, 0, 0);
    if (o.talk) {
      if (m === "neutral") { const p = img(F(`patch-talk-${g}-${grp}`)); if (ok(p)) fx.drawImage(p, 0, 0); }
      else { fx.filter = "none"; talkMood(st, m); }
    }
    fx.filter = "none";
    if (o.fade != null) { fx.globalCompositeOperation = "destination-out"; const gr = fx.createLinearGradient(0, o.fade, 0, o.fade + o.fl); gr.addColorStop(0, "rgba(0,0,0,0)"); gr.addColorStop(1, "rgba(0,0,0,1)"); fx.fillStyle = gr; fx.fillRect(0, o.fade, 224, 224); fx.globalCompositeOperation = "source-over"; }
    // boki szyi/barków z kadru twarzy nie mogą wystawać poza szyję ciała (szczupłe sylwetki)
    fx.globalCompositeOperation = "destination-out"; fx.drawImage(neckMask(st.sex === "m" && st.build === "sli" ? 36 : 60), 0, 0); fx.globalCompositeOperation = "source-over";
    hx.drawImage(FC, 0, PADC);
    const blink = o.blink && !["laugh", "sleepy", "happy"].includes(m);
    if (!blink) { const ir = tinted(F(`iris-${g}-${m}`), st.eyes, "mul"); if (ir) hx.drawImage(ir, 0, PADC); }
    else { const p = img(F(`patch-blink-${g}-${grp}`)); if (ok(p)) { hx.filter = `brightness(${br})`; hx.drawImage(p, 0, PADC); hx.filter = "none"; } }
    const bw = tinted(F(`brow-${st.brows}-${g}-${m}`), st.browcol || st.haircol, "mul"); if (bw) hx.drawImage(bw, 0, PADC);
    if (st.beard && st.sex === "m") { const bm = o.talk && m === "neutral" ? "talk" : m; const b = tinted(F(`beard-${st.beard}-${g}-${bm}`), st.haircol, "mul"); if (b) hx.drawImage(b, 0, PADC); }
    if (st.hair) { const h = tinted(F(`hair-${st.hair}-${g}`), st.haircol, "mul"); if (h) hx.drawImage(h, 0, 0); }
    if (st.headband) { const h = tinted(F(`acc-${g[0]}-headband-${g}`), st.headband, "mul"); if (h) hx.drawImage(h, 0, PADC); }
    if (st.earrings) { const e = img(F(`acc-${g[0]}-earrings-${g}`)); if (ok(e)) hx.drawImage(e, 0, PADC); }
    return true;
  }
  // ---------- całe ciało (współrzędne 450×800, rysowane z przesunięciem HEAD w dół) ----------
  function drawBody(ctx, st, o) {
    o = o || {}; const pose = o.pose || st.pose, k = bkey(st, pose), B = M.bodies[k]; if (!B) return false;
    const lay = (n, col, mode) => { const b = B.layers[n]; if (!b) return; const p = L(k, n); let src; if (col) src = tinted(p, col, mode || "mul"); else { src = img(p); if (!ok(src)) src = null; } if (src) ctx.drawImage(src, b[0], b[1], b[2], b[3]); };
    const b = B.layers["body-" + st.skin], bi = img(L(k, "body-" + st.skin));
    if (!ok(bi)) return false;
    ctx.filter = `brightness(${TONES[st.skin][st.tone]})`; ctx.drawImage(bi, b[0], b[1], b[2], b[3]); ctx.filter = "none";
    for (const t of st.tattoos || []) lay("tat-" + t, st.ink, "fill");
    lay("briefs", st.bottomcol); if (st.bottom === "fightshorts") lay("fightshorts", st.bottomcol);
    if (st.sex === "f") lay("bra", st.topcol);
    if (st.top === "tank") lay("tank", st.topcol);
    if (st.hands !== "none") lay(st.hands, st.handcol);
    if (st.feet !== "none") lay(st.feet, st.feetcol);
    const f = B.faces[st.face]; if (f && drawHead(st, { mood: o.mood, blink: o.blink, talk: o.talk, fade: f.fade, fl: f.fl })) ctx.drawImage(HC, f.x, f.y - PADC * f.s, 224 * f.s, (224 + PADC) * f.s);
    return true;
  }
  // pełna klatka: cień + postać z oddechem/podskokiem; ctx w przestrzeni W×H
  function drawFrame(ctx, st, o) {
    o = o || {}; const pose = o.pose || st.pose, B = M.bodies[bkey(st, pose)]; if (!B) return false;
    const gy = B.ground + HEAD, hy = o.hy || 0, br = o.br || 0, sway = o.sway || 0, sq = o.sq || 0;
    if (o.shadow !== false) { ctx.save(); ctx.fillStyle = "rgba(18,20,23,.16)"; const sw = 1 + hy / 160; ctx.beginPath(); ctx.ellipse(225, gy - 1, 100 * sw, 13 * sw, 0, 0, 7); ctx.filter = "blur(6px)"; ctx.fill(); ctx.restore(); }
    ctx.save(); ctx.translate(225, gy); ctx.rotate(sway); ctx.scale(1 - 0.004 * br + sq, 1 + 0.007 * br - sq); ctx.translate(-225, -gy + hy + HEAD);
    const r = drawBody(ctx, st, o); ctx.restore(); return r;
  }
  // statyczny obraz (do nagłówka czatu, kart, nakładki Androida)
  function still(st, o) {
    o = o || {}; const c = document.createElement("canvas"); c.width = W; c.height = H; drawFrame(c.getContext("2d"), st, Object.assign({ shadow: false }, o)); return c;
  }
  function headShot(st, mood, size) {
    size = size || 128; const c = document.createElement("canvas"); c.width = c.height = size; const x = c.getContext("2d");
    const k = bkey(st, "idle"), B = M.bodies[k]; if (!B) return c; const f = B.faces[st.face];
    c._ok = drawHead(st, { mood, fade: f.fade, fl: f.fl }); if (!c._ok) return c;
    x.drawImage(HC, 22, 14 + PADC, 180, 180, 0, 0, size, size); return c;
  }

  // ---------- animowana postać na płótnie ----------
  const live = new Set();
  function dirtyAll() { live.forEach((a) => { a.dirty = true; }); }
  function Avatar(canvas, getSt) {
    const ctx = canvas.getContext("2d"); canvas.width = W; canvas.height = H;
    const a = { canvas, mood: null, pose: null, dirty: true, hop: -1, hopAmp: 46, hopDur: 560, hopLoop: false, blinkAt: performance.now() + 2500, blinkUntil: 0, talkUntil: 0, talkOpen: false, talkNext: 0, talking: false, alive: true, sleepy: false };
    let raf = 0; live.add(a);
    const RM = () => { try { return matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) { return false; } };
    function frame(now) {
      if (!a.alive) return; raf = requestAnimationFrame(frame);
      if (!canvas.isConnected || canvas.offsetParent === null && getComputedStyle(canvas).position !== "fixed") return;
      const st = getSt(); if (!st) return; const t = now / 1000, rm = RM();
      let hy = 0, sq = 0;
      if (a.hop > 0) { const p = (now - a.hop) / a.hopDur; if (p >= 1) { a.hop = a.hopLoop ? now : -1; } else { hy = -a.hopAmp * Math.sin(Math.PI * Math.min(1, p * 1.15)); sq = p > 0.85 ? Math.sin((p - 0.85) / 0.15 * Math.PI) * 0.04 : (p < 0.12 ? Math.sin(p / 0.12 * Math.PI) * 0.035 : 0); } }
      const m = a.mood || st.mood, slow = m === "sleepy" ? 1.8 : 1;
      const br = rm ? 0 : Math.sin(t * 2 * Math.PI / (3.4 * slow)), sway = rm ? 0 : Math.sin(t * 2 * Math.PI / 6.2) * (m === "sleepy" ? 0.012 : 0.006);
      if (now > a.blinkAt) { a.blinkUntil = now + 130; a.blinkAt = now + 2200 + Math.random() * 3200; }
      let talk = false; if (a.talking || now < a.talkUntil) { if (now > a.talkNext) { a.talkOpen = !a.talkOpen; a.talkNext = now + (a.talkOpen ? 120 : 90) + Math.random() * 70; } talk = a.talkOpen; }
      ctx.clearRect(0, 0, W, H);
      drawFrame(ctx, st, { mood: m, pose: a.pose || st.pose, blink: now < a.blinkUntil, talk, hy, br, sway, sq, shadow: a.shadow !== false });
    }
    raf = requestAnimationFrame(frame);
    a.setMood = (m) => { a.mood = MOOD_IDS.includes(m) ? m : "neutral"; };
    a.setPose = (p) => { a.pose = p; };
    a.hopOnce = (amp, dur) => { a.hopAmp = amp || 46; a.hopDur = dur || 560; a.hopLoop = false; a.hop = performance.now(); };
    a.hopping = (on, amp, dur) => { a.hopLoop = !!on; if (on) { a.hopAmp = amp || 18; a.hopDur = dur || 420; if (a.hop < 0) a.hop = performance.now(); } };
    a.talk = (ms) => { a.talkUntil = performance.now() + (ms || 1500); };
    a.setTalking = (on) => { a.talking = !!on; if (!on) a.talkUntil = performance.now() + 60; };
    a.destroy = () => { a.alive = false; cancelAnimationFrame(raf); live.delete(a); };
    return a;
  }

  // ---------- charakter: teksty zależne od osobowości, imienia i płci (gramatyka) ----------
  // g(st, "dumny", "dumna") — forma zależna od płci trenera
  const gf = (st, m, f) => (st && st.sex === "f" ? f : m);
  function lines(st) {
    st = st || DEF; const n = (st.name || "Trener").trim() || "Trener", p = st.pers || "kumpel", G = (m, f) => gf(st, m, f);
    const L = {
      kumpel: {
        style: `wyluzowany, wspierający kumpel z siłowni, ${G("który", "która")} mówi na luzie i przybija piątki`,
        hi: `Siema! Tu ${n}. Ćwiczymy razem?`,
        about: `Jestem ${n} — ${G("Twój kumpel", "Twoja kumpela")} od treningu. Bez spiny: robimy plan, pilnujemy techniki i cieszymy się z każdej serii. ${G("Będę obok", "Będę obok")} na każdym treningu.`,
        jokes: ["Wiesz, czemu sztanga jest najlepszym przyjacielem? Bo zawsze Cię podniesie na duchu… po tym, jak Ty podniesiesz ją.", "Mój ulubiony dzień tygodnia? Dzień nóg. Żartuję — ale i tak go zrobimy!", `Mówią, że ${G("jestem zbyt wyluzowany", "jestem zbyt wyluzowana")}. A ja po prostu mam dobrą regenerację!`],
        tap: ["Siema! Lecimy z planem?", "Piątka! Dziś też dajemy radę.", "Przytrzymaj mnie — pogadamy.", `${n} gotow${G("y", "a")} do akcji!`],
        fallback: "Hmm, tego nie łapię. Zapytaj o trening na dziś, kalorie, przepis albo konkretne ćwiczenie!",
        cues: { start: "Zaczynamy! Dasz radę!", rest: "Przerwa. Złap oddech.", cd3: "Trzy!", cd2: "Dwa!", cd1: "Jeden!", restend: "Lecimy! Kolejna seria!", finish: "Koniec treningu! Świetna robota!", work: "Praca! Dajesz!", relax: "Przerwa. Oddychaj spokojnie.", r10: "Jeszcze dziesięć sekund!", m1: "Dobra robota, tak trzymaj!", m2: "Piękna seria!", m3: "Jestem z Ciebie " + G("dumny", "dumna") + "!" },
      },
      sierzant: {
        style: `wymagający sierżant musztry: krótko, głośno, bez wymówek, ale ${G("sprawiedliwy", "sprawiedliwa")}`,
        hi: `Baczność! ${n} melduje się na służbie.`,
        about: `Jestem ${n}. ${G("Nie przyszedłem", "Nie przyszłam")} tu słuchać wymówek. Plan jest plan — robimy serie, pilnujemy techniki, jemy jak należy. Odmaszerować na trening!`,
        jokes: ["Wymówka to najcięższy ciężar, jaki ludzie dźwigają. Odłóż ją i weź hantle.", "Na mojej zmianie kanapa jest strefą zakazaną. Rozkaz!", "Mówią, że krzyczę. Ja tylko głośno motywuję."],
        tap: ["Baczność! Trening czeka!", "Bez gadania — do roboty!", "Przytrzymaj mnie, to wydam rozkazy.", "Dwadzieścia pompek. Już!"],
        fallback: "Nie rozumiem rozkazu. Pytaj konkretnie: trening na dziś, kalorie, przepis, przerwa albo nazwa ćwiczenia.",
        cues: { start: "Start! Bez litości!", rest: "Przerwa. Krótka!", cd3: "Trzy!", cd2: "Dwa!", cd1: "Jeden!", restend: "Koniec odpoczynku! Do roboty!", finish: "Koniec treningu. Zaliczone. Odmaszerować!", work: "Praca! Mocniej!", relax: "Przerwa. Oddech i gotowość!", r10: "Dziesięć sekund! Nie odpuszczaj!", m1: "Tak ma być!", m2: "Dobrze. Jeszcze mocniej!", m3: "Zaliczone. Dalej!" },
      },
      mentor: {
        style: `spokojny, ${G("cierpliwy", "cierpliwa")} mentor, który stawia na technikę, oddech i mądre decyzje`,
        hi: `Witaj, tu ${n}. Spokojnie, krok po kroku.`,
        about: `Jestem ${n}. Uczę, że technika jest ważniejsza niż ciężar, a regularność ważniejsza niż perfekcja. Oddychaj, skup się — ${G("poprowadzę", "poprowadzę")} Cię przez cały plan.`,
        jokes: ["Mistrz to ktoś, kto przegrał więcej razy, niż uczeń w ogóle spróbował. Spróbujmy dziś raz jeszcze.", "Najlepsza pora na trening była wczoraj. Druga najlepsza — teraz.", "Ciało słucha tego, kto ćwiczy regularnie. Bądźmy tymi, których słucha."],
        tap: ["Spokojnie. Pamiętasz o planie?", "Technika przed ciężarem.", "Przytrzymaj mnie — porozmawiamy.", "Oddech. Skupienie. Ruch."],
        fallback: `Nie ${G("jestem pewien", "jestem pewna")}, o co pytasz. Spróbuj: trening na dziś, kalorie, przepis, przerwa albo nazwa ćwiczenia.`,
        cues: { start: "Zaczynamy. Skup się na technice.", rest: "Przerwa. Spokojny oddech.", cd3: "Trzy.", cd2: "Dwa.", cd1: "Jeden.", restend: "Wracamy. Kolejna seria.", finish: "Koniec treningu. Dobra, spokojna praca.", work: "Praca. Kontroluj ruch.", relax: "Przerwa. Rozluźnij barki.", r10: "Dziesięć sekund. Utrzymaj technikę.", m1: "Bardzo dobrze.", m2: "Ładna technika.", m3: "Tak się buduje formę." },
      },
      zartownis: {
        style: `${G("żartowniś", "żartownisia")}, ${G("który", "która")} motywuje humorem i trenuje z przymrużeniem oka`,
        hi: `Hej hej, tu ${n}! Gotowy na trochę śmiechu i potu?`,
        about: `Jestem ${n} — ${G("etatowy żartowniś", "etatowa żartownisia")} tej siłowni. Trenujemy na serio, ale bez nadęcia. Jak nie zrobisz przysiadów, lodówka sama się nie zamknie!`,
        jokes: ["Jak nie zrobisz przysiadów, lodówka sama się nie zamknie!", "Moja dieta jest zbalansowana: pizza w lewej ręce, sałatka w prawej. Żart! Zjedz to z planu.", "Robię cardio codziennie: biegam od odpowiedzialności. Ty biegaj od kanapy!", "Burpees wymyślił ktoś, kto bardzo nie lubił ludzi. Ale my je zrobimy!"],
        tap: ["Hej! Pompka za każde dotknięcie!", "Łaskoczesz! To liczy się jako cardio?", "Przytrzymaj mnie — opowiem kawał.", "Kanapa tęskni, ale nie dziś!"],
        fallback: "Ups, to pytanie przeskoczyło mi nad głową! Zapytaj o trening na dziś, kalorie, przepis albo ćwiczenie.",
        cues: { start: "Startujemy! Kanapa płacze!", rest: "Przerwa. Nie zasypiaj!", cd3: "Trzy!", cd2: "Dwa!", cd1: "Jeden!", restend: "Koniec leniuchowania! Seria!", finish: "Koniec! Możesz już jęczeć!", work: "Praca! Pot to tłuszcz, który płacze!", relax: "Przerwa. Oddychaj, to darmowe!", r10: "Dziesięć sekund! Wytrzymasz!", m1: "Wow, nawet ładnie!", m2: "Kto to tak ćwiczy? Ty!", m3: "Brawo! Lodówka się boi!" },
      },
    };
    const o = L[p] || L.kumpel;
    if (p === "zartownis") o.hi = `Hej hej, tu ${n}! Gotowi na trochę śmiechu i potu?`;
    return Object.assign({ name: n, g: st.sex === "f" ? "k" : "m", who: PERS[p] ? PERS[p][0].toLowerCase() : "kumpel" }, o);
  }
  const voiceId = (st) => `${st && st.sex === "f" ? "f" : "m"}-${(st && st.voice) || "sredni"}`;
  window.KFC = { HC, PADC, M, W, H, HEAD, KEY, MOODS, MOOD_IDS, POSES, PERS, VOICES, TONES, DEF, load, save, onChange, emit, preload, drawHead, drawBody, drawFrame, still, headShot, Avatar, lines, gf, voiceId, img, ok };
})();
