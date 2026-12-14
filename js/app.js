/* Trening w domu — logika aplikacji (vanilla JS, bez zależności). Nawigacja ekranowa na hashach. */
"use strict";
(function () {
  const WEEKS = [1, 2, 3, 4];
  const TABS = ["dzis", "trening", "mma", "zywienie", "trener", "cwiczenia", "ustawienia"];
  const NAVOF = { cwiczenia: "trening", ustawienia: "trener" };
  const STORE_KEY = "trening-w-domu:v1", LOG_KEY = "trening-w-domu:log", WK_KEY = "trening-w-domu:sesja";
  const PROF_DEF = { m: { goal: "masa", weight: "80", kf: "34", pf: "2.0" }, k: { goal: "k_odch", weight: "62", kf: "25", pf: "2.0" } };
  const defaults = { week: 1, day: todayIndex(), weight: "80", kf: "34", pf: "2.0", nWeek: 1, nDay: todayIndex(), nTab: "menu", goal: "masa", grp: "wszystko", onlyAv: false, bought: {},
    sex: "m", style: "klas", loc: "dom", equip: Object.assign({}, HOME_DEFAULT), level: 1, prof: {}, kcalMode: { m: "auto", k: "auto" }, kcalManual: {}, mmaMode: "solo" };
  let S = Object.assign({}, defaults, load(STORE_KEY));
  S.equip = Object.assign({}, HOME_DEFAULT, S.equip || {});
  if (!["m", "k"].includes(S.sex)) S.sex = "m";
  if (!["klas", "kal", "mma"].includes(S.style)) S.style = "klas";
  if (!["dom", "silownia"].includes(S.loc)) S.loc = "dom";
  if (![1, 2, 3].includes(S.level)) S.level = 1;
  if (!["solo", "p"].includes(S.mmaMode)) S.mmaMode = "solo";
  if (!(S.day >= 0 && S.day < 7)) S.day = todayIndex();
  S.kcalMode = Object.assign({ m: "auto", k: "auto" }, S.kcalMode || {});
  S.kcalManual = Object.assign({}, S.kcalManual || {});
  const LOG = Object.assign({ ex: {}, sessions: [] }, load(LOG_KEY));
  { const qx = new URLSearchParams(location.search).get("sex"); if (qx === "k" || qx === "m") { S.sex = qx; Object.assign(S, PROF_DEF[qx]); } } // tylko do testów podglądu

  function load(k) { try { return JSON.parse(localStorage.getItem(k)) || {}; } catch (e) { return {}; } }
  function save() { try { localStorage.setItem(STORE_KEY, JSON.stringify(S)); } catch (e) { /* tryb prywatny */ } }
  function saveLog() { try { localStorage.setItem(LOG_KEY, JSON.stringify(LOG)); } catch (e) { /* pełna pamięć */ } }
  function todayIndex() { return (new Date().getDay() + 6) % 7; }
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const $app = document.getElementById("app");
  const buzz = (ms) => { try { if (navigator.vibrate) navigator.vibrate(ms || 12); } catch (e) { /* brak */ } };

  // ---------- ikony ----------
  const sv = (d, extra) => `<svg viewBox="0 0 24 24" aria-hidden="true" ${extra || ""}>${d}</svg>`;
  const I = {
    back: sv('<path d="M15 5l-7 7 7 7"/>'), close: sv('<path d="M6 6l12 12M18 6L6 18"/>'), chev: sv('<path d="M9 5l7 7-7 7"/>'),
    play: sv('<path d="M8 5.5v13l11-6.5z" fill="currentColor" stroke="none"/>'), check: sv('<path d="M5 12.5l4.5 4.5L19 7.5"/>'),
    prev: sv('<path d="M15 5l-7 7 7 7"/>'), next: sv('<path d="M9 5l7 7-7 7"/>'), search: sv('<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>'),
    timer: sv('<circle cx="12" cy="13" r="7.5"/><path d="M12 9.5V13l2.5 2M9.5 2.5h5"/>'), fire: sv('<path d="M12 21c-3.9 0-7-2.8-7-6.6 0-3.1 2.2-5 3.6-7.4.4 1.8 1.4 2.9 2.4 3.4C11 6.6 12.6 4 15 2.5c-.2 3 1.6 4.6 2.8 6.3 1 1.4 1.2 2.6 1.2 3.9 0 4.6-3.1 8.3-7 8.3z"/>'),
    list: sv('<path d="M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01"/>'), cart: sv('<path d="M3 4h2.5l2.2 11h10.6L20.5 7H7"/><circle cx="9.5" cy="19.5" r="1.3"/><circle cx="17" cy="19.5" r="1.3"/>'),
    book: sv('<path d="M5 4.5A1.5 1.5 0 016.5 3H19v15H6.5A1.5 1.5 0 005 19.5zM5 19.5A1.5 1.5 0 006.5 21H19"/>'), calc: sv('<rect x="5" y="3" width="14" height="18" rx="2.5"/><path d="M8.5 7.5h7M8.5 12h.01M12 12h.01M15.5 12h.01M8.5 16h.01M12 16h.01M15.5 16h.01"/>'),
    chart: sv('<path d="M4 20V10M10 20V4M16 20v-7M21 20H3"/>'), cal: sv('<rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/>'),
    heart: sv('<path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0112 7.2a4.3 4.3 0 017.5 2.6C19.5 15.4 12 20 12 20z"/>'), user: sv('<circle cx="12" cy="8" r="4"/><path d="M4.5 20.5c1.2-3.8 4-5.5 7.5-5.5s6.3 1.7 7.5 5.5"/>'),
    target: sv('<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r=".8" fill="currentColor"/>'), home: sv('<path d="M4 11l8-6.5 8 6.5V20H4z"/><path d="M10 20v-5h4v5"/>'),
    dumbbell: sv('<path d="M3 10v4M6 7v10M18 7v10M21 10v4M6 12h12"/>'), shield: sv('<path d="M12 3l7.5 3v5.5c0 4.5-3.2 8-7.5 9.5-4.3-1.5-7.5-5-7.5-9.5V6z"/>'),
    trash: sv('<path d="M4.5 7h15M9.5 7V4.5h5V7M6.5 7l1 13h9l1-13"/>'), food: sv('<path d="M12 21c-4.5 0-8-3.5-8-8 0-3.5 2.5-6 5-6 1.2 0 2.2.4 3 1 .8-.6 1.8-1 3-1 2.5 0 5 2.5 5 6 0 4.5-3.5 8-8 8z"/><path d="M12 8c0-2.5 1.5-4.5 4-5"/>'),
    gear: sv('<circle cx="12" cy="12" r="3.2"/><path d="M12 2.8v2.4M12 18.8v2.4M2.8 12h2.4M18.8 12h2.4M5.5 5.5l1.7 1.7M16.8 16.8l1.7 1.7M5.5 18.5l1.7-1.7M16.8 7.2l1.7-1.7"/>'),
    edit: sv('<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>'),
    chat: sv('<path d="M4 5h16v11H9l-5 4z"/>'),
    moon: sv('<path d="M19.5 14.5A8 8 0 019.5 4.5a8 8 0 1010 10z"/>'), bike: sv('<circle cx="6" cy="16" r="3.5"/><circle cx="18" cy="16" r="3.5"/><path d="M6 16l4-7h5l3 7M10 9l-1.5-3H6"/>'),
  };

  // ---------- Muzyka (Spotify) — tylko otwieramy link; nic nie odtwarzamy w aplikacji ----------
  const SPOTIFY_DEFAULT = "https://open.spotify.com/search/trening";
  // Przyjmuje link https://open.spotify.com/…, spotify.link/…, albo URI spotify:playlist:ID; zwraca link https albo "" gdy niepoprawny
  function spotifyNorm(raw) {
    const v = String(raw || "").trim();
    if (!v) return "";
    let m = v.match(/^spotify:(playlist|album|artist|track|show|episode):([A-Za-z0-9]{10,40})$/);
    if (m) return `https://open.spotify.com/${m[1]}/${m[2]}`;
    m = v.match(/^spotify:user:[^:]+:playlist:([A-Za-z0-9]{10,40})$/);
    if (m) return `https://open.spotify.com/playlist/${m[1]}`;
    m = v.match(/^(?:https?:\/\/)?open\.spotify\.com\/(?:intl-[a-z]{2}(?:-[a-zA-Z]{2})?\/)?(playlist|album|artist|track|show|episode)\/([A-Za-z0-9]{10,40})(?:[/?#].*)?$/);
    if (m) return `https://open.spotify.com/${m[1]}/${m[2]}`;
    m = v.match(/^(?:https?:\/\/)?spotify\.link\/([A-Za-z0-9]{4,40})\/?$/);
    if (m) return `https://spotify.link/${m[1]}`;
    return "";
  }
  const spotifyHref = () => spotifyNorm(S.spotify) || SPOTIFY_DEFAULT;
  const SPOTIFY_ICON = '<svg class="sp-ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#1DB954"/><path d="M10 16.5V8.2l6-1.4v7.7" fill="none" stroke="#06140b" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><circle cx="8.6" cy="16.6" r="1.9" fill="#06140b"/><circle cx="14.6" cy="14.7" r="1.9" fill="#06140b"/></svg>';
  const spotifyBtn = (cls) => `<a class="spotify-btn ${cls || ""}" href="${esc(spotifyHref())}" target="_blank" rel="noopener" data-spotify aria-label="Muzyka w Spotify">${SPOTIFY_ICON}<span>Muzyka w Spotify</span></a>`;

  // ---------- trener z kreatora (kf-char.js) ----------
  const KT = () => (window.KFC && (KFC.load() || KFC.DEF)) || {};
  const trName = () => (KT().name || "Trener").trim() || "Trener";
  const PICS = {}; let picWait = false;
  // obraz trenera (cała postać lub głowa) jako data-URL; gdy warstwy jeszcze się ładują — odśwież ekran po załadowaniu
  function kfPic(over, mood, head) {
    if (!window.KFC) return "";
    const st = Object.assign({}, KT(), over || {}), k = JSON.stringify([st, mood, head]);
    if (PICS[k]) return PICS[k];
    const c = head ? KFC.headShot(st, mood || "neutral", 160) : KFC.still(st, { pose: st.pose, mood: mood || st.mood });
    const ok = head ? c._ok : true;
    if (ok && KFC.ok(KFC.img(`img/kf/body/${st.sex}-${st.build}-${st.pose}-body-${st.skin}.webp`)) && KFC.ok(KFC.img(`img/kf/face/face-${st.face}-${mood || st.mood}-${st.skin}.webp`))) return (PICS[k] = c.toDataURL("image/png"));
    if (!picWait) { picWait = true; KFC.preload(st, { poses: ["idle", "wave", "flex"] }).then(() => { picWait = false; setTimeout(() => render(), 30); }); }
    return "data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==";
  }
  const MMA_LOOK = { pose: "flex", hands: "gloves", bottom: "fightshorts" };

  // ---------- pomocnicze ----------
  function seg(name, options, value, extraClass) {
    return `<div class="seg ${extraClass || ""}" role="group" data-seg="${name}">` + options.map((o) =>
      `<button type="button" data-val="${esc(o.value)}" aria-pressed="${String(o.value) === String(value)}" class="${o.cls || ""}">${o.label}</button>`).join("") + `</div>`;
  }
  const weekOpts = () => WEEKS.map((x) => ({ value: x, label: `<span class="lw">Tydzień </span><span class="sw">Tydz. </span>${x}` }));
  const dayOpts = () => DAYS.map((x, i) => ({ value: i, label: esc(x.short), cls: i === todayIndex() ? "today" : "" }));
  // Animacje ćwiczeń: zapętlone MP4 (jak GIF) — bez dźwięku, bez kontrolek
  const VIDS = (typeof EXVID !== "undefined") ? EXVID : { m: new Set(), k: new Set() };
  // filmy MMA — wspólne dla obu płci; alias = ćwiczenie korzysta z filmu innego ćwiczenia
  // v1.4.1: MMA v2 — tylko klipy zatwierdzone w przeglądzie; tryb Samemu / Z partnerem; reszta = plansza + „Animacja 3D wkrótce”
  const MMAV = VIDS.mma || new Set(), MMAP = VIDS.mmaP || new Set(), MMAPS = VIDS.mmaPS || new Set();
  const BUILD = window.KF_BUILD || { pack: "local" };
  const PK = window.KF_PACK || { url: "https://5hady8unny.github.io/kuzniaformy/", cache: "kuzniaformy-pack-v1", old: [], anim: [], clips: [], mb: "5" };
  const PACK_URL = PK.url, PACK_CACHE = PK.cache;
  // pakiet wideo: filmy MMA z partnerem, część filmów solo (BUILD.packSolo) i rozgrzewki
  const PACK_SOLO = new Set(BUILD.packSolo || []);
  try { if ("caches" in window) (PK.old || []).forEach((n) => caches.delete(n).catch(() => {})); } catch (e) { /* brak */ }
  const isMma = (ex) => !!ex && (ex.group === "mma" || /^mma-/.test(ex.id));
  const mmaHasP = (ex) => !!ex && MMAP.has(ex.id + "-p");
  function mmaClip(ex) {
    if (S.mmaMode === "p" && mmaHasP(ex)) { const f = `video/ex/${ex.id}-p.mp4`, rem = BUILD.pack === "remote"; return { src: rem ? PACK_URL + f : f, poster: `img/ex/${ex.id}-p.webp`, pack: rem ? f : "", partner: true }; }
    if (S.mmaMode === "p" && MMAPS.has(ex.id + "-p")) return null;
    if (MMAV.has(ex.id)) { const f = `video/ex/${ex.id}.mp4`, rem = BUILD.pack === "remote" && PACK_SOLO.has(ex.id); return { src: rem ? PACK_URL + f : f, poster: `img/ex/${ex.id}.webp`, pack: rem ? f : "" }; }
    return null;
  }
  const isMmaV = (ex) => isMma(ex) && !!mmaClip(ex);
  const mmaPoster = (ex) => { const c = mmaClip(ex); if (c) return c.poster; if (S.mmaMode === "p" && MMAPS.has(ex.id + "-p")) return `img/ex/${ex.id}-p.webp`; return (typeof MMA_V2 !== "undefined" && MMA_V2.includes(ex.id)) ? `img/ex/${ex.id}.webp` : "img/ex/mma-stance.webp"; };
  const mediaEx = (ex) => (ex && ex.alias && exByIdStrict(ex.alias)) || ex;
  function vidSrc(ex) {
    if (isMma(ex)) return mmaClip(ex);
    ex = mediaEx(ex);
    if (VIDS[S.sex] && VIDS[S.sex].has(ex.id)) return { src: `video/ex/${ex.id}-${S.sex}.mp4`, poster: still(ex, S.sex) };
    if (S.sex === "m" && ex.video) return { src: `video/${ex.video}.mp4`, poster: `img/${ex.video}.webp` };
    return null;
  }
  const loopVideo = (v, ex, cls) => `<video class="${cls || ""}"${v.pack ? ` data-pack="${v.pack}"` : ""} autoplay muted loop playsinline disablepictureinpicture preload="metadata" poster="${v.poster}" aria-label="${esc(altOf(ex))}"><source src="${v.src}" type="video/mp4"></video>`;
  // opis filmu dla czytników ekranu
  const NEWCHAR = {
    m: new Set("airsquat pushup negpull deadlift dbpress hammer dip hollow bwlunge kbswing goblet plank pike calf burpee dbrow bench legraise".split(" ")),
    k: { oliwka: new Set("rope airsquat plank stepup hollow inclinepush".split(" ")), marta: new Set("squat hipthrust bwlunge glutebridge pullup pushup rdl dbpress goblet kickback abduction sumo bulgarian ohp dbrow legraise latpull kbswing".split(" ")) },
  };
  function newChar(ex) {
    if (S.sex === "m") return NEWCHAR.m.has(ex.id) ? "animowany zając" : "";
    return NEWCHAR.k.oliwka.has(ex.id) || NEWCHAR.k.marta.has(ex.id) ? "animowana postać" : "";
  }
  const altOf = (ex) => { if (isMma(ex)) { const c = mmaClip(ex); return c ? `${ex.name} — film instruktażowy${c.partner ? " z partnerem" : ""}` : `${ex.name} — plansza ćwiczenia${S.mmaMode === "p" && MMAPS.has(ex.id + "-p") ? " z partnerem" : ""} (film wkrótce)`; } ex = mediaEx(ex); const c = newChar(ex); return c ? `${ex.name} — ${c} pokazuje ćwiczenie` : (ex.alt || `${ex.name} — ilustracja ćwiczenia`); };
  function still(ex, who) { return `img/ex/${ex.id}-${who}.webp`; }
  function stillSrc(ex) {
    if (isMma(ex)) return mmaPoster(ex);
    ex = mediaEx(ex);
    if (S.sex === "k" && IMG.k.has(ex.id)) return still(ex, "k");
    if (IMG.m.has(ex.id)) return still(ex, "m");
    if (ex.video) return `img/${ex.video}.webp`;
    return still(ex, "k");
  }
  function thumbSrc(ex) {
    if (isMma(ex)) return mmaPoster(ex);
    ex = mediaEx(ex);
    if (S.sex === "k" && IMG.k.has(ex.id)) return still(ex, "k");
    if (ex.video) return `img/${ex.video}.webp`;
    if (IMG.m.has(ex.id)) return still(ex, "m");
    return still(ex, "k");
  }
  // cls: "cover" (miniatury) lub "contain" (pełny ekran — bez przycinania głowy i stóp)
  function media(ex, cls) {
    if (isMma(ex)) { const c = mmaClip(ex); return c ? loopVideo(c, ex, `${cls || ""} mma-v`) : `<img class="${cls || ""} mma-still" src="${mmaPoster(ex)}" alt="${esc(altOf(ex))}" width="480" height="640">`; }
    ex = mediaEx(ex);
    const v = S.sex === "k" && IMG.k.has(ex.id) && !(VIDS.k && VIDS.k.has(ex.id)) ? null : vidSrc(ex);
    if (v) return loopVideo(v, ex, cls);
    return `<img class="${cls || ""}" src="${stillSrc(ex)}" alt="${esc(altOf(ex))}" width="480" height="848">`;
  }
  const hasMedia = (ex) => isMma(ex) ? true : ex.alias ? hasMedia(mediaEx(ex)) : S.sex === "k" ? IMG.k.has(ex.id) : (!!ex.video || IMG.m.has(ex.id));
  const ctx = () => ({ sex: S.sex, style: S.style, gym: S.loc === "silownia", have: haveFor(S.loc, S.equip), level: S.level, goal: S.goal });
  const plan = () => { fixGoal(); return buildPlan(ctx()); };
  const SEX_L = { m: "Mężczyźni", k: "Kobiety" }, STYLE_L = { klas: "Klasyczny", kal: "Kalistenika", mma: "MMA" }, LOC_L = { dom: "Dom", silownia: "Siłownia" };
  function row(label, html) { return `<div class="set-row"><span class="set-label">${label}</span>${html}</div>`; }
  function summary() {
    const eq = S.loc === "dom" ? Object.keys(EQUIP).filter((k) => EQUIP[k].home && S.equip[k]).map((k) => EQUIP[k].n.toLowerCase()) : [];
    return `${SEX_L[S.sex]} · ${STYLE_L[S.style]}${S.style !== "klas" ? ` (${LVL[S.level].toLowerCase()})` : ""} · ${LOC_L[S.loc]}${S.loc === "dom" ? `: ${eq.length ? eq.join(", ") : "tylko masa ciała"}` : ""}`;
  }
  function table(cols, rows, hl, numCols) {
    numCols = numCols || [];
    return `<div class="table-wrap"><table><thead><tr>${cols.map((c, i) => `<th${numCols.includes(i) ? ' class="n"' : ""}>${c}</th>`).join("")}</tr></thead><tbody>` +
      rows.map((r, ri) => `<tr${ri === hl ? ' class="hl"' : ""}>${r.map((c, i) => `<td${numCols.includes(i) ? ' class="n"' : ""}>${c}</td>`).join("")}</tr>`).join("") + `</tbody></table></div>`;
  }
  // Ekran z nagłówkiem (strzałka wstecz + tytuł); ekrany główne (zakładki) bez strzałki
  function screen(title, body, o) {
    o = o || {};
    return `<div class="screen ${o.cls || ""}"><header class="top${o.back ? "" : " root"}">${o.back ? `<a class="icon-btn" href="${o.back}" data-back aria-label="Wstecz">${I.back}</a>` : ""}
      <div class="top-t">${o.eyebrow ? `<span class="eyebrow">${o.eyebrow}</span>` : ""}<h1>${title}</h1></div>${o.action || ""}${o.back ? "" : `<span class="top-brand" aria-hidden="true">Kuźnia <i>Formy</i></span><a class="icon-btn top-gear" href="#ustawienia" aria-label="Ustawienia">${I.gear}</a>`}</header><div class="screen-body">${body}</div></div>`;
  }
  // Lista-menu (wiersze prowadzące do osobnych ekranów)
  const rowLink = (href, icon, title, sub, extra) => `<a class="row" href="${href}"${extra || ""}><span class="ric">${icon}</span><span class="rtx"><b>${title}</b>${sub ? `<small>${sub}</small>` : ""}</span><span class="rchev">${I.chev}</span></a>`;
  const group = (title, rows) => `<section class="group">${title ? `<h2 class="group-t">${title}</h2>` : ""}<div class="rows">${rows}</div></section>`;
  const fmtDate = (t) => new Date(t).toLocaleDateString("pl-PL", { weekday: "short", day: "numeric", month: "short" });
  const fmtTime = (sec) => { sec = Math.max(0, Math.round(sec)); const m = Math.floor(sec / 60), s = sec % 60; return `${m}:${String(s).padStart(2, "0")}`; };
  // ---------- Żywienie ----------
  const G = () => goalOf(S.goal);
  function fixGoal() {
    if (!GOALS[S.goal] || GOALS[S.goal].sex !== S.sex) S.goal = PROF_DEF[S.sex].goal;
    const g = G();
    if (!g.kf.some(([v]) => v === S.kf)) S.kf = g.kfDef;
    if (!g.pf.includes(S.pf)) S.pf = g.pfDef;
  }
  // Ręczne kalorie: zakres 1500–5000 kcal, krok 50, osobno dla mężczyzn i kobiet
  const KCAL_MIN = 1500, KCAL_MAX = 5000, KCAL_STEP = 50;
  const clampKcal = (v) => { const n = Math.round(Number(v) / KCAL_STEP) * KCAL_STEP; return Number.isFinite(n) ? Math.min(KCAL_MAX, Math.max(KCAL_MIN, n)) : null; };
  const isManual = () => S.kcalMode[S.sex] === "manual";
  function kcalTarget() {
    fixGoal();
    const wNum = Number(String(S.weight).replace(",", "."));
    const valid = wNum >= 40 && wNum <= 180;
    const kg = valid ? wNum : Number(PROF_DEF[S.sex].weight);
    const raw = Math.round((kg * Number(S.kf)) / 10) * 10, floor = kcalFloor();
    let kcal = Math.max(raw, floor || 0), floored = !!floor && raw < floor;
    let prot = Math.round(kg * Number(S.pf));
    let fat = Math.round(kg * G().fat);
    const manual = isManual();
    let protCapped = false, fatLowered = false;
    if (manual) {
      kcal = clampKcal(S.kcalManual[S.sex]) || clampKcal(kcal) || KCAL_MIN; floored = false;
      const pCap = Math.floor((kcal * 0.35) / 4); // białko maks. 35% energii
      if (prot > pCap) { prot = pCap; protCapped = true; }
      if (kcal - prot * 4 - fat * 9 < 0) { // za mało energii na węglowodany — obniż tłuszcz, ale nie poniżej 0,6 g/kg
        fat = Math.max(Math.round(kg * 0.6), Math.floor((kcal - prot * 4) / 9)); fatLowered = true;
      }
    }
    const carb = Math.max(0, Math.round((kcal - prot * 4 - fat * 9) / 4));
    // W trybie ręcznym porcje dobierane są przede wszystkim pod kalorie (białko/tłuszcz jako cel pomocniczy)
    return { kg, kcal, prot, fat, carb, valid, floor, floored, raw, manual, protCapped, fatLowered, wt: manual ? [100, 2, 1] : null };
  }
  // Twarde minimum energii: kobiety 1500 kcal (każdy cel), mężczyźni na redukcji 1800 kcal
  function kcalFloor() { return S.sex === "k" ? 1500 : S.goal === "redukcja" ? 1800 : 0; }
  function floorNote() {
    const f = kcalFloor();
    return f ? `<p class="note floor-note" style="margin:12px 0 0"><b>Bezpieczne minimum:</b> plan nigdy nie schodzi poniżej ${f} kcal dziennie — jeśli wynik z mnożnika jest niższy, kalorie, jadłospis i zakupy liczone są dla ${f} kcal.</p>` : "";
  }
  // Wybrane przez użytkownika dania (klucz: cel:tydzień:dzień:posiłek)
  const choiceKey = (w, d, si) => `${S.goal}:${w}:${d}:${si}`;
  function chosenMeals(w, d) {
    S.choice = S.choice || {};
    return mealsFor(S.goal, w, d).map((x, si) => {
      const id = S.choice[choiceKey(w, d, si)], alt = id && dishById(id);
      return alt ? { label: x.label, meal: alt.meal, si, picked: true, def: x.meal } : Object.assign({ si, def: x.meal }, x);
    });
  }
  function altsFor(w, d, si) { // 3–4 alternatywy o podobnych kaloriach + domyślne danie
    const base = mealsFor(S.goal, w, d)[si].meal, bk = macroOf(base.items).k;
    const pool = poolsFor(S.goal)[si].concat(ALT_NEW[si] || []);
    const seen = {}; const uniq = pool.filter((m) => { const k = slug(m.name); if (seen[k] || k === slug(base.name)) return false; seen[k] = 1; return true; });
    uniq.sort((a, b) => Math.abs(macroOf(a.items).k - bk) - Math.abs(macroOf(b.items).k - bk));
    const nw = (ALT_NEW[si] || []).filter((m) => slug(m.name) !== slug(base.name));
    return [base].concat(uniq.filter((m) => !nw.includes(m)).slice(0, si === 2 ? 4 : 3), nw);
  }
  // Plan dnia z podmienionym daniem (podgląd porcji alternatywy)
  function planWith(w, d, si, meal) {
    const T = kcalTarget(); let meals = chosenMeals(w, d).map((x) => x.si === si ? Object.assign({}, x, { meal }) : x), f = dayFactors(meals, T);
    for (let n = 0; n < (T.manual ? 3 : 2) && T.kcal >= (T.manual ? 2500 : 3500) && (f.P >= 2 || f.C >= 2 || dayKcal(meals, f) < T.kcal * 0.95); n++) {
      meals = meals.concat([{ label: EXTRA_LABEL + ["", " II", " III"][n], meal: EXTRA[(d + w + n * 2) % EXTRA.length], extra: true }]); f = dayFactors(meals, T);
    }
    return { meals, f };
  }
  const dayKcal = (meals, f) => meals.reduce((a, x) => a + macroOf(scaleItems(x.meal.items, f)).k, 0);
  function dayPlan(w, d) { return planWith(w, d, -1, null); }
  function goalPicker() {
    return `<div class="goal-pick" role="radiogroup" aria-label="Wybierz cel">${goalsFor(S.sex).map((k) =>
      `<button type="button" role="radio" data-goal="${k}" aria-checked="${S.goal === k}"><b>${esc(GOALS[k].label)}</b><small>${esc(GOALS[k].short)} · ${GOALS[k].kf[0][0]}–${GOALS[k].kf[GOALS[k].kf.length - 1][0]} kcal/kg</small></button>`).join("")}</div>`;
  }
  function goalSelect() {
    return `<label class="field goal-inline">Wybierz cel<select id="goal-sel">${goalsFor(S.sex).map((k) => `<option value="${k}" ${S.goal === k ? "selected" : ""}>${esc(GOALS[k].label)}</option>`).join("")}</select></label>`;
  }
  const recipeHref = (m, w, d) => `#zywienie/przepis/${slug(m.name)}` + (w != null ? `/${w + 1}/${d}` : "");
  const dayKey = (t) => { const d = new Date(t); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
  const emit = (type, x) => { try { window.dispatchEvent(new CustomEvent("tw:event", { detail: Object.assign({ type }, x || {}) })); } catch (e) { /* brak */ } };
  function mealCard(x, f, w, d, eat) {
    const items = scaleItems(x.meal.items, f), m = macroOf(items);
    const ek = eat ? (x.si != null ? x.si : "x" + slug(x.label)) : null, eaten = eat && ((S.eaten || {})[eat] || {})[ek] != null;
    return `<article class="meal"><div class="meal-head"><span class="label">${esc(x.label)}${x.picked ? ' <span class="badge alt">wybrane</span>' : ""}</span><span class="kcal">${Math.round(m.k)} kcal</span></div>
      <h3><a class="recipe-link" href="${recipeHref(x.meal, w, d)}">${esc(x.meal.name)}</a></h3>
      ${x.meal.spice ? `<p class="spice">🌶️ ${esc(x.meal.spice)}</p>` : ""}<ul>${items.map(([id, g]) => `<li>${esc(ING[id].n.toLowerCase())} <b>${qty(id, g)}</b></li>`).join("")}</ul>
      <div class="macros">B ${Math.round(m.p)} g · T ${Math.round(m.f)} g · W ${Math.round(m.c)} g</div>
      <div class="meal-act"><a class="meal-more" href="${recipeHref(x.meal, w, d)}">Przepis · ${x.meal.time} min →</a>${x.si != null && w != null ? `<a class="btn-chip" href="#zywienie/zamien/${w + 1}/${d}/${x.si}">Zamień danie</a>` : ""}</div>${eat ? `<label class="eaten-tick"><input type="checkbox" data-eaten="${ek}" data-k="${Math.round(m.k)}" ${eaten ? "checked" : ""}><span>Zjedzone</span></label>` : ""}</article>`;
  }
  function nutritionResults() {
    const t = kcalTarget();
    return `<p>${t.valid ? "" : '<span class="badge alt">Podaj masę 40–180 kg — liczę dla ${PROF_DEF[S.sex].weight} kg</span> '}Dla ${fmt(t.kg)} kg (szacunek; skoryguj po 2 tygodniach obserwacji masy ciała):</p>
      <div class="metrics">
        <div class="metric main"><b>${t.kcal} kcal</b><span>Energia dziennie</span><small>${t.manual ? "ustawione samodzielnie" : t.floored ? `minimum ${t.floor} kcal (z mnożnika ${t.raw})` : `${S.kf} kcal/kg`}</small></div>
        <div class="metric"><b>${t.prot} g</b><span>Białko</span><small>${t.protCapped ? `${fmt(Math.round((t.prot / t.kg) * 10) / 10)} g/kg · maks. 35% kcal` : `${fmt(S.pf)} g/kg`}</small></div>
        <div class="metric"><b>${t.fat} g</b><span>Tłuszcze</span><small>${t.fatLowered ? `obniżone do ${fmt(Math.round((t.fat / t.kg) * 10) / 10)} g/kg` : `${fmt(G().fat)} g/kg`}</small></div>
        <div class="metric"><b>${t.carb} g</b><span>Węglowodany</span><small>reszta energii</small></div>
      </div>${t.manual ? manualNote(t) : floorNote()}`;
  }
  function manualNote(t) {
    const pct = (g, k) => Math.round((g * k * 100) / t.kcal);
    let extra = "";
    if (t.protCapped) extra += " Białko ograniczono do 35% energii.";
    if (t.fatLowered) extra += " Przy tak niskich kaloriach tłuszcze obniżono (minimum 0,6 g/kg), żeby zostało miejsce na węglowodany.";
    if (S.sex === "m" && S.goal === "redukcja" && t.kcal < 1800) extra += " Uwaga: przy redukcji u mężczyzn zalecamy co najmniej 1800 kcal dziennie.";
    if (dayPlan(S.nWeek - 1, S.nDay).meals.some((x) => x.extra)) extra += " Przy wysokich kaloriach do jadłospisu dochodzi dodatkowa przekąska, żeby porcje nie były przesadnie duże.";
    return `<p class="note floor-note" style="margin:12px 0 0"><b>Kalorie ustawione samodzielnie:</b> jadłospis, plan na Dziś, lista zakupów i porcje w przepisach liczone są dla ${t.kcal} kcal dziennie (zakres 1500–5000 kcal; poniżej 1500 kcal nie schodzimy). Białko i tłuszcze wynikają z celu i masy ciała, resztę energii dają węglowodany — podział: B ${pct(t.prot, 4)}% · T ${pct(t.fat, 9)}% · W ${pct(t.carb, 4)}%.${extra} Porcje dobierane są pod kalorie, więc faktyczne makro dnia (suma pod menu) może się nieco różnić — zwykle jest w nim więcej białka.</p>`;
  }
  function kcalControls() {
    const m = isManual(), v = clampKcal(S.kcalManual[S.sex]) || clampKcal(kcalTarget().kcal);
    return `<div class="kcal-mode">${row("Kalorie", seg("kcalMode", [{ value: "auto", label: "Automatycznie (z kalkulatora)" }, { value: "manual", label: "Ustaw samodzielnie" }], m ? "manual" : "auto", "kcalbar"))}
      ${m ? `<div class="kcal-manual"><input id="kcal-range" type="range" min="${KCAL_MIN}" max="${KCAL_MAX}" step="${KCAL_STEP}" value="${v}" aria-label="Kalorie dziennie (suwak)"><div class="kcal-scale"><span>1500</span><span>5000 kcal</span></div>
        <label class="field">Kalorie dziennie (kcal)<input id="kcal-num" type="number" inputmode="numeric" min="${KCAL_MIN}" max="${KCAL_MAX}" step="${KCAL_STEP}" value="${v}"></label></div>` : ""}</div>`;
  }
  function shoppingList(nw) {
    const tot = {};
    for (let dd = 0; dd < 7; dd++) {
      const { meals, f } = dayPlan(nw, dd);
      meals.forEach((x) => scaleItems(x.meal.items, f).forEach(([id, g]) => { tot[id] = (tot[id] || 0) + g; }));
    }
    return SHOP_CATS.map(([cat, label]) => ({
      label, rows: Object.keys(tot).filter((id) => ING[id].cat === cat).sort((a, b) => tot[b] - tot[a]).map((id) => [id, ING[id].n, bulk(id, tot[id])]),
    })).filter((g) => g.rows.length);
  }
  const boughtKey = () => `${S.goal}:${S.nWeek}`;
  function shopView() {
    const kcal = kcalTarget().kcal, bought = S.bought[boughtKey()] || {}, list = shoppingList(S.nWeek - 1);
    const n = list.reduce((a, g) => a + g.rows.length, 0), done = list.reduce((a, g) => a + g.rows.filter(([id]) => bought[id]).length, 0);
    return `<div class="sec-head"><h2>Lista zakupów — tydzień ${S.nWeek}</h2><span class="badge">${done} / ${n} kupione</span></div>
      <p class="caption">Ilości dla 1 osoby na 7 dni (poniedziałek–niedziela), zsumowane z jadłospisu tygodnia ${S.nWeek} i przeliczone do ${kcal} kcal dziennie. Zaznaczenia zapisują się w przeglądarce. Przyprawy (sól, pieprz, papryka, oregano, kumin, cynamon, czosnek, zioła) i cytrynę dokup według potrzeby.</p>
      <div class="shop">${list.map((g) => `<div class="shop-group"><h3>${esc(g.label)}</h3>${g.rows.map(([id, nm, q]) =>
        `<label><input type="checkbox" data-buy="${id}" ${bought[id] ? "checked" : ""}><span>${esc(nm)}</span><span class="qty">${q}</span></label>`).join("")}</div>`).join("")}</div>
      <p style="margin:14px 0 0"><button type="button" class="btn" id="clear-buy">Wyczyść zaznaczenia</button></p>`;
  }
  function firstUse(id) {
    for (let w = 0; w < 4; w++) for (let d = 0; d < 7; d++) { const m = mealsFor(S.goal, w, d); const i = m.findIndex((x) => slug(x.meal.name) === id); if (i >= 0) return { w, d, label: m[i].label }; }
    return null;
  }
  function usesOf(id) {
    let n = 0;
    for (let w = 0; w < 4; w++) for (let d = 0; d < 7; d++) n += mealsFor(S.goal, w, d).filter((x) => slug(x.meal.name) === id).length;
    return n;
  }

  // ---------- Trening: dane dnia ----------
  function warmItems() {
    if (typeof WARM2 !== "undefined" && WARM2[S.style]) {
      const W = WARM2[S.style], it = W.items.slice();
      if (S.style === "mma" && S.mmaMode === "p" && W.partner) it.splice(6, W.partner.length, ...W.partner);
      return it.map(([f, t, d, h, c]) => [`${t} — ${d}`, `${f} · ${h}`, c]);
    }
    const have = haveFor(S.loc, S.equip);
    if (S.style === "mma") return [
      have.skakanka ? ["Skakanka — 3 × 2:00", "Boks step, lekko na palcach, 30 s przerwy."] : ["Pajacyki i skipping A — 3 × 1:00", "Spokojny rytm, 30 s przerwy."],
      ["Krążenia — 2 min", "Szyja (delikatnie), barki, biodra, kolana, kostki."],
      ["Sprawl w wolnym tempie — 10 powtórzeń", "Biodra do maty, klatka w górze, spokojny powrót do gardy."],
      ["Lekki shadowboxing — 2 min", "Same jaby i krosy na 50% siły, dużo pracy nóg."],
    ];
    return [
      have.rowerek ? ["Rowerek stacjonarny — 5 min", "Lekki opór, stopniowo przyspieszaj."] : have.bieznia ? ["Bieżnia — 5 min", "Szybki marsz, stopniowo przyspieszaj."] : ["Marsz w miejscu i krążenia ramion — 5 min", "Stopniowo przyspieszaj, unoś wyżej kolana."],
      have.skakanka ? ["Skakanka — 3 × 45 s", "Spokojny rytm, 30 s przerwy."] : ["Pajacyki — 3 × 30 s", "Spokojny rytm, 30 s przerwy."],
      have.guma ? ["Guma oporowa — 2 × 15", "Face pull i rozciąganie gumy przed klatką dla barków."] : ["Mobilizacja barków i bioder — 2 × 10", "Krążenia ramion, wykroki z rotacją, przysiady bez obciążenia."],
      ["Serie wstępne", "2–3 lżejsze serie pierwszego ćwiczenia (50% i 75% ciężaru roboczego)."],
    ];
  }
  // v1.4.2: filmy rozgrzewek — w wersji standardowej (poza „wykrokiem”) z Pakietu wideo / internetu
  const WARM_LOCAL = new Set(["rozg-sil-wykrok"]);
  const warmRem = (c) => BUILD.pack === "remote" && !WARM_LOCAL.has(c);
  const warmClips = () => (typeof WARM2 === "undefined" ? [] : Object.values(WARM2).flatMap((w) => w.items.concat(w.partner || []).map((x) => x[4]).filter(Boolean)));
  const warmMin = () => (typeof WARM2 !== "undefined" && WARM2[S.style]) ? WARM2[S.style].min : S.style === "mma" ? 8 : 12;
  const warmWho = () => (typeof WARM2 !== "undefined" && WARM2[S.style]) ? WARM2[S.style].who : "";
  const warmList = () => `<ol class="steps warm2">${warmItems().map(([t, d, c]) => `<li${c ? ' class="has-clip"' : ""}><div><strong>${esc(t)}</strong><span>${esc(d)}</span></div>${c ? `<video class="warm-v"${warmRem(c) ? ` data-pack="video/warm/${c}.mp4"` : ""} autoplay muted loop playsinline disablepictureinpicture preload="metadata" poster="img/warm/${c}.webp" aria-label="${esc(t)} — film"><source src="${warmRem(c) ? PACK_URL : ""}video/warm/${c}.mp4" type="video/mp4"></video>` : ""}</li>`).join("")}</ol>${warmWho() ? `<p class="caption warm-who">Rozgrzewkę prowadzi ${esc(warmWho())}${S.style === "mma" && S.mmaMode === "p" ? " · wersja z partnerem" : ""}.</p>` : ""}`;
  // "3 × 10", "4 × 6–8", "3 rundy × 12–15", "3 × 15–20 s"
  function parseSets(txt) {
    const m = /^(\d+)\s*(rundy|rund)?\s*×\s*(.+)$/.exec(txt || "");
    if (!m) return { n: 1, target: txt || "", round: false, hold: false };
    const t = m[3].trim(), hold = /\d\s*s$/.test(t);
    return { n: Number(m[1]), target: hold || !/^[\d–-]+$/.test(t) ? t : `${t} powt.`, round: !!m[2], hold };
  }
  // "2–3 min" → 150 s, "60–90 s" → 75 s, "2 min" → 120 s
  function restSec(txt) {
    const m = /(\d+)(?:\s*[–-]\s*(\d+))?\s*(min|s)/.exec(txt || "");
    if (!m) return 0;
    const a = Number(m[1]), b = m[2] ? Number(m[2]) : a, v = ((a + b) / 2) * (m[3] === "min" ? 60 : 1);
    return Math.round(v / 15) * 15;
  }
  function parseInterval(txt) { // "6 min: 30 s pracy / 30 s przerwy", "8 min: 40 s / 20 s"
    const m = /(\d+)\s*min:\s*(\d+)\s*s[^/]*\/\s*(\d+)\s*s/.exec(txt || "");
    if (!m) return { work: 30, rest: 30, rounds: 6 };
    const work = Number(m[2]), rest = Number(m[3]);
    return { work, rest, rounds: Math.round((Number(m[1]) * 60) / (work + rest)) };
  }
  function parseRounds(txt) { // "4 rundy × 3:00 / 1:00"
    const m = /^(\d+)\s*rund\w*\s*×\s*(\d+):(\d\d)\s*\/\s*(\d+):(\d\d)/.exec(txt || "");
    if (!m) return { work: 120, rest: 60, rounds: 3 };
    return { rounds: Number(m[1]), work: Number(m[2]) * 60 + Number(m[3]), rest: Number(m[4]) * 60 + Number(m[5]) };
  }
  const isRoundKind = (k) => /^(runda|klatka)\d$/.test(k || ""), isGasKind = (k) => /^gas\d$/.test(k || "");
  function callsFor(exId, kind) {
    if (/^klatka/.test(kind)) return "klatka";
    if (exId === "mma-rope") return "rope";
    if (isRoundKind(kind)) return "lvl";
    return "";
  }
  function buildSession(di, w) {
    const d = plan()[di], steps = [{ type: "warm" }];
    const sl = d.slots;
    for (let i = 0; i < sl.length; i++) {
      const s = sl[i], p = PRESC[s.kind], ex = exById(s.ex);
      if (isRoundKind(s.kind)) { steps.push(Object.assign({ type: "interval", ex: ex.id, label: p.sets[w], mma: true, kind: s.kind, calls: callsFor(ex.id, s.kind) }, parseRounds(p.sets[w]))); continue; }
      if (isGasKind(s.kind)) { steps.push(Object.assign({ type: "interval", ex: ex.id, label: p.sets[w], mma: true, kind: s.kind, calls: "" }, parseInterval(p.sets[w]))); continue; }
      if (s.kind === "finisz") { steps.push(Object.assign({ type: "interval", ex: ex.id, label: p.sets[w] }, parseInterval(p.sets[w]))); continue; }
      if (s.kind === "obwod") { // obwód: kolejne ćwiczenia po kolei w rundach
        const grp = []; while (i < sl.length && sl[i].kind === "obwod") grp.push(sl[i++]); i--;
        const ps = parseSets(PRESC.obwod.sets[w]);
        for (let r = 1; r <= ps.n; r++) grp.forEach((g, j) => steps.push({ type: "set", ex: g.ex, kind: "obwod", set: r, of: ps.n, round: true, target: ps.target, tempo: PRESC.obwod.tempo, rest: j === grp.length - 1 ? 90 : 30 }));
        continue;
      }
      const ps = parseSets(p.sets[w]);
      for (let k = 1; k <= ps.n; k++) steps.push({ type: "set", ex: ex.id, kind: s.kind, set: k, of: ps.n, round: ps.round, hold: ps.hold, target: ps.target, tempo: p.tempo, rest: restSec(p.rest) });
    }
    steps.push({ type: "done" });
    return steps;
  }
  const sessionMin = () => S.style === "mma" ? MMA_MIN[S.level] : S.style === "kal" ? "45–60" : "60–75";
  const weekNote = (w) => (S.style === "mma" ? MMA_WEEK_NOTE : WEEK_NOTE)[w];
  function weekStart() { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - todayIndex()); return d.getTime(); }
  const doneThisWeek = () => LOG.sessions.filter((x) => x.t >= weekStart()).length;
  const trainingDays = () => plan().filter((d) => d.type === "trening").length;
  function ring(done, total) {
    const r = 34, c = 2 * Math.PI * r, pct = total ? Math.min(1, done / total) : 0;
    return `<svg class="ring" viewBox="0 0 80 80" role="img" aria-label="Treningi w tym tygodniu: ${done} z ${total}"><circle cx="40" cy="40" r="${r}" class="ring-bg"/>
      <circle cx="40" cy="40" r="${r}" class="ring-fg" stroke-dasharray="${(c * pct).toFixed(1)} ${c.toFixed(1)}" transform="rotate(-90 40 40)"/><text x="40" y="38" text-anchor="middle" class="ring-n">${done}/${total}</text><text x="40" y="53" text-anchor="middle" class="ring-l">treningi</text></svg>`;
  }
  function lastLog(exId, n) {
    const L = (LOG.ex[exId] || []).slice().reverse(), days = [], by = {};
    L.forEach((e) => { const k = new Date(e.t).toDateString(); if (!by[k]) { by[k] = []; days.push(k); } by[k].unshift(e); });
    return days.slice(0, n || 3).map((k) => ({ t: by[k][0].t, sets: by[k] }));
  }
  const fmtSet = (e) => `${e.w ? `${fmt(e.w)} kg × ` : ""}${e.r || "—"}`;

  // ---------- Dziś (pulpit) ----------
  const MEAL_H = [7, 10, 13, 16, 19, 21, 22, 22];
  function heroLine() { try { if (window.TWA && TWA.moodLine) return TWA.moodLine(TWA.baseMood()); } catch (e) { /* brak */ } return "Gotowi na trening?"; }
  function viewToday() {
    const di = todayIndex(), w = S.week - 1, pd = plan()[di];
    const date = new Date().toLocaleDateString("pl-PL", { weekday: "long", day: "numeric", month: "long" });
    const t = kcalTarget(), { meals, f } = dayPlan(w, di), h = new Date().getHours();
    let ni = meals.findIndex((x, i) => (MEAL_H[i] || 22) >= h); if (ni < 0) ni = meals.length - 1;
    const nm = meals[ni], nmk = macroOf(scaleItems(nm.meal.items, f));
    const tr = pd.type === "trening";
    const wo = tr ? `<div class="hero-meta">${pd.slots.length} ćwiczeń · ok. ${sessionMin()} min · tydzień ${S.week}</div>
        <div class="hero-ex">${pd.slots.slice(0, 4).map((s) => `<span>${esc(exById(s.ex).name)}</span>`).join("")}${pd.slots.length > 4 ? `<span>+${pd.slots.length - 4}</span>` : ""}</div>
        <a class="btn-primary big" href="#trening/sesja/${di}" data-start>${I.play}<span>Start treningu</span></a>`
      : pd.type === "cardio" ? `<div class="hero-meta">${esc(cardioPlan(ctx(), w).text)}</div><a class="btn-ghost" href="#trening/dzien/${di}">Szczegóły dnia</a>`
      : `<div class="hero-meta">${pd.mob ? "Mobilność i regeneracja — 20–25 min." : pd.short === "Śr" ? "Dzień bez ciężarów — spacer i rozciąganie." : "Pełny odpoczynek. Zadbaj o sen i posiłki na kolejne dni."}</div>${pd.mob ? `<a class="btn-ghost" href="#trening/dzien/${di}">Ćwiczenia mobilności</a>` : ""}`;
    const body = `
      <section class="kf-hero" aria-label="Twój trener"><div class="kf-stage"><canvas class="kf-cv" id="kf-hero-cv" width="450" height="830" role="img" aria-label="${esc(trName())} — dotknij, aby zobaczyć reakcję; dotknij dwa razy, aby porozmawiać"></canvas></div>
        <div class="kf-say"><div class="kf-bub" id="kf-hero-bub"><b>${esc(trName())}:</b> <span id="kf-hero-tx">${esc(heroLine())}</span></div>
          <div class="kf-acts"><a class="btn-pill" href="${tr ? `#trening/sesja/${di}` : `#trening/dzien/${di}`}"${tr ? " data-start" : ""}>Lecimy!</a><button type="button" class="btn-pill ghost" data-kf-later>Później</button></div></div></section>
      <section class="card today"><div class="today-top"><span class="pill blue">${esc(S.style === "mma" ? "MMA" : STYLE_L[S.style] || "Trening")} · ${esc(DAYS[di].full)}</span>${tr ? `<a class="hero-link" href="#trening/dzien/${di}">Szczegóły ${I.chev}</a>` : ""}</div>
        <h2>${esc(pd.name)}</h2>${wo}</section>
      <div class="dash-grid">
        <section class="tile ring-tile">${ring(doneThisWeek(), trainingDays())}<div><b>Ten tydzień</b><small>${doneThisWeek() >= trainingDays() ? "Plan wykonany — świetnie!" : "Ukończone treningi (z historii)"}</small></div></section>
        <a class="tile kcal-tile" href="#zywienie/kalkulator"><span class="tile-l">${I.fire} Kalorie${t.manual ? " · ręcznie" : ""}</span><b>${t.kcal} kcal</b>
          <span class="chips-row"><span class="mchip p">B ${t.prot} g</span><span class="mchip f">T ${t.fat} g</span><span class="mchip c">W ${t.carb} g</span></span></a>
      </div>
      <a class="tile meal-tile" href="${recipeHref(nm.meal, w, di)}"><span class="tile-l">${I.food} Następny posiłek · ${esc(nm.label)}</span><b>${esc(nm.meal.name)}</b><small>ok. ${Math.round(nmk.k / 10) * 10} kcal · B ${Math.round(nmk.p)} g · ${nm.meal.time} min</small></a>
      ${spotifyBtn("wide")}
      <div class="week-pick">${seg("week", weekOpts(), S.week, "weeks")}<p class="caption">${esc(weekNote(w))}</p></div>
      <div class="quick">
        <a href="#dzis/jadlospis">${I.list}<span>Jadłospis dnia</span></a>
        <a href="#zywienie/zakupy" data-ntab="zakupy">${I.cart}<span>Zakupy</span></a>
        <a href="#trening/plan">${I.cal}<span>Plan tygodnia</span></a>
        <a href="#ustawienia">${I.user}<span>Ustawienia</span></a>
      </div>`;
    return screen("Dziś", body, { eyebrow: esc(date), cls: "dash" });
  }
  function viewTodayMeals() {
    const di = todayIndex(), w = S.week - 1, { meals, f } = dayPlan(w, di);
    return screen("Jadłospis na dziś", `<p class="caption">Tydzień ${w + 1}, ${esc(DAYS[di].full.toLowerCase())} · cel ok. ${kcalTarget().kcal} kcal${isManual() ? " (ustawione samodzielnie)" : ""}. Dotknij dania, aby otworzyć przepis.</p>
      <div class="meals">${meals.map((x) => mealCard(x, f, w, di, dayKey(Date.now()))).join("")}</div>${dayTotals(meals, f)}`, { back: "#dzis" });
  }
  function dayTotals(meals, f) {
    const tot = meals.reduce((a, x) => { const m = macroOf(scaleItems(x.meal.items, f)); return { k: a.k + m.k, p: a.p + m.p, f: a.f + m.f, c: a.c + m.c }; }, { k: 0, p: 0, f: 0, c: 0 });
    return `<div class="metrics" id="day-total"><div class="metric main"><b>${Math.round(tot.k)} kcal</b><span>Suma dnia</span></div><div class="metric"><b>${Math.round(tot.p)} g</b><span>Białko</span></div>
      <div class="metric"><b>${Math.round(tot.f)} g</b><span>Tłuszcze</span></div><div class="metric"><b>${Math.round(tot.c)} g</b><span>Węglowodany</span></div></div>`;
  }

  // ---------- Trening ----------
  const dayIcon = (d) => d.type === "trening" ? I.dumbbell : d.type === "cardio" ? I.bike : I.moon;
  // ---------- v1.4.0: MMA — wybór stylu, timer rund, plan tygodnia ----------
  const MMA_IC = { Pn: "🥊", Wt: "🏋️", Śr: "🧘", Cz: "🦵", Pt: "⚡", So: "🚴", Nd: "🌙" };
  function mmaDaySub(d, w) {
    if (d.mob) return "Mobilność i regeneracja · 25 min";
    if (d.type !== "trening") return "Odpoczynek · spacer 30–45 min";
    const r = d.slots.find((x) => isRoundKind(x.kind)), n = r ? parseRounds(PRESC[r.kind].sets[w]).rounds : 0;
    return `${esc(d.name)} · ${r ? `${n} ${n < 5 ? "rundy" : "rund"} + ${d.slots.length - 1} ćw.` : `${d.slots.length} ćwiczeń`}`;
  }
  const trainerNow = () => { try { return (window.TWA && window.TWA.current && window.TWA.current()) || { id: "me", name: trName() }; } catch (e) { return { id: "me", name: trName() }; } };
  // Timer rund (niezależny od sesji): Runda / Tabata / EMOM / Własny
  let TM = null;
  const TM_MODES = { runda: "Runda", tabata: "Tabata", emom: "EMOM", wlasny: "Własny" };
  function tmCfg() {
    const m = TM_MODES[S.tmMode] ? S.tmMode : "runda", c = S.tmCustom || {};
    if (m === "tabata") return { m, work: 20, rest: 10, rounds: 8 };
    if (m === "emom") return { m, work: 60, rest: 0, rounds: 10 };
    if (m === "wlasny") return { m, work: Math.min(600, Math.max(10, Number(c.work) || 90)), rest: Math.min(300, Math.max(0, Number(c.rest) || 0)), rounds: Math.min(30, Math.max(1, Number(c.rounds) || 5)) };
    return { m, work: [120, 180, 180][S.level - 1], rest: 60, rounds: [3, 4, 5][S.level - 1] };
  }
  const tmLabel = (m) => { const c = m === (tmCfg().m) ? tmCfg() : null; return m === "runda" ? `Runda ${fmtTime(c ? c.work : [120, 180, 180][S.level - 1])}/${fmtTime(60)}` : TM_MODES[m]; };
  function ringSvg(id, frac, big, small, cls) {
    const r = 52, c = 2 * Math.PI * r;
    return `<div class="mring ${cls || ""}" id="${id}"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="${r}" class="mr-bg"/><circle cx="60" cy="60" r="${r}" class="mr-fg" stroke-dasharray="${(c * Math.max(0, Math.min(1, frac))).toFixed(1)} ${c.toFixed(1)}" transform="rotate(-90 60 60)"/></svg><div class="mr-t"><b>${big}</b><small>${small}</small></div></div>`;
  }
  function roundBars(n, cur, frac) {
    return `<div class="rbars" aria-hidden="true">${Array.from({ length: n }, (_, k) => `<i class="${k + 1 < cur ? "done" : k + 1 === cur ? "cur" : ""}">${k + 1 === cur ? `<b style="width:${Math.round(frac * 100)}%"></b>` : ""}</i>`).join("")}</div>`;
  }
  // stan fazy dla timera (start, praca, przerwa, rundy) w chwili now
  function phaseAt(cfg, start, now) {
    const el = Math.max(0, (now - start) / 1000), cyc = cfg.work + cfg.rest, round = Math.floor(el / cyc) + 1;
    if (round > cfg.rounds) return { over: true, round: cfg.rounds };
    const inCyc = el % cyc, inWork = inCyc < cfg.work, left = inWork ? cfg.work - inCyc : cyc - inCyc, len = inWork ? cfg.work : cfg.rest;
    return { over: false, round, inWork, left, len, frac: len ? left / len : 0, ph: (inWork ? "w" : "r") + round, inCyc };
  }
  function timerCard() {
    const cfg = tmCfg(), now = TM && TM.paused ? TM.paused : Date.now(), ph = TM ? phaseAt(cfg, TM.start, now) : null, tr = trainerNow();
    const live = TM && ph && !ph.over;
    const phaseTxt = !live ? "GOTOWY" : cfg.m === "emom" ? `MINUTA ${ph.round}` : ph.inWork ? "PRACA" : "PRZERWA";
    const custom = cfg.m === "wlasny" ? `<div class="tm-custom"><label class="field">Praca (s)<input type="number" inputmode="numeric" min="10" max="600" step="5" data-tmc="work" value="${cfg.work}"></label><label class="field">Przerwa (s)<input type="number" inputmode="numeric" min="0" max="300" step="5" data-tmc="rest" value="${cfg.rest}"></label><label class="field">Rundy<input type="number" inputmode="numeric" min="1" max="30" step="1" data-tmc="rounds" value="${cfg.rounds}"></label></div>` : "";
    return `<section class="card tm-card" id="tm-card"><div class="tm-head"><b>Timer rund</b><span class="tm-live${live ? " on" : ""}" id="tm-round">${live ? `RUNDA ${ph.round} / ${cfg.rounds}` : `${cfg.rounds} × ${fmtTime(cfg.work)}${cfg.rest ? ` / ${fmtTime(cfg.rest)}` : ""}`}</span></div>
      <div class="tm-main">${ringSvg("tm-ring", live ? ph.frac : 1, `<span id="tm-time">${fmtTime(live ? ph.left : cfg.work)}</span>`, `<span id="tm-phase">${phaseTxt}</span>`, live && !ph.inWork ? "rest" : "")}
        <div class="tm-side"><div id="tm-bars">${roundBars(cfg.rounds, live ? ph.round : 0, live ? 1 - ph.frac : 0)}</div><small class="tm-who">${esc(tr.name)} woła</small><div class="tm-call" id="tm-call" aria-live="polite">${esc((TM && TM.call) || (cfg.m === "runda" ? "Garda w górę!" : cfg.m === "tabata" ? "20 s mocno, 10 s przerwy" : cfg.m === "emom" ? "Start co minutę" : "Ustaw swój timer"))}</div>
          <small class="tm-next" id="tm-next">${cfg.m === "runda" ? `Wezwania co 4–8 s · przerwa ${fmtTime(cfg.rest)}` : cfg.m === "emom" ? "Np. 10 sprawli na początku każdej minuty" : cfg.m === "tabata" ? "8 rund · 4 min" : "Gong na start i koniec rundy"}</small></div></div>
      ${seg("tmMode", Object.keys(TM_MODES).map((k) => ({ value: k, label: esc(tmLabel(k)) })), cfg.m, "tm-modes")}${custom}
      <div class="tm-act">${!TM ? `<button type="button" class="btn-primary big" data-tm="start">${I.play}<span>Start timera</span></button>` : `<button type="button" class="btn-ghost" data-tm="${TM.paused ? "resume" : "pause"}">${TM.paused ? `${I.play}<span>Wznów</span>` : `<span class="pz">❚❚</span><span>Pauza</span>`}</button><button type="button" class="btn-primary" data-tm="next">${I.next}<span>Następna runda</span></button><button type="button" class="icon-btn" data-tm="stop" aria-label="Zatrzymaj timer">${I.close}</button>`}</div></section>`;
  }
  function tmAction(a) {
    const cfg = tmCfg();
    if (AC && AC.state === "suspended") AC.resume();
    if (a === "start") { TM = { start: Date.now() + 3000, last: "", warn: "", nextCall: 0, call: "Przygotuj się…", pre: 99 }; beep(0); }
    else if (a === "pause" && TM && !TM.paused) TM.paused = Date.now();
    else if (a === "resume" && TM && TM.paused) { TM.start += Date.now() - TM.paused; TM.paused = null; }
    else if (a === "next" && TM) { const ph = phaseAt(cfg, TM.start, TM.paused || Date.now()); if (ph.round >= cfg.rounds) { TM = null; } else { const now = TM.paused || Date.now(); TM.start = now - ph.round * (cfg.work + cfg.rest) * 1000; } }
    else if (a === "stop") TM = null;
    wake(!!TM); render();
  }
  function pickCall(key) {
    const pool = key === "lvl" ? [].concat(...[1, 2, 3].filter((l) => l <= S.level).map((l) => MMA_CALLS[l])) : MMA_CALLS[key] || [];
    return pool.length ? pool[Math.floor(Math.random() * pool.length)] : "";
  }
  const callout = (t) => { try { if (window.TWA && window.TWA.callout) window.TWA.callout(t); } catch (e) { /* brak */ } };
  // dźwięki rund: gong (start/koniec rundy) i „klaps” 10 s przed końcem
  function gong(n) {
    try {
      AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === "suspended") AC.resume();
      for (let k = 0; k < (n || 1); k++) [[196, 0.5], [392.5, 0.3], [588, 0.18], [784, 0.08]].forEach(([f, v]) => {
        const t = AC.currentTime + k * 0.75, o = AC.createOscillator(), g = AC.createGain();
        o.type = "sine"; o.frequency.value = f; o.connect(g); g.connect(AC.destination);
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.6); o.start(t); o.stop(t + 1.65);
      });
    } catch (e) { /* brak dźwięku */ }
    buzz([300, 120, 300]);
  }
  function clap() {
    try {
      AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === "suspended") AC.resume();
      for (let k = 0; k < 2; k++) { const t = AC.currentTime + k * 0.14, o = AC.createOscillator(), g = AC.createGain(); o.type = "square"; o.frequency.value = 1400; o.connect(g); g.connect(AC.destination); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.25, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.06); o.start(t); o.stop(t + 0.07); }
    } catch (e) { /* brak dźwięku */ }
    buzz(60);
  }
  function tmTick() {
    if (!TM || TM.paused) return;
    const cfg = tmCfg(), now = Date.now();
    if (now < TM.start) { const c = Math.ceil((TM.start - now) / 1000); if (c < TM.pre) { TM.pre = c; cue("cd" + c); } const e = document.getElementById("tm-time"); if (e) e.textContent = String(c); return; }
    const ph = phaseAt(cfg, TM.start, now);
    if (ph.over) { gong(3); cue("finish"); TM = null; wake(false); if (document.getElementById("tm-card")) render(); return; }
    if (TM.last !== ph.ph) {
      if (ph.inWork) { if (cfg.m === "emom" && TM.last) beep(1); else gong(1); if (!TM.last || cfg.m !== "emom") cue("work"); TM.nextCall = now + 3500; TM.call = cfg.m === "runda" ? "Garda w górę!" : cfg.m === "tabata" ? "Mocno!" : cfg.m === "emom" ? `Minuta ${ph.round}` : "Praca!"; }
      else { gong(2); cue("relax"); TM.call = `Przerwa — runda ${ph.round} z ${cfg.rounds}`; }
      TM.last = ph.ph;
    }
    if (ph.inWork && ph.left <= 10 && ph.len > 20 && TM.warn !== ph.ph) { TM.warn = ph.ph; clap(); cue("r10"); }
    if (ph.inWork && cfg.m === "runda" && now >= TM.nextCall && ph.left > 3) { TM.call = pickCall("lvl"); TM.nextCall = now + 4000 + Math.random() * 4000; callout(TM.call); }
    const $ = (id) => document.getElementById(id);
    if (!$("tm-card")) return;
    $("tm-time").textContent = fmtTime(ph.left);
    $("tm-phase").textContent = cfg.m === "emom" ? `MINUTA ${ph.round}` : ph.inWork ? "PRACA" : "PRZERWA";
    $("tm-round").textContent = `RUNDA ${ph.round} / ${cfg.rounds}`; $("tm-round").classList.add("on");
    $("tm-call").textContent = TM.call || "";
    const fg = $("tm-ring").querySelector(".mr-fg"), c = 2 * Math.PI * 52; fg.setAttribute("stroke-dasharray", `${(c * ph.frac).toFixed(1)} ${c.toFixed(1)}`); $("tm-ring").classList.toggle("rest", !ph.inWork);
    $("tm-bars").innerHTML = roundBars(cfg.rounds, ph.round, 1 - ph.frac);
  }
  function viewStyle() {
    const pic = (x) => kfPic(x === "mma" ? MMA_LOOK : x === "kal" ? { pose: "wave" } : { pose: "idle" }, x === "mma" ? "motivated" : "happy");
    const card = (v, img, title, sub, extra) => `<button type="button" class="st-card${S.style === v ? " on" : ""}${v === "mma" ? " big" : ""}" data-style="${v}" aria-pressed="${S.style === v}"><span class="st-img"><img src="${img}" alt="" loading="lazy">${v === "mma" ? `<span class="st-tr">🥊 ${esc(trName())}</span>` : ""}${S.style === v ? `<span class="st-ok">${I.check}</span>` : ""}</span><span class="st-t"><b>${title}</b><small>${sub}</small>${extra || ""}</span></button>`;
    return screen("Wybierz styl", `${card("mma", pic("mma"), "MMA / przygotowanie do MMA", "Shadowboxing, kopnięcia, kolana, sprawle, praca nóg i kondycja w rundach z timerem.", `<span class="st-chips"><span>5 dni / tydz.</span><span>${MMA_MIN[S.level]} min</span><span>Timer rund</span></span>`)}
      <div class="st-row">${card("klas", pic("klas"), "Siłownia", "Klasyczny plan siłowy ze sztangą i hantlami")}${card("kal", pic("kal"), "Kalistenika", "Masa ciała i drążek, łańcuchy progresji")}</div>
      ${S.style !== "klas" ? `<h2 class="sub">Poziom ${S.style === "mma" ? "MMA" : "kalisteniki"}</h2>${seg("level", [1, 2, 3].map((l) => ({ value: l, label: ["Początkujący", "Średni", "Zaawansowany"][l - 1] })), S.level, "lvl3")}` : ""}
      <a class="btn-primary big st-go" href="#trening" data-replace>Dalej: plan ${S.style === "mma" ? "MMA" : S.style === "kal" ? "kalisteniki" : "siłowy"}</a>`, { back: "#trening", eyebrow: "Ustawienia treningu" });
  }
  function viewTraining() {
    const P = plan(), td = todayIndex();
    if (S.style === "mma") {
      const w = S.week - 1;
      const days = P.map((d, i) => `<a class="row" href="#trening/dzien/${i}" data-day="${i}"><span class="ric emo">${MMA_IC[d.short] || "•"}</span><span class="rtx"><b>${esc(d.full)}${i === td ? ' <span class="badge">dziś</span>' : ""}</b><small>${mmaDaySub(d, w)}</small></span><span class="rchev">${I.chev}</span></a>`).join("");
      return screen("Plan MMA", `<a class="tile asg-tile wide" href="#mma"><img src="${kfPic(MMA_LOOK, "motivated", true)}" alt="" width="48" height="48"><span class="rtx"><b>MMA z trenerem: ${esc(trName())}</b><small>Plan dnia, rozgrzewka, technika i tryb z partnerem</small></span></a>
        <div class="mma-mode-pick"><h2 class="sub">Tryb treningu</h2>${mmaModeSeg()}<p class="caption">${S.mmaMode === "p" ? "Z partnerem: Rico, Pitbull lub Zając — opisy i filmy w wersji z partnerem." : "Samemu: shadow, worek i drille solo."}</p></div>
        ${timerCard()}
        <div class="week-pick">${seg("week", weekOpts(), S.week, "weeks")}<p class="caption">${esc(weekNote(w))}</p></div>
        ${group(`Tydzień ${S.week}: wybierz dzień`, days)}
        ${group("Plan", rowLink("#trening/styl", I.dumbbell, "Styl i poziom", `MMA · ${esc(LVL[S.level].toLowerCase())} · ok. ${MMA_MIN[S.level]} min`) + rowLink("#trening/progresja", I.chart, "Progresja w miesiącu", "Rundy, serie i przerwy w tygodniach 1–4") + rowLink("#trening/plan", I.cal, "Plan tygodnia", "Wszystkie sesje od poniedziałku do niedzieli"))}
        <p class="caption center">${esc(summary())} · <a href="#ustawienia">zmień</a></p>`, { eyebrow: `MMA · tydzień ${S.week} · ${esc(LVL[S.level].toLowerCase())}` });
    }
    const days = P.map((d, i) => rowLink(`#trening/dzien/${i}`, dayIcon(d), `${esc(d.full)}${i === td ? ' <span class="badge">dziś</span>' : ""}`,
      d.type === "trening" ? `${esc(d.name)} · ${d.slots.length} ćwiczeń` : esc(d.name), ` data-day="${i}"`)).join("");
    return screen("Trening", `<div class="week-pick">${seg("week", weekOpts(), S.week, "weeks")}<p class="caption">${esc(weekNote(S.week - 1))}</p></div>
      ${group(`Tydzień ${S.week} — wybierz dzień`, days)}
      ${group("Plan", rowLink("#trening/styl", I.dumbbell, `Styl treningu: ${esc(STYLE_L[S.style])} `, "Siłownia, kalistenika albo MMA") + rowLink("#trening/progresja", I.chart, "Progresja w miesiącu", "Serie i powtórzenia w tygodniach 1–4") + rowLink("#trening/plan", I.cal, "Plan tygodnia", "Wszystkie sesje od poniedziałku do niedzieli") + rowLink("#trening/cardio", I.heart, "Cardio przy wybranym celu", esc(G().label)))}
      <p class="caption center">${esc(summary())} · <a href="#ustawienia">zmień</a></p>`, { eyebrow: "Plan na 4 tygodnie" });
  }
  function viewDay(di) {
    di = Number(di); if (!(di >= 0 && di < 7)) di = todayIndex();
    const w = S.week - 1, d = plan()[di];
    if (S.day !== di) { S.day = di; save(); }
    let body;
    if (d.type === "trening") {
      body = `<a class="btn-primary big" href="#trening/sesja/${di}" data-start>${I.play}<span>Start treningu</span></a>
        <p class="caption">Tydzień ${w + 1} · ${d.slots.length} ćwiczeń · ok. ${sessionMin()} min. ${S.style === "mma" ? "Rundy prowadzi timer z wezwaniami trenera; przerwy między rundami są liczone automatycznie." : "Tempo: sekundy opuszczania – pauzy – podnoszenia."}</p>
        <div class="ex-rows">${d.slots.map((s, i) => { const ex = exById(s.ex), p = PRESC[s.kind];
          return `<a class="ex-row" href="#cwiczenia/${ex.id}"><img src="${thumbSrc(ex)}" alt="" loading="lazy" width="480" height="848"><span class="rtx"><b><span class="num">${i + 1}</span>${esc(ex.name)}</b>
            <small>${esc(p.sets[w])} · przerwa ${esc(p.rest)}</small><span class="badges"><span class="badge${s.kind === "glowne" ? "" : " alt"}">${KIND_LABEL[s.kind]}</span>${S.style === "kal" ? ` <span class="badge alt">Poziom ${ex.lvl}</span>` : ""}${isRoundKind(s.kind) || isGasKind(s.kind) ? ` <span class="badge">${I.timer} timer</span>` : ""}</span></span><span class="rchev">${I.chev}</span></a>`; }).join("")}</div>
        <details class="card fold"><summary>Rozgrzewka (ok. ${warmMin()} min)</summary>${warmList()}</details>`;
    } else if (d.type === "cardio") {
      const cp = cardioPlan(ctx(), w), have = haveFor(S.loc, S.equip);
      body = `<section class="card"><ol class="steps"><li><div><strong>${esc(cp.text)}</strong><span>Intensywność umiarkowana: możesz swobodnie mówić.</span></div></li>
        <li><div><strong>Rozciąganie${have.guma ? " z gumą" : ""} — 10 min</strong><span>Biodra, tył ud, klatka i barki.</span></div></li></ol></section>
        <div class="ex-rows">${cp.ex.map((ex) => `<a class="ex-row" href="#cwiczenia/${ex.id}"><img src="${thumbSrc(ex)}" alt="" loading="lazy"><span class="rtx"><b>${esc(ex.name)}</b><small>${esc(eqText(ex))}</small></span><span class="rchev">${I.chev}</span></a>`).join("")}</div>`;
    } else {
      const have = haveFor(S.loc, S.equip);
      if (d.mob) body = `<section class="card"><p class="caption" style="margin:0 0 10px">20–25 minut spokojnej mobilności. Po każdym innym treningu MMA zrób 5 minut z tej listy.</p><ol class="steps">${MMA_MOB.map(([t, x]) => `<li><div><strong>${esc(t)}</strong><span>${esc(x)}</span></div></li>`).join("")}</ol></section>`; else
      body = `<section class="card rest-card"><p>${d.short === "Śr" ? `Dzień bez ciężarów. Opcjonalnie 20 minut ${have.rowerek ? "spokojnej jazdy na rowerku lub spacer" : "spaceru"} oraz 10 minut rozciągania${have.guma ? " z gumą" : ""}.` : "Pełny odpoczynek. Zadbaj o 7–9 godzin snu i przygotuj posiłki na kolejny tydzień."}</p></section>`;
    }
    return screen(`${esc(d.name)}`, body, { back: "#trening", eyebrow: `${esc(d.full)} · tydzień ${w + 1}` });
  }
  function viewProgression() {
    const w = S.week - 1, P = plan(), kinds = [];
    P.forEach((d) => d.slots.forEach((s) => { if (!kinds.includes(s.kind)) kinds.push(s.kind); }));
    const order = ["glowne", "kal", "pomocnicze", "wlasne", "izol", "obwod", "brzuch", "hold", "finisz"];
    kinds.sort((a, b) => order.indexOf(a) - order.indexOf(b));
    const prog = table(["Tydzień"].concat(kinds.map((k) => KIND_LABEL[k]), ["Zapas powt."]), WEEKS.map((x, i) => [`Tydzień ${x}`].concat(kinds.map((k) => PRESC[k].sets[i]), [["3", "2–3", "2", "1"][i]])), w);
    const have = haveFor(S.loc, S.equip);
    const note = S.style === "mma"
      ? `Poziom MMA: ${esc(LVL[S.level].toLowerCase())}. Rundy, przerwy i liczba powtórzeń rosną z tygodnia na tydzień; tydzień 4 to „tydzień walki”. Awans na wyższy poziom: 4 tygodnie bez opuszczonej sesji, 5 × 3 min shadowboxingu w równym tempie i 20 sprawli w mniej niż 60 s.`
      : S.style === "kal"
      ? `Poziom: ${esc(LVL[S.level].toLowerCase())}. Ćwiczenia dobierane są z łańcuchów progresji. Gdy spełnisz kryterium „Kiedy przejść dalej” w karcie ćwiczenia, zmień poziom wyżej w Ustawieniach.`
      : `${have.drazek && have.guma ? "Jeśli nie wykonasz 5 podciągnięć, użyj gumy oporowej zaczepionej o drążek jako asysty. " : ""}Gdy zrobisz wszystkie serie w górnym zakresie powtórzeń, dodaj ciężar w kolejnym tygodniu.`;
    return screen("Progresja w miesiącu", `<section class="card">${prog}</section><p class="note">${note}</p>`, { back: "#trening" });
  }
  function viewWeekPlan() {
    const w = S.week - 1, P = plan(), td = todayIndex();
    const cards = P.map((x, i) => {
      const chips = x.type === "trening" ? x.slots.map((s) => `<span>${esc(exById(s.ex).name)}</span>`).join("") : "";
      const sub = x.type === "trening" ? `${x.slots.length} ćwiczeń` : x.type === "cardio" ? esc(cardioPlan(ctx(), w).text) : x.short === "Śr" ? "Spacer i rozciąganie" : "Odpoczynek";
      return `<a class="wp-day ${x.type}${i === td ? " today" : ""}" href="#trening/dzien/${i}"><span class="wp-ic">${dayIcon(x)}</span><span class="wp-t"><span class="wp-h"><b>${esc(x.full)}</b>${i === td ? '<span class="badge">dziś</span>' : ""}</span><strong>${esc(x.name)}</strong><small>${sub}</small>${chips ? `<span class="wp-ex">${chips}</span>` : ""}</span><span class="rchev">${I.chev}</span></a>`;
    }).join("");
    return screen("Plan tygodnia", `<p class="caption">Tydzień ${S.week} · ${esc(summary())}</p><div class="week-pick">${seg("week", weekOpts(), S.week, "weeks")}</div><div class="wp-list">${cards}</div>`, { back: "#trening" });
  }
  function viewCardio() {
    return screen("Cardio", `${goalSelect()}<section class="card"><p style="margin:0">${esc(G().cardio)}</p></section>`, { back: "#trening", eyebrow: "Przy wybranym celu" });
  }

  // ---------- Ćwiczenia ----------
  function inPlan(ex) {
    return plan().filter((x) => x.slots.some((s) => s.ex === ex.id)).map((x) => `${x.full} (${x.name})`).join(", ") ||
      (["bike", "rope", "treadmill", "rowerg", "burpee"].includes(ex.id) ? "Rozgrzewka i cardio (jeśli masz sprzęt)" : "Nie ma go w Twoim obecnym planie — możesz nim zastąpić ćwiczenie z tej samej grupy");
  }
  const isCal = (e) => !!e.cal || Object.values(CHAINS).some((c) => c.list.includes(e.id));
  const norm = (s) => String(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ł/g, "l");
  let libQ = "";
  function libList() {
    const have = haveFor(S.loc, S.equip), q = norm(libQ.trim());
    return EX.filter((e) => hasMedia(e) && (S.grp === "wszystko" || (S.grp === "kal" ? isCal(e) : e.group === S.grp)) && (!S.onlyAv || eqOk(e, have)) &&
      (!q || norm(e.name + " " + e.muscles + " " + GROUPS[e.group]).includes(q)));
  }
  function libItems() {
    const list = libList();
    return list.length ? `<div class="lib">${list.map((e) => `<a href="#cwiczenia/${e.id}"><span class="thumb"><img src="${thumbSrc(e)}" alt="${esc(altOf(e))}" loading="lazy" width="480" height="848">${vidSrc(e) ? `<span class="vbadge">${I.play}</span>` : ""}</span><span class="t"><strong>${esc(e.name)}</strong><small>${esc(GROUPS[e.group])} · ${esc(LVL[e.lvl])}</small></span></a>`).join("")}</div>`
      : `<p class="empty">Brak ćwiczeń dla tego filtra.</p>`;
  }
  function viewLibrary() {
    const tags = ["wszystko"].concat(Object.keys(GROUPS), ["kal"]);
    return screen("Ćwiczenia", `<label class="search">${I.search}<input id="lib-q" type="search" placeholder="Szukaj ćwiczenia lub mięśnia" value="${esc(libQ)}" aria-label="Szukaj ćwiczenia" autocomplete="off"></label>
      <div class="chips" role="group" aria-label="Filtr grupy mięśniowej">${tags.map((t) => `<button type="button" class="chip" data-grp="${t}" aria-pressed="${S.grp === t}">${t === "wszystko" ? "Wszystkie" : t === "kal" ? "Kalistenika" : GROUPS[t]}</button>`).join("")}</div>
      <label class="toggle"><span>Tylko dostępne przy moim sprzęcie (${esc(LOC_L[S.loc])})</span><input type="checkbox" id="only-av" ${S.onlyAv ? "checked" : ""}><i></i></label>
      <div id="lib-items">${libItems()}</div>`, { eyebrow: `${EX.filter(hasMedia).length} ćwiczeń z instrukcją` });
  }
  function exLink(v) { const t = v && exByIdStrict(v); return t ? `<a href="#cwiczenia/${t.id}">${esc(t.name)}</a>` : esc(v || "—"); }
  function planSlot(ex) { // jeśli ćwiczenie jest w planie — preskrypcja na bieżący tydzień
    const P = plan(); for (const d of P) { const s = d.slots.find((x) => x.ex === ex.id); if (s) return { d, s, p: PRESC[s.kind] }; } return null;
  }
  function historyHtml(exId) {
    const H = lastLog(exId, 3);
    return H.length ? `<ul class="hist">${H.map((h) => `<li><b>${esc(fmtDate(h.t))}</b><span>${h.sets.map(fmtSet).map(esc).join(" · ")}</span></li>`).join("")}</ul>`
      : `<p class="caption" style="margin:0">Brak zapisów. Podczas treningu wpisz ciężar i powtórzenia — pojawią się tutaj.</p>`;
  }
  function mmaModeSeg() { return seg("mmaMode", [{ value: "solo", label: "Samemu" }, { value: "p", label: "Z partnerem" }], S.mmaMode, "mma-mode"); }
  function mmaModeHtml(ex) {
    const pw = ex.partner && ex.partner.who && typeof PARTNER_L !== "undefined" ? PARTNER_L[ex.partner.who] : "Rico/Pitbull/Zając";
    const p = S.mmaMode === "p", c = mmaClip(ex);
    const note = !c ? (p && MMAPS.has(ex.id + "-p") ? "Film z partnerem jest w przygotowaniu — na zdjęciu technika z partnerem, film solo znajdziesz w trybie Samemu." : "Film tej techniki jest w przygotowaniu — do tego czasu ćwicz według opisu poniżej.") : p && !c.partner ? "Film z partnerem wkrótce — poniżej film w wersji solo." : "";
    return `<div class="mma-mode-box">${mmaModeSeg()}
      ${ex.solo || ex.partner ? `<div class="mode-txt"><b>${p ? `Z partnerem (${esc(pw)})` : "Samemu"}</b><p>${esc(p ? (ex.partner && ex.partner.text) || "Ćwicz z partnerem w tempie 50%." : ex.solo || "Ćwicz solo przed lustrem, technicznie.")}</p></div>` : ""}
      ${note ? `<p class="caption b3d-note">${esc(note)}</p>` : ""}</div>`;
  }
  function viewAssistant() {
    const P = plan(), td = todayIndex(), d = P[td], w = S.week - 1, mma = S.style === "mma";
    const rows = d && d.type === "trening" ? `<div class="ex-rows">${d.slots.map((sl, i) => { const ex = exById(sl.ex); return `<a class="ex-row" href="#cwiczenia/${ex.id}"><img src="${thumbSrc(ex)}" alt="" loading="lazy" width="480" height="848"><span class="rtx"><b><span class="num">${i + 1}</span>${esc(ex.name)}</b><small>${isMma(ex) ? (isMmaV(ex) ? "Film" : "Film wkrótce") : esc(eqText(ex))}</small></span><span class="rchev">${I.chev}</span></a>`; }).join("")}</div>
        <a class="btn-primary big" href="#trening/sesja/${td}" data-start>${I.play}<span>Start treningu</span></a>` : `<p class="caption">Dziś: ${esc(d ? d.name : "odpoczynek")}. Zregeneruj się — jutro wracamy do pracy.</p>`;
    return screen("MMA", `<section class="card asg-hero"><img src="${kfPic(MMA_LOOK, "motivated")}" alt="${esc(trName())} w rękawicach MMA" width="450" height="830"><div><span class="pill">Trener MMA</span><h2>${esc(trName())}</h2><p>Prowadzi rundy, pilnuje rozgrzewki i techniki. Zapytaj o kombinacje, gardę albo sprawl.</p>
        <button type="button" class="btn-primary" data-trainer-chat>${I.chat}<span>Porozmawiaj</span></button></div></section>
      ${mma ? `<h2 class="sub">Jak dziś trenujesz?</h2>${mmaModeSeg()}` : `<p class="note">Plan MMA włączysz w <a href="#trening/styl">Styl i poziom</a>. Techniki i timer rund działają przy każdym stylu.</p>`}
      <h2 class="sub">Plan na dziś · ${esc(DAYS[td].full)}, tydzień ${S.week}</h2>${rows}
      <details class="card fold"><summary>Rozgrzewka (ok. ${warmMin()} min)</summary>${warmList()}</details>
      <p class="caption center">Filmy technik pochodzą z zatwierdzonych nagrań. Techniki oznaczone „Film wkrótce” mają na razie planszę i opis.</p>`, { eyebrow: mma ? `MMA · ${esc(LVL[S.level].toLowerCase())} · tydzień ${w + 1}` : "Stójka · parter · kondycja" });
  }
  function packFiles() { return [...MMAP].concat([...PACK_SOLO].filter((id) => MMAV.has(id))).map((id) => `video/ex/${id}.mp4`).concat(warmClips().filter(warmRem).map((c) => `video/warm/${c}.mp4`)); }
  function viewPack() {
    const n = MMAP.size;
    return screen("Pakiet wideo", `<section class="card"><h2>Filmy „Z partnerem” i rozgrzewki</h2><p class="caption">W wersji standardowej filmy MMA z partnerem (${n}) i filmy rozgrzewek (${warmClips().filter(warmRem).length}) są odtwarzane z internetu. Pobierz pakiet (ok. ${PK.mb} MB), aby działały offline. Wersja HQ ma to wszystko wbudowane.</p>
      <p id="pack-st" class="note" aria-live="polite">Sprawdzam…</p>
      <button type="button" class="btn-primary big" data-pack-dl>Pobierz pakiet wideo</button> <button type="button" class="btn-ghost" data-pack-rm>Usuń pakiet</button></section>`, { back: "#ustawienia", eyebrow: "Wideo" });
  }
  async function packStatus() {
    const el = document.getElementById("pack-st"); if (!el) return;
    if (!("caches" in window)) { el.textContent = "To urządzenie nie obsługuje pamięci podręcznej — filmy będą odtwarzane online."; return; }
    try { const c = await caches.open(PACK_CACHE); let k = 0; for (const f of packFiles()) if (await c.match(PACK_URL + f)) k++; el.textContent = `Pobrane: ${k} z ${packFiles().length}.`; } catch (e) { el.textContent = "Brak dostępu do pamięci podręcznej."; }
  }
  async function packDownload() {
    const el = document.getElementById("pack-st"); let k = 0, bad = 0;
    try { const c = await caches.open(PACK_CACHE); const L = packFiles();
      for (const f of L) { try { if (!(await c.match(PACK_URL + f))) { const r = await fetch(PACK_URL + f, { mode: "cors" }); if (!r.ok) throw 0; await c.put(PACK_URL + f, r); } k++; } catch (e) { bad++; } if (el) el.textContent = `Pobieranie… ${k} z ${L.length}`; }
      if (el) el.textContent = bad ? `Pobrano ${k} z ${L.length}. Brak sieci przy ${bad} plikach — spróbuj ponownie.` : `Gotowe: ${k} z ${L.length} plików działa offline.`;
      try { if (window.TWA && window.TWA.packChanged) window.TWA.packChanged(); } catch (e) { /* brak */ }
    } catch (e) { if (el) el.textContent = "Nie udało się zapisać pakietu."; }
  }
  async function packRemove() { try { await caches.delete(PACK_CACHE); } catch (e) { /* brak */ } packStatus(); try { if (window.TWA && window.TWA.packChanged) window.TWA.packChanged(); } catch (e) { /* brak */ } }
  async function packSwap() {
    if (BUILD.pack !== "remote" || !("caches" in window)) return;
    const vs = $app.querySelectorAll("video[data-pack]"); if (!vs.length) return;
    try { const c = await caches.open(PACK_CACHE);
      for (const v of vs) { const r = await c.match(PACK_URL + v.dataset.pack); if (r) { const u = URL.createObjectURL(await r.blob()); v.src = u; v.load(); const pr = v.play(); if (pr && pr.catch) pr.catch(() => {}); } }
    } catch (e) { /* online */ }
  }
  function viewExercise(id) {
    const ex = EX.find((e) => e.id === id);
    if (!ex) return viewLibrary();
    let L = libList(); if (!L.includes(ex)) L = EX.filter(hasMedia); if (!L.includes(ex)) L = EX;
    const i = L.indexOf(ex), prev = L[(i + L.length - 1) % L.length], next = L[(i + 1) % L.length];
    const ok = eqOk(ex, haveFor(S.loc, S.equip)), ps = planSlot(ex), w = S.week - 1;
    const sets = ps ? ps.p.sets[w] : ex.presc && ex.presc.sets, tempo = ps ? ps.p.tempo : ex.presc && ex.presc.tempo, rest = ps ? ps.p.rest : ex.presc && ex.presc.rest;
    const mv = isMmaV(ex), mm = isMma(ex), mc = mm && mmaClip(ex);
    return `<div class="fs ex-fs"><div class="fs-media">${media(ex, "contain")}${mm && !mv ? `<span class="fs-badge b3d"><i></i>Film wkrótce</span>` : ""}
      <a class="icon-btn fs-close" href="#cwiczenia" data-back aria-label="Zamknij">${I.close}</a>${mv ? `<span class="fs-badge"><i></i>${mc && mc.partner ? "Film z partnerem" : "Film instruktażowy"}</span><div class="fs-rate" role="group" aria-label="Prędkość filmu"><button type="button" data-rate="1" aria-pressed="true">1×</button><button type="button" data-rate="0.5" aria-pressed="false">0,5×</button></div>` : ""}</div>
      <div class="fs-sheet"><div class="eyebrow">${esc(GROUPS[ex.group])} · ${esc(LVL[ex.lvl])}${isCal(ex) ? " · kalistenika" : ""}${ex.mma && ex.group !== "mma" ? " · MMA" : ""}</div><h1>${esc(ex.name)}</h1>
        ${mm ? mmaModeHtml(ex) : ""}
        <div class="stats">${sets ? `<div><b>${esc(sets)}</b><span>Serie × powt.${ps ? ` (tydz. ${w + 1})` : ""}</span></div>` : ""}${tempo ? `<div><b>${esc(tempo)}</b><span>Tempo</span></div>` : ""}${rest ? `<div><b>${esc(rest)}</b><span>Przerwa</span></div>` : ""}</div>
        <p class="meta"><span>${esc(ex.muscles)}</span><span>${esc(eqText(ex))} ${ok ? `<span class="badge">Dostępne</span>` : `<span class="badge warn">Brak sprzętu</span>`}</span></p>
        ${ex.glaz ? `<div class="glaz-says"><img src="${kfPic(MMA_LOOK, "motivated", true)}" alt="" width="48" height="48"><div><b>${esc(trName())} mówi</b><p>${esc(ex.glaz)}</p></div></div>` : ""}
        <details class="fold" open><summary>Jak wykonać</summary><ol class="steps">${ex.steps.map((s) => `<li><div><strong>${esc(s.title)}</strong><span>${esc(s.detail)}</span></div></li>`).join("")}</ol></details>
        <details class="fold"><summary>Częste błędy</summary><ul class="cons">${ex.mistakes.map((m) => `<li>${esc(m)}</li>`).join("")}</ul></details>
        <details class="fold"><summary>Wersje i plan</summary><dl class="props"><div><dt>Łatwiej</dt><dd>${exLink(ex.easier)}</dd></div><div><dt>Trudniej</dt><dd>${exLink(ex.harder)}</dd></div>
          ${ex.next ? `<div><dt>Kiedy przejść dalej</dt><dd>${esc(ex.next)}</dd></div>` : ""}<div><dt>W planie</dt><dd>${esc(inPlan(ex))}</dd></div></dl></details>
        <section class="fold-static"><h2>Ostatnio</h2>${historyHtml(ex.id)}</section>
        <nav class="pager" aria-label="Inne ćwiczenia"><a class="btn-ghost" href="#cwiczenia/${prev.id}" data-replace>${I.prev}<span>${esc(prev.name)}</span></a><a class="btn-ghost" href="#cwiczenia/${next.id}" data-replace><span>${esc(next.name)}</span>${I.next}</a></nav>
      </div></div>`;
  }

  // ---------- Żywienie ----------
  function viewNutritionMenu() {
    const t = kcalTarget();
    return screen("Żywienie", `<a class="tile kcal-tile wide" href="#zywienie/kalkulator"><span class="tile-l">${I.fire} ${esc(G().label)}${t.manual ? " · kalorie ustawione samodzielnie" : ""}</span><b>${t.kcal} kcal dziennie</b>
        <span class="chips-row"><span class="mchip p">B ${t.prot} g</span><span class="mchip f">T ${t.fat} g</span><span class="mchip c">W ${t.carb} g</span></span></a>
      ${group("", rowLink("#zywienie/kalkulator", I.calc, "Kalkulator i kalorie", "Cel, masa ciała, kalorie automatyczne lub ręczne") + rowLink("#zywienie/menu", I.list, "Menu dnia", "Jadłospis na 28 dni z gramaturą") +
        rowLink("#zywienie/zakupy", I.cart, "Lista zakupów", "Na cały tydzień, z odhaczaniem") + rowLink("#zywienie/przepisy", I.book, "Przepisy", `${allDishes(S.goal).length} dań dla wybranego celu`))}`, { eyebrow: "Dieta dopasowana do celu" });
  }
  function calcBody() {
    const g = G();
    return `<section class="card"><h2>Cel</h2>${goalPicker()}<p class="note" style="margin:14px 0 0">${esc(g.note)}</p></section>
      <section class="card"><h2>Twoje dzienne zapotrzebowanie</h2>
        <span class="formula">kcal = masa ciała (kg) × ${g.kf[0][0]}–${g.kf[g.kf.length - 1][0]}</span><span class="formula">białko = masa × ${fmt(g.pf[0])}–${fmt(g.pf[g.pf.length - 1])} g</span><span class="formula">tłuszcze = masa × ${fmt(g.fat)} g</span>
        <div class="form">
          <label class="field">Masa ciała (kg)<input id="weight" type="number" inputmode="decimal" min="40" max="180" step="0.5" value="${esc(S.weight)}"></label>
          <label class="field">Mnożnik kcal<select id="kf"${isManual() ? ' disabled title="Nieużywany przy kaloriach ustawionych samodzielnie"' : ""}>${g.kf.map(([v, l]) => `<option value="${v}" ${S.kf === v ? "selected" : ""}>${v} kcal/kg — ${l}</option>`).join("")}</select></label>
          <label class="field">Białko (g/kg)<select id="pf">${g.pf.map((v) => `<option value="${v}" ${S.pf === v ? "selected" : ""}>${fmt(v)} g/kg</option>`).join("")}</select></label>
        </div>${kcalControls()}<div id="nutri-results">${nutritionResults()}</div></section>`;
  }
  function viewCalc(back) { kcalTarget(); return screen("Kalkulator i kalorie", calcBody(), { back: back || "#zywienie" }); }
  function viewMenuDay() {
    const nw = S.nWeek - 1, nd = S.nDay, { meals, f } = dayPlan(nw, nd);
    return screen("Menu dnia", `${seg("nWeek", weekOpts(), S.nWeek, "weeks")}${seg("nDay", dayOpts(), S.nDay, "days")}
      <div id="meal-plan"><h2 class="sub">${esc(DAYS[nd].full)}, tydzień ${S.nWeek}</h2><p class="caption">Gramatura produktów przed obróbką; B — białko, T — tłuszcze, W — węglowodany.</p>
      <div class="meals">${meals.map((x) => mealCard(x, f, nw, nd, nw === S.week - 1 && nd === todayIndex() ? dayKey(Date.now()) : null)).join("")}</div>${dayTotals(meals, f)}
      <p class="note">Woda: ok. 35 ml na kg masy ciała dziennie, więcej w dni treningowe. Posiłek z największą porcją węglowodanów zjedz 1–2 godziny przed treningiem lub po nim.</p></div>`, { back: "#zywienie", eyebrow: `${kcalTarget().kcal} kcal` });
  }
  function viewShop() {
    return screen("Lista zakupów", `${seg("nWeek", weekOpts(), S.nWeek, "weeks")}<div id="meal-plan">${shopView()}</div>`, { back: "#zywienie" });
  }
  function viewRecipes() {
    const list = allDishes(S.goal);
    return screen("Przepisy", `<p class="caption">Wszystkie dania z 28-dniowego jadłospisu dla celu „${esc(G().label)}”. Dotknij, aby zobaczyć gramaturę i kroki.</p>
      ${SLOTS.map((s) => { const xs = list.filter((x) => x.slot === s.label); return group(esc(s.label), xs.map((x) => {
        const u = firstUse(x.id) || { w: 0, d: 0 }, { f } = dayPlan(u.w, u.d), m = macroOf(scaleItems(x.meal.items, f));
        return rowLink(recipeHref(x.meal), I.food, esc(x.meal.name), `${x.meal.time} min · ok. ${Math.round(m.k / 10) * 10} kcal · ${Math.round(m.p)} g białka`); }).join("")); }).join("")}`, { back: "#zywienie" });
  }
  function viewRecipe(id, wq, dq, sq) {
    const x = dishById(id);
    if (!x) return viewRecipes();
    fixGoal();
    let w = Number(wq) - 1, d = Number(dq), cx = "";
    if (!(w >= 0 && w < 4 && d >= 0 && d < 7)) { const u = firstUse(id); if (u) { w = u.w; d = u.d; } else w = -1; }
    let f = { P: 1, F: 1, C: 1, V: 1 };
    const si = Number(sq);
    if (w >= 0) { f = (si >= 0 && si < 5 ? planWith(w, d, si, x.meal) : dayPlan(w, d)).f; cx = `Porcja przeliczona do Twojego zapotrzebowania (${kcalTarget().kcal} kcal) — tydzień ${w + 1}, ${esc(DAYS[d].full.toLowerCase())}.`; }
    else cx = "To danie nie występuje w jadłospisie wybranego celu — pokazuję porcję bazową.";
    const items = scaleItems(x.meal.items, f), m = macroOf(items), uses = usesOf(id);
    return screen(esc(x.meal.name), `${x.meal.img ? `<div class="rec-img"><img src="${x.meal.img}" alt="${esc(x.meal.name)}" width="640" height="480"></div>` : x.meal.nowe ? `<div class="rec-img meal-ph" role="img" aria-label="Zdjęcie dania wkrótce">Zdjęcie wkrótce</div>` : ""}<section class="card"><div class="metrics rec-metrics">
        <div class="metric main"><b>${x.meal.time} min</b><span>Czas</span></div><div class="metric"><b>ok. ${Math.round(m.k / 10) * 10} kcal</b><span>Na porcję</span></div>
        <div class="metric"><b>${Math.round(m.p)} g</b><span>Białko</span></div><div class="metric"><b>${Math.round(m.f)} / ${Math.round(m.c)} g</b><span>Tłuszcze / węgl.</span></div>
      </div><p class="caption" style="margin:12px 0 0">${cx}${uses ? ` W jadłospisie: ${uses} ${uses === 1 ? "raz" : "razy"} w 28 dni.` : ""}</p></section>
      <section class="card"><h2>Składniki (1 porcja)</h2><ul class="ing">${items.map(([iid, g]) => `<li><span>${esc(ING[iid].n)}</span><b>${qty(iid, g)}</b></li>`).join("")}<li class="muted"><span>Sól, pieprz, przyprawy</span><b>do smaku</b></li></ul>
        <p class="caption" style="margin:10px 0 0">Gramatura produktów przed obróbką (ryż, kasza, makaron — suche).</p></section>
      ${x.meal.spice ? `<section class="card"><h2>Smak i przyprawy</h2><p style="margin:0">${esc(x.meal.spice)}</p></section>` : ""}
      <section class="card"><h2>Przygotowanie</h2><ol class="steps">${x.meal.steps.map((s, i) => `<li>${esc(s)}</li>`).join("")}</ol></section>`,
      { back: "#zywienie/przepisy", eyebrow: `Przepis · ${esc(x.slot)}` });
  }
  function viewSwap(wq, dq, sq) {
    const w = Number(wq) - 1, d = Number(dq), si = Number(sq);
    if (!(w >= 0 && w < 4 && d >= 0 && d < 7 && si >= 0 && si < 5)) return viewMenuDay();
    const cur = chosenMeals(w, d)[si], alts = altsFor(w, d, si);
    if (cur.picked && !alts.some((m) => slug(m.name) === slug(cur.meal.name))) alts.splice(1, 0, cur.meal);
    const cards = alts.map((m, i) => {
      const { f } = planWith(w, d, si, m), mm = macroOf(scaleItems(m.items, f)), on = slug(m.name) === slug(cur.meal.name);
      return `<article class="alt${on ? " on" : ""}${m.img ? " has-img" : ""}">${m.img ? `<div class="alt-img"><img src="${m.img}" alt="" loading="lazy" width="640" height="480">${m.spice ? `<span class="alt-tag">🌶️ ${esc(m.spice.split(":")[0])}</span>` : ""}</div>` : ""}<div class="alt-h"><b>${esc(m.name)}</b>${on ? '<span class="badge">Wybrane</span>' : i === 0 ? '<span class="badge alt">Z planu</span>' : m.nowe ? '<span class="badge new">nowe</span>' : ""}</div>
        <div class="chips-row"><span class="mchip k">${Math.round(mm.k)} kcal</span><span class="mchip p">B ${Math.round(mm.p)} g</span><span class="mchip f">T ${Math.round(mm.f)} g</span><span class="mchip c">W ${Math.round(mm.c)} g</span><span class="mchip t">${I.timer} ${m.time} min</span></div>
        ${m.spice ? `<p class="spice">🌶️ ${esc(m.spice)}</p>` : ""}<p class="caption">${scaleItems(m.items, f).map(([id, g]) => `${esc(ING[id].n.toLowerCase())} ${qty(id, g)}`).join(" · ")}</p>
        <div class="alt-act"><a class="btn-ghost" href="${recipeHref(m, w, d)}/${si}">Przepis</a>${on ? "" : `<button type="button" class="btn-primary" data-pick="${slug(m.name)}" data-key="${choiceKey(w, d, si)}" data-def="${i === 0 ? 1 : ""}">Wybierz</button>`}</div></article>`;
    }).join("");
    return screen(`Zamień: ${esc(cur.label.toLowerCase())}`, `<p class="caption">${esc(DAYS[d].full)}, tydzień ${w + 1}. Porcje przeliczone do ${kcalTarget().kcal} kcal dziennie — po wyborze jadłospis i lista zakupów tego tygodnia przeliczą się automatycznie.</p>${si === 2 ? `<div class="sec-head"><h2>Zamień na (±10% kcal)</h2><span class="badge new">${L_NEW.length} nowych obiadów</span></div>` : ""}<div class="alts">${cards}</div>`,
      { back: "#zywienie/menu", eyebrow: "Wybierz danie" });
  }

  // ---------- Ustawienia ----------
  // ---------- Trener: Twoja postać, nastroje, pozy, czat, edycja ----------
  let trMood = null, trPose = null;
  function viewTrainer() {
    const t = KT(), P = window.KFC ? KFC.PERS[t.pers] || KFC.PERS.kumpel : ["Kumpel", ""];
    const moods = window.KFC ? KFC.MOODS : [], poses = window.KFC ? KFC.POSES : [];
    return screen("Trener", `<section class="card kf-tcard"><div class="kf-stage tall"><canvas class="kf-cv" id="kf-tr-cv" width="450" height="830" role="img" aria-label="${esc(trName())}"></canvas></div>
        <div class="kf-tinfo"><span class="pill blue">${esc(P[0])}</span><h2>${esc(trName())}</h2><p class="caption">${esc(P[1])}</p>
        <div class="kf-tbtns"><button type="button" class="btn-primary" data-trainer-chat>${I.chat}<span>Porozmawiaj</span></button><a class="btn-ghost" href="kreator.html?back=%23trener">${I.edit}<span>Edytuj</span></a><button type="button" class="btn-ghost" data-voice-test="me">${I.play}<span>Głos</span></button></div></div></section>
      <h2 class="sub">Nastrój</h2><div class="chips kf-moods">${moods.map(([m, l]) => `<button type="button" class="chip${(trMood || "neutral") === m ? " on" : ""}" data-kf-mood="${m}">${l}</button>`).join("")}</div>
      <h2 class="sub">Poza</h2><div class="chips kf-poses">${poses.map(([m, l]) => `<button type="button" class="chip${(trPose || "idle") === m ? " on" : ""}" data-kf-pose="${m}">${l}</button>`).join("")}</div>
      <p class="caption">Dotknij postaci — zareaguje. Dotknij dwa razy albo przytrzymaj — otworzy się czat. Wygląd, głos, imię i charakter zmienisz w kreatorze.</p>
      ${group("", rowLink("#ustawienia", I.gear, "Ustawienia asystenta", "Tryb głosowy, odpowiedzi AI, komendy w treningu, ekran główny"))}`, { eyebrow: "Twój trener" });
  }
  let heroAV = null, heroT = 0;
  function heroSetup() {
    if (heroAV) { heroAV.destroy(); heroAV = null; }
    const cv = document.getElementById("kf-hero-cv") || document.getElementById("kf-tr-cv"); if (!cv || !window.KFC) return;
    const st = KT(); KFC.preload(st, { poses: ["idle", "wave", "flex"] });
    heroAV = KFC.Avatar(cv, () => KT());
    const isTr = cv.id === "kf-tr-cv";
    const base = isTr ? (trMood || "neutral") : (window.TWA && TWA.baseMood ? TWA.baseMood() : "neutral");
    heroAV.setMood(base); heroAV.setPose(isTr ? (trPose || "idle") : (base === "happy" ? "wave" : base === "motivated" ? "flex" : "idle"));
    heroAV.shadow = true;
    if (!isTr) { const tx = document.getElementById("kf-hero-tx"); if (tx) heroAV.talk(Math.min(4000, tx.textContent.length * 50)); }
    let taps = 0, tt = 0, lp = 0, longed = false;
    cv.addEventListener("pointerdown", () => { longed = false; clearTimeout(lp); lp = setTimeout(() => { longed = true; if (window.TWA) TWA.openChat(); }, 600); });
    cv.addEventListener("pointerup", () => { clearTimeout(lp); if (longed) return; taps++; clearTimeout(tt); tt = setTimeout(() => { const n = taps; taps = 0; heroTap(n, isTr); }, 280); });
    cv.addEventListener("pointercancel", () => clearTimeout(lp));
  }
  function heroTap(n, isTr) {
    if (!heroAV) return;
    if (n >= 2) { if (window.TWA) TWA.openChat(); return; }
    const L = window.TWA && TWA.lines ? TWA.lines() : { tap: ["Hej!"], jokes: [] }, line = L.tap[Math.floor(Math.random() * L.tap.length)];
    heroAV.setMood(isTr ? (trMood || "happy") : "happy"); heroAV.hopOnce(); heroAV.talk(Math.min(3500, line.length * 55));
    const tx = document.getElementById("kf-hero-tx"); if (tx) tx.textContent = line;
    if (window.TWA && TWA.speakLine) TWA.speakLine(line);
    clearTimeout(heroT); heroT = setTimeout(() => { if (heroAV && !isTr) heroAV.setMood(window.TWA ? TWA.baseMood() : "neutral"); }, 3000);
    buzz(10);
  }
  function viewSettings() {
    const t = kcalTarget(), nLog = LOG.sessions.length;
    return screen("Ustawienia", `
      ${group("Profil", `<div class="row static"><span class="ric">${I.user}</span><span class="rtx"><b>Dla kogo</b></span>${seg("sex", [{ value: "m", label: "Mężczyźni" }, { value: "k", label: "Kobiety" }], S.sex, "mini")}</div>`)}
      ${group("Trening", `<div class="row static"><span class="ric">${I.dumbbell}</span><span class="rtx"><b>Styl</b></span>${seg("style", [{ value: "klas", label: "Klasyczny" }, { value: "kal", label: "Kalistenika" }, { value: "mma", label: "MMA" }], S.style, "mini")}</div>
        ${S.style !== "klas" ? `<div class="row static col"><span class="rtx"><b>Poziom ${S.style === "mma" ? "MMA" : "kalisteniki"}</b></span>${seg("level", [1, 2, 3].map((l) => ({ value: l, label: LVL[l] })), S.level, "mini")}</div>` : ""}
        <div class="row static"><span class="ric">${I.home}</span><span class="rtx"><b>Miejsce</b></span>${seg("loc", [{ value: "silownia", label: "Siłownia" }, { value: "dom", label: "Dom" }], S.loc, "mini")}</div>
        ${S.loc === "dom" ? rowLink("#ustawienia/sprzet", I.list, "Sprzęt w domu", esc(Object.keys(EQUIP).filter((k) => EQUIP[k].home && S.equip[k]).map((k) => EQUIP[k].n).join(", ") || "tylko masa ciała")) : ""}`)}
      ${group("MMA", rowLink("#mma", I.user, "Tryb MMA", "Plan dnia, rozgrzewka i tryb Samemu / Z partnerem") + (BUILD.pack === "remote" ? rowLink("#ustawienia/pakiet", I.play, "Pakiet wideo", `Filmy z partnerem i rozgrzewki offline (ok. ${PK.mb} MB)`) : ""))}
      ${group("Dieta", rowLink("#ustawienia/cel", I.target, "Cel", esc(G().label)) + rowLink("#ustawienia/kalorie", I.fire, "Kalorie", `${t.kcal} kcal · ${t.manual ? "ustawione samodzielnie" : "automatycznie z kalkulatora"}`))}
      ${group("Muzyka", `<div class="row static col"><span class="rtx"><b>Własna playlista Spotify (opcjonalnie)</b><small>Wklej link do playlisty (np. https://open.spotify.com/playlist/…). Przycisk „Muzyka w Spotify” otworzy ją w aplikacji Spotify. Bez linku otworzy wyszukiwanie „trening”. Muzyka nie jest odtwarzana w tej aplikacji.</small></span>
        <label class="field wide">Link do playlisty<input id="spotify-url" type="url" inputmode="url" autocomplete="off" spellcheck="false" placeholder="https://open.spotify.com/playlist/…" value="${esc(S.spotify || "")}"></label>
        <p class="caption" id="spotify-msg" aria-live="polite">${S.spotify ? (spotifyNorm(S.spotify) ? "Zapisano — przycisk otworzy Twoją playlistę." : "Ten link nie wygląda na link Spotify — przycisk otworzy wyszukiwanie.") : ""}</p>
        <div class="alt-act">${spotifyBtn()}${S.spotify ? '<button type="button" class="btn-ghost" id="spotify-clear">Usuń link</button>' : ""}</div></div>`)}
      ${window.TWA ? window.TWA.settingsHtml() : ""}
      ${group("Dane", `<button type="button" class="row" id="clear-log"><span class="ric">${I.trash}</span><span class="rtx"><b>Wyczyść historię treningów</b><small>${nLog} zapisanych treningów</small></span></button>`)}
      <section class="card safety"><h2>${I.shield} Bezpieczeństwo</h2><p>Przed rozpoczęciem planu skonsultuj się z lekarzem, jeśli masz choroby przewlekłe, urazy lub przyjmujesz leki. Przerwij ćwiczenie przy bólu, zawrotach głowy lub duszności. Plan ma charakter ogólny i nie zastępuje porady lekarza ani dietetyka.</p>
        <p class="caption" style="margin:0">Ustawienia i historia zapisują się tylko na tym urządzeniu.</p></section>`, { eyebrow: esc(summary()) });
  }
  function viewEquip() {
    const homeEq = Object.keys(EQUIP).filter((k) => EQUIP[k].home);
    return screen("Sprzęt w domu", `${group("", homeEq.map((k) => `<label class="row toggle"><span class="rtx"><b>${esc(EQUIP[k].n)}</b></span><input type="checkbox" data-eq="${k}" ${S.equip[k] ? "checked" : ""}><i></i></label>`).join(""))}
      <p class="caption">Ćwiczenia z masą ciała (pompki, przysiady, mostki, deska) są zawsze dostępne. Plan wybiera tylko ćwiczenia, do których masz zaznaczony sprzęt.</p>`, { back: "#ustawienia" });
  }
  function viewGoal() { return screen("Cel", `${goalPicker()}<p class="note">${esc(G().note)}</p>`, { back: "#ustawienia" }); }

  // ---------- Tryb treningu (pełny ekran) ----------
  let WK = load(WK_KEY); if (!WK.steps) WK = null;
  const saveWK = () => { try { if (WK) localStorage.setItem(WK_KEY, JSON.stringify(WK)); else localStorage.removeItem(WK_KEY); } catch (e) { /* brak */ } };
  // v1.3.9: komendy głosowe trenera w treningu (nagrane głosy; patrz assistant.js → TWA.cue)
  const cue = (k) => { try { if (window.TWA && window.TWA.cue) window.TWA.cue(k); } catch (e) { /* brak */ } };
  let cdLast = 99, mvN = 0;
  let AC = null;
  function beep(n) {
    try {
      AC = AC || new (window.AudioContext || window.webkitAudioContext)();
      if (AC.state === "suspended") AC.resume();
      for (let k = 0; k < (n || 2); k++) {
        const t = AC.currentTime + k * 0.22, o = AC.createOscillator(), g = AC.createGain();
        o.type = "sine"; o.frequency.value = 880; o.connect(g); g.connect(AC.destination);
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.35, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
        o.start(t); o.stop(t + 0.18);
      }
    } catch (e) { /* brak dźwięku */ }
    buzz([180, 90, 180]);
  }
  let wakeLock = null;
  async function wake(on) {
    try {
      if (on && !wakeLock && "wakeLock" in navigator && document.visibilityState === "visible") { wakeLock = await navigator.wakeLock.request("screen"); wakeLock.addEventListener("release", () => { wakeLock = null; }); }
      if (!on && wakeLock) { await wakeLock.release(); wakeLock = null; }
    } catch (e) { wakeLock = null; }
  }
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible" && WK && !WK.finished && isSessionRoute()) wake(true); });
  const isSessionRoute = () => /^#trening\/sesja\//.test(location.hash);
  function startSession(di) {
    WK = { di, w: S.week - 1, st: S.style, steps: buildSession(di, S.week - 1), i: 0, t0: Date.now(), done: [], restEnd: null, iv: null, finished: false };
    saveWK(); cue("start");
  }
  function prefill(st) {
    const mine = WK.done.filter((x) => x.ex === st.ex);
    if (mine.length) return mine[mine.length - 1];
    const L = (LOG.ex[st.ex] || []).filter((e) => e.t < WK.t0);
    return L.filter((e) => e.s === st.set).pop() || L.pop() || {};
  }
  function nextLabel(i) {
    const st = WK.steps[i];
    if (!st || st.type === "done") return "Koniec treningu";
    if (st.type === "interval") return `${st.mma ? (/^gas/.test(st.kind) ? "Interwały" : "Rundy") : "Finisz"}: ${exById(st.ex).name}`;
    return `${exById(st.ex).name} — ${st.round ? "runda" : "seria"} ${st.set} z ${st.of}`;
  }
  function viewSession(di) {
    di = Number(di);
    const d = plan()[di];
    if (!d || d.type !== "trening") return viewDay(di);
    if (!WK || WK.di !== di || (WK.st || "klas") !== S.style || WK.w !== S.week - 1) startSession(di);
    { const q = new URLSearchParams(location.search), sp = q.get("wkstep"); if (sp != null && !viewSession.hk) { viewSession.hk = 1; WK.i = Math.min(WK.steps.length - 1, Number(sp)); if (q.get("wkrest")) WK.restEnd = Date.now() + 90000; } } // tylko testy podglądu
    const st = WK.steps[WK.i], n = WK.steps.length - 1, pct = Math.round((WK.i / n) * 100);
    const head = `<header class="ws-top"><button type="button" class="icon-btn" data-exit aria-label="Zakończ trening">${I.close}</button>
      <div class="ws-title"><b>${esc(d.name)}</b><small>${st.type === "done" ? "Ukończono" : `Krok ${WK.i + 1} z ${n}`} · ${fmtTime((Date.now() - WK.t0) / 1000)}</small></div>${spotifyBtn("compact")}</header>
      <div class="ws-bar" aria-label="Postęp treningu: ${pct}%" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}"><i style="width:${pct}%"></i></div>`;
    let body = "";
    if (st.type === "warm") {
      body = `<div class="ws-body"><div class="ws-hero">${I.fire}<h1>Rozgrzewka</h1><p class="caption">Ok. ${warmMin()} minut — przygotuj stawy i mięśnie.</p></div>${warmList()}</div>
        <div class="ws-foot"><button type="button" class="btn-primary big" data-wk="next">${I.check}<span>Rozgrzewka zrobiona</span></button></div>`;
    } else if (st.type === "done") {
      if (!WK.finished) { WK.finished = true; WK.t1 = Date.now(); LOG.sessions.push({ t: WK.t0, di, w: WK.w, dur: Math.round((WK.t1 - WK.t0) / 1000), sets: WK.done.length }); saveLog(); saveWK(); wake(false); emit("workout-done", { di }); cue("finish"); }
      const byEx = {}; WK.done.forEach((x) => { (byEx[x.ex] = byEx[x.ex] || []).push(x); });
      body = `<div class="ws-body"><div class="ws-hero done">${I.check}<h1>Trening ukończony!</h1><p class="caption">${esc(d.full)} · tydzień ${WK.w + 1}</p></div>
        <div class="metrics"><div class="metric main"><b>${fmtTime((WK.t1 - WK.t0) / 1000)}</b><span>Czas</span></div><div class="metric"><b>${WK.done.length}</b><span>Serie zrobione</span></div><div class="metric"><b>${Object.keys(byEx).length}</b><span>Ćwiczenia</span></div></div>
        <ul class="hist">${Object.keys(byEx).map((id) => `<li><b>${esc(exById(id).name)}</b><span>${byEx[id].map(fmtSet).map(esc).join(" · ")}</span></li>`).join("")}</ul></div>
        <div class="ws-foot"><button type="button" class="btn-primary big" data-wk="finish">${I.home}<span>Gotowe</span></button></div>`;
    } else if (st.type === "interval" && st.mma) {
      const ex = exById(st.ex), iv = WK.iv, cfg = { work: st.work, rest: st.rest, rounds: st.rounds };
      const ph = iv ? phaseAt(cfg, iv.start, iv.paused || Date.now()) : null, live = ph && !ph.over && Date.now() >= iv.start, tr = trainerNow();
      const kindL = /^klatka/.test(st.kind) ? "Obwód „Klatka”" : /^gas/.test(st.kind) ? "Interwały kondycyjne" : "Rundy";
      body = `<div class="ws-media small">${media(ex, "contain")}</div><div class="ws-body"><div class="ws-name"><span class="pill">${kindL} · ${esc(st.label)}</span><h1>${esc(ex.name)}</h1></div>
        <section class="card tm-card ws-tm"><div class="tm-main">${ringSvg("wk-ring", live ? ph.frac : 1, `<span id="wk-iv-time">${fmtTime(live ? ph.left : st.work)}</span>`, `<span id="wk-iv-phase">${live ? (ph.inWork ? "PRACA" : "PRZERWA") : iv ? "UWAGA" : "GOTOWY"}</span>`, live && !ph.inWork ? "rest" : "")}
          <div class="tm-side"><div id="wk-bars">${roundBars(st.rounds, live ? ph.round : 0, live ? 1 - ph.frac : 0)}</div><small class="tm-who">${esc(tr.name)} woła</small><div class="tm-call" id="wk-iv-call" aria-live="polite">${esc((iv && iv.call) || (st.calls === "klatka" ? "Kombinacje → sprawl → kolana → climbers → deska" : st.calls ? "Garda w górę!" : "Mocno w pracy, lekko w przerwie"))}</div>
          <small class="tm-next" id="wk-iv-info">${live ? `Runda ${ph.round} z ${st.rounds}` : `${st.rounds} × ${fmtTime(st.work)} / ${fmtTime(st.rest)}`}</small></div></div></section></div>
        <div class="ws-foot">${iv ? `<button type="button" class="btn-ghost" data-wk="${iv.paused ? "ivresume" : "ivpause"}">${iv.paused ? `${I.play}<span>Wznów</span>` : `<span class="pz">❚❚</span><span>Pauza</span>`}</button><button type="button" class="btn-primary" data-wk="ivnext">${I.next}<span>Następna runda</span></button>` : `<button type="button" class="btn-primary big" data-wk="ivstart">${I.play}<span>Start rund</span></button>`}
          <div class="ws-nav"><button type="button" class="icon-btn" data-wk="prev" aria-label="Poprzedni krok">${I.prev}</button><button type="button" class="icon-btn" data-wk="fwd" aria-label="Następny krok">${I.next}</button></div></div>`;
    } else if (st.type === "interval") {
      const ex = exById(st.ex), iv = WK.iv;
      body = `<div class="ws-media">${media(ex, "contain")}</div><div class="ws-body"><div class="ws-name"><span class="pill">Finisz kondycyjny</span><h1>${esc(ex.name)}</h1></div>
        <div class="ws-target"><b id="wk-iv-phase">${iv ? "PRACA" : `${st.rounds} rund`}</b><span id="wk-iv-info">${iv ? "" : esc(st.label)}</span></div>
        <div class="timer-big" id="wk-iv-time">${iv ? "" : fmtTime(st.work)}</div></div>
        <div class="ws-foot">${iv ? `<button type="button" class="btn-ghost" data-wk="ivstop">Zakończ finisz</button>` : `<button type="button" class="btn-primary big" data-wk="ivstart">${I.play}<span>Start finiszu</span></button>`}
          <div class="ws-nav"><button type="button" class="icon-btn" data-wk="prev" aria-label="Poprzedni krok">${I.prev}</button><button type="button" class="icon-btn" data-wk="fwd" aria-label="Następny krok">${I.next}</button></div></div>`;
    } else if (WK.restEnd) {
      const left = (WK.restEnd - Date.now()) / 1000, nx = WK.steps[WK.i];
      body = `<div class="ws-body rest"><span class="pill">Przerwa</span><div class="timer-big" id="wk-timer">${fmtTime(left)}</div>
        <div class="rest-actions"><button type="button" class="btn-ghost" data-wk="plus">+15 s</button><button type="button" class="btn-primary" data-wk="skip">Pomiń</button></div>
        <div class="up-next"><small>Następnie</small><b>${esc(nextLabel(WK.i))}</b>${nx && nx.type === "set" ? `<span>${esc(nx.target)}</span>` : ""}</div></div>`;
    } else {
      const ex = exById(st.ex), pf = prefill(st);
      const dots = Array.from({ length: st.of }, (_, k) => `<i class="${k + 1 < st.set ? "done" : k + 1 === st.set ? "cur" : ""}"></i>`).join("");
      body = `<div class="ws-media">${media(ex, "contain")}</div><div class="ws-body"><div class="ws-name"><div class="ws-setrow"><span class="pill">${st.round ? "Runda" : "Seria"} ${st.set} z ${st.of}</span><span class="ws-dots" aria-hidden="true">${dots}</span></div><h1>${esc(ex.name)}</h1></div>
        <div class="ws-target card"><b>${esc(st.target)}</b><span>Tempo ${esc(st.tempo)} · przerwa ${st.rest ? fmtTime(st.rest) : "—"}</span></div>
        <div class="ws-log"><label class="field">Ciężar (kg)<input id="wk-w" type="number" inputmode="decimal" min="0" step="0.5" value="${esc(pf.w || "")}" placeholder="—"></label>
          <label class="field">${st.hold ? "Czas (s)" : "Powtórzenia"}<input id="wk-r" type="number" inputmode="numeric" min="0" step="1" value="${esc(pf.r || "")}" placeholder="${esc(st.target.replace(/ powt\.$/, ""))}"></label></div></div>
        <div class="ws-foot"><div class="ws-nav"><button type="button" class="icon-btn" data-wk="prev" aria-label="Poprzedni krok">${I.prev}</button></div><button type="button" class="btn-primary big" data-wk="done">${I.check}<span>Seria zrobiona</span></button>
          <div class="ws-nav"><button type="button" class="icon-btn" data-wk="fwd" aria-label="Następny krok">${I.next}</button></div></div>`;
    }
    return `<div class="fs ws">${head}${body}</div>`;
  }
  function wkAction(a) {
    if (!WK) return;
    const st = WK.steps[WK.i];
    if (AC && AC.state === "suspended") AC.resume();
    if (a === "next" || a === "fwd") { WK.i = Math.min(WK.steps.length - 1, WK.i + 1); WK.restEnd = null; WK.iv = null; buzz(15); }
    else if (a === "prev") { WK.i = Math.max(0, WK.i - 1); WK.restEnd = null; WK.iv = null; buzz(10); }
    else if (a === "done" && st.type === "set") {
      const wv = Number(String((document.getElementById("wk-w") || {}).value || "").replace(",", ".")) || 0, rv = Number((document.getElementById("wk-r") || {}).value) || 0;
      const e = { ex: st.ex, set: st.set, w: wv, r: rv, t: Date.now() };
      WK.done.push(e);
      const L = LOG.ex[st.ex] = LOG.ex[st.ex] || []; L.push({ t: e.t, w: wv, r: rv, s: st.set }); if (L.length > 80) L.splice(0, L.length - 80); saveLog();
      WK.i = Math.min(WK.steps.length - 1, WK.i + 1);
      const nx = WK.steps[WK.i];
      WK.restEnd = st.rest && nx.type !== "done" ? Date.now() + st.rest * 1000 : null;
      cdLast = 99; if (WK.restEnd) cue("rest");
      buzz(30);
      if (!AC) beep(0);
    }
    else if (a === "plus" && WK.restEnd) WK.restEnd += 15000;
    else if (a === "skip") WK.restEnd = null;
    else if (a === "ivstart") { WK.iv = { start: Date.now() + (st.mma ? 3000 : 0), last: "", pre: 99 }; WK.restEnd = null; buzz(30); if (!AC) beep(0); }
    else if (a === "ivpause" && WK.iv && !WK.iv.paused) WK.iv.paused = Date.now();
    else if (a === "ivresume" && WK.iv && WK.iv.paused) { WK.iv.start += Date.now() - WK.iv.paused; WK.iv.paused = null; }
    else if (a === "ivnext" && WK.iv && st.type === "interval") { const now = WK.iv.paused || Date.now(), ph = phaseAt(st, WK.iv.start, now); if (ph.over || ph.round >= st.rounds) { WK.iv = null; WK.i = Math.min(WK.steps.length - 1, WK.i + 1); } else WK.iv.start = Math.min(WK.iv.start, now) - (ph.round * (st.work + st.rest) * 1000 - Math.max(0, now - WK.iv.start)); }
    else if (a === "ivstop") { WK.iv = null; WK.i = Math.min(WK.steps.length - 1, WK.i + 1); }
    else if (a === "finish") { WK = null; saveWK(); go("#dzis"); return; }
    saveWK(); render();
  }
  setInterval(() => {
    tmTick();
    if (!WK || !isSessionRoute()) return;
    const st = WK.steps[WK.i];
    if (st && st.type === "interval" && st.mma && WK.iv && !WK.iv.restEnd) { mmaTick(st); return; }
    if (WK.restEnd) {
      const left = (WK.restEnd - Date.now()) / 1000, el = document.getElementById("wk-timer");
      if (left <= 0) { WK.restEnd = null; saveWK(); beep(2); cue(++mvN % 3 === 0 ? "m" + (1 + (mvN / 3 | 0) % 3) : "restend"); render(); return; }
      { const c = Math.ceil(left); if (c <= 3 && c >= 1 && c < cdLast) { cdLast = c; cue("cd" + c); } else if (c > 3) cdLast = 99; }
      if (el) el.textContent = fmtTime(left);
    } else if (st && st.type === "interval" && WK.iv) {
      const el = (Date.now() - WK.iv.start) / 1000, cyc = st.work + st.rest, round = Math.floor(el / cyc) + 1;
      if (round > st.rounds) { beep(3); WK.iv = null; WK.i = Math.min(WK.steps.length - 1, WK.i + 1); saveWK(); render(); return; }
      const inWork = el % cyc < st.work, left = inWork ? st.work - (el % cyc) : cyc - (el % cyc), ph = (inWork ? "w" : "r") + round;
      if (WK.iv.last && WK.iv.last !== ph) { beep(1); cue(inWork ? "work" : "relax"); }
      WK.iv.last = ph;
      const P = document.getElementById("wk-iv-phase"), T = document.getElementById("wk-iv-time"), N = document.getElementById("wk-iv-info");
      if (P) P.textContent = inWork ? "PRACA" : "PRZERWA"; if (T) T.textContent = fmtTime(left); if (N) N.textContent = `Runda ${round} z ${st.rounds}`;
    }
  }, 250);

  function mmaTick(st) {
    const iv = WK.iv; if (iv.paused) return;
    const now = Date.now(), $ = (id) => document.getElementById(id);
    if (now < iv.start) { const c = Math.ceil((iv.start - now) / 1000); if (c < iv.pre) { iv.pre = c; cue("cd" + c); } const e = $("wk-iv-time"); if (e) e.textContent = String(c); return; }
    const ph = phaseAt(st, iv.start, now);
    if (ph.over) { gong(3); WK.iv = null; WK.i = Math.min(WK.steps.length - 1, WK.i + 1); saveWK(); render(); return; }
    if (iv.last !== ph.ph) {
      if (ph.inWork) { gong(1); cue("work"); iv.nextCall = now + 3500; iv.call = st.calls === "klatka" ? MMA_CALLS.klatka[0] : st.calls ? "Garda w górę!" : "Praca!"; iv.seg = 0; }
      else { gong(2); cue("relax"); iv.call = `Przerwa — runda ${ph.round} z ${st.rounds}`; }
      iv.last = ph.ph; saveWK();
    }
    if (ph.inWork && ph.left <= 10 && ph.len > 20 && iv.warn !== ph.ph) { iv.warn = ph.ph; clap(); cue("r10"); }
    if (ph.inWork && st.calls === "klatka") { const k = Math.min(4, Math.floor(ph.inCyc / 30)); if (k !== iv.seg) { iv.seg = k; iv.call = MMA_CALLS.klatka[k]; beep(1); callout(iv.call); } }
    else if (ph.inWork && st.calls && now >= (iv.nextCall || 0) && ph.left > 3) { iv.call = pickCall(st.calls); iv.nextCall = now + 4000 + Math.random() * 4000; callout(iv.call); }
    if (!$("wk-ring")) return;
    $("wk-iv-time").textContent = fmtTime(ph.left); $("wk-iv-phase").textContent = ph.inWork ? "PRACA" : "PRZERWA"; $("wk-iv-info").textContent = `Runda ${ph.round} z ${st.rounds}`;
    $("wk-iv-call").textContent = iv.call || "";
    const fg = $("wk-ring").querySelector(".mr-fg"), c = 2 * Math.PI * 52; fg.setAttribute("stroke-dasharray", `${(c * ph.frac).toFixed(1)} ${c.toFixed(1)}`); $("wk-ring").classList.toggle("rest", !ph.inWork);
    $("wk-bars").innerHTML = roundBars(st.rounds, ph.round, 1 - ph.frac);
  }

  // ---------- okno potwierdzenia ----------
  function modal(title, text, okLabel, onOk, cancelLabel) {
    const m = document.createElement("div");
    m.className = "modal"; m.setAttribute("role", "dialog"); m.setAttribute("aria-modal", "true");
    m.innerHTML = `<div class="modal-card"><h2>${title}</h2><p>${text}</p><div class="modal-act"><button type="button" class="btn-ghost" data-m="no">${cancelLabel || "Anuluj"}</button><button type="button" class="btn-primary" data-m="ok">${okLabel}</button></div></div>`;
    document.body.appendChild(m);
    m.querySelector('[data-m="ok"]').focus();
    m.addEventListener("click", (e) => { const b = e.target.closest("[data-m]"); if (!b && e.target !== m) return; m.remove(); if (b && b.dataset.m === "ok") onOk(); });
  }
  function confirmExit(target) {
    if (document.querySelector(".modal")) return;
    modal("Przerwać trening?", "Zrobione serie zostaną zapisane w historii ćwiczeń.", "Zakończ trening", () => { const di = WK ? WK.di : 0; WK = null; emit("workout-exit", { di }); saveWK(); wake(false); go(target || `#trening/dzien/${di}`); }, "Wróć do treningu");
  }

  // ---------- render i nawigacja ----------
  let replacing = false;
  const navStack = [location.hash || "#dzis"];
  let prevHash = location.hash || "#dzis";
  function parts() { return (location.hash || "#dzis").slice(1).split("/"); }
  function render() {
    const p = parts(), v = TABS.includes(p[0]) ? p[0] : "dzis";
    let html, fs = false;
    if (v === "dzis") html = p[1] === "jadlospis" ? viewTodayMeals() : viewToday();
    else if (v === "trening") {
      if (p[1] === "sesja") { html = viewSession(p[2]); fs = true; }
      else html = p[1] === "dzien" ? viewDay(p[2]) : p[1] === "progresja" ? viewProgression() : p[1] === "plan" ? viewWeekPlan() : p[1] === "cardio" ? viewCardio() : p[1] === "styl" ? viewStyle() : p[1] === "asystent" ? viewAssistant() : viewTraining();
    } else if (v === "mma") { html = viewAssistant();
    } else if (v === "trener") { html = viewTrainer();
    } else if (v === "cwiczenia") { if (p[1] && EX.find((e) => e.id === p[1])) { html = viewExercise(p[1]); fs = true; } else html = viewLibrary(); }
    else if (v === "zywienie") html = p[1] === "kalkulator" ? viewCalc() : p[1] === "menu" ? viewMenuDay() : p[1] === "zakupy" ? viewShop() : p[1] === "przepisy" ? viewRecipes()
      : p[1] === "przepis" ? viewRecipe(p[2], p[3], p[4], p[5]) : p[1] === "zamien" ? viewSwap(p[2], p[3], p[4]) : viewNutritionMenu();
    else html = p[1] === "trenerzy" ? viewTrainer() : p[1] === "sprzet" ? viewEquip() : p[1] === "pakiet" ? viewPack() : p[1] === "cel" ? viewGoal() : p[1] === "kalorie" ? viewCalc("#ustawienia") : viewSettings();
    const y = window.scrollY, same = location.hash === render.last;
    $app.innerHTML = html;
    document.body.classList.toggle("is-fs", fs);
    document.querySelectorAll("#nav a").forEach((a) => { if (a.dataset.view === (NAVOF[v] || v)) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
    const h1 = $app.querySelector("h1");
    document.title = `${h1 ? h1.textContent : "Kuźnia Formy"} · Kuźnia Formy`;
    document.body.classList.toggle("kf-stagepage", (v === "dzis" && !p[1]) || v === "trener");
    heroSetup();
    if (!same) { window.scrollTo(0, 0); const sc = $app.firstElementChild; if (sc) sc.classList.add("enter"); } else window.scrollTo(0, y);
    render.last = location.hash;
    if (fs && p[0] === "trening" && WK && !WK.finished) wake(true); else if (!fs || p[0] !== "trening") wake(false);
    setupVideos(); packSwap(); if (p[1] === "pakiet") packStatus();
    { const g = new URLSearchParams(location.search).get("goto"); if (g && !render.went) { render.went = 1; setTimeout(() => { const e = document.getElementById(g); if (e) e.scrollIntoView({ block: "start" }); window.scrollBy(0, -70); }, 350); } } // tylko testy podglądu
    emit("render", { route: location.hash });
  }
  let io;
  function setupVideos() {
    if (io) io.disconnect();
    const vids = $app.querySelectorAll("video");
    io = "IntersectionObserver" in window ? new IntersectionObserver((entries) => entries.forEach((en) => {
      const v = en.target;
      if (en.isIntersecting) { const pr = v.play(); if (pr && pr.catch) pr.catch(() => {}); } else v.pause();
    }), { threshold: 0.25 }) : null;
    vids.forEach((v) => { v.muted = true; v.defaultMuted = true; if (io) io.observe(v); else { const pr = v.play(); if (pr && pr.catch) pr.catch(() => {}); } });
  }
  function goBack(fallback) {
    if (navStack.length > 1) history.back(); else go(fallback || "#dzis");
  }
  window.addEventListener("hashchange", () => {
    const h = location.hash || "#dzis";
    // wyjście z trwającego treningu (np. przycisk Wstecz w Androidzie) — najpierw potwierdzenie
    if (/^#trening\/sesja\//.test(prevHash) && !/^#trening\/sesja\//.test(h) && WK && !WK.finished) {
      history.pushState(null, "", prevHash);
      confirmExit(h);
      return;
    }
    if (navStack.length > 1 && navStack[navStack.length - 2] === h) navStack.pop();
    else if (replacing) navStack[navStack.length - 1] = h;
    else navStack.push(h);
    replacing = false; prevHash = h;
    render();
  });
    function go(h) { if (h === location.hash) return render(); replacing = true; location.replace(h); }
  function updateNutrition() {
    const res = document.getElementById("nutri-results");
    if (res) res.innerHTML = nutritionResults();
    save();
  }

  // ---------- zdarzenia ----------
  document.addEventListener("click", (e) => {
    const t = e.target;
    const wk = t.closest("[data-wk]"); if (wk) { wkAction(wk.dataset.wk); return; }
    const tmb = t.closest("[data-tm]"); if (tmb) { buzz(15); tmAction(tmb.dataset.tm); return; }
    const stb = t.closest("[data-style]"); if (stb) { buzz(12); S.style = stb.dataset.style; save(); render(); return; }
    const rt = t.closest("[data-rate]"); if (rt) { const v = document.querySelector(".fs-media video"); if (v) v.playbackRate = Number(rt.dataset.rate) || 1; document.querySelectorAll("[data-rate]").forEach((x) => x.setAttribute("aria-pressed", String(x === rt))); buzz(8); return; }
    if (t.closest("[data-exit]")) { confirmExit(); return; }
    if (t.closest("[data-pack-dl]")) { buzz(12); packDownload(); return; }
    if (t.closest("[data-pack-rm]")) { buzz(12); packRemove(); return; }
    const bk = t.closest("a[data-back]"); if (bk) { e.preventDefault(); goBack(bk.getAttribute("href")); return; }
    const rp = t.closest("a[data-replace]"); if (rp) { e.preventDefault(); go(rp.getAttribute("href")); return; }
    { const mb = t.closest("[data-kf-mood]"), pb = t.closest("[data-kf-pose]");
      if (mb) { trMood = mb.dataset.kfMood; document.querySelectorAll("[data-kf-mood]").forEach((b) => b.classList.toggle("on", b === mb)); if (heroAV) { heroAV.setMood(trMood); if (["happy", "laugh", "motivated"].includes(trMood)) heroAV.hopOnce(); } return; }
      if (pb) { trPose = pb.dataset.kfPose; document.querySelectorAll("[data-kf-pose]").forEach((b) => b.classList.toggle("on", b === pb)); if (heroAV) heroAV.setPose(trPose); return; }
      if (t.closest("[data-kf-later]")) { const tx = document.getElementById("kf-hero-tx"); if (tx) tx.textContent = "Jasne. Przypomnę się później — ale nie odpuszczaj!"; if (heroAV) { heroAV.setMood("irritated"); heroAV.talk(2500); } return; } }
    if (t.closest("[data-start]")) { buzz(25); if (WK && WK.finished) { WK = null; saveWK(); } }
    if (!$app.contains(t)) return;
    const b = t.closest(".seg button");
    if (b) {
      const name = b.parentElement.dataset.seg, raw = b.dataset.val;
      buzz(8);
      if (name === "sex") { switchSex(raw); return; }
      if (name === "kcalMode") {
        if (raw === "manual" && !clampKcal(S.kcalManual[S.sex])) S.kcalManual[S.sex] = clampKcal(kcalTarget().kcal);
        S.kcalMode[S.sex] = raw === "manual" ? "manual" : "auto"; save(); render(); return;
      }
      if (name === "tmMode" && TM) { TM = null; wake(false); }
      S[name] = /^\d+$/.test(raw) ? Number(raw) : raw;
      save(); render(); return;
    }
    const gb = t.closest("[data-goal]"); if (gb) { buzz(10); setGoal(gb.dataset.goal); return; }
    const nt = t.closest("[data-ntab]"); if (nt) { S.nWeek = S.week; save(); }
    if (t.id === "clear-buy") { delete S.bought[boughtKey()]; save(); render(); return; }
    const c = t.closest(".chip[data-grp]");
    if (c) { S.grp = c.dataset.grp; save(); buzz(8); c.parentElement.querySelectorAll(".chip").forEach((x) => x.setAttribute("aria-pressed", String(x === c))); refreshLib(); return; }
    const pk = t.closest("[data-pick]");
    if (pk) {
      S.choice = S.choice || {};
      if (pk.dataset.def) delete S.choice[pk.dataset.key]; else S.choice[pk.dataset.key] = pk.dataset.pick;
      const kp = pk.dataset.key.split(":"); S.nWeek = Number(kp[1]) + 1; S.nDay = Number(kp[2]);
      save(); buzz(30); const pv = navStack[navStack.length - 2]; if (pv === "#zywienie/menu" || pv === "#dzis/jadlospis") history.back(); else go("#zywienie/menu"); return;
    }
    if (t.closest("[data-spotify]")) buzz(15);
    if (t.id === "spotify-clear") { S.spotify = ""; save(); render(); return; }
    if (t.closest("#clear-log")) {
      modal("Wyczyścić historię?", "Usunie to zapisane serie (ciężar, powtórzenia) i ukończone treningi. Tej operacji nie można cofnąć.", "Wyczyść", () => { LOG.ex = {}; LOG.sessions = []; saveLog(); render(); });
    }
  });
  function refreshLib() { const el = document.getElementById("lib-items"); if (el) { el.innerHTML = libItems(); setupVideos(); } }
  $app.addEventListener("input", (e) => {
    const t = e.target;
    if (t.id === "lib-q") { libQ = t.value; refreshLib(); return; }
    if (t.id === "weight") { S.weight = t.value; updateNutrition(); }
    if (t.id === "kcal-range") { const v = clampKcal(t.value); S.kcalManual[S.sex] = v; const n = document.getElementById("kcal-num"); if (n) n.value = v; updateNutrition(); }
    if (t.id === "kcal-num") { const v = Number(t.value); if (v >= KCAL_MIN && v <= KCAL_MAX) { S.kcalManual[S.sex] = clampKcal(v); const r = document.getElementById("kcal-range"); if (r) r.value = S.kcalManual[S.sex]; updateNutrition(); } }
  });
  $app.addEventListener("change", (e) => {
    const t = e.target;
    if (t.id === "kf" || t.id === "pf") { S[t.id] = t.value; updateNutrition(); }
    if (t.id === "kcal-num") { const v = clampKcal(t.value) || clampKcal(S.kcalManual[S.sex]) || KCAL_MIN; S.kcalManual[S.sex] = v; t.value = v; const r = document.getElementById("kcal-range"); if (r) r.value = v; updateNutrition(); }
    if (t.id === "goal-sel") setGoal(t.value);
    if (t.dataset.eq) { S.equip[t.dataset.eq] = t.checked; save(); buzz(8); return; }
    if (t.dataset.tmc) { S.tmCustom = Object.assign({}, S.tmCustom || {}, { [t.dataset.tmc]: Number(t.value) || 0 }); if (TM) TM = null; save(); render(); return; }
    if (t.id === "only-av") { S.onlyAv = t.checked; save(); refreshLib(); return; }
    if (t.id === "spotify-url") {
      const v = t.value.trim(), n = spotifyNorm(v);
      S.spotify = n || v; save();
      if (!v || n) { render(); return; }
      const msg = document.getElementById("spotify-msg"); if (msg) msg.textContent = "Ten link nie wygląda na link Spotify (open.spotify.com, spotify.link lub spotify:playlist:…) — przycisk otworzy wyszukiwanie.";
      document.querySelectorAll("[data-spotify]").forEach((a) => a.setAttribute("href", spotifyHref()));
      return;
    }
    if (t.dataset.eaten != null) {
      const k = dayKey(Date.now()); S.eaten = S.eaten || {};
      Object.keys(S.eaten).forEach((d) => { if (d !== k && Object.keys(S.eaten).length > 14) delete S.eaten[d]; });
      const E = S.eaten[k] = S.eaten[k] || {};
      if (t.checked) E[t.dataset.eaten] = Number(t.dataset.k) || 0; else delete E[t.dataset.eaten];
      save(); buzz(t.checked ? 25 : 8); emit("meal-eaten", { on: t.checked, kcal: Number(t.dataset.k) || 0 }); return;
    }
    if (t.dataset.buy) { const k = boughtKey(); S.bought[k] = S.bought[k] || {}; S.bought[k][t.dataset.buy] = t.checked; save(); buzz(8); }
  });
  function setGoal(k) {
    if (!GOALS[k] || k === S.goal) return;
    S.goal = k; S.kf = GOALS[k].kfDef; S.pf = GOALS[k].pfDef; save(); render();
  }
  function switchSex(n) {
    if (!PROF_DEF[n] || n === S.sex) return;
    S.prof[S.sex] = { goal: S.goal, weight: S.weight, kf: S.kf, pf: S.pf };
    S.sex = n;
    Object.assign(S, PROF_DEF[n], S.prof[n] || {});
    save(); render();
  }
  window.TW = { plan, ctx, state: () => S, dayPlan, kcalTarget, buildSession, chosenMeals, altsFor, spotifyNorm, spotifyHref, log: () => LOG, session: () => WK, render, dayKey };
  render();
})();
