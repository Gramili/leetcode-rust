// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "brute_force": "/// O(n²) vremena, bez dodatne memorije.\npub fn reverse_pairs(nums: Vec<i32>) -> i32 {\n    let mut count = 0;\n    for (i, &x) in nums.iter().enumerate() {\n        // dvostruki broj ne staje uvek u i32, pa se računa u i64\n        let x = i64::from(x);\n        for &y in &nums[i + 1..] {\n            count += i32::from(x > 2 * i64::from(y));\n        }\n    }\n    count\n}\n",
  "fenwick": "/// O(n log n) za svaki ulaz.\npub fn reverse_pairs(nums: Vec<i32>) -> i32 {\n    // Vrednosti su prevelike da budu mesta u nizu, pa svaka dobija\n    // svoj redni broj među različitim vrednostima.\n    let mut known = nums.clone();\n    known.sort_unstable();\n    known.dedup();\n    let mut tree = vec![0; known.len() + 1];\n\n    let mut count = 0;\n    for (seen, &x) in (0..).zip(&nums) {\n        // koliko različitih vrednosti ne prelazi dvostruko x\n        let limit = 2 * i64::from(x);\n        let mut i = known.partition_point(|&y| i64::from(y) <= limit);\n        // od svih ranijih se oduzmu oni koji ne prelaze granicu\n        count += seen;\n        while i > 0 {\n            count -= tree[i];\n            i &= i - 1;\n        }\n        // tek sada se beleži i x, na svoje polje\n        let mut i = known.partition_point(|&y| y < x) + 1;\n        while i < tree.len() {\n            tree[i] += 1;\n            i += i & i.wrapping_neg();\n        }\n    }\n    count\n}\n",
  "merge_sort": "/// O(n log n) za svaki ulaz.\npub fn reverse_pairs(mut nums: Vec<i32>) -> i32 {\n    let mut count = 0;\n    let mut half = 1;\n    while half < nums.len() {\n        for block in nums.chunks_mut(2 * half) {\n            // obe polovine su uređene; cela leva je iz ranijih mesta\n            let (left, right) = block.split_at(half.min(block.len()));\n            // toliko desnih je dovoljno malo za trenutni levi\n            let mut small = 0;\n            for &x in left {\n                // Levi rastu, pa se granica pomera samo udesno.\n                // Dvostruki broj ne staje uvek u i32.\n                while small < right.len() && i64::from(x) > 2 * i64::from(right[small]) {\n                    small += 1;\n                }\n                count += small;\n            }\n            // Dva uređena dela biblioteka prepozna i samo ih spoji.\n            block.sort();\n        }\n        half *= 2;\n    }\n    count as i32\n}\n",
  "sorted_list": "/// O(n²) u najgorem slučaju, zbog pomeranja pri ubacivanju.\npub fn reverse_pairs(nums: Vec<i32>) -> i32 {\n    let mut seen: Vec<i32> = Vec::with_capacity(nums.len());\n    let mut count = 0;\n    for x in nums {\n        // raniji broj čini par ako je veći od ove granice\n        let limit = 2 * i64::from(x);\n        let small = seen.partition_point(|&y| i64::from(y) <= limit);\n        count += seen.len() - small;\n        // Granica nije mesto za x, pa se ono traži posebno.\n        let at = seen.partition_point(|&y| y <= x);\n        // sve iza tog mesta se pomera za jedno polje\n        seen.insert(at, x);\n    }\n    count as i32\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 10,
    "brute_force": 73.2,
    "sorted_list": 215.9,
    "fenwick": 491.1,
    "merge_sort": 246,
    "blocks": 158.2,
    "half_limit": 62.8
   },
   {
    "n": 100,
    "brute_force": 3842.2,
    "sorted_list": 3707.4,
    "fenwick": 6662.3,
    "merge_sort": 5411.2,
    "blocks": 4618.5,
    "half_limit": 1188.6
   },
   {
    "n": 1000,
    "brute_force": 359181.7,
    "sorted_list": 77471.1,
    "fenwick": 92477.9,
    "merge_sort": 72328.3,
    "blocks": 66696.6,
    "half_limit": 72463.8
   },
   {
    "n": 10000,
    "brute_force": 34689886.4,
    "sorted_list": 3588352.8,
    "fenwick": 1321388,
    "merge_sort": 964083.6,
    "blocks": 920323.2,
    "half_limit": 6509865.6
   },
   {
    "n": 50000,
    "brute_force": 868767249,
    "sorted_list": 99709667,
    "fenwick": 8988341,
    "merge_sort": 5546382,
    "blocks": 5465860,
    "half_limit": 190569692
   }
  ],
  "rising": [
   {
    "n": 10,
    "brute_force": 74.5,
    "sorted_list": 140.9,
    "fenwick": 300.4,
    "merge_sort": 137.8,
    "blocks": 80,
    "half_limit": 63.1
   },
   {
    "n": 100,
    "brute_force": 3834.5,
    "sorted_list": 2159.9,
    "fenwick": 4507.5,
    "merge_sort": 1868.9,
    "blocks": 1696.9,
    "half_limit": 1185.3
   },
   {
    "n": 1000,
    "brute_force": 362195.9,
    "sorted_list": 34776.4,
    "fenwick": 68618.5,
    "merge_sort": 20567.7,
    "blocks": 21190.2,
    "half_limit": 72810.2
   },
   {
    "n": 10000,
    "brute_force": 34968036.4,
    "sorted_list": 502162.2,
    "fenwick": 937643.2,
    "merge_sort": 251923.7,
    "blocks": 275664,
    "half_limit": 6519517.2
   },
   {
    "n": 50000,
    "brute_force": 871297124,
    "sorted_list": 3203392,
    "fenwick": 5617617,
    "merge_sort": 1387562,
    "blocks": 1530147,
    "half_limit": 196192268
   }
  ],
  "falling": [
   {
    "n": 10,
    "brute_force": 73.7,
    "sorted_list": 167.3,
    "fenwick": 343.5,
    "merge_sort": 162,
    "blocks": 117,
    "half_limit": 63.6
   },
   {
    "n": 100,
    "brute_force": 3828.9,
    "sorted_list": 3387.3,
    "fenwick": 4531.3,
    "merge_sort": 3367.2,
    "blocks": 3354,
    "half_limit": 1212.5
   },
   {
    "n": 1000,
    "brute_force": 363094,
    "sorted_list": 104395,
    "fenwick": 68594.7,
    "merge_sort": 38512.8,
    "blocks": 41026.9,
    "half_limit": 72773.8
   },
   {
    "n": 10000,
    "brute_force": 34910294.6,
    "sorted_list": 6913067.4,
    "fenwick": 934123.2,
    "merge_sort": 498600.3,
    "blocks": 544036.9,
    "half_limit": 6562355.6
   },
   {
    "n": 50000,
    "brute_force": 872779361,
    "sorted_list": 194925548,
    "fenwick": 5544218,
    "merge_sort": 2847080,
    "blocks": 3092560,
    "half_limit": 183108285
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
     "Inversions",
     "inverzije.html"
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
     "Binary search",
     "binarna-pretraga.html"
    ],
    [
     "Brute force",
     "gruba-sila.html"
    ],
    [
     "Coordinate compression",
     "sazimanje-koordinata.html"
    ],
    [
     "Fenwick tree",
     "fenvikovo-stablo.html"
    ],
    [
     "Merge sort",
     "sortiranje-spajanjem.html"
    ],
    [
     "Two pointers",
     "dva-pokazivaca.html"
    ]
   ]
  ],
  [
   "Strukture podataka",
   [
    [
     "Fenwick tree",
     "fenvikovo-stablo.html"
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
     "chunks",
     "chunks.html"
    ],
    [
     "dedup",
     "dedup.html"
    ],
    [
     "i64::from",
     "i64-from.html"
    ],
    [
     "partition_point",
     "partition-point.html"
    ],
    [
     "split_at",
     "split-at.html"
    ],
    [
     "Vec::insert",
     "vec-insert.html"
    ],
    [
     "wrapping_neg",
     "wrapping-neg.html"
    ],
    [
     "zip",
     "zip.html"
    ]
   ]
  ]
 ]
};
