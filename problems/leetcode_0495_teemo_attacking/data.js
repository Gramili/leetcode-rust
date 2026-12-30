// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "mark_seconds": "use std::collections::HashSet;\n\n/// Skup ne pamti ponovljenu sekundu, pa preklapanje rešava sam.\npub fn find_poisoned_duration(time_series: Vec<i32>, duration: i32) -> i32 {\n    let mut poisoned = HashSet::new();\n    for start in time_series {\n        // kraj ne pripada opsegu: napad u 1 na 2 sekunde je 1 i 2\n        poisoned.extend(start..start + duration);\n    }\n    poisoned.len() as i32\n}\n",
  "merge_ranges": "/// Napadi su uređeni, pa nov opseg može da dodirne samo poslednji.\npub fn find_poisoned_duration(time_series: Vec<i32>, duration: i32) -> i32 {\n    let mut ranges: Vec<(i32, i32)> = Vec::new();\n    for start in time_series {\n        let end = start + duration;\n        match ranges.last_mut() {\n            // otrov još traje: isti opseg dobija kasniji kraj\n            Some(last) if start <= last.1 => last.1 = end,\n            // otrov je prošao, ili napada još nije bilo\n            _ => ranges.push((start, end)),\n        }\n    }\n    ranges.iter().map(|(start, end)| end - start).sum()\n}\n",
  "one_pass": "/// Važi jer su napadi uređeni i jer svi traju isto.\npub fn find_poisoned_duration(time_series: Vec<i32>, duration: i32) -> i32 {\n    let before_last: i32 = time_series\n        .windows(2)\n        // sledeći napad preseca otrov, ili stiže tek kad on prođe\n        .map(|pair| (pair[1] - pair[0]).min(duration))\n        .sum();\n    // poslednji napad niko ne preseca\n    before_last + duration\n}\n"
 },
 "bench": {
  "mixed": [
   {
    "n": 1,
    "mark_seconds": 1938.3,
    "merge_ranges": 45.9,
    "one_pass": 16.1
   },
   {
    "n": 10,
    "mark_seconds": 33875.9,
    "merge_ranges": 168.7,
    "one_pass": 23.2
   },
   {
    "n": 100,
    "mark_seconds": 439528.7,
    "merge_ranges": 1193.9,
    "one_pass": 73
   },
   {
    "n": 1000,
    "mark_seconds": 4237586.3,
    "merge_ranges": 8114.7,
    "one_pass": 935.5
   },
   {
    "n": 10000,
    "mark_seconds": 50471257,
    "merge_ranges": 72996.6,
    "one_pass": 3981.3
   }
  ],
  "apart": [
   {
    "n": 1,
    "mark_seconds": 1939.1,
    "merge_ranges": 53.7,
    "one_pass": 23.7
   },
   {
    "n": 10,
    "mark_seconds": 48206.1,
    "merge_ranges": 225.9,
    "one_pass": 30.9
   },
   {
    "n": 100,
    "mark_seconds": 452371.9,
    "merge_ranges": 761.4,
    "one_pass": 70.6
   },
   {
    "n": 1000,
    "mark_seconds": 4496119.1,
    "merge_ranges": 3745.3,
    "one_pass": 467.4
   },
   {
    "n": 10000,
    "mark_seconds": 68443889,
    "merge_ranges": 32468.7,
    "one_pass": 4170.9
   }
  ],
  "dense": [
   {
    "n": 1,
    "mark_seconds": 1954.5,
    "merge_ranges": 54.4,
    "one_pass": 24.6
   },
   {
    "n": 10,
    "mark_seconds": 31075.5,
    "merge_ranges": 75.5,
    "one_pass": 31
   },
   {
    "n": 100,
    "mark_seconds": 314236.1,
    "merge_ranges": 219.2,
    "one_pass": 72.3
   },
   {
    "n": 1000,
    "mark_seconds": 3026074.1,
    "merge_ranges": 1600.7,
    "one_pass": 461.2
   },
   {
    "n": 10000,
    "mark_seconds": 42932261,
    "merge_ranges": 15171.2,
    "one_pass": 3982.2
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
     "Intervals",
     "intervali.html"
    ],
    [
     "Simulation",
     "simulacija.html"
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
     "Greedy",
     "pohlepni-izbor.html"
    ],
    [
     "Hash table",
     "hes-tabela.html"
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
     "extend",
     "extend.html"
    ],
    [
     "last_mut",
     "last-mut.html"
    ],
    [
     "match guards",
     "match-sa-uslovom.html"
    ],
    [
     "sum and product",
     "sum-i-product.html"
    ],
    [
     "windows",
     "windows.html"
    ]
   ]
  ]
 ]
};
