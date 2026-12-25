// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "brute_force": "/// Rekurzija proba obe odluke; današnja prodaja troši i sutrašnji dan.\npub fn max_profit(prices: Vec<i32>) -> i32 {\n    /// Najviše što se od ovog dana može dobiti, sa akcijom ili bez nje.\n    fn best(prices: &[i32], holding: bool) -> i32 {\n        let Some((&price, rest)) = prices.split_first() else {\n            return 0;\n        };\n        // Ne radi ništa: sutra je stanje isto.\n        let wait = best(rest, holding);\n        let trade = if holding {\n            // Sutra je pauza. Ako sutra ne postoji, ostaje prazan deo.\n            let after_pause = rest.get(1..).unwrap_or_default();\n            price + best(after_pause, false)\n        } else {\n            best(rest, true) - price\n        };\n        wait.max(trade)\n    }\n    best(&prices, false)\n}\n",
  "every_purchase": "/// Najbolja zarada do svakog dana se pamti, pa se početak ne računa ponovo.\npub fn max_profit(prices: Vec<i32>) -> i32 {\n    // done[k]: najveća zarada kad se trguje samo u prvih k dana.\n    let mut done = vec![0; prices.len() + 1];\n    for (sell, &price) in prices.iter().enumerate() {\n        // Ako se danas ne prodaje, ostaje jučerašnji odgovor.\n        let mut best = done[sell];\n        for buy in 0..sell {\n            // Dan pre kupovine je pauza, pa se računa bez njega. Pre dana 0\n            // nema ničega, i tu je zarada takođe nula.\n            let before = done[buy.saturating_sub(1)];\n            best = best.max(before + price - prices[buy]);\n        }\n        done[sell + 1] = best;\n    }\n    done[prices.len()]\n}\n",
  "states": "/// Pauza je posebno stanje: iz „upravo prodao“ se ne može u kupovinu.\npub fn max_profit(prices: Vec<i32>) -> i32 {\n    // Prvi dan: kupljeno, kupljeno pa odmah prodato, ništa.\n    let (mut hold, mut sold, mut free) = (-prices[0], 0, 0);\n    for price in &prices[1..] {\n        // Desna strana se cela izračuna iz jučerašnjih vrednosti.\n        (hold, sold, free) = (\n            // Akcija je tu od ranije, ili se kupuje posle pauze.\n            hold.max(free - price),\n            // Današnja prodaja; sutra odavde nema kupovine.\n            hold + price,\n            // Pauza je prošla, ili je i juče bio slobodan.\n            free.max(sold),\n        );\n    }\n    // Neprodata akcija na kraju ne vredi ništa.\n    sold.max(free)\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 3,
    "brute_force": 38.8,
    "every_purchase": 46.2,
    "states": 12.1
   },
   {
    "n": 10,
    "brute_force": 1751.2,
    "every_purchase": 114.3,
    "states": 20.3
   },
   {
    "n": 20,
    "brute_force": 487016.4,
    "every_purchase": 293.3,
    "states": 32.5
   },
   {
    "n": 100,
    "brute_force": null,
    "every_purchase": 5473.1,
    "states": 139
   },
   {
    "n": 1000,
    "brute_force": null,
    "every_purchase": 484330.2,
    "states": 1319.5
   },
   {
    "n": 5000,
    "brute_force": null,
    "every_purchase": 11875101.7,
    "states": 6419.9
   }
  ],
  "walk": [
   {
    "n": 3,
    "brute_force": 38.8,
    "every_purchase": 42.4,
    "states": 12.1
   },
   {
    "n": 10,
    "brute_force": 1747.9,
    "every_purchase": 108.2,
    "states": 20.3
   },
   {
    "n": 20,
    "brute_force": 488275.3,
    "every_purchase": 289.7,
    "states": 32.6
   },
   {
    "n": 100,
    "brute_force": null,
    "every_purchase": 5355.3,
    "states": 133.6
   },
   {
    "n": 1000,
    "brute_force": null,
    "every_purchase": 485929.5,
    "states": 1289
   },
   {
    "n": 5000,
    "brute_force": null,
    "every_purchase": 11858410.3,
    "states": 6415
   }
  ],
  "falling": [
   {
    "n": 3,
    "brute_force": 40,
    "every_purchase": 44.3,
    "states": 12.1
   },
   {
    "n": 10,
    "brute_force": 1929.2,
    "every_purchase": 99.7,
    "states": 21.4
   },
   {
    "n": 20,
    "brute_force": 487156.1,
    "every_purchase": 252.1,
    "states": 32.5
   },
   {
    "n": 100,
    "brute_force": null,
    "every_purchase": 5137.2,
    "states": 134.1
   },
   {
    "n": 1000,
    "brute_force": null,
    "every_purchase": 478752.5,
    "states": 1310.9
   },
   {
    "n": 5000,
    "brute_force": null,
    "every_purchase": 11860738.3,
    "states": 6421.5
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
     "Vec",
     "vec.html"
    ]
   ]
  ],
  [
   "Iz Rusta",
   [
    [
     "enumerate",
     "enumerate.html"
    ],
    [
     "get",
     "get.html"
    ],
    [
     "let else",
     "let-else.html"
    ],
    [
     "Slice",
     "isecak.html"
    ],
    [
     "split_first and split_last",
     "split-first.html"
    ]
   ]
  ]
 ]
};
