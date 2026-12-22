// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "every_cut": "/// U krugu od bar dve kuće neka mora da ostane neuzeta. Na njoj krug sme\n/// da se preseče. Ne zna se koja je, pa se probaju sve.\npub fn rob(nums: Vec<i32>) -> i32 {\n    /// Najveći zbir u pravoj ulici, kao u zadatku 198.\n    fn street<'a>(houses: impl Iterator<Item = &'a i32>) -> i32 {\n        let (mut before, mut best) = (0, 0);\n        for value in houses {\n            (before, best) = (best, best.max(before + value));\n        }\n        best\n    }\n    if let [only] = nums[..] {\n        return only; // jedina kuća nema suseda i ne mora da se preskoči\n    }\n    let cuts = (0..nums.len()).map(|skipped| {\n        // ulica kreće iza preskočene kuće i obiđe krug do nje\n        let after = &nums[skipped + 1..];\n        let around = &nums[..skipped];\n        street(after.iter().chain(around))\n    });\n    cuts.max().unwrap_or(0)\n}\n",
  "every_subset": "/// Izbor je broj: bit `i` kaže da li je uzeta kuća `i`.\npub fn rob(nums: Vec<i32>) -> i32 {\n    let n = nums.len();\n    // u128, jer kuća sme da bude 100\n    let allowed = |set: u128| {\n        // pomeren za jedno mesto, izbor se sam sa sobom sudari na susedima\n        let side_by_side = set & (set << 1) != 0;\n        // krug: poslednja kuća je pored prve, osim kad je to ista kuća\n        let over_the_seam = n > 1 && set & 1 == 1 && set >> (n - 1) & 1 == 1;\n        !side_by_side && !over_the_seam\n    };\n    let sum = |set: u128| -> i32 {\n        let taken = nums.iter().enumerate().filter(|(i, _)| set >> i & 1 == 1);\n        taken.map(|(_, value)| value).sum()\n    };\n    let allowed_sums = (0..1_u128 << n).filter(|&set| allowed(set)).map(sum);\n    // prazan izbor je uvek dozvoljen, pa najveći sigurno postoji\n    allowed_sums.max().unwrap_or(0)\n}\n",
  "one_pass": "/// Dve ulice se razlikuju samo na krajevima. Zato jedan prolaz nosi dva\n/// para zbirova: jedan zna za prvu kuću, a drugi ne.\npub fn rob(nums: Vec<i32>) -> i32 {\n    let Some((&first, rest)) = nums.split_first() else {\n        return 0;\n    };\n    if rest.is_empty() {\n        return first; // nema drugog kraja sa kojim bi se sudarila\n    }\n    // par koji zna za prvu kuću, u stanju odmah posle nje\n    let (mut before, mut best) = (0, first);\n    // par za koji prva kuća ne postoji\n    let (mut free_before, mut free_best) = (0, 0);\n    for value in rest {\n        (before, best) = (best, best.max(before + value));\n        let free_take = free_before + value;\n        (free_before, free_best) = (free_best, free_best.max(free_take));\n    }\n    // `before` kasni za jednu kuću, pa ne zna za poslednju: to je ulica\n    // bez nje. `free_best` je ulica bez prve.\n    before.max(free_best)\n}\n",
  "two_cuts": "/// Prva i poslednja kuća su susedi, pa bar jedna od njih nije uzeta.\npub fn rob(nums: Vec<i32>) -> i32 {\n    /// Najveći zbir u pravoj ulici, kao u zadatku 198.\n    fn street(houses: &[i32]) -> i32 {\n        let (mut before, mut best) = (0, 0);\n        for value in houses {\n            (before, best) = (best, best.max(before + value));\n        }\n        best\n    }\n    match &nums[..] {\n        [] => 0,\n        // ista kuća je i prva i poslednja, i sme da se uzme\n        [only] => *only,\n        [_, without_first @ ..] => {\n            let without_last = &nums[..nums.len() - 1];\n            street(without_last).max(street(without_first))\n        }\n    }\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 5,
    "every_subset": 237.9,
    "every_cut": 48.7,
    "two_cuts": 14.3,
    "one_pass": 14.5
   },
   {
    "n": 10,
    "every_subset": 6431.2,
    "every_cut": 170.9,
    "two_cuts": 20.4,
    "one_pass": 19.2
   },
   {
    "n": 20,
    "every_subset": 4076506.5,
    "every_cut": 715,
    "two_cuts": 37.3,
    "one_pass": 29.6
   },
   {
    "n": 30,
    "every_subset": null,
    "every_cut": 1510,
    "two_cuts": 50.7,
    "one_pass": 40.2
   },
   {
    "n": 50,
    "every_subset": null,
    "every_cut": 4474,
    "two_cuts": 82.6,
    "one_pass": 61.4
   },
   {
    "n": 100,
    "every_subset": null,
    "every_cut": 17477.9,
    "two_cuts": 166.9,
    "one_pass": 117
   }
  ],
  "zigzag": [
   {
    "n": 5,
    "every_subset": 237.9,
    "every_cut": 48.7,
    "two_cuts": 14.3,
    "one_pass": 14.5
   },
   {
    "n": 10,
    "every_subset": 6430.8,
    "every_cut": 171,
    "two_cuts": 20.5,
    "one_pass": 19.2
   },
   {
    "n": 20,
    "every_subset": 4088903,
    "every_cut": 709.9,
    "two_cuts": 37.4,
    "one_pass": 29.6
   },
   {
    "n": 30,
    "every_subset": null,
    "every_cut": 1520,
    "two_cuts": 50.8,
    "one_pass": 40.2
   },
   {
    "n": 50,
    "every_subset": null,
    "every_cut": 4478.1,
    "two_cuts": 82.5,
    "one_pass": 61.3
   },
   {
    "n": 100,
    "every_subset": null,
    "every_cut": 17470.4,
    "two_cuts": 165.3,
    "one_pass": 116.8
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
     "Bitmask",
     "bitmaska.html"
    ],
    [
     "Brute force",
     "gruba-sila.html"
    ],
    [
     "DP over prefixes",
     "dp-nad-prefiksima.html"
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
     "chain",
     "chain.html"
    ],
    [
     "if let",
     "if-let.html"
    ],
    [
     "impl Iterator",
     "impl-iterator.html"
    ],
    [
     "let else",
     "let-else.html"
    ],
    [
     "match",
     "match.html"
    ],
    [
     "Slice",
     "isecak.html"
    ],
    [
     "Slice patterns",
     "sabloni-isecaka.html"
    ],
    [
     "split_first and split_last",
     "split-first.html"
    ]
   ]
  ]
 ]
};
