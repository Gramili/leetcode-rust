// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "all_orders": "pub fn find_permutation(s: String) -> Vec<i32> {\n    let signs = s.as_bytes();\n    // Najmanji od svih redosleda: rastući.\n    let mut nums: Vec<i32> = (1..=signs.len() as i32 + 1).collect();\n    // Slovo D traži pad između dva suseda, a I rast.\n    let fits = |nums: &[i32]| {\n        nums.windows(2)\n            .zip(signs)\n            .all(|(pair, &sign)| (pair[0] > pair[1]) == (sign == b'D'))\n    };\n    while !fits(&nums) {\n        // Prvi veći redosled, kao u zadatku 31.\n        let Some(i) = nums.windows(2).rposition(|p| p[0] < p[1]) else {\n            break; // ne dešava se: neki redosled uvek odgovara\n        };\n        let j = nums.iter().rposition(|&x| x > nums[i]).unwrap();\n        nums.swap(i, j);\n        nums[i + 1..].reverse();\n    }\n    // Išlo se od najmanjeg, pa je prvi koji odgovara i najmanji takav.\n    nums\n}\n",
  "reverse_runs": "pub fn find_permutation(s: String) -> Vec<i32> {\n    let signs = s.as_bytes();\n    let mut nums: Vec<i32> = (1..=signs.len() as i32 + 1).collect();\n    let mut i = 0;\n    while i < signs.len() {\n        if signs[i] == b'I' {\n            // Rast već postoji, jer je niz na početku rastući.\n            i += 1;\n            continue;\n        }\n        let start = i;\n        while i < signs.len() && signs[i] == b'D' {\n            i += 1;\n        }\n        // Slova D od start do i - 1 vezuju brojeve od start do i.\n        nums[start..=i].reverse();\n    }\n    nums\n}\n",
  "stack": "pub fn find_permutation(s: String) -> Vec<i32> {\n    let mut answer = Vec::with_capacity(s.len() + 1);\n    let mut waiting = Vec::new();\n    // Posle poslednjeg slova nema pada, pa se dodaje jedno I na kraj.\n    for (number, sign) in (1..).zip(s.bytes().chain([b'I'])) {\n        waiting.push(number);\n        if sign == b'I' {\n            // Iza ovog broja je rast: svi koji čekaju smeju napolje.\n            // Poslednji stavljen izlazi prvi, i zato redom opadaju.\n            while let Some(top) = waiting.pop() {\n                answer.push(top);\n            }\n        }\n    }\n    answer\n}\n",
  "two_passes": "pub fn find_permutation(s: String) -> Vec<i32> {\n    let signs = s.as_bytes();\n    let mut answer = vec![0; signs.len() + 1];\n    // Zdesna: koliko slova D zaredom počinje na ovom mestu.\n    let mut after = 0;\n    for (slot, &sign) in answer.iter_mut().zip(signs).rev() {\n        after = if sign == b'D' { after + 1 } else { 0 };\n        *slot = after;\n    }\n    // Sleva: koliko ih se završava tik ispred. Mesto se broji od 1.\n    let mut before = 0;\n    for ((slot, place), &sign) in answer.iter_mut().zip(1..).zip(signs) {\n        *slot += place - before;\n        before = if sign == b'D' { before + 1 } else { 0 };\n    }\n    // Poslednje mesto nema svoje slovo, pa iza njega nema ni slova D.\n    answer[signs.len()] = signs.len() as i32 + 1 - before;\n    answer\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 8,
    "all_orders": 248989.2,
    "stack": 118.4,
    "reverse_runs": 80.1,
    "two_passes": 60,
    "fill_blocks": 80.4
   },
   {
    "n": 100,
    "all_orders": null,
    "stack": 714.2,
    "reverse_runs": 551.3,
    "two_passes": 271.9,
    "fill_blocks": 606.6
   },
   {
    "n": 1000,
    "all_orders": null,
    "stack": 6273.2,
    "reverse_runs": 4934.3,
    "two_passes": 2085.6,
    "fill_blocks": 5758.8
   },
   {
    "n": 10000,
    "all_orders": null,
    "stack": 60100,
    "reverse_runs": 48153.5,
    "two_passes": 20222.8,
    "fill_blocks": 57485.8
   },
   {
    "n": 100000,
    "all_orders": null,
    "stack": 599914.9,
    "reverse_runs": 485754.1,
    "two_passes": 204856.6,
    "fill_blocks": 570513
   }
  ],
  "runs": [
   {
    "n": 8,
    "all_orders": 4876.4,
    "stack": 94.4,
    "reverse_runs": 47.2,
    "two_passes": 60.2,
    "fill_blocks": 54.3
   },
   {
    "n": 100,
    "all_orders": null,
    "stack": 638,
    "reverse_runs": 169.6,
    "two_passes": 278.8,
    "fill_blocks": 266.9
   },
   {
    "n": 1000,
    "all_orders": null,
    "stack": 4159,
    "reverse_runs": 1347.4,
    "two_passes": 2074.4,
    "fill_blocks": 2327.5
   },
   {
    "n": 10000,
    "all_orders": null,
    "stack": 37616.2,
    "reverse_runs": 12438.7,
    "two_passes": 20272,
    "fill_blocks": 22178.7
   },
   {
    "n": 100000,
    "all_orders": null,
    "stack": 371078.5,
    "reverse_runs": 126579.4,
    "two_passes": 204599.8,
    "fill_blocks": 220022.6
   }
  ],
  "down": [
   {
    "n": 8,
    "all_orders": 2048793.8,
    "stack": 156.5,
    "reverse_runs": 49.1,
    "two_passes": 59.8,
    "fill_blocks": 46.4
   },
   {
    "n": 100,
    "all_orders": null,
    "stack": 574.3,
    "reverse_runs": 134.1,
    "two_passes": 280.9,
    "fill_blocks": 161.6
   },
   {
    "n": 1000,
    "all_orders": null,
    "stack": 3781.6,
    "reverse_runs": 857.4,
    "two_passes": 2071.2,
    "fill_blocks": 1301.3
   },
   {
    "n": 10000,
    "all_orders": null,
    "stack": 32448.9,
    "reverse_runs": 7689.3,
    "two_passes": 20049.6,
    "fill_blocks": 11904.5
   },
   {
    "n": 100000,
    "all_orders": null,
    "stack": 313240.2,
    "reverse_runs": 84252.4,
    "two_passes": 205373.6,
    "fill_blocks": 121246.8
   }
  ],
  "up": [
   {
    "n": 8,
    "all_orders": 50.2,
    "stack": 90.6,
    "reverse_runs": 46.2,
    "two_passes": 59.8,
    "fill_blocks": 53.7
   },
   {
    "n": 100,
    "all_orders": null,
    "stack": 460.5,
    "reverse_runs": 147.1,
    "two_passes": 280.7,
    "fill_blocks": 292.4
   },
   {
    "n": 1000,
    "all_orders": null,
    "stack": 4173.9,
    "reverse_runs": 1129.6,
    "two_passes": 2143.6,
    "fill_blocks": 2491.4
   },
   {
    "n": 10000,
    "all_orders": null,
    "stack": 40106.5,
    "reverse_runs": 10504.2,
    "two_passes": 20055.2,
    "fill_blocks": 24030.2
   },
   {
    "n": 100000,
    "all_orders": null,
    "stack": 396560.6,
    "reverse_runs": 106428.4,
    "two_passes": 204594,
    "fill_blocks": 238845.5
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
     "Lexicographic order",
     "leksikografski-poredak.html"
    ],
    [
     "Permutations",
     "permutacije.html"
    ],
    [
     "Stack",
     "stek.html"
    ],
    [
     "Strings",
     "tekst.html"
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
     "Forward and backward passes",
     "dva-prolaza-u-suprotnim-smerovima.html"
    ],
    [
     "Greedy",
     "pohlepni-izbor.html"
    ],
    [
     "Grouping consecutive runs",
     "grupisanje-uzastopnih.html"
    ],
    [
     "In-place modification",
     "izmena-u-mestu.html"
    ]
   ]
  ],
  [
   "Strukture podataka",
   [
    [
     "Stack",
     "stek.html"
    ],
    [
     "String",
     "string.html"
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
     "any and all",
     "any-i-all.html"
    ],
    [
     "as_bytes",
     "as-bytes.html"
    ],
    [
     "chain",
     "chain.html"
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
     "rev",
     "rev.html"
    ],
    [
     "rposition",
     "rposition.html"
    ],
    [
     "swap and reverse",
     "swap-i-reverse.html"
    ],
    [
     "while let",
     "while-let.html"
    ],
    [
     "windows",
     "windows.html"
    ],
    [
     "with_capacity",
     "with-capacity.html"
    ],
    [
     "zip",
     "zip.html"
    ]
   ]
  ]
 ]
};
