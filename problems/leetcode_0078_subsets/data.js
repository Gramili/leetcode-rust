// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "backtracking": "pub fn subsets(nums: Vec<i32>) -> Vec<Vec<i32>> {\n    /// Beleži `chosen` i sve što nastaje dodavanjem brojeva iz `rest`.\n    fn extend(\n        // Brojevi desno od poslednjeg izabranog.\n        rest: &[i32],\n        chosen: &mut Vec<i32>,\n        found: &mut Vec<Vec<i32>>,\n    ) {\n        // Svaki čvor stabla poziva je ispravan podskup, i prazan, pa se\n        // beleži odmah, a ne tek na dnu. Ide kopija, jer se `chosen` menja.\n        found.push(chosen.clone());\n\n        for (i, &x) in rest.iter().enumerate() {\n            chosen.push(x);\n            // Dalje se bira samo desno od x. Zato isti podskup ne može da\n            // nastane još jednom, u drugom redosledu.\n            extend(&rest[i + 1..], chosen, found);\n            // Skini x, da na isto mesto može da dođe sledeći broj.\n            chosen.pop();\n        }\n    }\n\n    // Podskupova je tačno 2ⁿ, pa se mesto zauzima jednom, unapred.\n    let mut found = Vec::with_capacity(1 << nums.len());\n    let mut chosen = Vec::with_capacity(nums.len());\n    extend(&nums, &mut chosen, &mut found);\n    found\n}\n",
  "bitmasks": "pub fn subsets(nums: Vec<i32>) -> Vec<Vec<i32>> {\n    // Svaka maska od n bitova je tačno jedan podskup, i obrnuto.\n    (0_u32..1 << nums.len())\n        .map(|mask| {\n            // Jedinica ima koliko i članova, pa se mesto zna unapred.\n            let mut subset = Vec::with_capacity(mask.count_ones() as usize);\n            let mut rest = mask;\n            while rest != 0 {\n                // Mesto najniže jedinice je mesto broja u nizu.\n                subset.push(nums[rest.trailing_zeros() as usize]);\n                // Ugasi tu jedinicu. Krugova je koliko i članova.\n                rest &= rest - 1;\n            }\n            subset\n        })\n        .collect()\n}\n",
  "doubling": "pub fn subsets(nums: Vec<i32>) -> Vec<Vec<i32>> {\n    // Podskupova je tačno 2ⁿ, pa se mesto zauzima jednom, unapred.\n    let mut found: Vec<Vec<i32>> = Vec::with_capacity(1 << nums.len());\n    // Bez ijednog broja postoji jedan podskup: prazan.\n    found.push(Vec::new());\n\n    for x in nums {\n        // Dužina se čita pre petlje. Spisak u njoj raste, a proširuju se\n        // samo podskupovi koji su postojali pre broja x.\n        for i in 0..found.len() {\n            let old = &found[i];\n            // Kopija sa jednim mestom viška, da push ne bi morao odmah\n            // da traži veći blok memorije.\n            let mut longer = Vec::with_capacity(old.len() + 1);\n            longer.extend_from_slice(old);\n            longer.push(x);\n            found.push(longer);\n        }\n    }\n    found\n}\n"
 },
 "bench": {
  "any": [
   {
    "n": 1,
    "backtracking": 74.8,
    "bitmasks": 49.1,
    "doubling": 51
   },
   {
    "n": 2,
    "backtracking": 152.1,
    "bitmasks": 100.9,
    "doubling": 110.4
   },
   {
    "n": 3,
    "backtracking": 269.3,
    "bitmasks": 215,
    "doubling": 228.5
   },
   {
    "n": 4,
    "backtracking": 526.6,
    "bitmasks": 436.2,
    "doubling": 465
   },
   {
    "n": 6,
    "backtracking": 2067.1,
    "bitmasks": 1837.1,
    "doubling": 1882.8
   },
   {
    "n": 8,
    "backtracking": 9603.8,
    "bitmasks": 8858.7,
    "doubling": 8810.7
   },
   {
    "n": 10,
    "backtracking": 39177.4,
    "bitmasks": 38115.2,
    "doubling": 36427.7
   },
   {
    "n": 14,
    "backtracking": 520970,
    "bitmasks": 540615.3,
    "doubling": 454708.6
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
