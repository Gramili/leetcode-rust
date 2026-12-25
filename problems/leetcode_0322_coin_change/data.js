// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "bits": "/// U sloju `count` bit s znači: s se plaća sa tačno toliko, ne sa manje.\npub fn coin_change(coins: Vec<i32>, amount: i32) -> i32 {\n    if amount == 0 {\n        return 0;\n    }\n    let amount = amount as usize;\n    let words = amount / 64 + 1;\n    let mut seen = vec![0_u64; words];\n    let mut layer = vec![0_u64; words];\n    // sa nula kovanica se plaća samo iznos nula\n    seen[0] = 1;\n    layer[0] = 1;\n    let coins: Vec<usize> = coins.into_iter().map(|c| c as usize).collect();\n    for count in 1.. {\n        let mut next = vec![0_u64; words];\n        for &coin in coins.iter().filter(|&&c| c <= amount) {\n            // pomeranje za coin: cele reči, pa ostatak unutar reči\n            let (jump, shift) = (coin / 64, coin % 64);\n            for (to, &from) in next[jump..].iter_mut().zip(&layer) {\n                *to |= from << shift;\n            }\n            if shift > 0 {\n                // gornji bitovi prelaze u sledeću reč\n                let above = next.iter_mut().skip(jump + 1);\n                for (to, &from) in above.zip(&layer) {\n                    *to |= from >> (64 - shift);\n                }\n            }\n        }\n        // ostaju samo iznosi koji se ranije nisu mogli platiti\n        let mut any = 0;\n        for (new, old) in next.iter_mut().zip(&mut seen) {\n            *new &= !*old;\n            *old |= *new;\n            any |= *new;\n        }\n        if seen[amount / 64] >> (amount % 64) & 1 == 1 {\n            return count;\n        }\n        if any == 0 {\n            return -1;\n        }\n        layer = next;\n    }\n    unreachable!(\"svaki sloj doda bar jedan iznos, a iznosa je konačno\")\n}\n",
  "layers": "/// Sloj po sloj; sloj u kom se pojavi nula je odgovor.\npub fn coin_change(coins: Vec<i32>, amount: i32) -> i32 {\n    if amount == 0 {\n        return 0;\n    }\n    let mut seen = vec![false; amount as usize + 1];\n    // ostaci do kojih se stiže sa tačno `count` kovanica\n    let mut layer = vec![amount];\n    let mut count = 0;\n    while !layer.is_empty() {\n        count += 1;\n        let mut next = Vec::new();\n        for &from in &layer {\n            for &coin in &coins {\n                // prevelika vrednost se ovde sama preskoči\n                if coin > from {\n                    continue;\n                }\n                let rest = from - coin;\n                if rest == 0 {\n                    // prvi dolazak do nule je i najkraći\n                    return count;\n                }\n                // ostatak iz ranijeg sloja se odavde ne može popraviti\n                if !seen[rest as usize] {\n                    seen[rest as usize] = true;\n                    next.push(rest);\n                }\n            }\n        }\n        layer = next;\n    }\n    // nema nijednog novog ostatka, a nula nije dostignuta\n    -1\n}\n",
  "search": "/// Svaki izbor kovanica, uz odsecanje po najboljem nađenom broju kovanica.\npub fn coin_change(coins: Vec<i32>, amount: i32) -> i32 {\n    /// `coins` su vrednosti koje još smeju da se uzmu, od najveće.\n    fn pay(coins: &[i32], rest: i32, used: i32, best: &mut i32) {\n        if rest == 0 {\n            // dovde se stiže samo ako je izbor bolji od dosadašnjeg\n            *best = used;\n            return;\n        }\n        let Some((&coin, smaller)) = coins.split_first() else {\n            return; // nešto je ostalo, a vrednosti više nema\n        };\n        // najviše kovanica ove vrednosti, pa jedna manje, sve do nijedne\n        for take in (0..=rest / coin).rev() {\n            let left = rest - take * coin;\n            // ostatak traži bar još jednu; a ko uzme manje ovih, mora da\n            // doda bar toliko sitnijih, pa se petlja prekida\n            if used + take + i32::from(left > 0) >= *best {\n                break;\n            }\n            pay(smaller, left, used + take, best);\n        }\n    }\n\n    let mut coins = coins;\n    coins.sort_unstable_by(|a, b| b.cmp(a));\n    // više od amount kovanica nikad ne treba, pa ovo znači „još ništa“\n    let mut best = amount + 1;\n    pay(&coins, amount, 0, &mut best);\n    if best > amount { -1 } else { best }\n}\n",
  "table": "/// Najmanji broj kovanica za svaki iznos od 0 do amount.\npub fn coin_change(coins: Vec<i32>, amount: i32) -> i32 {\n    // iznos je najviše 10.000, pa svaki broj kovanica staje u i16\n    let never = amount as i16 + 1;\n    let amount = amount as usize;\n    // fewest[s] je odgovor za iznos s; never znači „zasad ne može“\n    let mut fewest = vec![never; amount + 1];\n    fewest[0] = 0;\n    for coin in coins {\n        let coin = coin as usize;\n        // Deo dug coin čita samo deo ispred sebe, a taj je već gotov i\n        // sme da sadrži ovu istu kovanicu. Unutar dela niko ne čeka\n        // drugog, pa procesor radi osam iznosa odjednom.\n        for start in (coin..=amount).step_by(coin) {\n            let (done, rest) = fewest.split_at_mut(start);\n            for (now, old) in rest.iter_mut().zip(&done[start - coin..]) {\n                // ili bez ove kovanice, ili jedna i najbolje za ostatak\n                *now = (*now).min(old + 1);\n            }\n        }\n    }\n    // više od amount kovanica nikad ne treba, pa never nije odgovor\n    if fewest[amount] == never {\n        -1\n    } else {\n        i32::from(fewest[amount])\n    }\n}\n"
 },
 "bench": {
  "any": [
   {
    "n": 30,
    "search": 315,
    "table": 875,
    "layers": 1020,
    "bits": 446,
    "simple": 676,
    "by_sum": 711
   },
   {
    "n": 100,
    "search": 502,
    "table": 1296,
    "layers": 2784,
    "bits": 597,
    "simple": 1713,
    "by_sum": 1927
   },
   {
    "n": 300,
    "search": 900,
    "table": 1830,
    "layers": 6331,
    "bits": 913,
    "simple": 4738,
    "by_sum": 4835
   },
   {
    "n": 1000,
    "search": 2385,
    "table": 2878,
    "layers": 15626,
    "bits": 1614,
    "simple": 15347,
    "by_sum": 14025
   },
   {
    "n": 3000,
    "search": 6420,
    "table": 4925,
    "layers": 33208,
    "bits": 2831,
    "simple": 45434,
    "by_sum": 40132
   },
   {
    "n": 10000,
    "search": 18580,
    "table": 11126,
    "layers": 80509,
    "bits": 7799,
    "simple": 151151,
    "by_sum": 131138
   }
  ],
  "money": [
   {
    "n": 30,
    "search": 267,
    "table": 364,
    "layers": 479,
    "bits": 302,
    "simple": 304,
    "by_sum": 434
   },
   {
    "n": 100,
    "search": 290,
    "table": 958,
    "layers": 1593,
    "bits": 467,
    "simple": 950,
    "by_sum": 1172
   },
   {
    "n": 300,
    "search": 350,
    "table": 2653,
    "layers": 3244,
    "bits": 672,
    "simple": 3253,
    "by_sum": 3423
   },
   {
    "n": 1000,
    "search": 475,
    "table": 8669,
    "layers": 10585,
    "bits": 1353,
    "simple": 12621,
    "by_sum": 11540
   },
   {
    "n": 3000,
    "search": 723,
    "table": 25928,
    "layers": 25135,
    "bits": 3228,
    "simple": 44253,
    "by_sum": 36762
   },
   {
    "n": 10000,
    "search": 1225,
    "table": 86429,
    "layers": 98519,
    "bits": 9858,
    "simple": 168486,
    "by_sum": 132378
   }
  ],
  "small": [
   {
    "n": 30,
    "search": 248,
    "table": 558,
    "layers": 654,
    "bits": 370,
    "simple": 578,
    "by_sum": 501
   },
   {
    "n": 100,
    "search": 254,
    "table": 1643,
    "layers": 2235,
    "bits": 952,
    "simple": 1874,
    "by_sum": 1471
   },
   {
    "n": 300,
    "search": 359,
    "table": 4732,
    "layers": 7150,
    "bits": 3528,
    "simple": 5571,
    "by_sum": 4296
   },
   {
    "n": 1000,
    "search": 740,
    "table": 15386,
    "layers": 22658,
    "bits": 20009,
    "simple": 18417,
    "by_sum": 13946
   },
   {
    "n": 3000,
    "search": 1731,
    "table": 45025,
    "layers": 68392,
    "bits": 97526,
    "simple": 55013,
    "by_sum": 41650
   },
   {
    "n": 10000,
    "search": 5284,
    "table": 148940,
    "layers": 226120,
    "bits": 932326,
    "simple": 183813,
    "by_sum": 138615
   }
  ],
  "none": [
   {
    "n": 30,
    "search": 1231573,
    "table": 717,
    "layers": 593,
    "bits": 899,
    "simple": 626,
    "by_sum": 681
   },
   {
    "n": 100,
    "search": 6334183,
    "table": 1116,
    "layers": 2036,
    "bits": 859,
    "simple": 1674,
    "by_sum": 1908
   },
   {
    "n": 300,
    "search": null,
    "table": 1589,
    "layers": 5423,
    "bits": 1182,
    "simple": 4720,
    "by_sum": 4824
   },
   {
    "n": 1000,
    "search": null,
    "table": 2580,
    "layers": 14183,
    "bits": 2706,
    "simple": 15308,
    "by_sum": 13997
   },
   {
    "n": 3000,
    "search": null,
    "table": 4475,
    "layers": 36108,
    "bits": 6150,
    "simple": 45487,
    "by_sum": 40162
   },
   {
    "n": 10000,
    "search": null,
    "table": 10170,
    "layers": 101287,
    "bits": 23893,
    "simple": 150985,
    "by_sum": 131151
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
     "Backtracking",
     "vracanje-unazad.html"
    ],
    [
     "Bitmask",
     "bitmaska.html"
    ],
    [
     "Breadth-first search",
     "pretraga-u-sirinu.html"
    ],
    [
     "Dynamic programming",
     "dinamicko-programiranje.html"
    ],
    [
     "Knapsack",
     "problem-ranca.html"
    ],
    [
     "Pruning",
     "odsecanje.html"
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
     "split_at_mut",
     "split-at-mut.html"
    ],
    [
     "split_first and split_last",
     "split-first.html"
    ],
    [
     "step_by",
     "step-by.html"
    ],
    [
     "zip",
     "zip.html"
    ]
   ]
  ]
 ]
};
