/* Dane planu: ćwiczenia, plan tygodnia, progresja, produkty i jadłospis. */
"use strict";
                                                 

const EX       = [
  { id: "squat", name: "Przysiad ze sztangą", muscles: "Czworogłowe ud, pośladki, przywodziciele, mięśnie głębokie tułowia", gear: "Sztanga", video: "przysiad-ze-sztanga", alt: "Animowany husky wykonuje przysiad ze sztangą na plecach, widok z boku.",
    steps: [
      { title: "Ustawienie", detail: "Sztanga na górnej części mięśnia czworobocznego, stopy na szerokość barków, palce lekko na zewnątrz." },
      { title: "Napięcie", detail: "Weź wdech do brzucha, napnij tułów, łopatki ściągnięte." },
      { title: "Zejście", detail: "Biodra w tył i w dół, kolana podążają nad palcami, plecy proste. Zejdź co najmniej do równoległej ud." },
      { title: "Wstawanie", detail: "Wypchnij podłogę całą stopą, biodra i barki wznoszą się razem. Wydech na górze." },
    ],
    mistakes: ["Kolana uciekające do środka", "Odrywanie pięt od podłogi", "Zaokrąglanie dolnego odcinka pleców", "Zbyt płytkie zejście przy zbyt dużym ciężarze"] },
  { id: "floor", name: "Wyciskanie sztangi leżąc na podłodze", muscles: "Klatka piersiowa, triceps, przednie aktony barków", gear: "Sztanga, mata", video: "wyciskanie-lezac-na-podlodze", alt: "Animowany pitbull leży na macie i wyciska sztangę nad klatką piersiową.",
    steps: [
      { title: "Pozycja", detail: "Połóż się na macie, kolana ugięte, stopy płasko. Chwyt nieco szerszy niż barki." },
      { title: "Start", detail: "Sztanga nad dolną częścią klatki, łopatki ściągnięte i wciśnięte w podłogę." },
      { title: "Opuszczanie", detail: "Opuszczaj powoli, łokcie ok. 45° od tułowia, aż ramiona dotkną podłogi. Krótka pauza." },
      { title: "Wyciskanie", detail: "Wyciśnij sztangę pionowo w górę do wyprostu ramion." },
    ],
    mistakes: ["Odbijanie łokci od podłogi", "Łokcie rozłożone pod kątem 90°", "Brak pauzy na dole", "Wyginanie nadgarstków do tyłu"] },
  { id: "row", name: "Wiosłowanie sztangą w opadzie", muscles: "Najszersze grzbietu, czworoboczny, równoległoboczne, biceps", gear: "Sztanga", video: "wioslowanie-w-opadzie", alt: "Animowany husky w opadzie tułowia przyciąga sztangę do brzucha.",
    steps: [
      { title: "Opad", detail: "Chwyt nachwytem na szerokość barków. Pochyl tułów ok. 45°, biodra w tył, kolana lekko ugięte." },
      { title: "Plecy", detail: "Kręgosłup neutralny, wzrok na podłogę przed sobą." },
      { title: "Przyciąganie", detail: "Przyciągnij sztangę do dolnych żeber, prowadząc łokcie wzdłuż tułowia. Ściągnij łopatki." },
      { title: "Powrót", detail: "Opuść sztangę pod kontrolą do pełnego wyprostu ramion." },
    ],
    mistakes: ["Szarpanie całym tułowiem", "Okrągłe plecy", "Przyciąganie do klatki zamiast do brzucha", "Zbyt wyprostowany tułów"] },
  { id: "ohp", name: "Wyciskanie żołnierskie (stojąc)", muscles: "Barki, triceps, górna część klatki, mięśnie tułowia", gear: "Sztanga", video: "wyciskanie-zolnierskie", alt: "Animowany pitbull stojąc wyciska sztangę nad głowę.",
    steps: [
      { title: "Start", detail: "Sztanga na wysokości obojczyków, chwyt nieco szerszy niż barki, łokcie lekko przed sztangą." },
      { title: "Napięcie", detail: "Pośladki i brzuch napięte, żebra w dół." },
      { title: "Wyciskanie", detail: "Wypchnij sztangę pionowo, cofając lekko głowę; po minięciu czoła wsuń głowę pod sztangę." },
      { title: "Zakończenie", detail: "Pełny wyprost nad środkiem stopy, potem kontrolowane opuszczenie." },
    ],
    mistakes: ["Wyginanie lędźwi do tyłu", "Wyciskanie przed siebie zamiast w pionie", "Pomaganie sobie nogami", "Luźny brzuch"] },
  { id: "rdl", name: "Martwy ciąg rumuński", muscles: "Dwugłowe ud, pośladki, prostowniki grzbietu", gear: "Sztanga", video: "martwy-ciag-rumunski", alt: "Animowany husky wykonuje martwy ciąg rumuński ze sztangą, widok z boku.",
    steps: [
      { title: "Start", detail: "Stań prosto ze sztangą przy udach, stopy na szerokość bioder, kolana lekko ugięte." },
      { title: "Zawias biodrowy", detail: "Przesuwaj biodra w tył, sztanga sunie blisko nóg, plecy proste." },
      { title: "Zakres", detail: "Schodź do połowy piszczeli lub do momentu mocnego rozciągnięcia tyłu ud." },
      { title: "Powrót", detail: "Wypchnij biodra w przód i wyprostuj się, napinając pośladki." },
    ],
    mistakes: ["Zaokrąglanie pleców", "Odsuwanie sztangi od nóg", "Zamienianie ruchu w przysiad", "Przeprost w lędźwiach na górze"] },
  { id: "pullup", name: "Podciąganie nachwytem", muscles: "Najszersze grzbietu, obły większy, biceps, przedramiona", gear: "Drążek (opcjonalnie guma do asysty)", top: true, video: "podciaganie-nachwytem", alt: "Animowany pitbull podciąga się na drążku nachwytem.",
    steps: [
      { title: "Zwis", detail: "Chwyt nachwytem nieco szerzej niż barki, pełny zwis, brzuch napięty." },
      { title: "Inicjacja", detail: "Ściągnij łopatki w dół, zanim ugniesz łokcie." },
      { title: "Podciąganie", detail: "Ciągnij łokcie w dół do żeber, aż broda minie drążek." },
      { title: "Opuszczanie", detail: "Zejdź powoli (2–3 s) do pełnego wyprostu." },
    ],
    mistakes: ["Bujanie i wymachy nogami", "Niepełny zakres ruchu", "Wysunięta do przodu głowa", "Gwałtowne opadanie"] },
  { id: "chinup", name: "Podciąganie podchwytem", muscles: "Najszersze grzbietu, biceps, ramienny", gear: "Drążek (opcjonalnie guma do asysty)", top: true, video: "podciaganie-podchwytem", alt: "Animowany husky podciąga się na drążku podchwytem.",
    steps: [
      { title: "Chwyt", detail: "Dłonie skierowane do siebie, na szerokość barków." },
      { title: "Napięcie", detail: "Łopatki w dół, nogi razem, pośladki napięte." },
      { title: "Ruch", detail: "Podciągnij się, aż broda znajdzie się nad drążkiem." },
      { title: "Kontrola", detail: "Opuszczaj się powoli do pełnego zwisu." },
    ],
    mistakes: ["Skracanie ruchu na dole", "Wymachy biodrami", "Unoszenie barków do uszu", "Za szybkie opuszczanie"] },
  { id: "curl", name: "Uginanie ramion z hantlami", muscles: "Biceps, ramienny, ramienno-promieniowy", gear: "Hantle", video: "uginanie-ramion-z-hantlami", alt: "Animowany pitbull stojąc ugina ramiona z hantlami.",
    steps: [
      { title: "Pozycja", detail: "Stań prosto, hantle w dłoniach, kciuki na zewnątrz, łokcie przy tułowiu." },
      { title: "Uginanie", detail: "Unieś hantle do wysokości barków, nie przesuwając łokci." },
      { title: "Spięcie", detail: "Zatrzymaj na 1 s na górze." },
      { title: "Opuszczanie", detail: "Opuszczaj powoli do pełnego wyprostu." },
    ],
    mistakes: ["Bujanie tułowiem", "Wysuwanie łokci do przodu", "Niepełny wyprost na dole", "Zbyt duży ciężar"] },
  { id: "lunge", name: "Wykroki z hantlami", muscles: "Czworogłowe ud, pośladki, przywodziciele", gear: "Hantle", video: "wykroki-z-hantlami", alt: "Animowany husky wykonuje wykroki w przód z hantlami w dłoniach.",
    steps: [
      { title: "Start", detail: "Stań prosto, hantle wzdłuż tułowia." },
      { title: "Krok", detail: "Zrób długi krok w przód, tułów pionowo." },
      { title: "Zejście", detail: "Opuść tylne kolano tuż nad podłogę; oba kolana ugięte ok. 90°." },
      { title: "Powrót", detail: "Odepchnij się przednią nogą do pozycji wyjściowej, zmień nogę." },
    ],
    mistakes: ["Zbyt krótki krok", "Przednie kolano uciekające do środka", "Pochylanie tułowia", "Uderzanie kolanem o podłogę"] },
  { id: "facepull", name: "Face pull z gumą", muscles: "Tylne aktony barków, rotatory zewnętrzne, czworoboczny", gear: "Guma oporowa", video: "face-pull-z-guma", alt: "Animowany pitbull przyciąga gumę oporową do twarzy z wysoko uniesionymi łokciami.",
    steps: [
      { title: "Mocowanie", detail: "Zaczep gumę na wysokości twarzy, chwyć oba końce." },
      { title: "Pozycja", detail: "Odsuń się, by guma była napięta, ramiona wyprostowane przed sobą." },
      { title: "Przyciąganie", detail: "Ciągnij w stronę twarzy, łokcie wysoko i szeroko, dłonie kończą przy uszach." },
      { title: "Powrót", detail: "Ściągnij łopatki na 1 s i wróć powoli." },
    ],
    mistakes: ["Opuszczone łokcie", "Odchylanie tułowia", "Za mocna guma", "Szarpany ruch"] },
  { id: "pushdown", name: "Prostowanie ramion z gumą", muscles: "Triceps", gear: "Guma oporowa, drążek do zaczepienia", video: "prostowanie-ramion-z-guma", alt: "Animowany husky prostuje ramiona w dół z gumą zaczepioną nad głową.",
    steps: [
      { title: "Mocowanie", detail: "Zaczep gumę wysoko, np. o drążek." },
      { title: "Pozycja", detail: "Łokcie przy tułowiu, lekki pochył w przód." },
      { title: "Prostowanie", detail: "Wyprostuj przedramiona w dół do pełnego wyprostu, spięcie 1 s." },
      { title: "Powrót", detail: "Wróć powoli do wysokości klatki; ramiona nieruchome." },
    ],
    mistakes: ["Odsuwanie łokci od tułowia", "Pomaganie sobie barkami", "Niepełny wyprost", "Zbyt szybki powrót"] },
  { id: "lateral", name: "Unoszenie hantli bokiem", muscles: "Boczne aktony barków", gear: "Hantle (lekkie)", video: "unoszenie-hantli-bokiem", alt: "Animowany pitbull unosi lekkie hantle bokiem do wysokości barków.",
    steps: [
      { title: "Start", detail: "Stań prosto, hantle przy udach, łokcie lekko ugięte." },
      { title: "Unoszenie", detail: "Unieś ramiona bokiem do wysokości barków, prowadząc łokciami." },
      { title: "Góra", detail: "Krótka pauza, barki daleko od uszu." },
      { title: "Opuszczanie", detail: "Opuszczaj powoli przez 2–3 s." },
    ],
    mistakes: ["Za ciężkie hantle i bujanie", "Unoszenie powyżej barków z wzruszaniem", "Proste, zablokowane łokcie", "Za szybkie opuszczanie"] },
  { id: "knee", name: "Unoszenie kolan w zwisie", muscles: "Mięśnie brzucha, zginacze bioder", gear: "Drążek", top: true, video: "unoszenie-kolan-w-zwisie", alt: "Animowany husky w zwisie na drążku unosi ugięte kolana do klatki.",
    steps: [
      { title: "Zwis", detail: "Chwyć drążek, ciało nieruchome, łopatki lekko ściągnięte." },
      { title: "Unoszenie", detail: "Podciągnij kolana w stronę klatki, podwijając miednicę." },
      { title: "Szczyt", detail: "Zatrzymaj na 1 s." },
      { title: "Opuszczanie", detail: "Opuść nogi powoli, bez bujania." },
    ],
    mistakes: ["Bujanie całym ciałem", "Unoszenie tylko do poziomu bioder", "Brak podwinięcia miednicy", "Szybkie opadanie nóg"] },
  { id: "rope", name: "Skakanka", muscles: "Łydki, układ krążenia, koordynacja", gear: "Skakanka", video: "skakanka", alt: "Animowany pitbull skacze na skakance w spokojnym rytmie.",
    steps: [
      { title: "Długość", detail: "Stojąc na środku skakanki, uchwyty sięgają pod pachy." },
      { title: "Pozycja", detail: "Łokcie blisko tułowia, kręcenie z nadgarstków." },
      { title: "Skoki", detail: "Niskie skoki na śródstopiu, kolana lekko ugięte." },
      { title: "Rytm", detail: "Równe tempo; zacznij od 30–60 s pracy." },
    ],
    mistakes: ["Za wysokie skoki", "Kręcenie całymi ramionami", "Lądowanie na piętach", "Twarda nawierzchnia bez amortyzacji"] },
  { id: "bike", name: "Rowerek stacjonarny", muscles: "Układ krążenia, czworogłowe ud, pośladki", gear: "Rowerek stacjonarny", video: "rowerek-stacjonarny", alt: "Animowany husky jedzie na rowerku stacjonarnym w spokojnym tempie.",
    steps: [
      { title: "Siodełko", detail: "Na wysokości biodra; na dole kolano lekko ugięte." },
      { title: "Postawa", detail: "Plecy proste, ręce luźno na kierownicy." },
      { title: "Tempo", detail: "Rozgrzewka: lekko. Cardio: tempo pozwalające na rozmowę." },
      { title: "Czas", detail: "5 min przed treningiem, 20–30 min w dni cardio." },
    ],
    mistakes: ["Za nisko ustawione siodełko", "Zbyt duży opór na rozgrzewce", "Garbienie się", "Za intensywne cardio, które utrudnia regenerację"] },
];

const exById = (id        )     => EX.find((e    ) => e.id === id) ?? EX[0];

const PRESC                                                                = {
  glowne: { sets: ["3 × 10", "4 × 8", "4 × 6–8", "5 × 5"], rest: "2–3 min", tempo: "3–1–1" },
  pomocnicze: { sets: ["3 × 12", "3 × 12–15", "4 × 10–12", "4 × 10–12"], rest: "60–90 s", tempo: "2–1–1" },
  wlasne: { sets: ["3 × 5–8", "4 × 5–8", "4 × 6–10", "5 × 6–10"], rest: "2 min", tempo: "2–0–2" },
  brzuch: { sets: ["3 × 10", "3 × 12", "4 × 12", "4 × 15"], rest: "60 s", tempo: "2–1–2" },
};

const DAYS        = [
  { short: "Pn", full: "Poniedziałek", name: "Góra A", type: "trening", slots: [
    { ex: "floor", kind: "glowne" }, { ex: "row", kind: "glowne" }, { ex: "pullup", kind: "wlasne" },
    { ex: "lateral", kind: "pomocnicze" }, { ex: "pushdown", kind: "pomocnicze" }, { ex: "curl", kind: "pomocnicze" } ] },
  { short: "Wt", full: "Wtorek", name: "Dół A", type: "trening", slots: [
    { ex: "squat", kind: "glowne" }, { ex: "rdl", kind: "pomocnicze" }, { ex: "lunge", kind: "pomocnicze" }, { ex: "knee", kind: "brzuch" } ] },
  { short: "Śr", full: "Środa", name: "Regeneracja aktywna", type: "odpoczynek", slots: [] },
  { short: "Cz", full: "Czwartek", name: "Góra B", type: "trening", slots: [
    { ex: "ohp", kind: "glowne" }, { ex: "chinup", kind: "wlasne" }, { ex: "floor", kind: "pomocnicze" },
    { ex: "row", kind: "pomocnicze" }, { ex: "facepull", kind: "pomocnicze" }, { ex: "curl", kind: "pomocnicze" } ] },
  { short: "Pt", full: "Piątek", name: "Dół B", type: "trening", slots: [
    { ex: "rdl", kind: "glowne" }, { ex: "squat", kind: "pomocnicze" }, { ex: "lunge", kind: "pomocnicze" }, { ex: "knee", kind: "brzuch" } ] },
  { short: "So", full: "Sobota", name: "Lekkie cardio", type: "cardio", slots: [] },
  { short: "Nd", full: "Niedziela", name: "Odpoczynek", type: "odpoczynek", slots: [] },
];

const WEEK_NOTE           = [
  "Tydzień 1 — wprowadzenie. Dobierz ciężar tak, by w każdej serii zostały 3 powtórzenia zapasu. Zapisz ciężary.",
  "Tydzień 2 — dodaj serię w ćwiczeniach głównych i 2,5 kg (lub 1 powtórzenie w pomocniczych). Zapas: 2–3 powtórzenia.",
  "Tydzień 3 — mniej powtórzeń, większy ciężar: kolejne 2,5–5 kg w ćwiczeniach głównych. Zapas: 2 powtórzenia.",
  "Tydzień 4 — najcięższy tydzień: 5 × 5 w ćwiczeniach głównych, zapas 1 powtórzenie. Po nim zrób 3–4 dni lżejsze i zacznij nowy cykl od ciężarów z tygodnia 2.",
];
const CARDIO           = [
  "Rowerek 25 min w tempie rozmowy",
  "Rowerek 25 min + skakanka 5 × 1 min (1 min przerwy)",
  "Rowerek 30 min + skakanka 6 × 1 min (1 min przerwy)",
  "Rowerek 30 min + skakanka 6 × 1 min (1 min przerwy)",
];
const KIND_LABEL                       = { glowne: "Główne", pomocnicze: "Pomocnicze", wlasne: "Masa ciała", brzuch: "Brzuch" };

// ---------- Żywienie ----------
// g: grupa do przeliczania porcji (P — białko, F — tłuszcze, C — węglowodany, V — warzywa stałe)
const ING = {
  owies: { n: "Płatki owsiane", k: 370, p: 13, f: 7, c: 60, cat: "zb", g: "C" },
  mleko: { n: "Mleko 2%", k: 50, p: 3.4, f: 2, c: 4.8, cat: "nab", g: "C", ml: true },
  jajko: { n: "Jajka", k: 140, p: 12.5, f: 9.7, c: 0.7, cat: "nab", g: "P", szt: 55 },
  chleb: { n: "Chleb żytni razowy", k: 230, p: 6.5, f: 1.5, c: 45, cat: "zb", g: "C" },
  twarog: { n: "Twaróg półtłusty", k: 133, p: 18, f: 4.7, c: 3.7, cat: "nab", g: "P" },
  skyr: { n: "Skyr naturalny", k: 65, p: 11, f: 0.2, c: 4, cat: "nab", g: "P" },
  serek: { n: "Serek wiejski", k: 97, p: 11, f: 4.5, c: 2.5, cat: "nab", g: "P" },
  kefir: { n: "Kefir", k: 50, p: 3.4, f: 2, c: 4.5, cat: "nab", g: "C", ml: true },
  ser: { n: "Ser żółty", k: 350, p: 25, f: 27, c: 0, cat: "nab", g: "F" },
  banan: { n: "Banany", k: 95, p: 1.1, f: 0.3, c: 22, cat: "ow", g: "C" },
  jablko: { n: "Jabłka", k: 52, p: 0.3, f: 0.2, c: 12, cat: "ow", g: "C" },
  borowki: { n: "Owoce jagodowe (mrożone)", k: 50, p: 0.7, f: 0.3, c: 11, cat: "ow", g: "C" },
  brokul: { n: "Warzywa mieszane / brokuł (mrożone)", k: 35, p: 3, f: 0.4, c: 5, cat: "war", g: "V" },
  pomidor: { n: "Pomidory", k: 18, p: 0.9, f: 0.2, c: 3.5, cat: "war", g: "V" },
  ogorek: { n: "Ogórki", k: 15, p: 0.7, f: 0.1, c: 3, cat: "war", g: "V" },
  papryka: { n: "Papryka", k: 30, p: 1, f: 0.3, c: 6, cat: "war", g: "V" },
  ziemniak: { n: "Ziemniaki", k: 77, p: 2, f: 0.1, c: 17, cat: "war", g: "C" },
  awokado: { n: "Awokado", k: 160, p: 2, f: 15, c: 2, cat: "tl", g: "F" },
  kurczak: { n: "Pierś z kurczaka", k: 110, p: 23, f: 1.5, c: 0, cat: "mie", g: "P" },
  indyk: { n: "Pierś z indyka", k: 105, p: 23, f: 1, c: 0, cat: "mie", g: "P" },
  wolowina: { n: "Wołowina mielona chuda", k: 170, p: 20, f: 10, c: 0, cat: "mie", g: "P" },
  losos: { n: "Łosoś", k: 200, p: 20, f: 13, c: 0, cat: "mie", g: "P" },
  dorsz: { n: "Dorsz lub mintaj", k: 75, p: 17, f: 0.7, c: 0, cat: "mie", g: "P" },
  tunczyk: { n: "Tuńczyk w sosie własnym (po odsączeniu)", k: 110, p: 25, f: 1, c: 0, cat: "mie", g: "P" },
  szynka: { n: "Szynka z indyka", k: 105, p: 19, f: 2.5, c: 1.5, cat: "mie", g: "P" },
  ryz: { n: "Ryż (suchy)", k: 350, p: 7, f: 0.7, c: 78, cat: "zb", g: "C" },
  kasza: { n: "Kasza gryczana (sucha)", k: 345, p: 12.5, f: 3, c: 69, cat: "zb", g: "C" },
  makaron: { n: "Makaron pełnoziarnisty (suchy)", k: 350, p: 13, f: 2.5, c: 66, cat: "zb", g: "C" },
  tortilla: { n: "Tortille pełnoziarniste", k: 300, p: 9, f: 7, c: 48, cat: "zb", g: "C", szt: 60 },
  fasola: { n: "Fasola czerwona (puszka, po odsączeniu)", k: 110, p: 7.5, f: 0.5, c: 18, cat: "inne", g: "C" },
  passata: { n: "Passata pomidorowa", k: 35, p: 1.5, f: 0.2, c: 6, cat: "inne", g: "V" },
  oliwa: { n: "Oliwa z oliwek", k: 880, p: 0, f: 100, c: 0, cat: "tl", g: "F" },
  maslo_orz: { n: "Masło orzechowe", k: 600, p: 25, f: 50, c: 15, cat: "tl", g: "F" },
  orzechy: { n: "Orzechy włoskie", k: 650, p: 15, f: 65, c: 7, cat: "tl", g: "F" },
  hummus: { n: "Hummus", k: 250, p: 7, f: 18, c: 14, cat: "inne", g: "F" },
  miod: { n: "Miód", k: 320, p: 0.3, f: 0, c: 80, cat: "inne", g: "C" },
};
const SHOP_CATS = [["mie", "Mięso i ryby"], ["nab", "Nabiał i jaja"], ["zb", "Pieczywo i zboża"], ["war", "Warzywa"], ["ow", "Owoce"], ["tl", "Tłuszcze i orzechy"], ["prz", "Przyprawy i sosy"], ["inne", "Inne"]];

// Każde danie: składniki porcji bazowej (g), czas (min) i kroki przepisu.
// v1.4.2: zdjęcia wszystkich dań (WebP) — nazwa dania → plik img/food/<slug>.webp
const FOOD_IMG = {"Owsianka z bananem i masłem orzechowym":"owsianka-z-bananem-i-maslem-orzechowym","Jajecznica z chlebem i pomidorem":"jajecznica-z-chlebem-i-pomidorem","Twarożek z ogórkiem, chleb, orzechy":"twarozek-z-ogorkiem-chleb-orzechy","Omlet owsiany z bananem":"omlet-owsiany-z-bananem","Kanapki z szynką, serem i papryką":"kanapki-z-szynka-serem-i-papryka","Skyr z płatkami, owocami i orzechami":"skyr-z-platkami-owocami-i-orzechami","Tortilla z jajkami, serem i awokado":"tortilla-z-jajkami-serem-i-awokado","Omlet z pieczarkami, szpinakiem i fetą, tost":"omlet-z-pieczarkami-szpinakiem-i-feta-tost","Placuszki proteinowe z bananem, skyrem i borówkami":"placuszki-proteinowe-z-bananem-skyrem-i-borowkam","Tosty francuskie z cynamonem, jogurtem i truskawkami":"tosty-francuskie-z-cynamonem-jogurtem-i-truskawk","Burrito śniadaniowe: jajka, fasola, salsa, ser":"burrito-sniadaniowe-jajka-fasola-salsa-ser","Bajgiel z łososiem wędzonym, serkiem i rukolą":"bajgiel-z-lososiem-wedzonym-serkiem-i-rukola","Kasza jaglana na mleku z jabłkiem i cynamonem":"kasza-jaglana-na-mleku-z-jablkiem-i-cynamonem","Jajka po turecku (çılbır) na jogurcie czosnkowym, chleb":"jajka-po-turecku-c-lb-r-na-jogurcie-czosnkowym-c","Granola domowa ze skyrem i mango":"granola-domowa-ze-skyrem-i-mango","Tost z awokado, jajkiem w koszulce i chili":"tost-z-awokado-jajkiem-w-koszulce-i-chili","Muffinki jajeczne z warzywami i szynką (na 2 dni)":"muffinki-jajeczne-z-warzywami-i-szynka-na-2-dni","Pudding chia z mlekiem kokosowym i owocami":"pudding-chia-z-mlekiem-kokosowym-i-owocami","Kanapka „club” z indykiem, jajkiem i pomidorem":"kanapka-club-z-indykiem-jajkiem-i-pomidorem","Pancakes owsiane z twarogiem i syropem klonowym":"pancakes-owsiane-z-twarogiem-i-syropem-klonowym","Frittata z ziemniakami i papryką":"frittata-z-ziemniakami-i-papryka","Owsianka czekoladowa z odżywką i bananem":"owsianka-czekoladowa-z-odzywka-i-bananem","Skyr z bananem i orzechami":"skyr-z-bananem-i-orzechami","Kanapka z tuńczykiem i jabłko":"kanapka-z-tunczykiem-i-jablko","Kefir z płatkami owsianymi":"kefir-z-platkami-owsianymi","Serek wiejski z chlebem i pomidorem":"serek-wiejski-z-chlebem-i-pomidorem","Skyr, jabłko z masłem orzechowym":"skyr-jablko-z-maslem-orzechowym","Mini tortilla z hummusem i jajkami":"mini-tortilla-z-hummusem-i-jajkami","Skyr z owocami i płatkami":"skyr-z-owocami-i-platkami","Sałatka z bulgurem, ciecierzycą i fetą":"salatka-z-bulgurem-ciecierzyca-i-feta","Hummus z warzywami i pitą, jajko":"hummus-z-warzywami-i-pita-jajko","Koktajl truskawkowy z owsem i skyrem":"koktajl-truskawkowy-z-owsem-i-skyrem","Kanapka z pastą jajeczną i rzodkiewką":"kanapka-z-pasta-jajeczna-i-rzodkiewka","Sushi bowl na zimno z tuńczykiem":"sushi-bowl-na-zimno-z-tunczykiem","Serek wiejski z pestkami, pomidorkami i bazylią, wafle":"serek-wiejski-z-pestkami-pomidorkami-i-bazylia-w","Jogurt grecki z miodem, orzechami i figami":"jogurt-grecki-z-miodem-orzechami-i-figami","Tortilla z pastą z łososia i ogórkiem":"tortilla-z-pasta-z-lososia-i-ogorkiem","Domowy baton proteinowy (daktyle, owies, odżywka)":"domowy-baton-proteinowy-daktyle-owies-odzywka","Sałatka Cezar light z kurczakiem":"salatka-cezar-light-z-kurczakiem","Butter chicken light z ryżem basmati i groszkiem":"butter-chicken-light-z-ryzem-basmati-i-groszkiem","Łosoś w glazurze miodowo-musztardowej z batatami":"losos-w-glazurze-miodowo-musztardowej-z-batatami","Gnocchi z kurczakiem, szpinakiem i suszonym pomidorem":"gnocchi-z-kurczakiem-szpinakiem-i-suszonym-pomid","Chili sin carne z indykiem i pieczonym ziemniakiem":"chili-sin-carne-z-indykiem-i-pieczonym-ziemniaki","Krewetki czosnkowe z makaronem i cukinią":"krewetki-czosnkowe-z-makaronem-i-cukinia","Wołowina stir-fry po chińsku z makaronem ryżowym":"wolowina-stir-fry-po-chinsku-z-makaronem-ryzowym","Tortille z kurczakiem fajita i salsą":"tortille-z-kurczakiem-fajita-i-salsa","Dorsz po grecku z puree ziemniaczanym":"dorsz-po-grecku-z-puree-ziemniaczanym","Polędwiczka w sosie pieczarkowym z kaszą gryczaną":"poledwiczka-w-sosie-pieczarkowym-z-kasza-gryczan","Kurczak curry z ciecierzycą i kuskusem":"kurczak-curry-z-ciecierzyca-i-kuskusem","Kebab bowl z kaszą bulgur i sosem czosnkowym":"kebab-bowl-z-kasza-bulgur-i-sosem-czosnkowym","Zapiekanka makaronowa z wołowiną i mozzarellą":"zapiekanka-makaronowa-z-wolowina-i-mozzarella","Indyk w sosie słodko-kwaśnym z ryżem jaśminowym":"indyk-w-sosie-slodko-kwasnym-z-ryzem-jasminowym","Leczo z indykiem i kaszą jaglaną":"leczo-z-indykiem-i-kasza-jaglana","Pieczone udka z ziemniakami i marchewką z jednej blachy":"pieczone-udka-z-ziemniakami-i-marchewka-z-jednej","Poke bowl z łososiem teriyaki, groszkiem i ogórkiem":"poke-bowl-z-lososiem-teriyaki-groszkiem-i-ogorki","Wołowina z soczewicą po indyjsku (keema) z tortillą":"wolowina-z-soczewica-po-indyjsku-keema-z-tortill","Makaron z kurczakiem w sosie pesto i pomidorkami":"makaron-z-kurczakiem-w-sosie-pesto-i-pomidorkami","Szakszuka z fetą i fasolą + pieczywo/tortilla":"szakszuka-z-feta-i-fasola-pieczywo-tortilla","Kotlet z kurczaka w panko z pieczonymi frytkami i colesławem":"kotlet-z-kurczaka-w-panko-z-pieczonymi-frytkami-","Kurczak w ziołach z bulgurem, grillowanymi warzywami i fetą":"kurczak-w-ziolach-z-bulgurem-grillowanymi-warzyw","Kurczak, ryż, brokuł":"kurczak-ryz-brokul","Spaghetti z wołowiną w sosie pomidorowym":"spaghetti-z-wolowina-w-sosie-pomidorowym","Łosoś z ziemniakami i warzywami":"losos-z-ziemniakami-i-warzywami","Indyk z kaszą gryczaną i warzywami":"indyk-z-kasza-gryczana-i-warzywami","Chili con carne z ryżem":"chili-con-carne-z-ryzem","Dorsz z ryżem i warzywami":"dorsz-z-ryzem-i-warzywami","Makaron z kurczakiem, warzywami i serem":"makaron-z-kurczakiem-warzywami-i-serem","Lasagne z indykiem i szpinakiem":"lasagne-z-indykiem-i-szpinakiem","Kurczak tikka masala z naan":"kurczak-tikka-masala-z-naan","Gołąbki w sosie pomidorowym z ziemniakami":"golabki-w-sosie-pomidorowym-z-ziemniakami","Pad thai z kurczakiem i orzeszkami":"pad-thai-z-kurczakiem-i-orzeszkami","Ramen z wieprzowiną, jajkiem i pak choi":"ramen-z-wieprzowina-jajkiem-i-pak-choi","Schab pieczony z kopytkami i buraczkami":"schab-pieczony-z-kopytkami-i-buraczkami","Pieczony łosoś z kaszą pęczak, pesto i fasolką":"pieczony-losos-z-kasza-peczak-pesto-i-fasolka","Kanapka z masłem orzechowym i bananem":"kanapka-z-maslem-orzechowym-i-bananem","Kefir, banan, orzechy":"kefir-banan-orzechy","Skyr z miodem i płatkami":"skyr-z-miodem-i-platkami","Kanapki z szynką i jabłko":"kanapki-z-szynka-i-jablko","Serek wiejski z owocami i orzechami":"serek-wiejski-z-owocami-i-orzechami","Koktajl: mleko, banan, płatki, masło orzechowe":"koktajl-mleko-banan-platki-maslo-orzechowe","Twaróg z miodem i jabłkiem":"twarog-z-miodem-i-jablkiem","Jabłko pieczone z twarogiem i cynamonem":"jablko-pieczone-z-twarogiem-i-cynamonem","Koktajl „po treningu”: banan, kakao, mleko, odżywka":"koktajl-po-treningu-banan-kakao-mleko-odzywka","Edamame z solą morską i kefir":"edamame-z-sola-morska-i-kefir","Tost z masłem orzechowym i malinami":"tost-z-maslem-orzechowym-i-malinami","Serniczek na zimno ze skyru w słoiku":"serniczek-na-zimno-ze-skyru-w-sloiku","Chipsy z pieczonej ciecierzycy i kefir":"chipsy-z-pieczonej-ciecierzycy-i-kefir","Mus z mango i jogurtu greckiego z granolą":"mus-z-mango-i-jogurtu-greckiego-z-granola","Kanapki z hummusem i jajkiem":"kanapki-z-hummusem-i-jajkiem","Smoothie bowl z jagodami":"smoothie-bowl-z-jagodami","Orzechy, suszone morele i ser":"orzechy-suszone-morele-i-ser","Omlet z serem i warzywami, chleb":"omlet-z-serem-i-warzywami-chleb","Sałatka z tuńczykiem i ryżem":"salatka-z-tunczykiem-i-ryzem","Wrap z kurczakiem, papryką i hummusem":"wrap-z-kurczakiem-papryka-i-hummusem","Twaróg z pomidorem, chleb":"twarog-z-pomidorem-chleb","Indyk z kaszą i warzywami":"indyk-z-kasza-i-warzywami","Kanapki z łososiem i serkiem":"kanapki-z-lososiem-i-serkiem","Jajka sadzone z ziemniakami i ogórkiem":"jajka-sadzone-z-ziemniakami-i-ogorkiem","Tortilla pizza z kurczakiem i mozzarellą":"tortilla-pizza-z-kurczakiem-i-mozzarella","Sałatka grecka z grillowanym kurczakiem i pitą":"salatka-grecka-z-grillowanym-kurczakiem-i-pita","Zupa krem z pomidorów z ciecierzycą i grzankami":"zupa-krem-z-pomidorow-z-ciecierzyca-i-grzankami","Omlet hiszpański z ziemniakami":"omlet-hiszpanski-z-ziemniakami","Tacos z dorszem i kapustą w sosie limonkowym":"tacos-z-dorszem-i-kapusta-w-sosie-limonkowym","Kanapki z pieczoną wołowiną i chrzanem":"kanapki-z-pieczona-wolowina-i-chrzanem","Ryba po grecku z pieczywem":"ryba-po-grecku-z-pieczywem","Twarożek z rzodkiewką i szczypiorkiem, chleb żytni, jajko":"twarozek-z-rzodkiewka-i-szczypiorkiem-chleb-zytn","Sałatka z kaszą gryczaną, łososiem i fasolką":"salatka-z-kasza-gryczana-lososiem-i-fasolka","Zapiekanka z cukinii z indykiem i serem":"zapiekanka-z-cukinii-z-indykiem-i-serem","Quesadilla z fasolą, kurczakiem i salsą":"quesadilla-z-fasola-kurczakiem-i-salsa","Krem z dyni z pestkami i kanapką z serem":"krem-z-dyni-z-pestkami-i-kanapka-z-serem","Placki z cukinii z jogurtem czosnkowym i jajkiem":"placki-z-cukinii-z-jogurtem-czosnkowym-i-jajkiem","Bruschetta z pomidorami, mozzarellą i szynką parmeńską":"bruschetta-z-pomidorami-mozzarella-i-szynka-parm","Sałatka nicejska z tuńczykiem i ziemniakami":"salatka-nicejska-z-tunczykiem-i-ziemniakami","Kurczak satay z sałatką z ogórka i ryżem":"kurczak-satay-z-salatka-z-ogorka-i-ryzem","Wrap z jajecznicą, awokado i salsą":"wrap-z-jajecznica-awokado-i-salsa","Owsianka ze skyrem i owocami jagodowymi":"owsianka-ze-skyrem-i-owocami-jagodowymi","Serek wiejski z pomidorem i ogórkiem":"serek-wiejski-z-pomidorem-i-ogorkiem","Skyr z owocami jagodowymi":"skyr-z-owocami-jagodowymi","Jajka na twardo z papryką":"jajka-na-twardo-z-papryka","Kefir z owocami jagodowymi":"kefir-z-owocami-jagodowymi","Twarożek z ogórkiem i papryką":"twarozek-z-ogorkiem-i-papryka","Sałatka z tuńczykiem i warzywami":"salatka-z-tunczykiem-i-warzywami","Jabłko i skyr naturalny":"jablko-i-skyr-naturalny","Kanapka z serkiem, miodem i bananem":"kanapka-z-serkiem-miodem-i-bananem","Ryż na mleku z owocami":"ryz-na-mleku-z-owocami","Makaron z tuńczykiem w sosie pomidorowym":"makaron-z-tunczykiem-w-sosie-pomidorowym","Jajecznica ze szczypiorkiem, chleb i pomidor":"jajecznica-ze-szczypiorkiem-chleb-i-pomidor","Kefir z bananem i orzechami":"kefir-z-bananem-i-orzechami","Dorsz pieczony z ryżem i papryką":"dorsz-pieczony-z-ryzem-i-papryka","Twarożek z borówkami i miodem":"twarozek-z-borowkami-i-miodem","Sałatka z tuńczykiem, fasolą i chlebem":"salatka-z-tunczykiem-fasola-i-chlebem","Koktajl owsiany z bananem i masłem orzechowym":"koktajl-owsiany-z-bananem-i-maslem-orzechowym","Kanapki z indykiem, serem i pomidorem":"kanapki-z-indykiem-serem-i-pomidorem","Twarożek z miodem, orzechami i jabłkiem":"twarozek-z-miodem-orzechami-i-jablkiem"};
const D = (name, items, time, steps) => Object.assign({ name, items, time, steps }, FOOD_IMG[name] ? { img: "img/food/" + FOOD_IMG[name] + ".webp" } : {});
const B = [
  D("Owsianka z bananem i masłem orzechowym", [["owies", 90], ["mleko", 300], ["banan", 120], ["maslo_orz", 20]], 10,
    ["Zagotuj mleko w garnku.", "Wsyp płatki i gotuj 3–4 min na małym ogniu, mieszając.", "Przełóż do miski i dodaj pokrojonego banana.", "Na wierzch nałóż masło orzechowe."]),
  D("Jajecznica z chlebem i pomidorem", [["jajko", 220], ["chleb", 120], ["pomidor", 150]], 10,
    ["Rozbij jajka do miski i roztrzep ze szczyptą soli.", "Smaż na patelni z powłoką na małym ogniu 3–4 min, mieszając, aż się zetną.", "Pokrój pomidora w plastry, dopraw pieprzem.", "Podawaj z chlebem."]),
  D("Twarożek z ogórkiem, chleb, orzechy", [["twarog", 200], ["chleb", 120], ["ogorek", 150], ["orzechy", 15]], 7,
    ["Rozgnieć twaróg widelcem z 2–3 łyżkami wody lub mleka.", "Pokrój ogórka w drobną kostkę i wymieszaj z twarogiem; dopraw solą, pieprzem i szczypiorkiem.", "Posyp posiekanymi orzechami.", "Podawaj z chlebem."]),
  D("Omlet owsiany z bananem", [["jajko", 165], ["owies", 60], ["banan", 100], ["mleko", 100]], 12,
    ["Wymieszaj jajka, płatki i mleko; odstaw na 3 min, by płatki zmiękły.", "Wylej masę na rozgrzaną patelnię z powłoką.", "Smaż pod przykryciem 3–4 min, przewróć i smaż jeszcze 1–2 min.", "Podawaj z pokrojonym bananem."]),
  D("Kanapki z szynką, serem i papryką", [["chleb", 150], ["szynka", 100], ["ser", 40], ["papryka", 100]], 5,
    ["Pokrój chleb w kromki.", "Ułóż na nich szynkę i ser.", "Dodaj paprykę pokrojoną w paski."]),
  D("Skyr z płatkami, owocami i orzechami", [["skyr", 300], ["owies", 60], ["borowki", 150], ["orzechy", 20]], 5,
    ["Rozmroź owoce (wieczorem w lodówce albo 1 min w mikrofalówce).", "Przełóż skyr do miski i wymieszaj z płatkami.", "Na wierzch wyłóż owoce i posiekane orzechy."]),
  D("Tortilla z jajkami, serem i awokado", [["tortilla", 80], ["jajko", 165], ["ser", 30], ["pomidor", 100], ["awokado", 50]], 12,
    ["Usmaż jajecznicę na małym ogniu.", "Podgrzej tortillę na suchej patelni po 30 s z każdej strony.", "Rozgnieć awokado widelcem i posmaruj tortillę.", "Dodaj jajecznicę, starty ser i pokrojonego pomidora, zwiń."]),
];
const S1 = [
  D("Skyr z bananem i orzechami", [["skyr", 200], ["banan", 120], ["orzechy", 15]], 3,
    ["Przełóż skyr do miski.", "Dodaj pokrojonego banana.", "Posyp posiekanymi orzechami."]),
  D("Kanapka z tuńczykiem i jabłko", [["chleb", 80], ["tunczyk", 80], ["ogorek", 80], ["jablko", 150]], 5,
    ["Odsącz tuńczyka i rozgnieć go widelcem z pieprzem i kroplą soku z cytryny.", "Nałóż na chleb i dodaj plastry ogórka.", "Jabłko zjedz jako dodatek."]),
  D("Kefir z płatkami owsianymi", [["kefir", 400], ["owies", 50]], 3,
    ["Wsyp płatki do kubka lub słoika.", "Zalej kefirem i wymieszaj.", "Odstaw na 5–10 min (albo na noc do lodówki), aż płatki zmiękną."]),
  D("Serek wiejski z chlebem i pomidorem", [["serek", 200], ["chleb", 80], ["pomidor", 100]], 4,
    ["Przełóż serek do miseczki, dopraw pieprzem i szczypiorkiem.", "Pokrój pomidora.", "Podawaj z chlebem."]),
  D("Skyr, jabłko z masłem orzechowym", [["skyr", 150], ["jablko", 180], ["maslo_orz", 30]], 4,
    ["Pokrój jabłko w ósemki.", "Maczaj kawałki jabłka w maśle orzechowym.", "Skyr zjedz obok, np. z odrobiną cynamonu."]),
  D("Mini tortilla z hummusem i jajkami", [["tortilla", 60], ["hummus", 40], ["jajko", 110], ["papryka", 100]], 15,
    ["Ugotuj jajka na twardo (9–10 min), przelej zimną wodą i obierz.", "Posmaruj tortillę hummusem.", "Dodaj pokrojone jajka i paprykę, zwiń."]),
  D("Skyr z owocami i płatkami", [["skyr", 250], ["borowki", 150], ["owies", 30]], 4,
    ["Rozmroź owoce.", "Wymieszaj skyr z płatkami.", "Dodaj owoce."]),
];
const L = [
  D("Kurczak, ryż, brokuł", [["kurczak", 200], ["ryz", 100], ["brokul", 250], ["oliwa", 10]], 25,
    ["Ugotuj ryż według opakowania (ok. 15 min).", "Pokrój kurczaka w kostkę i dopraw solą, pieprzem i słodką papryką.", "Smaż na oliwie 6–8 min, aż mięso będzie białe w środku.", "Brokuł ugotuj na parze lub w wodzie 5–6 min.", "Podawaj razem."]),
  D("Spaghetti z wołowiną w sosie pomidorowym", [["makaron", 110], ["wolowina", 150], ["passata", 200], ["oliwa", 10]], 25,
    ["Ugotuj makaron al dente.", "Na oliwie podsmaż wołowinę 5–6 min, rozbijając grudki.", "Wlej passatę, dopraw solą, pieprzem, oregano i czosnkiem; duś 10 min.", "Wymieszaj sos z makaronem."]),
  D("Łosoś z ziemniakami i warzywami", [["losos", 150], ["ziemniak", 350], ["brokul", 200], ["oliwa", 5]], 30,
    ["Obierz ziemniaki i ugotuj w osolonej wodzie (ok. 20 min).", "Łososia dopraw solą, pieprzem i cytryną; piecz 12–15 min w 200°C.", "Warzywa ugotuj na parze 5–6 min i skrop oliwą.", "Podawaj razem."]),
  D("Indyk z kaszą gryczaną i warzywami", [["indyk", 200], ["kasza", 100], ["brokul", 250], ["oliwa", 10]], 25,
    ["Ugotuj kaszę (1 część kaszy na 2 części wody, ok. 15 min).", "Pokrój indyka w paski, dopraw i usmaż na oliwie 6–7 min.", "Dodaj warzywa i podsmaż razem 4–5 min.", "Podawaj z kaszą."]),
  D("Chili con carne z ryżem", [["wolowina", 150], ["fasola", 150], ["ryz", 90], ["papryka", 150], ["passata", 100]], 30,
    ["Ugotuj ryż.", "Podsmaż wołowinę na patelni 5 min.", "Dodaj pokrojoną paprykę i smaż 3 min.", "Wlej passatę, dodaj odsączoną fasolę, dopraw kuminem, papryką, chili i solą; duś 10–15 min.", "Podawaj z ryżem."]),
  D("Dorsz z ryżem i warzywami", [["dorsz", 250], ["ryz", 100], ["brokul", 250], ["oliwa", 15]], 25,
    ["Ugotuj ryż.", "Rybę dopraw solą, pieprzem i koperkiem; usmaż na części oliwy po 3–4 min z każdej strony.", "Warzywa ugotuj na parze i polej resztą oliwy.", "Podawaj razem."]),
  D("Makaron z kurczakiem, warzywami i serem", [["kurczak", 200], ["makaron", 100], ["brokul", 200], ["ser", 20], ["oliwa", 10]], 25,
    ["Ugotuj makaron.", "Pokrój kurczaka i usmaż na oliwie 6–8 min.", "Dodaj warzywa i smaż jeszcze 4–5 min.", "Wymieszaj z makaronem i posyp startym serem."]),
];
// v1.4.0: 26 nowych obiadów (sosy, marynaty, różne węglowodany) — dopisane na początek puli Obiad
Object.assign(ING, {
  jogurt: { n: "Jogurt grecki 2% / skyr do sosów", k: 75, p: 9, f: 2, c: 4, cat: "nab", g: "V" },
  pieczarki: { n: "Pieczarki", k: 22, p: 3, f: 0.3, c: 3.3, cat: "war", g: "V" },
  cebula: { n: "Cebula", k: 40, p: 1.1, f: 0.1, c: 9, cat: "war", g: "V" },
  bulgur: { n: "Kasza bulgur (sucha)", k: 345, p: 12, f: 1.5, c: 69, cat: "zb", g: "C" },
  jaglana: { n: "Kasza jaglana (sucha)", k: 360, p: 11, f: 3, c: 70, cat: "zb", g: "C" },
  kuskus: { n: "Kuskus pełnoziarnisty (suchy)", k: 355, p: 12, f: 1.8, c: 72, cat: "zb", g: "C" },
  udon: { n: "Makaron udon / ryżowy (suchy)", k: 350, p: 8, f: 1, c: 77, cat: "zb", g: "C" },
  batat: { n: "Bataty", k: 86, p: 1.6, f: 0.1, c: 20, cat: "war", g: "C" },
  gnocchi: { n: "Gnocchi ziemniaczane", k: 150, p: 3.5, f: 0.5, c: 32, cat: "zb", g: "C" },
  ciecierzyca: { n: "Ciecierzyca (puszka, odsączona)", k: 120, p: 7, f: 2.5, c: 17, cat: "inne", g: "C" },
  soczewica: { n: "Soczewica czerwona (sucha)", k: 340, p: 24, f: 1.5, c: 55, cat: "inne", g: "C" },
  kokos: { n: "Mleczko kokosowe light", k: 75, p: 0.7, f: 7, c: 1.5, cat: "prz", g: "F" },
  sojowy: { n: "Sos sojowy (mniej soli)", k: 60, p: 8, f: 0, c: 6, cat: "prz", g: "V" },
  feta: { n: "Ser feta light", k: 180, p: 17, f: 12, c: 1, cat: "nab", g: "F" },
  mozz: { n: "Mozzarella light", k: 165, p: 19, f: 9, c: 1.5, cat: "nab", g: "F" },
  parmezan: { n: "Parmezan", k: 400, p: 33, f: 28, c: 0, cat: "nab", g: "F" },
  kukurydza: { n: "Kukurydza (puszka)", k: 80, p: 2.5, f: 1.2, c: 15, cat: "inne", g: "C" },
  cukinia: { n: "Cukinia", k: 17, p: 1.2, f: 0.3, c: 3, cat: "war", g: "V" },
  szpinak: { n: "Szpinak (świeży/mrożony)", k: 23, p: 2.9, f: 0.4, c: 3.6, cat: "war", g: "V" },
  udko: { n: "Udko z kurczaka bez skóry", k: 125, p: 20, f: 5, c: 0, cat: "mie", g: "P" },
  poledwiczka: { n: "Polędwiczka wieprzowa", k: 120, p: 21, f: 4, c: 0, cat: "mie", g: "P" },
  krewetki: { n: "Krewetki (mrożone)", k: 85, p: 18, f: 1, c: 0.5, cat: "mie", g: "P" },
  platki: { n: "Płatki kukurydziane bez cukru / panko", k: 380, p: 7, f: 1, c: 84, cat: "zb", g: "C" },
  groszek: { n: "Groszek (mrożony)", k: 80, p: 5, f: 0.4, c: 13, cat: "war", g: "V" },
  marchew: { n: "Marchew", k: 35, p: 0.9, f: 0.2, c: 8, cat: "war", g: "V" },
  pesto: { n: "Pesto bazyliowe", k: 450, p: 5, f: 45, c: 6, cat: "prz", g: "F" },
  ananas: { n: "Ananas (puszka, bez syropu)", k: 55, p: 0.4, f: 0.1, c: 13, cat: "ow", g: "C" },
  pomidory_puszka: { n: "Pomidory krojone (puszka)", k: 22, p: 1, f: 0.2, c: 4, cat: "inne", g: "V" },
  kapusta: { n: "Kapusta biała / pekińska", k: 25, p: 1.3, f: 0.1, c: 5, cat: "war", g: "V" },
});
const L_NEW = [
  Object.assign(D("Kurczak gyros z pieczonymi ziemniakami i tzatziki", [["kurczak", 200], ["ziemniak", 350], ["jogurt", 120], ["ogorek", 100], ["pomidor", 100], ["cebula", 40], ["oliwa", 12]], 35,
    ["Kurczaka pokrój w paski i wymieszaj z oliwą (połowa) i przyprawami gyros; odstaw na 10 min (albo na noc).", "Ziemniaki pokrój w łódeczki, wymieszaj z resztą oliwy, solą, papryką i rozmarynem; piecz 30 min w 220°C.", "Tzatziki: zetrzyj ogórek, odciśnij, wymieszaj z jogurtem, czosnkiem, koperkiem i solą.", "Kurczaka usmaż na mocno rozgrzanej patelni 6–7 min, aż się przypiecze.", "Podawaj z ziemniakami, tzatziki, pomidorem i cebulą."]), {"spice": "marynata gyros: papryka słodka i wędzona, czosnek, oregano, kmin rzymski, kurkuma, sok z cytryny", "carb": "ziemniaki", "nowe": true, "img": "img/food/gyros.webp"}),
  Object.assign(D("Kurczak teriyaki z makaronem udon i warzywami", [["kurczak", 200], ["udon", 90], ["brokul", 150], ["papryka", 100], ["marchew", 60], ["sojowy", 30], ["miod", 15], ["oliwa", 8]], 25,
    ["Ugotuj makaron według opakowania i przelej zimną wodą.", "Wymieszaj sos sojowy, miód, czosnek, imbir i 1 łyżeczkę skrobi z 50 ml wody.", "Kurczaka w kostce smaż na oliwie 5–6 min na dużym ogniu.", "Dodaj warzywa w paskach i smaż 3–4 min, by zostały chrupiące.", "Wlej sos, dodaj makaron i mieszaj 1 min, aż sos się zagęści i oblepi wszystko. Posyp sezamem i dymką."]), {"spice": "sos teriyaki: sos sojowy, miód, czosnek, starty imbir, łyżeczka skrobi; sezam i dymka", "carb": "makaron udon", "nowe": true, "img": "img/food/teriyaki.webp"}),
  Object.assign(D("Burrito bowl z wołowiną chipotle", [["wolowina", 150], ["fasola", 100], ["kukurydza", 60], ["tortilla", 60], ["pomidor", 120], ["cebula", 30], ["awokado", 50], ["jogurt", 50]], 25,
    ["Wołowinę podsmaż 5 min, rozbijając grudki; dopraw kuminem, wędzoną papryką, chili i czosnkiem.", "Dodaj fasolę, kukurydzę i 3 łyżki wody, duś 3 min.", "Pico de gallo: pomidor i cebulę pokrój drobno, dopraw limonką, solą i kolendrą.", "Tortillę pokrój w trójkąty i podpiecz na suchej patelni lub w piekarniku 5 min (chrupiące chipsy).", "Ułóż w misce mięso, pico, awokado, łyżkę jogurtu zamiast śmietany i chipsy z tortilli."]), {"spice": "kumin, wędzona papryka, chipotle lub chili, czosnek, oregano, limonka, kolendra", "carb": "tortilla + fasola", "nowe": true, "img": "img/food/burrito.webp"}),
  Object.assign(D("Pulpety z indyka w sosie pomidorowym z bulgurem", [["indyk", 200], ["jajko", 30], ["bulgur", 80], ["pomidory_puszka", 250], ["cebula", 50], ["parmezan", 10], ["oliwa", 8]], 35,
    ["Indyka zmiel (albo kup mielonego), wymieszaj z jajkiem, czosnkiem, solą, pieprzem i oregano; uformuj 8–10 kulek.", "Obsmaż pulpety na oliwie z każdej strony 3–4 min.", "Dodaj posiekaną cebulę, a po 2 min pomidory z puszki, bazylię i szczyptę cukru; duś pod przykryciem 12 min.", "Bulgur zalej podwójną ilością osolonego wrzątku i gotuj 10 min.", "Podawaj z sosem i posyp parmezanem."]), {"spice": "czosnek, bazylia, oregano, szczypta cukru do sosu, pieprz, płatki chili", "carb": "bulgur", "nowe": true, "img": "img/food/pulpety.webp"}),
  Object.assign(D("Kurczak po węgiersku (paprykarz) z penne i pieczarkami", [["kurczak", 200], ["makaron", 90], ["pieczarki", 150], ["cebula", 60], ["papryka", 100], ["jogurt", 80], ["oliwa", 10]], 30,
    ["Ugotuj makaron al dente.", "Kurczaka w kostce obsmaż na oliwie 5 min, zdejmij.", "Na tej samej patelni podsmaż cebulę, pieczarki i paprykę 5 min; wsyp 2 łyżeczki papryki słodkiej.", "Wlej 100 ml wody, oddaj kurczaka i duś 5 min.", "Zdejmij z ognia, wmieszaj jogurt (nie gotuj, żeby się nie zważył) i wymieszaj z makaronem."]), {"spice": "dużo słodkiej papryki + szczypta ostrej, czosnek, majeranek, natka pietruszki", "carb": "makaron", "nowe": true, "img": "img/food/paprykarz.webp"}),
  Object.assign(D("Butter chicken light z ryżem basmati i groszkiem", [["kurczak", 200], ["ryz", 80], ["pomidory_puszka", 200], ["jogurt", 100], ["kokos", 60], ["cebula", 50], ["groszek", 80], ["oliwa", 8]], 35,
    ["Kurczaka zamarynuj w połowie jogurtu z garam masalą, kurkumą i solą (min. 15 min).", "Ugotuj ryż z groszkiem.", "Na oliwie podsmaż cebulę, czosnek i imbir 3 min, dodaj przyprawy i smaż 30 s.", "Dodaj kurczaka, smaż 4 min, wlej pomidory i mleczko kokosowe; duś 10 min.", "Na koniec wmieszaj resztę jogurtu. Ryż jest tu kąpany w sosie — nic suchego."]), {"spice": "garam masala, kurkuma, kumin, imbir, czosnek, chili, kolendra", "carb": "ryż w sosie", "nowe": true}),
  Object.assign(D("Łosoś w glazurze miodowo-musztardowej z batatami", [["losos", 150], ["batat", 300], ["brokul", 200], ["miod", 10], ["oliwa", 5]], 30,
    ["Bataty pokrój w kostkę, wymieszaj z oliwą, solą i papryką; piecz 25 min w 210°C.", "Wymieszaj miód, 1 łyżkę musztardy, czosnek i sok z cytryny.", "Łososia posmaruj glazurą i dołóż na blachę na ostatnie 12 min.", "Brokuł lub fasolkę szparagową ugotuj na parze 5 min.", "Polej wszystko sokiem z blachy."]), {"spice": "musztarda francuska z ziarnami, miód, czosnek, cytryna, tymianek", "carb": "bataty", "nowe": true}),
  Object.assign(D("Gnocchi z kurczakiem, szpinakiem i suszonym pomidorem", [["kurczak", 180], ["gnocchi", 250], ["szpinak", 100], ["pomidor", 80], ["mozz", 40], ["oliwa", 10]], 20,
    ["Gnocchi wrzuć do wrzątku, wyjmij gdy wypłyną (2 min) i podsmaż na połowie oliwy na złoto.", "Kurczaka w kostce smaż na reszcie oliwy 6 min z czosnkiem.", "Dodaj pomidory i szpinak, smaż, aż szpinak zwiędnie.", "Połącz z gnocchi, dodaj porwaną mozzarellę i przykryj na 1 min, by się roztopiła."]), {"spice": "czosnek, bazylia, płatki chili, pieprz; opcjonalnie 2–3 suszone pomidory", "carb": "gnocchi", "nowe": true}),
  Object.assign(D("Chili sin carne z indykiem i pieczonym ziemniakiem", [["indyk", 180], ["fasola", 120], ["kukurydza", 50], ["pomidory_puszka", 200], ["papryka", 100], ["ziemniak", 300], ["jogurt", 50], ["oliwa", 8]], 40,
    ["Ziemniaki przekrój na pół, natnij, piecz 35 min w 210°C.", "Indyka (mielony) podsmaż na oliwie 5 min z cebulą i przyprawami.", "Dodaj paprykę, fasolę, kukurydzę, pomidory i kakao; duś 15 min.", "Podawaj chili na ziemniaku z łyżką jogurtu."]), {"spice": "kumin, wędzona papryka, chili, kakao (1 łyżeczka), czosnek, oregano", "carb": "ziemniaki", "nowe": true}),
  Object.assign(D("Krewetki czosnkowe z makaronem i cukinią", [["krewetki", 200], ["makaron", 90], ["cukinia", 200], ["pomidor", 100], ["parmezan", 10], ["oliwa", 12]], 20,
    ["Ugotuj makaron, zachowaj pół szklanki wody z gotowania.", "Na oliwie zeszklij czosnek z chili 1 min.", "Dodaj krewetki, smaż 2 min z każdej strony; dodaj cukinię w półplasterkach i pomidory, smaż 3 min.", "Dodaj makaron, odrobinę wody z gotowania, cytrynę i natkę; posyp parmezanem."]), {"spice": "dużo czosnku, płatki chili, natka, skórka i sok z cytryny", "carb": "makaron", "nowe": true}),
  Object.assign(D("Wołowina stir-fry po chińsku z makaronem ryżowym", [["wolowina", 150], ["udon", 80], ["papryka", 120], ["kapusta", 150], ["marchew", 60], ["sojowy", 25], ["oliwa", 8]], 20,
    ["Makaron ryżowy zalej wrzątkiem na 5–8 min, odcedź.", "Wołowinę (mieloną lub w paskach) smaż na dużym ogniu 4 min.", "Dodaj warzywa w paskach, smaż 3 min.", "Wlej sos sojowy z imbirem, czosnkiem, srirachą i octem; wymieszaj z makaronem."]), {"spice": "sos sojowy, imbir, czosnek, sriracha, ocet ryżowy, sezam", "carb": "makaron ryżowy", "nowe": true}),
  Object.assign(D("Tortille z kurczakiem fajita i salsą", [["kurczak", 180], ["tortilla", 120], ["papryka", 150], ["cebula", 60], ["pomidor", 100], ["jogurt", 60], ["ser", 20], ["oliwa", 8]], 20,
    ["Kurczaka i paprykę z cebulą pokrój w paski, wymieszaj z oliwą i przyprawami.", "Smaż na bardzo gorącej patelni 7–8 min, by się przypiekło.", "Salsa: pomidor drobno, limonka, sól, kolendra.", "Podgrzej tortille, nakładaj farsz, salsę, jogurt i ser; zwiń."]), {"spice": "przyprawa fajita: kumin, papryka wędzona, chili, czosnek, oregano, limonka", "carb": "tortilla", "nowe": true}),
  Object.assign(D("Dorsz po grecku z puree ziemniaczanym", [["dorsz", 250], ["ziemniak", 350], ["marchew", 120], ["cebula", 60], ["passata", 120], ["oliwa", 12]], 35,
    ["Ziemniaki ugotuj i ubij z odrobiną mleka/wody z gotowania, czosnkiem i koperkiem.", "Marchew zetrzyj, cebulę pokrój; duś na połowie oliwy 8 min, dodaj passatę i przyprawy, duś 5 min.", "Dorsza dopraw i usmaż na reszcie oliwy 3 min z każdej strony.", "Polej rybę warzywnym sosem."]), {"spice": "ziele angielskie, liść laurowy, papryka słodka, pieprz; puree z czosnkiem i koperkiem", "carb": "ziemniaki", "nowe": true}),
  Object.assign(D("Polędwiczka w sosie pieczarkowym z kaszą gryczaną", [["poledwiczka", 200], ["kasza", 80], ["pieczarki", 200], ["cebula", 50], ["jogurt", 80], ["ogorek", 100], ["oliwa", 10]], 30,
    ["Ugotuj kaszę (1:2, 15 min) — z sosem przestaje być sucha.", "Polędwiczkę pokrój w medaliony, obsmaż 3 min z każdej strony, zdejmij.", "Podsmaż cebulę i pieczarki 6 min, wlej 100 ml wody, dodaj majeranek, oddaj mięso, duś 5 min.", "Poza ogniem wmieszaj jogurt. Podawaj z kaszą i mizerią."]), {"spice": "majeranek, czosnek, pieprz, natka; do kaszy łyżka masła lub oliwy i sól", "carb": "kasza gryczana", "nowe": true}),
  Object.assign(D("Kurczak curry z ciecierzycą i kuskusem", [["kurczak", 160], ["ciecierzyca", 120], ["kuskus", 70], ["kokos", 80], ["pomidory_puszka", 150], ["szpinak", 80], ["cebula", 40], ["oliwa", 6]], 25,
    ["Kuskus zalej równą ilością wrzątku z solą, przykryj na 5 min, spulchnij widelcem.", "Podsmaż cebulę z czosnkiem i imbirem, dodaj kurczaka i curry, smaż 5 min.", "Dodaj ciecierzycę, pomidory i mleczko kokosowe, duś 8 min.", "Na koniec wrzuć szpinak i skrop limonką."]), {"spice": "pasta curry lub curry w proszku, kurkuma, imbir, czosnek, limonka", "carb": "kuskus", "nowe": true}),
  Object.assign(D("Kebab bowl z kaszą bulgur i sosem czosnkowym", [["udko", 200], ["bulgur", 80], ["kapusta", 120], ["pomidor", 100], ["ogorek", 80], ["cebula", 30], ["jogurt", 80], ["oliwa", 8]], 30,
    ["Udka pokrój w paski, zamarynuj w oliwie i przyprawie kebab.", "Bulgur ugotuj (1:2, 10 min).", "Mięso smaż 8 min, aż się przypiecze.", "Sos: jogurt z czosnkiem, solą i koperkiem.", "Ułóż w misce bulgur, mięso, surówkę z kapusty i warzyw, polej sosem."]), {"spice": "przyprawa kebab: kumin, kolendra, papryka, cynamon (szczypta), czosnek; sos: jogurt, czosnek, koperek", "carb": "bulgur", "nowe": true}),
  Object.assign(D("Zapiekanka makaronowa z wołowiną i mozzarellą", [["wolowina", 140], ["makaron", 90], ["passata", 200], ["cukinia", 150], ["mozz", 50], ["oliwa", 5]], 35,
    ["Ugotuj makaron 2 min krócej niż na opakowaniu.", "Wołowinę podsmaż z czosnkiem i cukinią 6 min, wlej passatę i przyprawy, duś 5 min.", "Wymieszaj z makaronem, przełóż do naczynia, posyp mozzarellą.", "Zapiekaj 12 min w 200°C, aż ser się zarumieni."]), {"spice": "czosnek, oregano, bazylia, papryka, pieprz", "carb": "makaron", "nowe": true}),
  Object.assign(D("Indyk w sosie słodko-kwaśnym z ryżem jaśminowym", [["indyk", 200], ["ryz", 80], ["papryka", 150], ["ananas", 100], ["cebula", 50], ["sojowy", 15], ["passata", 60], ["oliwa", 8]], 25,
    ["Ugotuj ryż.", "Indyka w kostce smaż 5 min.", "Dodaj paprykę i cebulę w dużych kawałkach, smaż 3 min.", "Wlej sos: passata, sos sojowy, ocet, sok z ananasa, skrobia; dodaj ananasa i gotuj 2 min, aż zgęstnieje."]), {"spice": "ocet ryżowy lub jabłkowy, czosnek, imbir, łyżka miodu, łyżeczka skrobi", "carb": "ryż w sosie", "nowe": true}),
  Object.assign(D("Leczo z indykiem i kaszą jaglaną", [["indyk", 180], ["jaglana", 70], ["papryka", 200], ["cukinia", 150], ["cebula", 60], ["pomidory_puszka", 200], ["oliwa", 10]], 30,
    ["Kaszę jaglaną przepłucz wrzątkiem i ugotuj (1:2,5, 15 min).", "Indyka w kostce obsmaż na oliwie, dodaj cebulę.", "Dodaj paprykę i cukinię, smaż 5 min, wlej pomidory i przyprawy; duś 10 min.", "Podawaj z kaszą — leczo jest gęste i soczyste."]), {"spice": "papryka słodka i wędzona, czosnek, majeranek, chili", "carb": "kasza jaglana", "nowe": true}),
  Object.assign(D("Pieczone udka z ziemniakami i marchewką z jednej blachy", [["udko", 220], ["ziemniak", 350], ["marchew", 150], ["cebula", 50], ["jogurt", 60], ["oliwa", 10]], 45,
    ["Udka natrzyj marynatą.", "Ziemniaki i marchew pokrój, wymieszaj z oliwą, solą i ziołami.", "Wszystko ułóż na jednej blasze; piecz 40 min w 210°C.", "Podawaj z sosem jogurtowo-czosnkowym."]), {"spice": "marynata: miód, musztarda, czosnek, papryka wędzona, tymianek, rozmaryn", "carb": "ziemniaki", "nowe": true}),
  Object.assign(D("Poke bowl z łososiem teriyaki, groszkiem i ogórkiem", [["losos", 150], ["ryz", 80], ["groszek", 100], ["ogorek", 120], ["sojowy", 20], ["miod", 10]], 25,
    ["Ugotuj ryż i dopraw łyżką octu ryżowego.", "Łososia w kostce piecz 10 min w 200°C, polej teriyaki i piecz jeszcze 3 min.", "Groszek ugotuj 3 min; ogórek pokrój i skrop octem.", "Ułóż poke bowl: ryż, łosoś, groszek, ogórek, sezam."]), {"spice": "sos teriyaki (soja, miód, imbir, czosnek), ocet ryżowy do ogórka, sezam", "carb": "ryż w sosie", "nowe": true}),
  Object.assign(D("Wołowina z soczewicą po indyjsku (keema) z tortillą", [["wolowina", 130], ["soczewica", 50], ["pomidory_puszka", 200], ["groszek", 80], ["cebula", 50], ["tortilla", 60], ["jogurt", 50], ["oliwa", 6]], 30,
    ["Podsmaż cebulę, czosnek i imbir 3 min, dodaj wołowinę i przyprawy, smaż 5 min.", "Dodaj przepłukaną soczewicę, pomidory i 150 ml wody; gotuj 12 min.", "Wsyp groszek na 3 min.", "Podawaj z ciepłą tortillą (jak naan) i jogurtem."]), {"spice": "garam masala, kumin, kurkuma, imbir, czosnek, chili, kolendra", "carb": "tortilla", "nowe": true}),
  Object.assign(D("Makaron z kurczakiem w sosie pesto i pomidorkami", [["kurczak", 180], ["makaron", 90], ["pesto", 20], ["pomidor", 150], ["szpinak", 60], ["parmezan", 8]], 20,
    ["Ugotuj makaron.", "Kurczaka w kostce usmaż 6 min z czosnkiem.", "Dodaj przekrojone pomidorki i szpinak na 2 min.", "Wymieszaj z makaronem, pesto i odrobiną wody z gotowania; posyp parmezanem."]), {"spice": "czosnek, bazylia, pieprz, cytryna", "carb": "makaron", "nowe": true}),
  Object.assign(D("Szakszuka z fetą i fasolą + pieczywo/tortilla", [["jajko", 165], ["fasola", 100], ["pomidory_puszka", 250], ["papryka", 120], ["feta", 40], ["tortilla", 60], ["oliwa", 8]], 20,
    ["Podsmaż paprykę z czosnkiem i kuminem 4 min.", "Dodaj pomidory i fasolę, duś 6 min.", "Zrób dołki i wbij jajka; przykryj i gotuj 5–6 min.", "Posyp fetą i natką, maczaj tortillę w sosie. (Wariant bezmięsny.)"]), {"spice": "kumin, papryka wędzona, chili, czosnek, kolendra/natka", "carb": "tortilla", "nowe": true}),
  Object.assign(D("Kotlet z kurczaka w panko z pieczonymi frytkami i colesławem", [["kurczak", 180], ["jajko", 30], ["platki", 30], ["ziemniak", 300], ["kapusta", 120], ["marchew", 60], ["jogurt", 60], ["oliwa", 12]], 35,
    ["Ziemniaki pokrój w słupki, wymieszaj z połową oliwy i papryką; piecz 30 min w 220°C.", "Kurczaka rozbij, obtocz w jajku i zmielonych płatkach, piecz 18 min na reszcie oliwy w tym samym piekarniku.", "Colesław: kapusta i marchew starte, jogurt, musztarda, sól, pieprz.", "Podawaj razem."]), {"spice": "panierka: płatki kukurydziane lub panko, papryka, czosnek granulowany; colesław z jogurtem i musztardą", "carb": "ziemniaki", "nowe": true}),
  Object.assign(D("Kurczak w ziołach z bulgurem, grillowanymi warzywami i fetą", [["kurczak", 160], ["bulgur", 80], ["cukinia", 150], ["papryka", 120], ["feta", 40], ["oliwa", 10]], 25,
    ["Bulgur ugotuj (1:2, 10 min).", "Kurczaka i warzywa pokrój, wymieszaj z oliwą i ziołami; grilluj/smaż 8 min.", "Fetę podsmaż na suchej patelni 1 min z każdej strony.", "Wymieszaj bulgur z warzywami, cytryną i miętą, połóż kurczaka i fetę."]), {"spice": "zioła prowansalskie, czosnek, cytryna, mięta, sumak (opcjonalnie)", "carb": "bulgur", "nowe": true}),
];
L.unshift(...L_NEW);
const S2 = [
  D("Kanapka z masłem orzechowym i bananem", [["chleb", 60], ["maslo_orz", 25], ["banan", 120]], 3,
    ["Posmaruj chleb masłem orzechowym.", "Ułóż plasterki banana."]),
  D("Kefir, banan, orzechy", [["kefir", 400], ["banan", 120], ["orzechy", 15]], 3,
    ["Zmiksuj kefir z bananem na koktajl (albo pokrój banana do miski i zalej kefirem).", "Posyp posiekanymi orzechami."]),
  D("Skyr z miodem i płatkami", [["skyr", 200], ["miod", 15], ["owies", 40]], 3,
    ["Wymieszaj skyr z płatkami.", "Polej miodem."]),
  D("Kanapki z szynką i jabłko", [["chleb", 100], ["szynka", 60], ["pomidor", 100], ["jablko", 150]], 5,
    ["Ułóż szynkę i plastry pomidora na kromkach chleba.", "Jabłko zjedz jako dodatek."]),
  D("Serek wiejski z owocami i orzechami", [["serek", 200], ["borowki", 150], ["orzechy", 15]], 4,
    ["Rozmroź owoce.", "Wymieszaj serek z owocami.", "Posyp posiekanymi orzechami."]),
  D("Koktajl: mleko, banan, płatki, masło orzechowe", [["mleko", 300], ["banan", 120], ["owies", 40], ["maslo_orz", 15]], 5,
    ["Włóż wszystkie składniki do blendera.", "Miksuj 30–60 s do gładkości.", "Wypij od razu."]),
  D("Twaróg z miodem i jabłkiem", [["twarog", 150], ["miod", 15], ["jablko", 150]], 5,
    ["Rozgnieć twaróg z odrobiną wody lub mleka.", "Dodaj startego lub pokrojonego w kostkę jabłka.", "Polej miodem, opcjonalnie posyp cynamonem."]),
];
const K = [
  D("Omlet z serem i warzywami, chleb", [["jajko", 165], ["ser", 30], ["brokul", 150], ["chleb", 80]], 15,
    ["Podgrzej warzywa na patelni 3–4 min.", "Roztrzep jajka ze szczyptą soli i wylej na warzywa.", "Smaż pod przykryciem na małym ogniu 4–5 min; pod koniec posyp startym serem.", "Podawaj z chlebem."]),
  D("Sałatka z tuńczykiem i ryżem", [["tunczyk", 120], ["ryz", 70], ["ogorek", 100], ["pomidor", 100], ["oliwa", 10]], 20,
    ["Ugotuj ryż i ostudź.", "Pokrój ogórka i pomidora.", "Wymieszaj ryż, odsączonego tuńczyka i warzywa.", "Polej oliwą, dopraw solą, pieprzem i sokiem z cytryny."]),
  D("Wrap z kurczakiem, papryką i hummusem", [["tortilla", 120], ["kurczak", 150], ["papryka", 100], ["hummus", 40]], 15,
    ["Pokrój kurczaka w paski, dopraw i usmaż 6–8 min.", "Podgrzej tortille na suchej patelni.", "Posmaruj hummusem, dodaj kurczaka i paprykę w paskach, zwiń."]),
  D("Twaróg z pomidorem, chleb", [["twarog", 200], ["chleb", 120], ["pomidor", 150], ["oliwa", 5]], 5,
    ["Rozgnieć twaróg, dopraw solą, pieprzem i bazylią.", "Dodaj pokrojonego pomidora i skrop oliwą.", "Podawaj z chlebem."]),
  D("Indyk z kaszą i warzywami", [["indyk", 150], ["kasza", 70], ["brokul", 200], ["oliwa", 10]], 25,
    ["Ugotuj kaszę (ok. 15 min).", "Pokrój indyka w kostkę, dopraw i usmaż na oliwie 6–7 min.", "Dodaj warzywa i duś pod przykryciem 5 min.", "Podawaj z kaszą."]),
  D("Kanapki z łososiem i serkiem", [["losos", 100], ["chleb", 120], ["serek", 100], ["ogorek", 100]], 20,
    ["Upiecz łososia 12–15 min w 200°C (albo odłóż porcję z obiadu) i rozdrobnij widelcem.", "Posmaruj chleb serkiem wiejskim.", "Ułóż łososia i plastry ogórka, dopraw pieprzem i koperkiem."]),
  D("Jajka sadzone z ziemniakami i ogórkiem", [["jajko", 165], ["ziemniak", 300], ["ogorek", 150], ["oliwa", 5]], 25,
    ["Ugotuj ziemniaki w osolonej wodzie (ok. 20 min).", "Usmaż jajka sadzone na oliwie 3–4 min.", "Pokrój ogórka w plastry i dopraw.", "Podawaj razem."]),
];
// Zamienniki dań zależne od celu
const ALT = {
  owsSkyr: D("Owsianka ze skyrem i owocami jagodowymi", [["owies", 60], ["mleko", 200], ["skyr", 150], ["borowki", 150]], 10,
    ["Zagotuj mleko i ugotuj w nim płatki 3–4 min.", "Lekko przestudź i wmieszaj skyr.", "Dodaj rozmrożone owoce."]),
  serekWarz: D("Serek wiejski z pomidorem i ogórkiem", [["serek", 200], ["pomidor", 150], ["ogorek", 100]], 4,
    ["Pokrój pomidora i ogórka w kostkę.", "Wymieszaj z serkiem, dopraw pieprzem i szczypiorkiem."]),
  skyrOw: D("Skyr z owocami jagodowymi", [["skyr", 250], ["borowki", 150]], 3,
    ["Rozmroź owoce.", "Wymieszaj ze skyrem."]),
  jajkaPap: D("Jajka na twardo z papryką", [["jajko", 110], ["papryka", 150]], 12,
    ["Ugotuj jajka na twardo (9–10 min), przelej zimną wodą i obierz.", "Pokrój paprykę w paski.", "Dopraw jajka solą i pieprzem."]),
  kefirOw: D("Kefir z owocami jagodowymi", [["kefir", 300], ["borowki", 100]], 3,
    ["Zmiksuj kefir z owocami w blenderze.", "Wypij od razu."]),
  twarogWarz: D("Twarożek z ogórkiem i papryką", [["twarog", 150], ["ogorek", 100], ["papryka", 100]], 5,
    ["Rozgnieć twaróg z 2 łyżkami wody.", "Dodaj pokrojone warzywa, dopraw solą, pieprzem i szczypiorkiem."]),
  salTunczyk: D("Sałatka z tuńczykiem i warzywami", [["tunczyk", 80], ["pomidor", 150], ["ogorek", 100], ["oliwa", 5]], 7,
    ["Pokrój pomidora i ogórka.", "Dodaj odsączonego tuńczyka.", "Skrop oliwą i sokiem z cytryny, dopraw."]),
  jablkoSkyr: D("Jabłko i skyr naturalny", [["skyr", 200], ["jablko", 150]], 2,
    ["Pokrój jabłko.", "Zjedz ze skyrem (możesz posypać cynamonem)."]),
  kanMiod: D("Kanapka z serkiem, miodem i bananem", [["chleb", 80], ["serek", 100], ["miod", 15], ["banan", 120]], 4,
    ["Posmaruj chleb serkiem.", "Ułóż plasterki banana i polej miodem."]),
  ryzMleko: D("Ryż na mleku z owocami", [["ryz", 60], ["mleko", 300], ["borowki", 150], ["miod", 10]], 25,
    ["Zagotuj mleko, wsyp ryż i gotuj pod przykryciem na małym ogniu ok. 20 min, często mieszając.", "Dosłodź miodem.", "Podawaj z rozmrożonymi owocami."]),
  makTunczyk: D("Makaron z tuńczykiem w sosie pomidorowym", [["makaron", 90], ["tunczyk", 120], ["passata", 200], ["oliwa", 5]], 20,
    ["Ugotuj makaron.", "Podgrzej passatę z oliwą, czosnkiem i oregano 5 min.", "Dodaj odsączonego tuńczyka i wymieszaj z makaronem."]),
};
// v1.4.1: +65 nowych dań (posilki.md). Zdjęcia: 6 gotowych, reszta „Zdjęcie wkrótce”.
Object.assign(ING, {
  truskawki: { n: "Truskawki / maliny", k: 32, p: 0.7, f: 0.3, c: 7.7, cat: "ow", g: "C" },
  mango: { n: "Mango", k: 60, p: 0.8, f: 0.4, c: 15, cat: "ow", g: "C" },
  chia: { n: "Nasiona chia", k: 486, p: 17, f: 31, c: 42, cat: "tl", g: "F" },
  odzywka: { n: "Odżywka białkowa", k: 380, p: 75, f: 6, c: 8, cat: "inne", g: "P" },
  granola: { n: "Granola", k: 450, p: 10, f: 18, c: 62, cat: "zb", g: "C" },
  bajgiel: { n: "Bajgle pełnoziarniste", k: 260, p: 10, f: 1.5, c: 50, cat: "zb", g: "C", szt: 90 },
  losos_wedz: { n: "Łosoś wędzony", k: 160, p: 21, f: 8, c: 0, cat: "mie", g: "P" },
  pita: { n: "Pita pełnoziarnista", k: 275, p: 9, f: 1.2, c: 55, cat: "zb", g: "C", szt: 70 },
  wafle: { n: "Wafle ryżowe", k: 380, p: 8, f: 3, c: 80, cat: "zb", g: "C", szt: 10 },
  rzodkiewka: { n: "Rzodkiewki", k: 16, p: 0.7, f: 0.1, c: 3.4, cat: "war", g: "V" },
  salata: { n: "Sałata / rukola", k: 15, p: 1.4, f: 0.2, c: 2.9, cat: "war", g: "V" },
  figi: { n: "Figi suszone", k: 250, p: 3.3, f: 1, c: 64, cat: "ow", g: "C" },
  daktyle: { n: "Daktyle", k: 280, p: 2.5, f: 0.4, c: 75, cat: "ow", g: "C" },
  morele: { n: "Morele suszone", k: 240, p: 3.4, f: 0.5, c: 63, cat: "ow", g: "C" },
  kakao: { n: "Kakao naturalne", k: 230, p: 20, f: 12, c: 11, cat: "inne", g: "C" },
  edamame: { n: "Edamame (mrożone)", k: 120, p: 11, f: 5, c: 9, cat: "war", g: "P" },
  naan: { n: "Placki naan", k: 300, p: 9, f: 7, c: 50, cat: "zb", g: "C" },
  schab: { n: "Schab / wieprzowina chuda", k: 140, p: 21, f: 6, c: 0, cat: "mie", g: "P" },
  kopytka: { n: "Kopytka (gotowe)", k: 200, p: 4, f: 2, c: 40, cat: "zb", g: "C" },
  buraki: { n: "Buraki (gotowane)", k: 45, p: 1.6, f: 0.1, c: 10, cat: "war", g: "V" },
  peczak: { n: "Kasza pęczak (sucha)", k: 340, p: 10, f: 2, c: 70, cat: "zb", g: "C" },
  fasolka: { n: "Fasolka szparagowa (mrożona)", k: 30, p: 2, f: 0.2, c: 5, cat: "war", g: "V" },
  dynia: { n: "Dynia", k: 30, p: 1, f: 0.1, c: 7, cat: "war", g: "V" },
  parma: { n: "Szynka parmeńska", k: 250, p: 27, f: 15, c: 0, cat: "mie", g: "P" },
  pestki: { n: "Pestki dyni / słonecznika", k: 560, p: 28, f: 46, c: 10, cat: "tl", g: "F" },
  syrop: { n: "Syrop klonowy", k: 260, p: 0, f: 0, c: 67, cat: "inne", g: "C" },
  orzeszki: { n: "Orzeszki ziemne niesolone", k: 570, p: 26, f: 49, c: 10, cat: "tl", g: "F" },
  chleb_zak: { n: "Chleb na zakwasie", k: 250, p: 8, f: 1.5, c: 50, cat: "zb", g: "C" },
});
const NW = (name, items, time, steps, spice, img) => Object.assign(D(name, items, time, steps), { spice, nowe: true }, img ? { img } : {});
B.push(
  NW("Owsianka nocna ze skyrem, malinami i masłem orzechowym", [["owies", 70], ["skyr", 150], ["mleko", 150], ["truskawki", 100], ["maslo_orz", 20], ["chia", 10]], 5, ["Wieczorem wymieszaj płatki, chia, mleko i połowę skyru w słoiku.", "Wstaw na noc do lodówki.", "Rano dodaj resztę skyru, maliny i masło orzechowe."], "cynamon, szczypta soli, wanilia", "img/food/owsianka-nocna.webp"),
  NW("Szakszuka z fetą i pieczywem na zakwasie", [["jajko", 165], ["pomidory_puszka", 250], ["papryka", 100], ["cebula", 50], ["feta", 30], ["chleb_zak", 80], ["oliwa", 8]], 20, ["Na oliwie zeszklij cebulę i paprykę 4 min.", "Dodaj pomidory i przyprawy, duś 6 min.", "Zrób wgłębienia, wbij jajka, przykryj i gotuj 5–6 min.", "Posyp fetą i natką, podawaj z pieczywem."], "kumin, wędzona papryka, czosnek, chili, natka", "img/food/szakszuka.webp"),
  NW("Omlet z pieczarkami, szpinakiem i fetą, tost", [["jajko", 165], ["pieczarki", 100], ["szpinak", 50], ["feta", 30], ["chleb", 80], ["oliwa", 6]], 15, ["Pieczarki podsmaż na oliwie 4 min, dodaj szpinak.", "Wlej roztrzepane jajka, posyp fetą.", "Smaż pod przykryciem 3–4 min na małym ogniu.", "Podawaj z tostem."], "czosnek, pieprz, gałka muszkatołowa"),
  NW("Placuszki proteinowe z bananem, skyrem i borówkami", [["owies", 60], ["jajko", 110], ["banan", 120], ["skyr", 150], ["borowki", 80], ["miod", 10]], 20, ["Zmiksuj płatki, jajka i banana.", "Smaż małe placuszki na suchej patelni po 2 min z każdej strony.", "Podawaj ze skyrem, borówkami i miodem."], "cynamon, wanilia"),
  NW("Tosty francuskie z cynamonem, jogurtem i truskawkami", [["chleb", 120], ["jajko", 110], ["mleko", 80], ["jogurt", 150], ["truskawki", 150], ["miod", 10], ["oliwa", 5]], 15, ["Roztrzep jajka z mlekiem i cynamonem.", "Namocz kromki i smaż na oliwie po 2 min z każdej strony.", "Podawaj z jogurtem, truskawkami i miodem."], "cynamon, wanilia, szczypta soli"),
  NW("Burrito śniadaniowe: jajka, fasola, salsa, ser", [["tortilla", 60], ["jajko", 110], ["fasola", 80], ["ser", 25], ["pomidor", 100], ["cebula", 20], ["awokado", 30]], 15, ["Jajka usmaż jako jajecznicę.", "Salsa: pomidor i cebula drobno, sól, limonka.", "Na tortillę nałóż fasolę, jajka, ser, salsę i awokado; zawiń i podpiecz 1 min."], "kumin, chili, limonka, kolendra"),
  NW("Bajgiel z łososiem wędzonym, serkiem i rukolą", [["bajgiel", 90], ["losos_wedz", 70], ["twarog", 60], ["salata", 30], ["ogorek", 60], ["jogurt", 30]], 5, ["Twaróg wymieszaj z jogurtem, koperkiem i pieprzem.", "Bajgiel przekrój i podpiecz.", "Posmaruj, ułóż łososia, ogórek i rukolę."], "koperek, kapary, sok z cytryny, pieprz"),
  NW("Kasza jaglana na mleku z jabłkiem i cynamonem", [["jaglana", 70], ["mleko", 300], ["jablko", 150], ["orzechy", 15], ["miod", 10]], 20, ["Kaszę przepłucz wrzątkiem.", "Gotuj w mleku 15 min pod przykryciem.", "Dodaj starte jabłko, cynamon, orzechy i miód."], "cynamon, kardamon, wanilia"),
  NW("Jajka po turecku (çılbır) na jogurcie czosnkowym, chleb", [["jajko", 110], ["jogurt", 200], ["chleb_zak", 100], ["oliwa", 8]], 15, ["Jogurt wymieszaj z czosnkiem i solą, rozsmaruj na talerzu.", "Jajka ugotuj w koszulce (3 min w gotującej się wodzie z octem).", "Ułóż na jogurcie, polej oliwą z papryką; podawaj z chlebem."], "czosnek, papryka słodka i ostra, koperek, sumak"),
  NW("Granola domowa ze skyrem i mango", [["granola", 60], ["skyr", 250], ["mango", 150], ["pestki", 10]], 5, ["Skyr przełóż do miski.", "Dodaj mango w kostce, granolę i pestki."], "limonka, wanilia"),
  NW("Tost z awokado, jajkiem w koszulce i chili", [["chleb_zak", 100], ["awokado", 70], ["jajko", 110], ["pomidor", 80], ["serek", 50]], 15, ["Awokado rozgnieć z sokiem z cytryny i solą.", "Jajka ugotuj w koszulce.", "Na tostach rozsmaruj awokado, połóż jajka i pomidor; serek obok."], "płatki chili, sok z cytryny, pieprz"),
  NW("Muffinki jajeczne z warzywami i szynką (na 2 dni)", [["jajko", 165], ["szynka", 50], ["papryka", 80], ["szpinak", 40], ["ser", 20], ["chleb", 70]], 25, ["Roztrzep jajka, dodaj pokrojoną szynkę i warzywa.", "Przelej do foremek, posyp serem.", "Piecz 18 min w 180°C; podawaj z pieczywem."], "szczypiorek, papryka, pieprz"),
  NW("Pudding chia z mlekiem kokosowym i owocami", [["chia", 30], ["kokos", 150], ["mleko", 100], ["skyr", 100], ["mango", 100], ["truskawki", 80]], 5, ["Wymieszaj chia z mleczkiem i mlekiem, odstaw na noc.", "Rano dodaj skyr i owoce."], "wanilia, limonka"),
  NW("Kanapka „club” z indykiem, jajkiem i pomidorem", [["chleb", 120], ["indyk", 80], ["jajko", 55], ["pomidor", 100], ["salata", 30], ["jogurt", 30], ["ser", 15]], 15, ["Indyka usmaż lub upiecz, pokrój w plastry.", "Jajko ugotuj na twardo.", "Złóż kanapkę z jogurtem z musztardą, sałatą, pomidorem, serem i jajkiem."], "musztarda, pieprz, papryka"),
  NW("Pancakes owsiane z twarogiem i syropem klonowym", [["owies", 60], ["twarog", 120], ["jajko", 110], ["mleko", 80], ["syrop", 20], ["borowki", 80]], 20, ["Zmiksuj płatki, twaróg, jajka i mleko.", "Smaż pancakes po 2 min z każdej strony.", "Polej syropem i dodaj borówki."], "cynamon, wanilia, skórka z cytryny"),
  NW("Frittata z ziemniakami i papryką", [["jajko", 165], ["ziemniak", 200], ["papryka", 100], ["cebula", 40], ["feta", 20], ["oliwa", 8]], 25, ["Ugotowane ziemniaki pokrój w plastry i podsmaż z cebulą i papryką.", "Zalej jajkami, posyp fetą.", "Smaż 4 min, potem 8 min w piekarniku 200°C."], "wędzona papryka, rozmaryn, szczypiorek"),
  NW("Owsianka czekoladowa z odżywką i bananem", [["owies", 70], ["mleko", 250], ["odzywka", 25], ["kakao", 10], ["banan", 120], ["maslo_orz", 10]], 10, ["Ugotuj płatki w mleku 4 min.", "Zdejmij z ognia, wmieszaj odżywkę i kakao.", "Dodaj banana i masło orzechowe."], "szczypta soli, cynamon"),
);
S1.push(
  NW("Wrap z kurczakiem, awokado i sosem jogurtowym", [["tortilla", 60], ["kurczak", 100], ["awokado", 40], ["salata", 30], ["pomidor", 60], ["jogurt", 50]], 15, ["Kurczaka usmaż w paskach z przyprawami.", "Sos: jogurt, czosnek, koperek, sól.", "Zawiń w tortillę z awokado, sałatą i pomidorem."], "papryka, czosnek, oregano, koperek", "img/food/wrap-kurczak.webp"),
  NW("Sałatka z bulgurem, ciecierzycą i fetą", [["bulgur", 50], ["ciecierzyca", 100], ["feta", 30], ["ogorek", 80], ["pomidor", 80], ["oliwa", 8]], 15, ["Bulgur zalej wrzątkiem na 10 min.", "Pokrój warzywa, wymieszaj z ciecierzycą.", "Dodaj fetę, oliwę, cytrynę i miętę."], "mięta, natka, sok z cytryny, sumak"),
  NW("Hummus z warzywami i pitą, jajko", [["hummus", 60], ["pita", 70], ["jajko", 55], ["marchew", 80], ["ogorek", 80], ["papryka", 60]], 10, ["Jajko ugotuj na twardo.", "Warzywa pokrój w słupki.", "Podawaj z hummusem i pitą."], "papryka wędzona, oliwa, kumin"),
  NW("Koktajl truskawkowy z owsem i skyrem", [["truskawki", 150], ["skyr", 200], ["owies", 30], ["mleko", 150], ["miod", 10]], 5, ["Wszystko zmiksuj na gładko.", "Pij od razu albo zabierz w butelce."], "wanilia, mięta"),
  NW("Kanapka z pastą jajeczną i rzodkiewką", [["chleb", 90], ["jajko", 110], ["jogurt", 40], ["rzodkiewka", 60], ["salata", 20]], 15, ["Jajka ugotuj na twardo, posiekaj.", "Wymieszaj z jogurtem, musztardą i szczypiorkiem.", "Nałóż na chleb z sałatą i rzodkiewką."], "szczypiorek, musztarda, pieprz"),
  NW("Sushi bowl na zimno z tuńczykiem", [["ryz", 60], ["tunczyk", 80], ["ogorek", 80], ["marchew", 50], ["awokado", 30], ["sojowy", 15]], 20, ["Ugotuj ryż, dopraw octem ryżowym.", "Tuńczyka wymieszaj z łyżką sosu sojowego.", "Ułóż ryż, tuńczyka, warzywa i awokado; posyp sezamem."], "ocet ryżowy, sezam, imbir, wasabi"),
  NW("Serek wiejski z pestkami, pomidorkami i bazylią, wafle", [["serek", 200], ["pomidor", 150], ["pestki", 15], ["wafle", 30]], 5, ["Serek przełóż do miski.", "Dodaj pomidorki, pestki i bazylię.", "Jedz z waflami."], "bazylia, pieprz, szczypta soli"),
  NW("Jogurt grecki z miodem, orzechami i figami", [["jogurt", 250], ["miod", 10], ["orzechy", 15], ["figi", 30]], 5, ["Jogurt przełóż do miski.", "Dodaj figi w kawałkach, orzechy i miód."], "cynamon"),
  NW("Tortilla z pastą z łososia i ogórkiem", [["tortilla", 60], ["losos_wedz", 60], ["twarog", 60], ["ogorek", 80], ["salata", 20]], 10, ["Łososia rozgnieć z twarogiem, koperkiem i cytryną.", "Posmaruj tortillę, dodaj ogórek i sałatę.", "Zawiń ciasno i przekrój."], "koperek, sok z cytryny, pieprz"),
  NW("Domowy baton proteinowy (daktyle, owies, odżywka)", [["daktyle", 40], ["owies", 40], ["odzywka", 25], ["maslo_orz", 15], ["mleko", 30]], 10, ["Zmiksuj daktyle z masłem orzechowym.", "Dodaj owies, odżywkę i mleko, wyrób masę.", "Uformuj batony, schłodź 1 h (na kilka dni)."], "kakao, szczypta soli"),
  NW("Sałatka Cezar light z kurczakiem", [["kurczak", 100], ["salata", 100], ["chleb", 40], ["parmezan", 10], ["jogurt", 50], ["pomidor", 60]], 15, ["Kurczaka usmaż i pokrój.", "Grzanki: chleb w kostce podpiecz na suchej patelni.", "Sos: jogurt, czosnek, musztarda, cytryna; wymieszaj wszystko."], "czosnek, musztarda, cytryna, pieprz"),
);
L.push(
  NW("Bowl z wołowiną gochujang, ryżem, ogórkiem i jajkiem", [["wolowina", 150], ["ryz", 80], ["ogorek", 100], ["marchew", 60], ["jajko", 55], ["sojowy", 15], ["oliwa", 5]], 25, ["Ugotuj ryż.", "Wołowinę podsmaż 5 min, dodaj sos z gochujang, soi i miodu.", "Jajko usmaż sadzone.", "Ułóż ryż, mięso, ogórek, marchew i jajko; posyp sezamem."], "gochujang, czosnek, imbir, sezam, dymka", "img/food/bowl-wolowina-gochujang.webp"),
  NW("Kurczak po toskańsku z suszonymi pomidorami i makaronem", [["kurczak", 180], ["makaron", 90], ["szpinak", 60], ["kokos", 80], ["parmezan", 10], ["pomidor", 60], ["oliwa", 8]], 30, ["Ugotuj makaron.", "Kurczaka obsmaż na oliwie 6 min, odłóż.", "Na patelnię wlej mleczko, dodaj suszone pomidory, szpinak i parmezan.", "Włóż kurczaka, wymieszaj z makaronem."], "czosnek, suszone pomidory, bazylia, oregano", "img/food/kurczak-toskanski.webp"),
  NW("Lasagne z indykiem i szpinakiem", [["indyk", 170], ["makaron", 80], ["passata", 200], ["szpinak", 80], ["mozz", 40], ["cebula", 40], ["oliwa", 6]], 50, ["Mielonego indyka podsmaż z cebulą, dodaj passatę i zioła.", "Przekładaj makaron, sos, szpinak.", "Na wierzch mozzarella; piecz 30 min w 190°C."], "oregano, bazylia, czosnek, gałka"),
  NW("Kurczak tikka masala z naan", [["kurczak", 180], ["naan", 90], ["passata", 150], ["jogurt", 100], ["cebula", 50], ["ryz", 30], ["oliwa", 8]], 35, ["Kurczaka zamarynuj w jogurcie i garam masali.", "Cebulę zeszklij, dodaj przyprawy i passatę.", "Dodaj kurczaka, duś 12 min.", "Podawaj z ryżem i podgrzanym naan."], "garam masala, kurkuma, imbir, czosnek, kolendra"),
  NW("Gołąbki w sosie pomidorowym z ziemniakami", [["wolowina", 140], ["ryz", 30], ["kapusta", 150], ["passata", 150], ["ziemniak", 250], ["cebula", 30]], 60, ["Liście kapusty sparz.", "Mięso wymieszaj z ugotowanym ryżem i cebulą.", "Zawiń gołąbki, zalej passatą, duś 40 min.", "Podawaj z ziemniakami."], "majeranek, ziele angielskie, liść laurowy, pieprz"),
  NW("Pad thai z kurczakiem i orzeszkami", [["kurczak", 160], ["udon", 80], ["jajko", 55], ["kapusta", 80], ["marchew", 50], ["orzeszki", 15], ["sojowy", 20], ["oliwa", 8]], 25, ["Makaron namocz wg opakowania.", "Kurczaka smaż 5 min, dodaj warzywa.", "Wbij jajko, wymieszaj, dodaj makaron i sos.", "Posyp orzeszkami, podawaj z limonką."], "sos rybny, limonka, chili, czosnek, kolendra"),
  NW("Ramen z wieprzowiną, jajkiem i pak choi", [["schab", 150], ["udon", 80], ["jajko", 55], ["szpinak", 80], ["pieczarki", 80], ["sojowy", 25]], 30, ["Bulion: woda, sos sojowy, czosnek, imbir — gotuj 10 min z grzybami.", "Wieprzowinę obsmaż i pokrój.", "Ugotuj makaron i jajko (6,5 min).", "Złóż w misce z liśćmi pak choi lub szpinaku."], "imbir, czosnek, miso, dymka, olej sezamowy"),
  NW("Schab pieczony z kopytkami i buraczkami", [["schab", 180], ["kopytka", 200], ["buraki", 150], ["oliwa", 8]], 50, ["Schab natrzyj przyprawami i oliwą, piecz 40 min w 180°C.", "Kopytka ugotuj.", "Buraczki zetrzyj, dopraw cytryną.", "Podawaj z sosem pieczeniowym."], "majeranek, czosnek, kminek, pieprz"),
  NW("Pieczony łosoś z kaszą pęczak, pesto i fasolką", [["losos", 150], ["peczak", 70], ["fasolka", 150], ["pesto", 15]], 30, ["Ugotuj pęczak.", "Łososia piecz 15 min w 200°C.", "Fasolkę ugotuj na parze.", "Podawaj z pesto i cytryną."], "cytryna, czosnek, koperek"),
);
S2.push(
  NW("Budyń czekoladowy ze skyru, wafle ryżowe z twarożkiem", [["skyr", 200], ["kakao", 10], ["miod", 10], ["wafle", 30], ["twarog", 60], ["truskawki", 50]], 5, ["Skyr wymieszaj z kakao i miodem.", "Wafle posmaruj twarożkiem i dodaj owoce."], "wanilia, szczypta soli", "img/food/budyn-skyr-wafle.webp"),
  NW("Jabłko pieczone z twarogiem i cynamonem", [["jablko", 200], ["twarog", 120], ["orzechy", 10], ["miod", 10]], 25, ["Jabłko wydrąż, nadziej twarogiem z miodem.", "Piecz 20 min w 180°C.", "Posyp orzechami."], "cynamon, wanilia"),
  NW("Koktajl „po treningu”: banan, kakao, mleko, odżywka", [["banan", 120], ["kakao", 10], ["mleko", 300], ["odzywka", 25]], 5, ["Wszystko zmiksuj.", "Wypij do 2 h po treningu."], "cynamon, kostki lodu"),
  NW("Edamame z solą morską i kefir", [["edamame", 150], ["kefir", 250]], 10, ["Edamame ugotuj 5 min, odcedź.", "Posyp solą morską; popijaj kefirem."], "sól morska, chili, czosnek"),
  NW("Tost z masłem orzechowym i malinami", [["chleb", 80], ["maslo_orz", 20], ["truskawki", 100], ["skyr", 100]], 5, ["Chleb opiecz.", "Posmaruj masłem orzechowym, dodaj maliny.", "Skyr obok."], "cynamon"),
  NW("Serniczek na zimno ze skyru w słoiku", [["skyr", 200], ["twarog", 60], ["owies", 20], ["truskawki", 80], ["miod", 10]], 10, ["Na dno słoika wsyp owies z miodem.", "Nałóż skyr zmiksowany z twarogiem.", "Na wierzch owoce; schłodź."], "wanilia, skórka z cytryny"),
  NW("Chipsy z pieczonej ciecierzycy i kefir", [["ciecierzyca", 150], ["oliwa", 5], ["kefir", 250]], 30, ["Ciecierzycę osusz, wymieszaj z oliwą i przyprawami.", "Piecz 25 min w 200°C, aż będzie chrupiąca.", "Popijaj kefirem."], "wędzona papryka, kumin, czosnek, sól"),
  NW("Mus z mango i jogurtu greckiego z granolą", [["mango", 150], ["jogurt", 200], ["granola", 30]], 5, ["Mango zmiksuj.", "Przekładaj z jogurtem w szklance.", "Posyp granolą."], "limonka, mięta"),
  NW("Kanapki z hummusem i jajkiem", [["chleb", 80], ["hummus", 40], ["jajko", 55], ["ogorek", 60]], 10, ["Jajko ugotuj na twardo.", "Chleb posmaruj hummusem.", "Dodaj jajko i ogórek."], "papryka, pieprz"),
  NW("Smoothie bowl z jagodami", [["borowki", 150], ["banan", 80], ["skyr", 150], ["granola", 25], ["mleko", 50]], 5, ["Zmiksuj mrożone jagody, banana, skyr i mleko na gęsto.", "Przełóż do miski, posyp granolą."], "wanilia"),
  NW("Orzechy, suszone morele i ser", [["orzechy", 25], ["morele", 40], ["ser", 30], ["jablko", 100]], 2, ["Ułóż na talerzu orzechy, morele, ser i jabłko."], ""),
);
K.push(
  NW("Tortilla pizza z kurczakiem i mozzarellą", [["tortilla", 60], ["kurczak", 100], ["mozz", 60], ["passata", 60], ["papryka", 60], ["salata", 30]], 15, ["Tortillę posmaruj passatą z oregano.", "Ułóż kurczaka, paprykę i mozzarellę.", "Piecz 8 min w 220°C, podawaj z rukolą."], "oregano, czosnek, chili"),
  NW("Sałatka grecka z grillowanym kurczakiem i pitą", [["kurczak", 120], ["pita", 50], ["feta", 30], ["ogorek", 100], ["pomidor", 120], ["cebula", 20], ["oliwa", 8]], 20, ["Kurczaka zamarynuj w oregano i cytrynie, grilluj 6 min.", "Pokrój warzywa, dodaj fetę i oliwę.", "Podawaj z pitą."], "oregano, cytryna, czosnek"),
  NW("Zupa krem z pomidorów z ciecierzycą i grzankami", [["pomidory_puszka", 400], ["ciecierzyca", 120], ["cebula", 50], ["chleb", 60], ["jogurt", 50], ["oliwa", 8]], 25, ["Cebulę zeszklij, dodaj pomidory i 200 ml wody, gotuj 10 min.", "Zmiksuj, dodaj ciecierzycę.", "Podawaj z jogurtem i grzankami."], "bazylia, czosnek, wędzona papryka"),
  NW("Omlet hiszpański z ziemniakami", [["jajko", 165], ["ziemniak", 200], ["cebula", 50], ["oliwa", 10], ["salata", 50]], 30, ["Ziemniaki i cebulę w plastrach duś na oliwie 12 min.", "Zalej jajkami, smaż 5 min, przewróć.", "Podawaj z sałatą."], "papryka, pieprz, natka"),
  NW("Tacos z dorszem i kapustą w sosie limonkowym", [["dorsz", 150], ["tortilla", 90], ["kapusta", 100], ["jogurt", 50], ["awokado", 30]], 20, ["Dorsza oprósz przyprawami i usmaż 3 min z każdej strony.", "Kapustę wymieszaj z jogurtem i limonką.", "Nałóż na tortille z awokado."], "kumin, chili, limonka, kolendra"),
  NW("Kanapki z pieczoną wołowiną i chrzanem", [["chleb", 100], ["wolowina", 90], ["jogurt", 40], ["salata", 30], ["pomidor", 80], ["ogorek", 60]], 15, ["Wołowinę (np. pieczeń z obiadu) pokrój cienko.", "Jogurt wymieszaj z chrzanem.", "Złóż kanapki z warzywami."], "chrzan, pieprz, musztarda"),
  NW("Ryba po grecku z pieczywem", [["dorsz", 150], ["marchew", 100], ["cebula", 50], ["passata", 100], ["chleb", 70], ["oliwa", 8]], 35, ["Rybę oprósz i upiecz lub usmaż.", "Marchew i cebulę zetrzyj, duś na oliwie, dodaj passatę.", "Polej rybę warzywami; podawaj z pieczywem."], "ziele angielskie, liść laurowy, papryka"),
  NW("Twarożek z rzodkiewką i szczypiorkiem, chleb żytni, jajko", [["twarog", 150], ["jogurt", 50], ["rzodkiewka", 80], ["chleb", 100], ["jajko", 55]], 10, ["Twaróg wymieszaj z jogurtem, rzodkiewką i szczypiorkiem.", "Jajko ugotuj.", "Podawaj z chlebem."], "szczypiorek, pieprz, sól"),
  NW("Sałatka z kaszą gryczaną, łososiem i fasolką", [["kasza", 50], ["losos", 100], ["fasolka", 120], ["pomidor", 80], ["oliwa", 5]], 25, ["Ugotuj kaszę i fasolkę.", "Łososia upiecz 12 min i rozdrobnij.", "Wymieszaj z pomidorem, oliwą i cytryną."], "koperek, cytryna, musztarda"),
  NW("Zapiekanka z cukinii z indykiem i serem", [["cukinia", 250], ["indyk", 130], ["passata", 100], ["mozz", 50], ["chleb", 50]], 35, ["Indyka podsmaż z czosnkiem.", "Cukinię w plastrach przekładaj z mięsem i passatą.", "Posyp mozzarellą; piecz 20 min w 200°C."], "oregano, bazylia, czosnek"),
  NW("Quesadilla z fasolą, kurczakiem i salsą", [["tortilla", 90], ["kurczak", 100], ["fasola", 80], ["ser", 25], ["pomidor", 100]], 15, ["Kurczaka usmaż z przyprawami.", "Na tortillę nałóż fasolę, kurczaka i ser; przykryj drugą.", "Podpiecz z obu stron; podawaj z salsą."], "kumin, papryka, chili, kolendra"),
  NW("Krem z dyni z pestkami i kanapką z serem", [["dynia", 350], ["ziemniak", 100], ["kokos", 60], ["pestki", 15], ["chleb", 70], ["ser", 25]], 35, ["Dynię i ziemniaka gotuj 20 min w bulionie.", "Zmiksuj z mleczkiem kokosowym.", "Posyp pestkami; podawaj z kanapką."], "imbir, gałka, curry, chili"),
  NW("Placki z cukinii z jogurtem czosnkowym i jajkiem", [["cukinia", 250], ["jajko", 110], ["owies", 30], ["jogurt", 100], ["oliwa", 10]], 25, ["Cukinię zetrzyj, odciśnij.", "Wymieszaj z jajkami i płatkami.", "Smaż placki na oliwie; podawaj z jogurtem z czosnkiem."], "czosnek, koperek, pieprz"),
  NW("Bruschetta z pomidorami, mozzarellą i szynką parmeńską", [["chleb_zak", 100], ["pomidor", 150], ["mozz", 60], ["parma", 30], ["oliwa", 5]], 10, ["Chleb opiecz.", "Pomidory pokrój, dopraw bazylią i oliwą.", "Ułóż na chlebie z mozzarellą i szynką."], "bazylia, czosnek, ocet balsamiczny"),
  NW("Sałatka nicejska z tuńczykiem i ziemniakami", [["tunczyk", 100], ["ziemniak", 200], ["fasolka", 100], ["jajko", 55], ["pomidor", 80], ["oliwa", 8]], 25, ["Ugotuj ziemniaki, fasolkę i jajko.", "Ułóż z tuńczykiem i pomidorem.", "Polej sosem z oliwy, musztardy i cytryny."], "musztarda, cytryna, kapary, pieprz"),
  NW("Kurczak satay z sałatką z ogórka i ryżem", [["kurczak", 130], ["ryz", 50], ["ogorek", 120], ["maslo_orz", 15], ["sojowy", 15], ["kokos", 40]], 25, ["Kurczaka nadziej na szpadki, smaż lub grilluj 8 min.", "Sos: masło orzechowe, soja, mleczko, limonka.", "Ogórka zamarynuj w occie ryżowym; podawaj z ryżem."], "curry, imbir, czosnek, limonka, chili"),
  NW("Wrap z jajecznicą, awokado i salsą", [["tortilla", 60], ["jajko", 165], ["awokado", 40], ["pomidor", 100], ["salata", 20]], 15, ["Usmaż jajecznicę.", "Salsa: pomidor, cebula, limonka.", "Zawiń w tortillę z awokado i sałatą."], "chili, kolendra, limonka"),
);

const SLOTS = [
  { label: "Śniadanie", pool: B, off: 1 },
  { label: "II śniadanie", pool: S1, off: 3 },
  { label: "Obiad", pool: L, off: 2 },
  { label: "Podwieczorek", pool: S2, off: 5 },
  { label: "Kolacja", pool: K, off: 4 },
];
// Cele: mnożniki kcal, białko i tłuszcze (g/kg), zamiany dań [slot, indeks, danie] lub cała pula
const GOALS = {
  masa: { sex: "m", label: "Budowa masy mięśniowej", short: "Nadwyżka kalorii", kf: [["33", "mało ruchu poza treningiem"], ["34", "umiarkowana aktywność"], ["35", "dużo ruchu w ciągu dnia"]], kfDef: "34",
    pf: ["1.6", "1.8", "2.0", "2.2"], pfDef: "2.0", fat: 0.9, swaps: [],
    note: "Niewielka nadwyżka energii (ok. 10–15% ponad utrzymanie). Jeśli przez 2 tygodnie masa ciała stoi w miejscu, dodaj ok. 150–200 kcal dziennie (np. większa porcja ryżu lub płatków).",
    cardio: "Cardio lekkie: sobota 25–30 min w tempie rozmowy, w środę opcjonalnie spacer. Więcej nie trzeba — za dużo cardio utrudnia regenerację." },
  redukcja: { sex: "m", label: "Redukcja tkanki tłuszczowej", short: "Deficyt kalorii", kf: [["25", "mało ruchu poza treningiem"], ["26", "umiarkowana aktywność"], ["27", "dużo ruchu w ciągu dnia"]], kfDef: "26",
    pf: ["2.0", "2.2", "2.4"], pfDef: "2.2", fat: 0.8, cond: true,
    swaps: [[0, 0, ALT.owsSkyr], [3, null, [ALT.serekWarz, ALT.skyrOw, ALT.jajkaPap, ALT.kefirOw, ALT.twarogWarz, ALT.salTunczyk, ALT.jablkoSkyr]]],
    note: "Deficyt ok. 15–20%. Celuj w spadek 0,5–1% masy ciała na tydzień; jeśli przez 2 tygodnie waga stoi, odejmij 100–150 kcal. Wyższe białko pomaga zachować mięśnie, a lżejsze podwieczorki ułatwiają trzymanie kalorii.",
    cardio: "Dodaj 2–3 sesje spokojnego rowerka po 25–35 min (np. środa, sobota, niedziela) i celuj w 8–10 tys. kroków dziennie. Trening siłowy zostaw bez zmian — to on chroni mięśnie w deficycie." },
  utrzymanie: { sex: "m", label: "Utrzymanie wagi", short: "Bilans zerowy", kf: [["29", "mało ruchu poza treningiem"], ["30", "umiarkowana aktywność"], ["31", "dużo ruchu w ciągu dnia"]], kfDef: "30",
    pf: ["1.6", "1.8", "2.0"], pfDef: "1.8", fat: 0.9, swaps: [],
    note: "Energia zbliżona do wydatku. Jeśli waga zmieni się o więcej niż 1 kg w ciągu 2 tygodni, skoryguj o 100–150 kcal w odpowiednią stronę.",
    cardio: "Sobotnie cardio jak w planie plus jedna dodatkowa sesja 20–30 min rowerka w środę." },
  kondycja: { sex: "m", label: "Lepsza kondycja", short: "Więcej węglowodanów", kf: [["30", "mało ruchu poza treningiem"], ["31", "umiarkowana aktywność"], ["32", "dużo ruchu w ciągu dnia"]], kfDef: "30",
    pf: ["1.6", "1.8"], pfDef: "1.6", fat: 0.7, cond: true,
    swaps: [[1, 5, ALT.kanMiod], [3, 4, ALT.ryzMleko], [4, 6, ALT.makTunczyk]],
    note: "Mniej tłuszczu, więcej węglowodanów jako paliwa do cardio i interwałów. Posiłek z największą porcją węglowodanów zjedz 2–3 godziny przed wysiłkiem.",
    cardio: "3 sesje cardio: środa — rowerek 30–40 min w tempie rozmowy; sobota — interwały na rowerku 8 × 30 s szybko / 90 s spokojnie + skakanka 6 × 1 min; niedziela — 30–45 min spaceru lub lekkiej jazdy. W tygodniu 4 skróć interwały o połowę." },
};
// Cele w wersji dla kobiet (niższe mnożniki kcal, domyślnie 62 kg)
Object.assign(GOALS, {
  k_odch: { sex: "k", label: "Odchudzanie", short: "Deficyt kalorii", kf: [["24", "mało ruchu poza treningiem"], ["25", "umiarkowana aktywność"], ["26", "dużo ruchu w ciągu dnia"], ["27", "bardzo aktywny dzień"]], kfDef: "25",
    pf: ["1.8", "1.9", "2.0"], pfDef: "2.0", fat: 0.8, cond: true, circuit: true, swaps: GOALS.redukcja.swaps,
    note: "Deficyt ok. 15–20%. Celuj w spadek 0,5–1% masy ciała na tydzień; jeśli przez 2 tygodnie waga stoi, odejmij 100 kcal lub dodaj 2000 kroków dziennie. Wysokie białko i trening siłowy chronią mięśnie i sylwetkę.",
    cardio: "Ćwiczenia pomocnicze wykonuj w obwodzie, a na koniec każdego treningu dodaj krótki finisz kondycyjny. Dodatkowo 2–3 spokojne sesje cardio po 30–40 min (np. środa, sobota, niedziela) i 8–10 tys. kroków dziennie." },
  k_uj: { sex: "k", label: "Ujędrnienie i sylwetka", short: "Bilans zerowy, dużo białka", kf: [["27", "mało ruchu poza treningiem"], ["28", "umiarkowana aktywność"], ["29", "dużo ruchu w ciągu dnia"]], kfDef: "28",
    pf: ["1.6", "1.8", "2.0"], pfDef: "1.8", fat: 0.9, swaps: [],
    note: "Kalorie blisko utrzymania przy wysokim białku — sylwetka zmienia się dzięki treningowi siłowemu. Mierz obwody co 2 tygodnie; jeśli waga rośnie szybciej niż 0,5 kg na miesiąc, odejmij 100 kcal.",
    cardio: "Sobotnie cardio jak w planie plus jedna sesja 20–30 min w środę. Priorytetem jest progresja ciężarów w ćwiczeniach na pośladki i nogi." },
  k_sila: { sex: "k", label: "Budowa siły i mięśni", short: "Lekka nadwyżka", kf: [["30", "mało ruchu poza treningiem"], ["31", "umiarkowana aktywność"], ["32", "dużo ruchu w ciągu dnia"]], kfDef: "31",
    pf: ["1.6", "1.8", "2.0"], pfDef: "1.8", fat: 1.0, swaps: [],
    note: "Lekka nadwyżka energii (ok. 5–10%). Jeśli przez 3 tygodnie waga i ciężary stoją w miejscu, dodaj 100–150 kcal (np. większa porcja płatków lub ryżu).",
    cardio: "Cardio lekkie: sobota 25–30 min w tempie rozmowy. Więcej energii zostaw na trening siłowy." },
  k_utrz: { sex: "k", label: "Utrzymanie wagi", short: "Bilans zerowy", kf: [["28", "mało ruchu poza treningiem"], ["29", "umiarkowana aktywność"], ["30", "dużo ruchu w ciągu dnia"]], kfDef: "29",
    pf: ["1.4", "1.6", "1.8"], pfDef: "1.6", fat: 0.9, swaps: [],
    note: "Energia zbliżona do wydatku. Jeśli waga zmieni się o więcej niż 1 kg w ciągu 2 tygodni, skoryguj o 100 kcal w odpowiednią stronę.",
    cardio: "Sobotnie cardio jak w planie plus jedna dodatkowa sesja 20–30 min w środę." },
  k_kond: { sex: "k", label: "Lepsza kondycja", short: "Więcej węglowodanów", kf: [["29", "mało ruchu poza treningiem"], ["30", "umiarkowana aktywność"], ["31", "dużo ruchu w ciągu dnia"]], kfDef: "30",
    pf: ["1.4", "1.6"], pfDef: "1.6", fat: 0.8, cond: true, swaps: GOALS.kondycja.swaps,
    note: "Mniej tłuszczu, więcej węglowodanów jako paliwa do cardio i interwałów. Posiłek z największą porcją węglowodanów zjedz 2–3 godziny przed wysiłkiem.",
    cardio: "3 sesje cardio: środa — 30–40 min w tempie rozmowy; sobota — interwały 8 × 30 s szybko / 90 s spokojnie + skakanka lub burpees 6 × 40 s; niedziela — 30–45 min spaceru. Na koniec treningów siłowych krótki finisz kondycyjny." },
});
const goalsFor = (sex) => Object.keys(GOALS).filter((k) => GOALS[k].sex === sex);
const goalOf = (g) => GOALS[g] || GOALS.masa;
const slug = (s) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ł/g, "l").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const poolsFor = (g) => SLOTS.map((s, i) => {
  let pool = s.pool.slice();
  goalOf(g).swaps.forEach(([si, idx, d]) => { if (si === i) { if (idx === null) pool = d.slice(); else pool[idx] = d; } });
  return pool;
});
// v1.4.0: pula Obiad ma 33 dania — 28 różnych obiadów w cyklu 4 tygodni (pozostałe posiłki jak dotąd, rotacja co 7)
const mealsFor = (g, w, d) => { const P = poolsFor(g); return SLOTS.map((s, i) => ({ label: s.label, meal: P[i].length > 7 ? P[i][(d + w * 7) % P[i].length] : P[i][(d + w * s.off) % 7] })); };
const allDishes = (g) => { const seen = {}; const out = []; poolsFor(g).forEach((p, i) => p.forEach((m) => { const id = slug(m.name); if (!seen[id]) { seen[id] = 1; out.push({ id, slot: SLOTS[i].label, meal: m }); } })); return out; };
// Dodatkowe przekąski — dokładane do dnia, gdy przy wysokich kaloriach same porcje 5 posiłków byłyby za duże
const EXTRA_LABEL = "Dodatkowa przekąska";
const EXTRA = [
  D("Koktajl owsiany z bananem i masłem orzechowym", [["mleko", 400], ["owies", 60], ["banan", 120], ["maslo_orz", 20]], 5,
    ["Wsyp płatki do blendera i zalej mlekiem.", "Dodaj banana i masło orzechowe.", "Zmiksuj na gładko (ok. 1 min)."]),
  D("Kanapki z indykiem, serem i pomidorem", [["chleb", 100], ["indyk", 100], ["ser", 30], ["pomidor", 120]], 5,
    ["Pokrój chleb i pomidora w plasterki.", "Ułóż na chlebie indyka, ser i pomidor.", "Dopraw pieprzem i ziołami."]),
  D("Twarożek z miodem, orzechami i jabłkiem", [["twarog", 200], ["miod", 15], ["orzechy", 20], ["jablko", 180]], 5,
    ["Rozgnieć twaróg widelcem z miodem.", "Posyp posiekanymi orzechami.", "Podawaj z pokrojonym jabłkiem."]),
];
// Dodatkowe dania do wyboru w „Zamień danie” (po jednym na posiłek; reszta alternatyw pochodzi z puli posiłku)
const ALT_NEW = [
  [D("Jajecznica ze szczypiorkiem, chleb i pomidor", [["jajko", 165], ["chleb", 80], ["pomidor", 150], ["oliwa", 5]], 10,
    ["Rozgrzej oliwę na patelni na małym ogniu.", "Wbij jajka, mieszaj delikatnie 3–4 min, aż się zetną. Posyp szczypiorkiem.", "Podawaj z chlebem i pokrojonym pomidorem."])],
  [D("Kefir z bananem i orzechami", [["kefir", 400], ["banan", 120], ["orzechy", 15]], 3,
    ["Pokrój banana w plasterki.", "Wlej kefir do miski lub kubka, dodaj banana.", "Posyp posiekanymi orzechami."])],
  [D("Dorsz pieczony z ryżem i papryką", [["dorsz", 180], ["ryz", 80], ["papryka", 150], ["oliwa", 10]], 30,
    ["Ugotuj ryż według instrukcji na opakowaniu.", "Dorsza i pokrojoną paprykę skrop oliwą, dopraw solą, pieprzem i papryką słodką.", "Piecz w 200°C ok. 15–18 min, aż ryba będzie się rozwarstwiać.", "Podawaj z ryżem."])],
  [D("Twarożek z borówkami i miodem", [["twarog", 150], ["borowki", 150], ["miod", 10]], 3,
    ["Rozgnieć twaróg widelcem.", "Wymieszaj z miodem.", "Wyłóż borówki na wierzch."])],
  [D("Sałatka z tuńczykiem, fasolą i chlebem", [["tunczyk", 100], ["fasola", 120], ["pomidor", 100], ["ogorek", 100], ["chleb", 60], ["oliwa", 5]], 10,
    ["Odsącz tuńczyka i fasolę, fasolę przepłucz.", "Pokrój pomidora i ogórka w kostkę.", "Wymieszaj wszystko z oliwą, dopraw solą, pieprzem i ziołami.", "Podawaj z chlebem."])],
];
const ALL_DISHES = (() => { const seen = {}; const out = []; Object.keys(GOALS).forEach((g) => allDishes(g).forEach((x) => { if (!seen[x.id]) { seen[x.id] = 1; out.push(x); } }));
  ALT_NEW.forEach((l, i) => l.forEach((m) => { const id = slug(m.name); if (!seen[id]) { seen[id] = 1; out.push({ id, slot: SLOTS[i].label, meal: m }); } }));
  EXTRA.forEach((m) => { const id = slug(m.name); if (!seen[id]) { seen[id] = 1; out.push({ id, slot: EXTRA_LABEL, meal: m }); } }); return out; })();
const dishById = (id) => ALL_DISHES.find((x) => x.id === id);

const macroOf = (items) => items.reduce((a, [id, g]) => {
  const i = ING[id];
  return { k: a.k + (i.k * g) / 100, p: a.p + (i.p * g) / 100, f: a.f + (i.f * g) / 100, c: a.c + (i.c * g) / 100 };
}, { k: 0, p: 0, f: 0, c: 0 });
// Przelicza porcje dnia: 3 grupy produktów (białkowe, tłuszczowe, węglowodanowe; warzywa stałe) dobrane tak,
// by kcal trafiły w cel, a białko i tłuszcz były jak najbliżej (ważone najmniejsze kwadraty z ograniczeniami).
const dayFactors = (meals, T) => {
  const G = ["P", "F", "C"], s = { P: [0, 0, 0], F: [0, 0, 0], C: [0, 0, 0], V: [0, 0, 0] };
  meals.forEach((x) => x.meal.items.forEach(([id, g]) => { const i = ING[id], t = s[i.g]; t[0] += i.k * g / 100; t[1] += i.p * g / 100; t[2] += i.f * g / 100; }));
  const tgt = [T.kcal, T.prot, T.fat], wt = T.wt || [12, 4, 1];
  const r = tgt.map((v, m) => v - s.V[m]);
  const x = [1, 1, 1], lo = 0.5, hi = 2.4;
  for (let it = 0; it < 200; it++) for (let j = 0; j < 3; j++) {
    let num = 0, den = 0;
    for (let m = 0; m < 3; m++) {
      const a = s[G[j]][m], rest = r[m] - G.reduce((acc, gg, k) => acc + (k === j ? 0 : s[gg][m] * x[k]), 0), w = wt[m] / (tgt[m] * tgt[m]);
      num += w * a * rest; den += w * a * a;
    }
    if (den > 0) x[j] = Math.min(hi, Math.max(lo, num / den));
  }
  return { P: x[0], F: x[1], C: x[2], V: 1 };
};
const scaleItems = (items, f) => items.map(([id, g]) => [id, g * f[ING[id].g]]);
const fmt = (n) => String(n).replace(".", ",");
const qty = (id, g) => {
  const i = ING[id];
  if (i.szt) { const n = Math.max(0.5, Math.round(g / i.szt * 2) / 2); return `${fmt(n)} szt. (ok. ${Math.round(g / 5) * 5} g)`; }
  if (id === "oliwa" || id === "miod" || id === "maslo_orz") return `${Math.max(5, Math.round(g / 5) * 5)} g`;
  return `${Math.max(10, Math.round(g / 10) * 10)} ${i.ml ? "ml" : "g"}`;
};
const bulk = (id, g) => {
  const i = ING[id];
  if (i.szt) return `${Math.ceil(g / i.szt)} szt.`;
  if (g >= 1000) return `${fmt(Math.round(g / 100) / 10)} ${i.ml ? "l" : "kg"}`;
  return `${Math.ceil(g / 50) * 50} ${i.ml ? "ml" : "g"}`;
};


const GEAR_TAGS = {
  squat: ["sztanga"], floor: ["sztanga", "mata"], row: ["sztanga"], ohp: ["sztanga"], rdl: ["sztanga"],
  pullup: ["drazek", "guma"], chinup: ["drazek", "guma"], curl: ["hantle"], lunge: ["hantle"],
  facepull: ["guma"], pushdown: ["guma", "drazek"], lateral: ["hantle"], knee: ["drazek"],
  rope: ["cardio"], bike: ["cardio"],
};
const GEAR_LABEL = { sztanga: "Sztanga", hantle: "Hantle", drazek: "Drążek", guma: "Guma oporowa", mata: "Mata", cardio: "Cardio" };
