// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "buckets": "use std::collections::HashMap;\n\n/// Vreme O(n), dodatna memorija O(n).\npub fn top_k_frequent(nums: Vec<i32>, k: i32) -> Vec<i32> {\n    let mut count: HashMap<i32, usize> = HashMap::new();\n    for x in nums {\n        *count.entry(x).or_default() += 1;\n    }\n    // Niko se ne javlja češće od najčešćeg, pa dalje kante ne trebaju.\n    let most = count.values().copied().max().unwrap_or(0);\n    let mut buckets = vec![Vec::new(); most + 1];\n    for (x, times) in count {\n        buckets[times].push(x);\n    }\n    // Od poslednje kante ka prvoj, dok se ne skupi k brojeva.\n    let by_count = buckets.into_iter().rev().flatten();\n    by_count.take(k as usize).collect()\n}\n",
  "count_twice": "/// Vreme O(n + R), dodatna memorija O(n + R); R je raspon vrednosti.\npub fn top_k_frequent(nums: Vec<i32>, k: i32) -> Vec<i32> {\n    let k = k as usize;\n    // Zadatak daje bar jedan broj, svaki od −10.000 do 10.000.\n    let low = *nums.iter().min().unwrap();\n    let high = *nums.iter().max().unwrap();\n\n    // Mesto x − low broji koliko se puta javlja x.\n    let mut count = vec![0_u32; (high - low) as usize + 1];\n    // Svaki broj jednom, da se kasnije ne prelazi cela tabela.\n    let mut different = Vec::new();\n    for x in nums {\n        let times = &mut count[(x - low) as usize];\n        if *times == 0 {\n            different.push(x);\n        }\n        *times += 1;\n    }\n    let times = |x: i32| count[(x - low) as usize] as usize;\n\n    // Mesto c broji koliko se različitih brojeva javlja tačno c puta.\n    let most = different.iter().map(|&x| times(x)).max().unwrap();\n    let mut having = vec![0_usize; most + 1];\n    for &x in &different {\n        having[times(x)] += 1;\n    }\n\n    // Od najčešćih naniže, dok se ne skupi k brojeva.\n    let (mut border, mut taken) = (most, having[most]);\n    while taken < k {\n        border -= 1;\n        taken += having[border];\n    }\n\n    // Odgovor je jedinstven, pa ih tačno k ima bar toliko pojavljivanja.\n    different.retain(|&x| times(x) >= border);\n    different\n}\n",
  "min_heap": "use std::cmp::Reverse;\nuse std::collections::{BinaryHeap, HashMap};\n\n/// Vreme O(n + d log k), dodatna memorija O(d), d različitih brojeva.\npub fn top_k_frequent(nums: Vec<i32>, k: i32) -> Vec<i32> {\n    let k = k as usize;\n    let mut count: HashMap<i32, u32> = HashMap::new();\n    for x in nums {\n        *count.entry(x).or_default() += 1;\n    }\n    // Reverse okreće poređenje, pa je na vrhu najmanji broj pojavljivanja.\n    let mut heap = BinaryHeap::with_capacity(k);\n    for (x, times) in count {\n        if heap.len() < k {\n            heap.push(Reverse((times, x)));\n            continue;\n        }\n        // Mesta više nema: nov ulazi samo ako je češći od najslabijeg.\n        let mut weakest = heap.peek_mut().unwrap();\n        if times > weakest.0.0 {\n            *weakest = Reverse((times, x));\n        }\n    }\n    heap.into_iter().map(|Reverse((_, x))| x).collect()\n}\n",
  "quickselect": "use std::cmp::Reverse;\nuse std::collections::HashMap;\n\n/// Vreme O(n), dodatna memorija O(d), d različitih brojeva.\npub fn top_k_frequent(nums: Vec<i32>, k: i32) -> Vec<i32> {\n    let k = k as usize;\n    let mut count: HashMap<i32, u32> = HashMap::new();\n    for x in nums {\n        *count.entry(x).or_default() += 1;\n    }\n    let mut pairs: Vec<(i32, u32)> = count.into_iter().collect();\n    // Na mesto k − 1 dolazi k-ti najčešći, a ispred njega samo češći ili\n    // jednako česti. Kad je k = d, to je poslednje mesto, i još postoji.\n    pairs.select_nth_unstable_by_key(k - 1, |&(_, times)| Reverse(times));\n    pairs.truncate(k);\n    pairs.into_iter().map(|(x, _)| x).collect()\n}\n",
  "sorting": "/// Vreme O(n log n), dodatna memorija O(d) za grupe, d različitih brojeva.\npub fn top_k_frequent(mut nums: Vec<i32>, k: i32) -> Vec<i32> {\n    // Posle ovoga jednaki brojevi stoje jedan do drugog.\n    nums.sort_unstable();\n    // Grupa se svodi na par (koliko ih je, koji broj).\n    let mut groups: Vec<(usize, i32)> = nums\n        .chunk_by(|a, b| a == b)\n        .map(|group| (group.len(), group[0]))\n        .collect();\n    // Najčešći napred: zato se b poredi sa a, a ne obrnuto.\n    groups.sort_unstable_by(|a, b| b.cmp(a));\n    groups.iter().take(k as usize).map(|&(_, x)| x).collect()\n}\n"
 },
 "bench": {
  "wide": [
   {
    "n": 10,
    "sorting": 371.7,
    "min_heap": 675.2,
    "buckets": 877.8,
    "quickselect": 584.7,
    "count_twice": 2299.8,
    "full_scan": 44025.5
   },
   {
    "n": 100,
    "sorting": 2447.2,
    "min_heap": 6306,
    "buckets": 6446.1,
    "quickselect": 4938.1,
    "count_twice": 3900.2,
    "full_scan": 60247.7
   },
   {
    "n": 1000,
    "sorting": 40554.8,
    "min_heap": 61342.1,
    "buckets": 68637.8,
    "quickselect": 60644.9,
    "count_twice": 13727,
    "full_scan": 64042.5
   },
   {
    "n": 10000,
    "sorting": 449686,
    "min_heap": 608383.8,
    "buckets": 762157.8,
    "quickselect": 575917.9,
    "count_twice": 110264,
    "full_scan": 79665.8
   },
   {
    "n": 100000,
    "sorting": 2939579.5,
    "min_heap": 3029984.8,
    "buckets": 3473944,
    "quickselect": 3005262.2,
    "count_twice": 601653,
    "full_scan": 351540.4
   }
  ],
  "few": [
   {
    "n": 10,
    "sorting": 413.5,
    "min_heap": 684.2,
    "buckets": 919.3,
    "quickselect": 593.7,
    "count_twice": 387.4,
    "full_scan": 666.9
   },
   {
    "n": 100,
    "sorting": 3167.4,
    "min_heap": 5205.7,
    "buckets": 6158.8,
    "quickselect": 4755.4,
    "count_twice": 1636.2,
    "full_scan": 1085
   },
   {
    "n": 1000,
    "sorting": 16408.8,
    "min_heap": 22588.1,
    "buckets": 25984.9,
    "quickselect": 22155,
    "count_twice": 4987.2,
    "full_scan": 3461.9
   },
   {
    "n": 10000,
    "sorting": 92731.1,
    "min_heap": 182042.9,
    "buckets": 189347.9,
    "quickselect": 234642.1,
    "count_twice": 33478.1,
    "full_scan": 28628.4
   },
   {
    "n": 100000,
    "sorting": 859861,
    "min_heap": 1825142.2,
    "buckets": 1856866,
    "quickselect": 1860183.5,
    "count_twice": 327260.2,
    "full_scan": 301554.1
   }
  ],
  "all": [
   {
    "n": 10,
    "sorting": 424.8,
    "min_heap": 685.9,
    "buckets": 902.8,
    "quickselect": 590.5,
    "count_twice": 2301.9,
    "full_scan": 45590.8
   },
   {
    "n": 100,
    "sorting": 2522.1,
    "min_heap": 6467.6,
    "buckets": 6536.2,
    "quickselect": 5191,
    "count_twice": 3904.6,
    "full_scan": 61359.2
   },
   {
    "n": 1000,
    "sorting": 41152.8,
    "min_heap": 79428.3,
    "buckets": 71760.7,
    "quickselect": 60315.4,
    "count_twice": 13227,
    "full_scan": 72658.1
   },
   {
    "n": 10000,
    "sorting": 446124.1,
    "min_heap": 660814.4,
    "buckets": 638012.4,
    "quickselect": 547467.6,
    "count_twice": 106507.1,
    "full_scan": 138648.5
   },
   {
    "n": 100000,
    "sorting": 2939562.2,
    "min_heap": 3516126,
    "buckets": 3508304.2,
    "quickselect": 3016471.2,
    "count_twice": 599287.2,
    "full_scan": 385644.6
   }
  ],
  "one": [
   {
    "n": 10,
    "sorting": 104,
    "min_heap": 445.1,
    "buckets": 388.9,
    "quickselect": 291.8,
    "count_twice": 177.7,
    "full_scan": 154.5
   },
   {
    "n": 100,
    "sorting": 242.8,
    "min_heap": 1868.3,
    "buckets": 2159.4,
    "quickselect": 1894.1,
    "count_twice": 603.3,
    "full_scan": 563
   },
   {
    "n": 1000,
    "sorting": 1436.8,
    "min_heap": 17948.7,
    "buckets": 19465.1,
    "quickselect": 17764.4,
    "count_twice": 4402.2,
    "full_scan": 4128.6
   },
   {
    "n": 10000,
    "sorting": 13933.3,
    "min_heap": 177873.5,
    "buckets": 192726.3,
    "quickselect": 179001.4,
    "count_twice": 43491.5,
    "full_scan": 40312.1
   },
   {
    "n": 100000,
    "sorting": 155040,
    "min_heap": 1787657,
    "buckets": 2010614.2,
    "quickselect": 1782803.2,
    "count_twice": 433684.4,
    "full_scan": 403008.1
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
     "Counting",
     "prebrojavanje.html"
    ],
    [
     "Direct addressing",
     "direktno-adresiranje.html"
    ],
    [
     "Hash table",
     "hes-tabela.html"
    ],
    [
     "Quickselect",
     "izbor-k-tog-elementa.html"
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
     "BinaryHeap",
     "binaryheap.html"
    ],
    [
     "HashMap",
     "hashmap.html"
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
     "BinaryHeap",
     "binaryheap.html"
    ],
    [
     "chunk_by",
     "chunk-by.html"
    ],
    [
     "entry",
     "entry.html"
    ],
    [
     "or_default",
     "or-default.html"
    ],
    [
     "retain",
     "retain.html"
    ],
    [
     "rev",
     "rev.html"
    ],
    [
     "Reverse",
     "reverse.html"
    ],
    [
     "sort_by",
     "sort-by.html"
    ],
    [
     "truncate",
     "truncate.html"
    ]
   ]
  ]
 ]
};
