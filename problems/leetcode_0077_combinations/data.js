// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "all_masks": "pub fn combine(n: i32, k: i32) -> Vec<Vec<i32>> {\n    // Broj kombinacija „n nad k“. Posle svakog koraka je ceo broj, jer je\n    // tada tačno „n nad i + 1“. Mesto se zato zauzima jednom, unapred.\n    let count = (0..k).fold(1, |c, i| c * (n - i) / (i + 1));\n    let mut found = Vec::with_capacity(count as usize);\n\n    // Svaka maska od n bitova je jedan podskup: bit x - 1 kaže da li je\n    // broj x izabran.\n    for mask in 0_u32..1 << n {\n        // Podskup je kombinacija od k brojeva ako ima tačno k jedinica.\n        // Sve ostale maske su uzaludan posao.\n        if mask.count_ones() == k as u32 {\n            let mut combo = Vec::with_capacity(k as usize);\n            // Broj ulazi ako je njegov bit jednak 1.\n            combo.extend((1..=n).filter(|x| mask >> (x - 1) & 1 == 1));\n            found.push(combo);\n        }\n    }\n    found\n}\n",
  "backtracking": "pub fn combine(n: i32, k: i32) -> Vec<Vec<i32>> {\n    /// Dopunjava `chosen` brojevima do `n`, dok ih ne bude `k`.\n    fn extend(\n        // Najmanji broj koji još sme da se uzme.\n        from: i32,\n        n: i32,\n        k: i32,\n        chosen: &mut Vec<i32>,\n        found: &mut Vec<Vec<i32>>,\n    ) {\n        // Koliko brojeva još nedostaje.\n        let need = k - chosen.len() as i32;\n        if need == 0 {\n            // U rezultat ide kopija, jer se `chosen` odmah zatim menja.\n            found.push(chosen.clone());\n            return;\n        }\n        // Odsecanje je u gornjoj granici. Posle broja x mora da ostane još\n        // need - 1 većih, pa x sme da bude najviše n - need + 1.\n        for x in from..=n - need + 1 {\n            chosen.push(x);\n            // Sledeći broj je veći od x, pa isti izbor ne može da se\n            // pojavi još jednom, u drugom redosledu.\n            extend(x + 1, n, k, chosen, found);\n            // Skini x, da na isto mesto može da dođe sledeći.\n            chosen.pop();\n        }\n    }\n\n    // Broj kombinacija „n nad k“, da se mesto zauzme jednom, unapred.\n    let count = (0..k).fold(1, |c, i| c * (n - i) / (i + 1));\n    let mut found = Vec::with_capacity(count as usize);\n    let mut chosen = Vec::with_capacity(k as usize);\n    extend(1, n, k, &mut chosen, &mut found);\n    found\n}\n",
  "gosper": "pub fn combine(n: i32, k: i32) -> Vec<Vec<i32>> {\n    // Broj kombinacija „n nad k“, da se mesto zauzme jednom, unapred.\n    let count = (0..k).fold(1, |c, i| c * (n - i) / (i + 1));\n    let mut found = Vec::with_capacity(count as usize);\n\n    // Najmanja maska sa k jedinica: sve su na desnom kraju. Bit x - 1\n    // znači da je izabran broj x.\n    let mut mask = (1_u32 << k) - 1;\n    while mask < 1 << n {\n        // Prepiši maskom izabrane brojeve, od najmanjeg.\n        let mut combo = Vec::with_capacity(k as usize);\n        let mut rest = mask;\n        while rest != 0 {\n            combo.push(rest.trailing_zeros() as i32 + 1);\n            // Ugasi najnižu jedinicu.\n            rest &= rest - 1;\n        }\n        found.push(combo);\n\n        // Sabiranje najniže jedinice gasi celu najnižu grupu jedinica, a\n        // prenos pali prvu nulu iznad nje.\n        let shift = mask.trailing_zeros();\n        let moved = mask + (1 << shift);\n        // Bitovi koji su se promenili: grupa i ta nula. Jedna jedinica je\n        // otišla gore, pa ih na desni kraj treba vratiti dve manje.\n        mask = moved | (mask ^ moved) >> (shift + 2);\n    }\n    found\n}\n",
  "next_combination": "pub fn combine(n: i32, k: i32) -> Vec<Vec<i32>> {\n    // Broj kombinacija „n nad k“, da se mesto zauzme jednom, unapred.\n    let count = (0..k).fold(1, |c, i| c * (n - i) / (i + 1));\n    let mut found = Vec::with_capacity(count as usize);\n\n    // Najmanja kombinacija po redu: 1, 2, ..., k.\n    let mut combo: Vec<i32> = (1..=k).collect();\n    let k = k as usize;\n    loop {\n        found.push(combo.clone());\n\n        // Desno od mesta i ima još k - 1 - i mesta, i sva traže veći broj.\n        // Na mestu i zato može da stoji najviše n - (k - 1 - i).\n        let highest = |i: usize| n - (k - 1 - i) as i32;\n\n        // Najdesnije mesto koje još nije na svojoj granici. Ako takvog\n        // nema, ovo je bila poslednja kombinacija.\n        let Some(i) = (0..k).rposition(|i| combo[i] < highest(i)) else {\n            return found;\n        };\n\n        // Povećaj ga za jedan, a desno od njega stavi najmanje što sme:\n        // uzastopne brojeve.\n        combo[i] += 1;\n        for j in i + 1..k {\n            combo[j] = combo[j - 1] + 1;\n        }\n    }\n}\n"
 },
 "bench": {
  "half": [
   {
    "n": 4,
    "all_masks": 231.4,
    "backtracking": 262,
    "gosper": 208.4,
    "next_combination": 229.6
   },
   {
    "n": 6,
    "all_masks": 762,
    "backtracking": 747.1,
    "gosper": 590.9,
    "next_combination": 654
   },
   {
    "n": 8,
    "all_masks": 2890.7,
    "backtracking": 2463.1,
    "gosper": 2018.7,
    "next_combination": 2121.6
   },
   {
    "n": 10,
    "all_masks": 12988.9,
    "backtracking": 9776.2,
    "gosper": 8243.9,
    "next_combination": 8387.7
   },
   {
    "n": 12,
    "all_masks": 71514.5,
    "backtracking": 35392.3,
    "gosper": 30950.5,
    "next_combination": 30503.2
   },
   {
    "n": 16,
    "all_masks": 1117111.6,
    "backtracking": 448341.2,
    "gosper": 399464.8,
    "next_combination": 380795.1
   },
   {
    "n": 20,
    "all_masks": 17220631,
    "backtracking": 6606246.5,
    "gosper": 6105998,
    "next_combination": 5649607.5
   }
  ],
  "two": [
   {
    "n": 4,
    "all_masks": 231.4,
    "backtracking": 254.4,
    "gosper": 208.4,
    "next_combination": 230
   },
   {
    "n": 6,
    "all_masks": 596.3,
    "backtracking": 556.1,
    "gosper": 453.8,
    "next_combination": 496.5
   },
   {
    "n": 8,
    "all_masks": 1432.1,
    "backtracking": 971,
    "gosper": 810.5,
    "next_combination": 872.2
   },
   {
    "n": 10,
    "all_masks": 3858.3,
    "backtracking": 1507.2,
    "gosper": 1279.7,
    "next_combination": 1362.5
   },
   {
    "n": 12,
    "all_masks": 12174.2,
    "backtracking": 2166.4,
    "gosper": 1855,
    "next_combination": 1949.8
   },
   {
    "n": 16,
    "all_masks": 160370.1,
    "backtracking": 4358.1,
    "gosper": 3781.4,
    "next_combination": 3893.4
   },
   {
    "n": 20,
    "all_masks": 2487037.6,
    "backtracking": 6764.8,
    "gosper": 5919.3,
    "next_combination": 6075.2
   }
  ],
  "all_but_two": [
   {
    "n": 4,
    "all_masks": 231.2,
    "backtracking": 253.4,
    "gosper": 208.2,
    "next_combination": 228.1
   },
   {
    "n": 6,
    "all_masks": 620.8,
    "backtracking": 594,
    "gosper": 481.9,
    "next_combination": 496.5
   },
   {
    "n": 8,
    "all_masks": 1559.9,
    "backtracking": 1157.1,
    "gosper": 911.4,
    "next_combination": 927.9
   },
   {
    "n": 10,
    "all_masks": 4102,
    "backtracking": 1983.6,
    "gosper": 1508.2,
    "next_combination": 1479.7
   },
   {
    "n": 12,
    "all_masks": 12420,
    "backtracking": 3152.2,
    "gosper": 2285.7,
    "next_combination": 2284.7
   },
   {
    "n": 16,
    "all_masks": 161027.2,
    "backtracking": 7134.7,
    "gosper": 5175.8,
    "next_combination": 4848.5
   },
   {
    "n": 20,
    "all_masks": 2485946.8,
    "backtracking": 12753,
    "gosper": 9049.9,
    "next_combination": 8109.1
   }
  ]
 },
 "concepts": [
  [
   "Teme",
   [
    [
     "Binomial coefficients",
     "binomni-koeficijenti.html"
    ],
    [
     "Bit manipulation",
     "operacije-nad-bitovima.html"
    ],
    [
     "Combinations",
     "kombinacije.html"
    ],
    [
     "Lexicographic order",
     "leksikografski-poredak.html"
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
     "Gosper's hack",
     "gosperov-postupak.html"
    ],
    [
     "In-place modification",
     "izmena-u-mestu.html"
    ],
    [
     "Pruning",
     "odsecanje.html"
    ],
    [
     "Recursion",
     "rekurzija.html"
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
     "fold",
     "fold.html"
    ],
    [
     "let else",
     "let-else.html"
    ],
    [
     "push and pop",
     "push-i-pop.html"
    ],
    [
     "rposition",
     "rposition.html"
    ],
    [
     "trailing_zeros and count_ones",
     "trailing-zeros-i-count-ones.html"
    ],
    [
     "with_capacity",
     "with-capacity.html"
    ]
   ]
  ]
 ]
};
