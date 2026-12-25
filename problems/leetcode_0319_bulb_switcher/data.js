// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "count_squares": "/// Koliko brojeva k ima k · k najviše n.\npub fn bulb_switch(n: i32) -> i32 {\n    let mut lit = 0;\n    // za najveće n je poslednji kvadrat 31.623², i staje u i32\n    while (lit + 1) * (lit + 1) <= n {\n        lit += 1;\n    }\n    lit\n}\n",
  "divisor_parity": "/// Sijalica svetli ako je broj njenih delilaca neparan.\npub fn bulb_switch(n: i32) -> i32 {\n    let lit = |bulb: &i32| {\n        let mut odd = false;\n        let mut d = 1;\n        while d * d <= *bulb {\n            if bulb % d == 0 {\n                // delilac d ima para bulb / d; kad je par isti broj,\n                // to je jedan pritisak, a inače su dva i poništavaju se\n                odd ^= d == bulb / d;\n            }\n            d += 1;\n        }\n        odd\n    };\n    (1..=n).filter(lit).count() as i32\n}\n",
  "simulation": "/// U krugu k se dira svaka k-ta sijalica, pa se na kraju prebroji.\npub fn bulb_switch(n: i32) -> i32 {\n    let n = n as usize;\n    // sijalice su od 1 do n, pa polje 0 ostaje ugašeno\n    let mut on = vec![false; n + 1];\n    for round in 1..=n {\n        for bulb in (round..=n).step_by(round) {\n            on[bulb] = !on[bulb];\n        }\n    }\n    on.into_iter().filter(|&lit| lit).count() as i32\n}\n",
  "square_root": "/// Kvadrati 1², 2², ..., k² staju u n dok je k najviše koren od n.\npub fn bulb_switch(n: i32) -> i32 {\n    // svaki i32 staje u f64 bez zaokruživanja, a `as` odseca decimale\n    f64::from(n).sqrt() as i32\n}\n"
 },
 "bench": {
  "bulbs": [
   {
    "n": 10,
    "simulation": 93.5,
    "divisor_parity": 68.7,
    "count_squares": 3.4,
    "square_root": 8.4,
    "isqrt": 2
   },
   {
    "n": 100,
    "simulation": 1264.6,
    "divisor_parity": 2364.4,
    "count_squares": 7.2,
    "square_root": 8.5,
    "isqrt": 2
   },
   {
    "n": 1000,
    "simulation": 16359.5,
    "divisor_parity": 70752.3,
    "count_squares": 20.8,
    "square_root": 8.4,
    "isqrt": 9.7
   },
   {
    "n": 10000,
    "simulation": 209033.5,
    "divisor_parity": 2258068,
    "count_squares": 66.3,
    "square_root": 8.6,
    "isqrt": 9.8
   },
   {
    "n": 1000000,
    "simulation": 35852457,
    "divisor_parity": 2295748077,
    "count_squares": 555.9,
    "square_root": 8.4,
    "isqrt": 16.5
   },
   {
    "n": 1000000000,
    "simulation": null,
    "divisor_parity": null,
    "count_squares": 17392.9,
    "square_root": 8.4,
    "isqrt": 16.5
   }
  ]
 },
 "concepts": [
  [
   "Teme",
   [
    [
     "Math",
     "matematika.html"
    ]
   ]
  ],
  [
   "Tehnike",
   [
    [
     "Parity",
     "parnost.html"
    ],
    [
     "Simulation",
     "simulacija.html"
    ],
    [
     "Trial division",
     "probno-deljenje.html"
    ]
   ]
  ],
  [
   "Strukture podataka",
   [
    [
     "Vec",
     "vec.html"
    ]
   ]
  ],
  [
   "Iz Rusta",
   [
    [
     "f64",
     "f64.html"
    ],
    [
     "step_by",
     "step-by.html"
    ]
   ]
  ]
 ]
};
