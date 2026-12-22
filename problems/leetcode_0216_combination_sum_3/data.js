// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "all_masks": "/// Izbor je broj od devet bitova: bit `d - 1` kaže da li je uzeta cifra d.\npub fn combination_sum3(k: i32, n: i32) -> Vec<Vec<i32>> {\n    let digits = |mask: u32| (1..=9).filter(move |d| mask >> (d - 1) & 1 == 1);\n    (0..1_u32 << 9)\n        // broj jedinica je broj cifara, i to je najjeftinije pitanje\n        .filter(|mask| mask.count_ones() == k as u32)\n        .filter(|&mask| digits(mask).sum::<i32>() == n)\n        // tek dobra maska se prepiše u spisak cifara\n        .map(|mask| digits(mask).collect())\n        .collect()\n}\n",
  "backtracking": "/// Cifre se biraju rastuće, pa svaki izbor nastaje tačno jednom.\npub fn combination_sum3(k: i32, n: i32) -> Vec<Vec<i32>> {\n    /// Dopuni `chosen` sa još `need` cifara, od `from` naviše, zbira `left`.\n    fn extend(\n        from: i32,\n        need: i32,\n        left: i32,\n        chosen: &mut Vec<i32>, // dosadašnje cifre\n        found: &mut Vec<Vec<i32>>,\n    ) {\n        if need == 0 {\n            found.push(chosen.clone()); // zbir je već proveren pre ulaska\n            return;\n        }\n        // posle ove cifre ostaje da se izabere još toliko\n        let after = need - 1;\n        // najveći mogući ostatak: 9 + 8 + ..., ukupno `after` cifara\n        let most = after * (19 - after) / 2;\n        for digit in from..=9 {\n            let rest = left - digit;\n            // najmanji mogući ostatak: prvih `after` cifara posle ove\n            let least = after * (2 * digit + after + 1) / 2;\n            if rest < least {\n                break; // previše; sa većom cifrom je još gore\n            }\n            if rest > most {\n                continue; // premalo; veća cifra još može da pomogne\n            }\n            chosen.push(digit);\n            extend(digit + 1, after, rest, chosen, found);\n            chosen.pop();\n        }\n    }\n    let mut found = Vec::new();\n    extend(1, k, n, &mut Vec::with_capacity(k as usize), &mut found);\n    found\n}\n",
  "sum_table": "/// Polje `table[c][s]` sadrži sve izbore od c cifara sa zbirom s, među do\n/// sada ponuđenim ciframa. Izbor je maska: bit d - 1 znači cifru d.\npub fn combination_sum3(k: i32, n: i32) -> Vec<Vec<i32>> {\n    let (k, n) = (k as usize, n as usize);\n    let mut table = vec![vec![Vec::<u16>::new(); n + 1]; k + 1];\n    // pre prve cifre postoji samo prazan izbor, sa zbirom nula\n    table[0][0].push(0);\n    for digit in 1..=9 {\n        // Od većeg broja cifara ka manjem: polje iz kog se čita još nije\n        // menjano, pa ista cifra ne može da uđe dvaput.\n        for count in (1..=k).rev() {\n            let (fewer, same) = table.split_at_mut(count);\n            for sum in digit..=n {\n                let without = &fewer[count - 1][sum - digit];\n                let with = without.iter().map(|mask| mask | 1 << (digit - 1));\n                same[0][sum].extend(with);\n            }\n        }\n    }\n    let digits = |mask: u16| (1..=9).filter(move |d| mask >> (d - 1) & 1 == 1);\n    let found = table[k][n].iter();\n    found.map(|&mask| digits(mask).collect()).collect()\n}\n"
 },
 "bench": {
  "mixed": [
   {
    "n": 10,
    "all_masks": 1419.8,
    "sum_table": 2429.5,
    "backtracking": 197
   },
   {
    "n": 15,
    "all_masks": 1453,
    "sum_table": 4090.4,
    "backtracking": 246.2
   },
   {
    "n": 20,
    "all_masks": 1482.9,
    "sum_table": 5501.4,
    "backtracking": 280.7
   },
   {
    "n": 25,
    "all_masks": 1516.3,
    "sum_table": 7090.5,
    "backtracking": 296.8
   },
   {
    "n": 30,
    "all_masks": 1504.7,
    "sum_table": 8353.1,
    "backtracking": 276.8
   },
   {
    "n": 45,
    "all_masks": 1400.2,
    "sum_table": 14567.9,
    "backtracking": 169.6
   }
  ],
  "three": [
   {
    "n": 10,
    "all_masks": 1523.9,
    "sum_table": 1604.1,
    "backtracking": 315.3
   },
   {
    "n": 15,
    "all_masks": 1636.5,
    "sum_table": 2733.4,
    "backtracking": 509.8
   },
   {
    "n": 20,
    "all_masks": 1530.9,
    "sum_table": 3365.6,
    "backtracking": 327.4
   },
   {
    "n": 25,
    "all_masks": 1444.4,
    "sum_table": 3890.6,
    "backtracking": 161.1
   },
   {
    "n": 30,
    "all_masks": 1435,
    "sum_table": 4221.2,
    "backtracking": 162.6
   },
   {
    "n": 45,
    "all_masks": 1398.3,
    "sum_table": 6846,
    "backtracking": 163
   }
  ],
  "four": [
   {
    "n": 10,
    "all_masks": 1535.3,
    "sum_table": 1853.1,
    "backtracking": 213.8
   },
   {
    "n": 15,
    "all_masks": 1679.6,
    "sum_table": 3226.9,
    "backtracking": 441
   },
   {
    "n": 20,
    "all_masks": 1846.2,
    "sum_table": 4718.7,
    "backtracking": 713.5
   },
   {
    "n": 25,
    "all_masks": 1676.4,
    "sum_table": 5732.1,
    "backtracking": 476.1
   },
   {
    "n": 30,
    "all_masks": 1526,
    "sum_table": 6495.5,
    "backtracking": 219.7
   },
   {
    "n": 45,
    "all_masks": 1508.2,
    "sum_table": 10506.1,
    "backtracking": 162.8
   }
  ]
 },
 "concepts": [
  [
   "Teme",
   [
    [
     "Combinations",
     "kombinacije.html"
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
     "Backtracking",
     "vracanje-unazad.html"
    ],
    [
     "Bitmask",
     "bitmaska.html"
    ],
    [
     "Brute force",
     "gruba-sila.html"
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
     "Bitmask",
     "bitmaska.html"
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
     "Bit shifts",
     "pomeranje-bitova.html"
    ],
    [
     "clone",
     "clone.html"
    ],
    [
     "extend",
     "extend.html"
    ],
    [
     "push and pop",
     "push-i-pop.html"
    ],
    [
     "split_at_mut",
     "split-at-mut.html"
    ],
    [
     "sum and product",
     "sum-i-product.html"
    ],
    [
     "trailing_zeros and count_ones",
     "trailing-zeros-i-count-ones.html"
    ]
   ]
  ]
 ]
};
