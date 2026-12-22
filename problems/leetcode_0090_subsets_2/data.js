// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "backtracking": "pub fn subsets_with_dup(mut nums: Vec<i32>) -> Vec<Vec<i32>> {\n    /// Beleži `chosen` i sve što nastaje dodavanjem brojeva iz `rest`.\n    fn extend(\n        // Brojevi desno od poslednjeg izabranog.\n        rest: &[i32],\n        chosen: &mut Vec<i32>,\n        found: &mut Vec<Vec<i32>>,\n    ) {\n        // Svaki čvor stabla poziva je ispravan podskup, i prazan.\n        found.push(chosen.clone());\n\n        for (i, &x) in rest.iter().enumerate() {\n            // Isti broj je na ovom mestu već isproban. Bitno je i > 0:\n            // prvi ponuđeni sme da bude jednak onom koji je već izabran,\n            // jer tako nastaju podskupovi sa dva ista broja.\n            if i > 0 && x == rest[i - 1] {\n                continue;\n            }\n            chosen.push(x);\n            extend(&rest[i + 1..], chosen, found);\n            chosen.pop();\n        }\n    }\n\n    // Posle uređenja jednaki brojevi stoje jedan do drugog.\n    nums.sort_unstable();\n    let mut found = Vec::new();\n    let mut chosen = Vec::with_capacity(nums.len());\n    extend(&nums, &mut chosen, &mut found);\n    found\n}\n",
  "canonical_masks": "pub fn subsets_with_dup(mut nums: Vec<i32>) -> Vec<Vec<i32>> {\n    // Posle uređenja jednaki brojevi stoje jedan do drugog.\n    nums.sort_unstable();\n\n    // Bit i je 1 ako je broj na mestu i jednak onom ispred sebe.\n    let mut same = 0_u32;\n    for i in 1..nums.len() {\n        same |= u32::from(nums[i] == nums[i - 1]) << i;\n    }\n\n    (0_u32..1 << nums.len())\n        // Pravilo: od jednakih se uzimaju uvek prvi. Uzet broj čiji je\n        // jednak prethodnik preskočen kvari pravilo, i maska otpada.\n        // Pomeranje ulevo dovede bit prethodnika na naše mesto.\n        .filter(|mask| mask & same & !(mask << 1) == 0)\n        .map(|mask| {\n            let mut subset = Vec::with_capacity(mask.count_ones() as usize);\n            let mut rest = mask;\n            while rest != 0 {\n                subset.push(nums[rest.trailing_zeros() as usize]);\n                rest &= rest - 1;\n            }\n            subset\n        })\n        .collect()\n}\n",
  "doubling": "pub fn subsets_with_dup(mut nums: Vec<i32>) -> Vec<Vec<i32>> {\n    // Posle uređenja jednaki brojevi stoje jedan do drugog.\n    nums.sort_unstable();\n\n    // Bez ijednog broja postoji jedan podskup: prazan.\n    let mut found: Vec<Vec<i32>> = vec![Vec::new()];\n    // Odavde počinju podskupovi nastali u prethodnom krugu.\n    let mut newest = 0;\n\n    for (i, &x) in nums.iter().enumerate() {\n        // Nov broj proširuje sve. Ponovljen samo najnovije: stariji su sa\n        // njim već prošireni u prethodnom krugu, jer je tada bio isti.\n        let repeated = i > 0 && x == nums[i - 1];\n        let from = if repeated { newest } else { 0 };\n        newest = found.len();\n\n        // Granica je dužina pre petlje. Spisak u njoj raste, a ono što je\n        // upravo dodato ne sme odmah da se proširuje.\n        for j in from..newest {\n            let old = &found[j];\n            // Kopija sa jednim mestom viška, da push ne bi tražio veći\n            // blok memorije.\n            let mut longer = Vec::with_capacity(old.len() + 1);\n            longer.extend_from_slice(old);\n            longer.push(x);\n            found.push(longer);\n        }\n    }\n    found\n}\n",
  "hash_set": "use std::collections::HashSet;\n\npub fn subsets_with_dup(mut nums: Vec<i32>) -> Vec<Vec<i32>> {\n    // Isti brojevi uzeti sa različitih mesta moraju da daju isti niz. Bez\n    // uređenja bi [1, 2] i [2, 1] za skup bila dva različita podskupa.\n    nums.sort_unstable();\n\n    let mut seen = HashSet::new();\n    // Svaka maska od n bitova je jedan izbor mesta.\n    for mask in 0_u32..1 << nums.len() {\n        let mut subset = Vec::with_capacity(mask.count_ones() as usize);\n        let mut rest = mask;\n        while rest != 0 {\n            // Mesto najniže jedinice je mesto broja u nizu.\n            subset.push(nums[rest.trailing_zeros() as usize]);\n            rest &= rest - 1;\n        }\n        // Ako je isti podskup već tu, insert ga ne dodaje ponovo.\n        seen.insert(subset);\n    }\n    // Redosled nije propisan, pa je svejedno kojim skup vraća članove.\n    seen.into_iter().collect()\n}\n"
 },
 "bench": {
  "distinct": [
   {
    "n": 1,
    "hash_set": 154,
    "canonical_masks": 66.4,
    "backtracking": 89.8,
    "doubling": 81.9
   },
   {
    "n": 2,
    "hash_set": 389.9,
    "canonical_masks": 137.1,
    "backtracking": 155.2,
    "doubling": 155.8
   },
   {
    "n": 3,
    "hash_set": 875.7,
    "canonical_masks": 320.7,
    "backtracking": 317.2,
    "doubling": 320.4
   },
   {
    "n": 4,
    "hash_set": 1873.2,
    "canonical_masks": 643.8,
    "backtracking": 646.2,
    "doubling": 640.1
   },
   {
    "n": 6,
    "hash_set": 8261.8,
    "canonical_masks": 2474.3,
    "backtracking": 2346.9,
    "doubling": 2344
   },
   {
    "n": 8,
    "hash_set": 33387.9,
    "canonical_masks": 7742.2,
    "backtracking": 6684.3,
    "doubling": 7374.8
   },
   {
    "n": 10,
    "hash_set": 136902.2,
    "canonical_masks": 30020.3,
    "backtracking": 24196.3,
    "doubling": 24170.4
   },
   {
    "n": 14,
    "hash_set": 2485726,
    "canonical_masks": 629610.4,
    "backtracking": 518776.7,
    "doubling": 474862.7
   }
  ],
  "pairs": [
   {
    "n": 1,
    "hash_set": 157.9,
    "canonical_masks": 77.3,
    "backtracking": 77.6,
    "doubling": 83.1
   },
   {
    "n": 2,
    "hash_set": 267.8,
    "canonical_masks": 104,
    "backtracking": 117.1,
    "doubling": 120
   },
   {
    "n": 3,
    "hash_set": 640.2,
    "canonical_masks": 248.4,
    "backtracking": 257.9,
    "doubling": 259.9
   },
   {
    "n": 4,
    "hash_set": 1342,
    "canonical_masks": 455.8,
    "backtracking": 442.7,
    "doubling": 440.3
   },
   {
    "n": 6,
    "hash_set": 4953.3,
    "canonical_masks": 1164.8,
    "backtracking": 1094.5,
    "doubling": 1052.6
   },
   {
    "n": 8,
    "hash_set": 20489.4,
    "canonical_masks": 2660,
    "backtracking": 2191.7,
    "doubling": 2088.9
   },
   {
    "n": 10,
    "hash_set": 89347.9,
    "canonical_masks": 8095.3,
    "backtracking": 5988.3,
    "doubling": 5535
   },
   {
    "n": 14,
    "hash_set": 1270141.8,
    "canonical_masks": 102629.7,
    "backtracking": 73344.1,
    "doubling": 67422.7
   }
  ],
  "equal": [
   {
    "n": 1,
    "hash_set": 155.3,
    "canonical_masks": 65.7,
    "backtracking": 78,
    "doubling": 81.9
   },
   {
    "n": 2,
    "hash_set": 269.6,
    "canonical_masks": 115.3,
    "backtracking": 117,
    "doubling": 119.5
   },
   {
    "n": 3,
    "hash_set": 604.1,
    "canonical_masks": 140.3,
    "backtracking": 149.8,
    "doubling": 153.8
   },
   {
    "n": 4,
    "hash_set": 1063,
    "canonical_masks": 220.6,
    "backtracking": 229.9,
    "doubling": 223.1
   },
   {
    "n": 6,
    "hash_set": 3841.9,
    "canonical_masks": 339.2,
    "backtracking": 304,
    "doubling": 293.7
   },
   {
    "n": 8,
    "hash_set": 15093.7,
    "canonical_masks": 698.2,
    "backtracking": 479.2,
    "doubling": 462.3
   },
   {
    "n": 10,
    "hash_set": 61456.1,
    "canonical_masks": 1525.1,
    "backtracking": 674.2,
    "doubling": 669.1
   },
   {
    "n": 14,
    "hash_set": 1058791.4,
    "canonical_masks": 14521.2,
    "backtracking": 1486.7,
    "doubling": 1357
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
     "Bit manipulation",
     "operacije-nad-bitovima.html"
    ],
    [
     "Recursion",
     "rekurzija.html"
    ],
    [
     "Subsets",
     "podskupovi.html"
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
     "Doubling",
     "udvostrucavanje.html"
    ],
    [
     "Recursion",
     "rekurzija.html"
    ],
    [
     "Skipping duplicates",
     "preskakanje-duplikata.html"
    ],
    [
     "Sorting",
     "sortiranje.html"
    ]
   ]
  ],
  [
   "Strukture podataka",
   [
    [
     "HashSet",
     "hashset.html"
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
     "enumerate",
     "enumerate.html"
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
     "Slice",
     "isecak.html"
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
