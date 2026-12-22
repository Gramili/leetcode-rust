// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "radix_sort": "pub fn longest_consecutive(nums: Vec<i32>) -> i32 {\n    // Za nekoliko stotina brojeva su 4 · 256 brojača više posla od\n    // celog sortiranja, pa se uzima obično. Granica je stalna, pa to\n    // ne menja O(n).\n    const SMALL: usize = 256;\n    // Okrenut bit znaka: negativni brojevi postaju manji neoznačeni\n    // brojevi od pozitivnih, pa je redosled isti kao kod i32. Isti\n    // komad memorije se koristi i za ključeve.\n    const SIGN: u32 = 1 << 31;\n    let flip = |x: i32| x as u32 ^ SIGN;\n    let mut keys: Vec<u32> = nums.into_iter().map(flip).collect();\n    let n = keys.len();\n    if n < SMALL {\n        keys.sort_unstable();\n    } else {\n        // Sva četiri prebrojavanja u jednom prolazu: koliko ključeva\n        // ima koju vrednost kog bajta.\n        let mut count = [[0usize; 256]; 4];\n        for &key in &keys {\n            for (byte, table) in count.iter_mut().enumerate() {\n                table[(key >> (8 * byte) & 0xFF) as usize] += 1;\n            }\n        }\n        let mut spare = vec![0; n];\n        for (byte, table) in count.iter_mut().enumerate() {\n            // Svi imaju isti bajt: prolaz ništa ne bi pomerio.\n            if table.contains(&n) {\n                continue;\n            }\n            // Broj ključeva sa manjim bajtom je mesto prvog sa ovim.\n            let mut start = 0;\n            for slot in table.iter_mut() {\n                (*slot, start) = (start, start + *slot);\n            }\n            // Prepisivanje redom čuva poredak po nižim bajtovima.\n            for &key in &keys {\n                let slot = &mut table[(key >> (8 * byte) & 0xFF) as usize];\n                spare[*slot] = key;\n                *slot += 1;\n            }\n            std::mem::swap(&mut keys, &mut spare);\n        }\n    }\n    let (mut best, mut run) = (0, 0);\n    for k in 0..n {\n        // Ključevi su uređeni, pa razlika nije negativna.\n        run = match k.checked_sub(1).map(|j| keys[k] - keys[j]) {\n            Some(0) => run,\n            Some(1) => run + 1,\n            _ => 1,\n        };\n        best = best.max(run);\n    }\n    best\n}\n",
  "run_ends": "use std::collections::HashMap;\n\npub fn longest_consecutive(nums: Vec<i32>) -> i32 {\n    // Za svaki viđen broj postoji ključ, ali je vrednost tačna samo\n    // na krajevima nizova. Samo ona se i čitaju.\n    let mut length: HashMap<i32, i32> = HashMap::with_capacity(nums.len());\n    let mut best = 0;\n    for x in nums {\n        // Ponovljen broj je već u nekom nizu.\n        if length.contains_key(&x) {\n            continue;\n        }\n        // x - 1 je desni kraj niza sa leve strane, a x + 1 levi kraj\n        // niza sa desne. Unutrašnjih nema: tamo bi bio i x.\n        let left = length.get(&(x - 1)).copied().unwrap_or(0);\n        let right = length.get(&(x + 1)).copied().unwrap_or(0);\n        let joined = left + 1 + right;\n        length.insert(x, joined);\n        // Novi krajevi spojenog niza dobijaju njegovu dužinu.\n        length.insert(x - left, joined);\n        length.insert(x + right, joined);\n        best = best.max(joined);\n    }\n    best\n}\n",
  "set_starts": "use std::collections::HashSet;\n\npub fn longest_consecutive(nums: Vec<i32>) -> i32 {\n    // Skup odgovara na pitanje „ima li broja x“ za stalno vreme, a\n    // ponovljene vrednosti nestaju same.\n    let present: HashSet<i32> = nums.into_iter().collect();\n    let mut best = 0;\n    // Ide se kroz skup, ne kroz ulaz: u ulazu isti početak može da se\n    // javi hiljadu puta, i svaki put bi se ceo niz brojao iznova.\n    for &x in &present {\n        // Postoji manji sused, pa x nije početak; niz će se brojati\n        // od svog prvog broja.\n        if present.contains(&(x - 1)) {\n            continue;\n        }\n        let mut len = 1;\n        while present.contains(&(x + len)) {\n            len += 1;\n        }\n        best = best.max(len);\n    }\n    best\n}\n",
  "sort_scan": "pub fn longest_consecutive(mut nums: Vec<i32>) -> i32 {\n    // Posle sortiranja su vrednosti jednog niza jedna do druge.\n    nums.sort_unstable();\n    let (mut best, mut run) = (0, 0);\n    for k in 0..nums.len() {\n        run = match k.checked_sub(1).map(|j| nums[k].abs_diff(nums[j])) {\n            // Ista vrednost ponovo: niz se ne produžava, ali se ni ne\n            // prekida.\n            Some(0) => run,\n            // Tačno za jedan veća: niz raste.\n            Some(1) => run + 1,\n            // Prvi broj, ili rupa između dva susedna: novi niz.\n            _ => 1,\n        };\n        best = best.max(run);\n    }\n    best\n}\n",
  "union_find": "use std::collections::HashMap;\n\npub fn longest_consecutive(nums: Vec<i32>) -> i32 {\n    // Predstavnik skupa: idi po roditeljima do korena, a usput svaki\n    // čvor prevezi na dedu, da sledeća pretraga bude kraća.\n    fn root(parent: &mut [usize], mut node: usize) -> usize {\n        while parent[node] != node {\n            parent[node] = parent[parent[node]];\n            node = parent[node];\n        }\n        node\n    }\n\n    // Svaka različita vrednost dobija redni broj, svoj čvor.\n    let mut index: HashMap<i32, usize> = HashMap::with_capacity(nums.len());\n    let mut values = Vec::with_capacity(nums.len());\n    for x in nums {\n        index.entry(x).or_insert_with(|| {\n            values.push(x);\n            values.len() - 1\n        });\n    }\n    // Na početku je svaki čvor sam svoj skup, veličine 1.\n    let mut parent: Vec<usize> = (0..values.len()).collect();\n    let mut size = vec![1; values.len()];\n    for (node, &x) in values.iter().enumerate() {\n        let Some(&next) = index.get(&(x + 1)) else {\n            continue;\n        };\n        let (a, b) = (root(&mut parent, node), root(&mut parent, next));\n        // Manji skup se kači ispod većeg, pa putevi ostaju kratki.\n        let (big, small) = if size[a] >= size[b] { (a, b) } else { (b, a) };\n        parent[small] = big;\n        size[big] += size[small];\n    }\n    // Koren ima veličinu celog skupa, a ostali čvorovi manju.\n    size.into_iter().max().unwrap_or(0)\n}\n"
 },
 "bench": {
  "spread": [
   {
    "n": 10,
    "sort_scan": 75.5,
    "radix_sort": 80.5,
    "set_starts": 564.8,
    "run_ends": 1010.5,
    "union_find": 497.3
   },
   {
    "n": 100,
    "sort_scan": 969.3,
    "radix_sort": 988.2,
    "set_starts": 5573.4,
    "run_ends": 10219.1,
    "union_find": 4267.4
   },
   {
    "n": 1000,
    "sort_scan": 14326.3,
    "radix_sort": 12925.1,
    "set_starts": 52342.8,
    "run_ends": 97910.5,
    "union_find": 39369.6
   },
   {
    "n": 10000,
    "sort_scan": 186055.9,
    "radix_sort": 120130.3,
    "set_starts": 532759.9,
    "run_ends": 975997.7,
    "union_find": 402047.8
   },
   {
    "n": 100000,
    "sort_scan": 2198915.3,
    "radix_sort": 1383274.3,
    "set_starts": 6982391,
    "run_ends": 10567751.3,
    "union_find": 5348929.7
   }
  ],
  "dense": [
   {
    "n": 10,
    "sort_scan": 71.9,
    "radix_sort": 76.2,
    "set_starts": 501.3,
    "run_ends": 693.3,
    "union_find": 443
   },
   {
    "n": 100,
    "sort_scan": 945.6,
    "radix_sort": 973.4,
    "set_starts": 4467.8,
    "run_ends": 7540.1,
    "union_find": 4003.9
   },
   {
    "n": 1000,
    "sort_scan": 17750.9,
    "radix_sort": 11654.6,
    "set_starts": 47349.3,
    "run_ends": 74371.4,
    "union_find": 41519.2
   },
   {
    "n": 10000,
    "sort_scan": 232582.8,
    "radix_sort": 134571.4,
    "set_starts": 486549.4,
    "run_ends": 772799.4,
    "union_find": 453273.3
   },
   {
    "n": 100000,
    "sort_scan": 2662670,
    "radix_sort": 1697706.6,
    "set_starts": 6002938.3,
    "run_ends": 8761604.3,
    "union_find": 6957040
   }
  ],
  "one_run": [
   {
    "n": 10,
    "sort_scan": 74,
    "radix_sort": 77.6,
    "set_starts": 590.9,
    "run_ends": 1018.2,
    "union_find": 568.6
   },
   {
    "n": 100,
    "sort_scan": 976.2,
    "radix_sort": 959,
    "set_starts": 5474.6,
    "run_ends": 10478.7,
    "union_find": 5098.2
   },
   {
    "n": 1000,
    "sort_scan": 14119.7,
    "radix_sort": 8781.2,
    "set_starts": 52272.7,
    "run_ends": 104357.4,
    "union_find": 50200.6
   },
   {
    "n": 10000,
    "sort_scan": 183928.6,
    "radix_sort": 88590.7,
    "set_starts": 520970.6,
    "run_ends": 1050704.2,
    "union_find": 623550.8
   },
   {
    "n": 100000,
    "sort_scan": 2178336.4,
    "radix_sort": 1588495.1,
    "set_starts": 7368804,
    "run_ends": 12600871.7,
    "union_find": 10302041.3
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
     "Hash table",
     "hes-tabela.html"
    ]
   ]
  ],
  [
   "Tehnike",
   [
    [
     "Radix sort",
     "radiks-sortiranje.html"
    ],
    [
     "Sorting",
     "sortiranje.html"
    ],
    [
     "Union-Find",
     "disjunktni-skupovi.html"
    ]
   ]
  ],
  [
   "Strukture podataka",
   [
    [
     "HashMap",
     "hashmap.html"
    ],
    [
     "HashSet",
     "hashset.html"
    ],
    [
     "Union-Find",
     "disjunktni-skupovi.html"
    ]
   ]
  ],
  [
   "Iz Rusta",
   [
    [
     "abs_diff",
     "abs-diff.html"
    ],
    [
     "entry",
     "entry.html"
    ],
    [
     "let else",
     "let-else.html"
    ],
    [
     "mem::swap",
     "mem-swap.html"
    ],
    [
     "with_capacity",
     "with-capacity.html"
    ]
   ]
  ]
 ]
};
