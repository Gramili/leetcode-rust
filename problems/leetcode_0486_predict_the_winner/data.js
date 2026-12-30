// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "interval_table": "/// Da li prvi igrač može da skupi bar koliko i drugi.\npub fn predict_the_winner(nums: Vec<i32>) -> bool {\n    let n = nums.len();\n    // lead[l][r]: najbolja razlika za onoga ko je na potezu nad delom l..=r\n    let mut lead = vec![vec![0; n]; n];\n    // Početak ide unazad: deo l..=r čita delove koji počinju sa l + 1.\n    for l in (0..n).rev() {\n        lead[l][l] = nums[l]; // jedan broj ide onome ko je na potezu\n        for r in l + 1..n {\n            let take_left = nums[l] - lead[l + 1][r];\n            let take_right = nums[r] - lead[l][r - 1];\n            lead[l][r] = take_left.max(take_right);\n        }\n    }\n    // nula je izjednačeno, a to se računa kao pobeda prvog\n    lead[0][n - 1] >= 0\n}\n",
  "recursion": "/// Da li prvi igrač može da skupi bar koliko i drugi.\npub fn predict_the_winner(nums: Vec<i32>) -> bool {\n    /// Najbolja razlika poena (moji minus protivnikovi) za onoga ko je\n    /// sada na potezu, kad je od reda ostalo samo `row`.\n    fn lead(row: &[i32]) -> i32 {\n        match row {\n            [] => 0,\n            // jedan broj: nema šta da se bira\n            [only] => *only,\n            // uzmi levi ili desni; ostatak igra protivnik, pa se njegova\n            // razlika oduzima\n            [first, .., last] => {\n                let take_left = first - lead(&row[1..]);\n                let take_right = last - lead(&row[..row.len() - 1]);\n                take_left.max(take_right)\n            }\n        }\n    }\n\n    // nula je izjednačeno, a to se računa kao pobeda prvog\n    lead(&nums) >= 0\n}\n",
  "single_row": "/// Da li prvi igrač može da skupi bar koliko i drugi.\npub fn predict_the_winner(nums: Vec<i32>) -> bool {\n    let n = nums.len();\n    // Paran broj polja: prvi može da uzme sva parna ili sva neparna mesta,\n    // pa izabere skuplja. Zato nikad ne gubi.\n    if n & 1 == 0 {\n        return true;\n    }\n    // lead[r]: najbolja razlika nad delom l..=r, za trenutni početak l.\n    // Na početku je svuda deo od jednog broja, dakle sam taj broj.\n    let mut lead = nums.clone();\n    for l in (0..n - 1).rev() {\n        for r in l + 1..n {\n            // lead[r] je još iz prethodnog kruga, dakle za deo l+1..=r,\n            // a lead[r - 1] je već prepisan i važi za deo l..=r-1\n            let take_left = nums[l] - lead[r];\n            let take_right = nums[r] - lead[r - 1];\n            lead[r] = take_left.max(take_right);\n        }\n    }\n    // nula je izjednačeno, a to se računa kao pobeda prvog\n    lead[n - 1] >= 0\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 3,
    "recursion": 33.4,
    "interval_table": 115.7,
    "single_row": 44.1,
    "row_always": 43.3
   },
   {
    "n": 5,
    "recursion": 80.5,
    "interval_table": 168.9,
    "single_row": 54.6,
    "row_always": 52.7
   },
   {
    "n": 10,
    "recursion": 2107.3,
    "interval_table": 393.1,
    "single_row": 20.8,
    "row_always": 105.4
   },
   {
    "n": 15,
    "recursion": 66638.4,
    "interval_table": 637.1,
    "single_row": 221.9,
    "row_always": 209.9
   },
   {
    "n": 19,
    "recursion": 1066149.9,
    "interval_table": 968.2,
    "single_row": 346.5,
    "row_always": 328.9
   },
   {
    "n": 20,
    "recursion": 2132640.3,
    "interval_table": 1022.6,
    "single_row": 22.5,
    "row_always": 363.5
   },
   {
    "n": 101,
    "recursion": null,
    "interval_table": 18373.9,
    "single_row": 12168.2,
    "row_always": 11895.3
   },
   {
    "n": 1001,
    "recursion": null,
    "interval_table": 2286840,
    "single_row": 1306770.8,
    "row_always": 1305181.8
   }
  ]
 },
 "concepts": [
  [
   "Teme",
   [
    [
     "Array",
     "niz.html"
    ],
    [
     "Dynamic programming",
     "dinamicko-programiranje.html"
    ],
    [
     "Game theory",
     "teorija-igara.html"
    ],
    [
     "Recursion",
     "rekurzija.html"
    ]
   ]
  ],
  [
   "Tehnike",
   [
    [
     "Interval DP",
     "dp-po-intervalima.html"
    ],
    [
     "Minimax",
     "minimaks.html"
    ],
    [
     "Parity",
     "parnost.html"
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
    ],
    [
     "Matrix",
     "matrica.html"
    ],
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
     "clone",
     "clone.html"
    ],
    [
     "match",
     "match.html"
    ],
    [
     "rev",
     "rev.html"
    ],
    [
     "Slice",
     "isecak.html"
    ],
    [
     "Slice patterns",
     "sabloni-isecaka.html"
    ]
   ]
  ]
 ]
};
