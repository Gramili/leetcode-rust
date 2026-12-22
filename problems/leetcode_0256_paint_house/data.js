// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "brute_force": "/// Za svaku kuću obe boje koje sused nema, i za svaku ceo nastavak.\npub fn min_cost(costs: Vec<Vec<i32>>) -> i32 {\n    /// Najjeftinije bojenje ostatka ulice, kad je kuća pre njega `last`.\n    fn paint(houses: &[Vec<i32>], last: usize) -> i32 {\n        let Some((house, rest)) = houses.split_first() else {\n            return 0;\n        };\n        let allowed = (0..3).filter(|&color| color != last);\n        let totals = allowed.map(|color| house[color] + paint(rest, color));\n        totals.min().unwrap_or(0)\n    }\n\n    // boja 3 ne postoji, pa prva kuća sme da bude bilo koja\n    paint(&costs, 3)\n}\n",
  "table": "/// Polje postaje najmanji zbir za kuće do te, kad je ona baš te boje.\npub fn min_cost(mut costs: Vec<Vec<i32>>) -> i32 {\n    for i in 1..costs.len() {\n        // gotovi redovi levo, a red koji se menja desno\n        let (done, rest) = costs.split_at_mut(i);\n        let before = &done[i - 1];\n        for (color, total) in rest[0].iter_mut().enumerate() {\n            // druge dve boje, ukrug: posle 2 dolazi opet 0\n            let (a, b) = ((color + 1) % 3, (color + 2) % 3);\n            *total += before[a].min(before[b]);\n        }\n    }\n    let last = costs.last();\n    last.and_then(|row| row.iter().min()).copied().unwrap_or(0)\n}\n",
  "three_sums": "/// O svim ranijim kućama je dovoljno znati ova tri broja.\npub fn min_cost(costs: Vec<Vec<i32>>) -> i32 {\n    let (mut red, mut blue, mut green) = (0, 0, 0);\n    for house in &costs {\n        // svaka kuća ima tačno tri cene, pa je ovo uvek ispunjeno\n        if let [r, b, g] = house[..] {\n            // cela desna strana se računa iz starih zbirova\n            (red, blue, green) = (\n                r + blue.min(green), // pre crvene sme plava ili zelena\n                b + red.min(green),\n                g + red.min(blue),\n            );\n        }\n    }\n    red.min(blue).min(green)\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 1,
    "brute_force": 22.5,
    "table": 15.8,
    "three_sums": 12.7
   },
   {
    "n": 2,
    "brute_force": 50,
    "table": 30.1,
    "three_sums": 19.2
   },
   {
    "n": 5,
    "brute_force": 364.2,
    "table": 76,
    "three_sums": 37.5
   },
   {
    "n": 10,
    "brute_force": 11196,
    "table": 156.3,
    "three_sums": 70.6
   },
   {
    "n": 15,
    "brute_force": 355172.1,
    "table": 226.8,
    "three_sums": 100.1
   },
   {
    "n": 20,
    "brute_force": 11495338,
    "table": 304.1,
    "three_sums": 133.5
   },
   {
    "n": 50,
    "brute_force": null,
    "table": 780.4,
    "three_sums": 326.4
   },
   {
    "n": 100,
    "brute_force": null,
    "table": 1537.8,
    "three_sums": 636.8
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
    ]
   ]
  ],
  [
   "Tehnike",
   [
    [
     "Brute force",
     "gruba-sila.html"
    ],
    [
     "In-place modification",
     "izmena-u-mestu.html"
    ],
    [
     "Recursion",
     "rekurzija.html"
    ],
    [
     "Rolling array",
     "jedan-red-tabele.html"
    ],
    [
     "State machine DP",
     "dp-sa-stanjima.html"
    ]
   ]
  ],
  [
   "Strukture podataka",
   [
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
     "if let",
     "if-let.html"
    ],
    [
     "let else",
     "let-else.html"
    ],
    [
     "Slice patterns",
     "sabloni-isecaka.html"
    ],
    [
     "split_at_mut",
     "split-at-mut.html"
    ],
    [
     "split_first and split_last",
     "split-first.html"
    ]
   ]
  ]
 ]
};
