// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "every_patch": "/// Prvi broj dodataka sa kojim uspe bar jedan izbor je najmanji.\npub fn min_patches(nums: Vec<i32>, n: i32) -> i32 {\n    /// Koji zbirovi postoje kad se doda i `x`; mesto u nizu je zbir.\n    fn with(sums: &[bool], x: usize) -> Vec<bool> {\n        (0..sums.len())\n            .map(|s| sums[s] || (s >= x && sums[s - x]))\n            .collect()\n    }\n\n    /// Može li sa još tačno `left` dodataka, od kojih nijedan nije manji\n    /// od `from`? Tako se isti skup ne proba u više redosleda.\n    fn covers(sums: &[bool], from: usize, left: usize) -> bool {\n        if left == 0 {\n            return sums.iter().all(|&exists| exists);\n        }\n        (from..sums.len()).any(|x| covers(&with(sums, x), x, left - 1))\n    }\n\n    let mut sums = vec![false; n as usize + 1];\n    sums[0] = true; // prazan zbir\n    for x in nums {\n        sums = with(&sums, x as usize);\n    }\n    (0..)\n        .find(|&count| covers(&sums, 1, count))\n        .expect(\"n jedinica uvek pokrije sve\") as i32\n}\n",
  "reach": "/// Jedan prolaz kroz uređen niz, uz dodatke samo kad nastane rupa.\npub fn min_patches(nums: Vec<i32>, n: i32) -> i32 {\n    // domet ume da pređe n, a sa njim i i32\n    let n = i64::from(n);\n    let mut nums = nums.into_iter().map(i64::from).peekable();\n    let mut reach = 0; // svaki zbir od 1 do reach može da se napravi\n    let mut patches = 0;\n    while reach < n {\n        // broj do reach + 1 se nadovezuje bez rupe\n        if let Some(x) = nums.next_if(|&x| x <= reach + 1) {\n            reach += x;\n        } else {\n            // zbir reach + 1 nedostaje, pa se dodaje baš on\n            reach = 2 * reach + 1;\n            patches += 1;\n        }\n    }\n    patches\n}\n",
  "sum_table": "/// Tabela kaže za svaki zbir do n da li može da se napravi.\npub fn min_patches(nums: Vec<i32>, n: i32) -> i32 {\n    /// Dodaje broj x: zbir s postoji i ako je postojao s - x.\n    fn include(sums: &mut [bool], x: usize) {\n        // unazad, da se isti broj ne bi upotrebio dvaput\n        for s in (x..sums.len()).rev() {\n            sums[s] |= sums[s - x];\n        }\n    }\n\n    let mut sums = vec![false; n as usize + 1];\n    sums[0] = true; // prazan zbir\n    for x in nums {\n        include(&mut sums, x as usize);\n    }\n\n    let mut patches = 0;\n    let mut from = 1; // sve ispod ovog mesta već postoji\n    while let Some(ahead) = sums[from..].iter().position(|&exists| !exists) {\n        let gap = from + ahead;\n        // dodatak veći od rupe ne bi pomogao, a rupa sama ide najdalje\n        include(&mut sums, gap);\n        patches += 1;\n        from = gap + 1;\n    }\n    patches\n}\n"
 },
 "bench": {
  "few": [
   {
    "n": 10,
    "every_patch": 419.2,
    "sum_table": 148.8,
    "reach": 31.5
   },
   {
    "n": 100,
    "every_patch": null,
    "sum_table": 885.3,
    "reach": 39.9
   },
   {
    "n": 1000,
    "every_patch": null,
    "sum_table": 10341.8,
    "reach": 44.7
   },
   {
    "n": 10000,
    "every_patch": null,
    "sum_table": 127712.5,
    "reach": 49.4
   },
   {
    "n": 100000,
    "every_patch": null,
    "sum_table": 1700481.5,
    "reach": 59.4
   },
   {
    "n": 1000000,
    "every_patch": null,
    "sum_table": 19676184,
    "reach": 62.3
   },
   {
    "n": 2147483647,
    "every_patch": null,
    "sum_table": null,
    "reach": 76.6
   }
  ],
  "many": [
   {
    "n": 10,
    "every_patch": 20737,
    "sum_table": 5097.9,
    "reach": 41.5
   },
   {
    "n": 100,
    "every_patch": null,
    "sum_table": 42472.2,
    "reach": 89.2
   },
   {
    "n": 1000,
    "every_patch": null,
    "sum_table": 403936.5,
    "reach": 101.2
   },
   {
    "n": 10000,
    "every_patch": null,
    "sum_table": 4020187.6,
    "reach": 109.7
   },
   {
    "n": 100000,
    "every_patch": null,
    "sum_table": 75697728,
    "reach": 237.7
   },
   {
    "n": 1000000,
    "every_patch": null,
    "sum_table": null,
    "reach": 640.8
   },
   {
    "n": 2147483647,
    "every_patch": null,
    "sum_table": null,
    "reach": 1378.2
   }
  ],
  "ones": [
   {
    "n": 10,
    "every_patch": 21367.6,
    "sum_table": 8359.1,
    "reach": 40.3
   },
   {
    "n": 100,
    "every_patch": null,
    "sum_table": 81834.2,
    "reach": 166.7
   },
   {
    "n": 1000,
    "every_patch": null,
    "sum_table": 794695.3,
    "reach": 1379.3
   },
   {
    "n": 10000,
    "every_patch": null,
    "sum_table": 7993646.6,
    "reach": 1355.8
   },
   {
    "n": 100000,
    "every_patch": null,
    "sum_table": 79764176,
    "reach": 1359.8
   },
   {
    "n": 1000000,
    "every_patch": null,
    "sum_table": null,
    "reach": 1363.9
   },
   {
    "n": 2147483647,
    "every_patch": null,
    "sum_table": null,
    "reach": 1379.7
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
     "Math",
     "matematika.html"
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
     "Brute force",
     "gruba-sila.html"
    ],
    [
     "Doubling",
     "udvostrucavanje.html"
    ],
    [
     "Dynamic programming",
     "dinamicko-programiranje.html"
    ],
    [
     "Greedy",
     "pohlepni-izbor.html"
    ],
    [
     "Iterative deepening",
     "iterativno-produbljivanje.html"
    ],
    [
     "Knapsack",
     "problem-ranca.html"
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
     "any and all",
     "any-i-all.html"
    ],
    [
     "i64::from",
     "i64-from.html"
    ],
    [
     "if let",
     "if-let.html"
    ],
    [
     "peekable",
     "peekable.html"
    ],
    [
     "position",
     "position.html"
    ],
    [
     "rev",
     "rev.html"
    ],
    [
     "while let",
     "while-let.html"
    ]
   ]
  ]
 ]
};
