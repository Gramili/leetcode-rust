// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "buckets": "pub fn maximum_gap(nums: Vec<i32>) -> i32 {\n    let n = nums.len();\n    if n < 2 {\n        return 0;\n    }\n    // Najmanji i najveći broj, u jednom prolazu.\n    let (lo, hi) = nums\n        .iter()\n        .fold((i32::MAX, i32::MIN), |(lo, hi), &x| (lo.min(x), hi.max(x)));\n    // Razlika ne staje uvek u i32, ali u u32 staje.\n    let range = hi.abs_diff(lo);\n    // Svi su jednaki: svaki razmak je 0.\n    if range == 0 {\n        return 0;\n    }\n    // Širina kante je range / (n − 1), zaokruženo naviše. Dva broja iz\n    // iste kante se razlikuju najviše za width − 1, a to je manje od\n    // range / (n − 1), dakle i od najvećeg razmaka.\n    let width = range.div_ceil(n as u32 - 1);\n    // Kanta k prima udaljenosti od k · width do (k + 1) · width − 1.\n    // Kanti je najviše n: range / width ≤ n − 1.\n    let count = (range / width) as usize + 1;\n    // (najmanji, najveći) u kanti; prazna je (u32::MAX, 0), pa min i\n    // max rade i bez provere da li je kanta prazna.\n    let mut buckets = vec![(u32::MAX, 0u32); count];\n    for &x in &nums {\n        // Udaljenost od lo je nenegativna i staje u u32.\n        let d = x.abs_diff(lo);\n        let (min, max) = &mut buckets[(d / width) as usize];\n        *min = (*min).min(d);\n        *max = (*max).max(d);\n    }\n    // Najveći razmak je između dve neprazne kante, preko praznih:\n    // najmanji broj kante minus najveći broj prethodne neprazne.\n    let (mut best, mut prev) = (0, 0);\n    for &(min, max) in &buckets {\n        // Bez grananja: prazna kanta daje razmak 0 i ne pomera prev.\n        // Kante su prazne nasumično, pa bi skok često bio pogrešno\n        // predviđen.\n        let full = min <= max;\n        best = best.max(if full { min - prev } else { 0 });\n        prev = if full { max } else { prev };\n    }\n    best as i32\n}\n",
  "radix_sort": "pub fn maximum_gap(nums: Vec<i32>) -> i32 {\n    // Brojevi nisu negativni, pa je redosled u u32 isti kao u i32.\n    let mut keys: Vec<u32> = nums.into_iter().map(|x| x as u32).collect();\n    let n = keys.len();\n    // Za svaki od četiri bajta: koliko ključeva ima koju vrednost.\n    // Sva četiri prebrojavanja idu u jednom prolazu.\n    let mut count = [[0usize; 256]; 4];\n    for &key in &keys {\n        for (byte, table) in count.iter_mut().enumerate() {\n            table[(key >> (8 * byte) & 0xFF) as usize] += 1;\n        }\n    }\n    let mut spare = vec![0; n];\n    for (byte, table) in count.iter_mut().enumerate() {\n        // Svi imaju isti bajt: prolaz ništa ne bi pomerio.\n        if table.contains(&n) {\n            continue;\n        }\n        // Broj ključeva sa manjim bajtom je mesto prvog sa ovim.\n        let mut start = 0;\n        for slot in table.iter_mut() {\n            (*slot, start) = (start, start + *slot);\n        }\n        // Prepisivanje redom čuva poredak po nižim bajtovima.\n        for &key in &keys {\n            let slot = &mut table[(key >> (8 * byte) & 0xFF) as usize];\n            spare[*slot] = key;\n            *slot += 1;\n        }\n        std::mem::swap(&mut keys, &mut spare);\n    }\n    // Uređeno je: najveća razlika susednih, kao posle sortiranja.\n    let gaps = keys.windows(2).map(|w| w[1] - w[0]);\n    gaps.max().unwrap_or(0) as i32\n}\n",
  "sort_scan": "pub fn maximum_gap(mut nums: Vec<i32>) -> i32 {\n    // Poređenje, bez čuvanja redosleda jednakih: brže i bez nove memorije.\n    nums.sort_unstable();\n    // Svaki par susednih je jedan razmak; za manje od dva broja ih nema.\n    nums.windows(2).map(|w| w[1] - w[0]).max().unwrap_or(0)\n}\n",
  "successor": "pub fn maximum_gap(nums: Vec<i32>) -> i32 {\n    let mut best = 0;\n    for &x in &nums {\n        // Najmanji broj veći od x, ako ga ima: njegov sused u uređenom.\n        let next = nums.iter().filter(|&&y| y > x).min();\n        if let Some(&y) = next {\n            best = best.max(y - x);\n        }\n    }\n    best\n}\n"
 },
 "bench": {
  "uniform": [
   {
    "n": 10,
    "successor": 138.9,
    "sort_scan": 62.3,
    "radix_sort": 963,
    "buckets": 138.2
   },
   {
    "n": 100,
    "successor": 12126.7,
    "sort_scan": 779,
    "radix_sort": 1815.7,
    "buckets": 758
   },
   {
    "n": 1000,
    "successor": 937143.5,
    "sort_scan": 11800.3,
    "radix_sort": 9999.3,
    "buckets": 7243.2
   },
   {
    "n": 10000,
    "successor": null,
    "sort_scan": 153617.2,
    "radix_sort": 93310,
    "buckets": 74392.9
   },
   {
    "n": 100000,
    "successor": null,
    "sort_scan": 1792773.2,
    "radix_sort": 1066530.7,
    "buckets": 930901.1
   }
  ],
  "dense": [
   {
    "n": 10,
    "successor": 133.6,
    "sort_scan": 57.1,
    "radix_sort": 421.3,
    "buckets": 131.3
   },
   {
    "n": 100,
    "successor": 11555.8,
    "sort_scan": 747.6,
    "radix_sort": 861.8,
    "buckets": 730.7
   },
   {
    "n": 1000,
    "successor": 919576,
    "sort_scan": 11103.2,
    "radix_sort": 7752.6,
    "buckets": 6652.6
   },
   {
    "n": 10000,
    "successor": null,
    "sort_scan": 151259.3,
    "radix_sort": 60729.2,
    "buckets": 67743.2
   },
   {
    "n": 100000,
    "successor": null,
    "sort_scan": 1805099.5,
    "radix_sort": 973686.3,
    "buckets": 886935.1
   }
  ],
  "clusters": [
   {
    "n": 10,
    "successor": 134.3,
    "sort_scan": 61.2,
    "radix_sort": 942.1,
    "buckets": 134.3
   },
   {
    "n": 100,
    "successor": 11849.4,
    "sort_scan": 752.9,
    "radix_sort": 1877.7,
    "buckets": 752.1
   },
   {
    "n": 1000,
    "successor": 922220,
    "sort_scan": 11244.3,
    "radix_sort": 10436.6,
    "buckets": 6775.6
   },
   {
    "n": 10000,
    "successor": null,
    "sort_scan": 148949.4,
    "radix_sort": 96194,
    "buckets": 67355.9
   },
   {
    "n": 100000,
    "successor": null,
    "sort_scan": 1779387.4,
    "radix_sort": 1115306.9,
    "buckets": 768363.9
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
     "Sorting",
     "sortiranje.html"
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
     "Counting",
     "prebrojavanje.html"
    ],
    [
     "Pigeonhole principle",
     "golubiji-princip.html"
    ],
    [
     "Radix sort",
     "radiks-sortiranje.html"
    ],
    [
     "Sorting",
     "sortiranje.html"
    ],
    [
     "Value buckets",
     "kante-po-vrednosti.html"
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
     "abs_diff",
     "abs-diff.html"
    ],
    [
     "fold",
     "fold.html"
    ],
    [
     "mem::swap",
     "mem-swap.html"
    ],
    [
     "windows",
     "windows.html"
    ]
   ]
  ]
 ]
};
