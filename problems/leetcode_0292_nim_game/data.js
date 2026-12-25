// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "last_three": "/// Ishod zavisi samo od tri manje gomile, pa ostale ne moraju da se čuvaju.\npub fn can_win_nim(n: i32) -> bool {\n    // ishodi za gomile 0, 1 i 2; prazna gomila je poraz onoga ko je na redu\n    let (mut a, mut b, mut c) = (false, true, true);\n    for _ in 0..n {\n        // dobija se ako bar jedna od tri manje gomile obara protivnika\n        let next = !(a && b && c);\n        (a, b, c) = (b, c, next);\n    }\n    // posle n koraka a je ishod baš za gomilu od n\n    a\n}\n",
  "recursion": "/// Isprobava 1, 2 i 3 kamenčića, i staje na prvom dobrom potezu.\npub fn can_win_nim(n: i32) -> bool {\n    /// Da li pobeđuje onaj ko je na potezu, ma koji igrač to bio?\n    fn wins(n: i32) -> bool {\n        // za 0 kamenčića nema poteza, any vraća false, i to je tačno: poraz\n        (1..=n.min(3)).any(|taken| !wins(n - taken))\n    }\n    wins(n)\n}\n",
  "remainder": "/// Protivnikov potez se uvek može dopuniti do četiri.\npub fn can_win_nim(n: i32) -> bool {\n    // ostatak je ujedno i pravi potez: toliko kamenčića treba uzeti\n    n % 4 != 0\n}\n"
 },
 "bench": {
  "any": [
   {
    "n": 10,
    "recursion": 251.81,
    "last_three": 16.48,
    "remainder": 4.48
   },
   {
    "n": 20,
    "recursion": 36326.34,
    "last_three": 20.55,
    "remainder": 4.54
   },
   {
    "n": 30,
    "recursion": 3656921,
    "last_three": 27.24,
    "remainder": 4.48
   },
   {
    "n": 1000,
    "recursion": null,
    "last_three": 647.79,
    "remainder": 4.59
   },
   {
    "n": 100000,
    "recursion": null,
    "last_three": 64248.67,
    "remainder": 4.48
   },
   {
    "n": 10000000,
    "recursion": null,
    "last_three": 6400572,
    "remainder": 4.48
   },
   {
    "n": 2147483647,
    "recursion": null,
    "last_three": 1377713008,
    "remainder": 4.48
   }
  ]
 },
 "concepts": [
  [
   "Teme",
   [
    [
     "Game theory",
     "teorija-igara.html"
    ],
    [
     "Math",
     "matematika.html"
    ],
    [
     "Modular arithmetic",
     "modularna-aritmetika.html"
    ]
   ]
  ],
  [
   "Tehnike",
   [
    [
     "Dynamic programming",
     "dinamicko-programiranje.html"
    ],
    [
     "Recursion",
     "rekurzija.html"
    ],
    [
     "Rolling array",
     "jedan-red-tabele.html"
    ]
   ]
  ],
  [
   "Strukture podataka",
   [
    [
     "Array",
     "niz.html"
    ]
   ]
  ],
  [
   "Iz Rusta",
   [
    [
     "any and all",
     "any-i-all.html"
    ]
   ]
  ]
 ]
};
