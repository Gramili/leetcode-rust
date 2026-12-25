// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "brute_force": "/// O(n²) vremena, bez dodatne memorije.\npub fn count_range_sum(nums: Vec<i32>, lower: i32, upper: i32) -> i32 {\n    // zbir do 100.000 brojeva od po 32 bita ne staje u i32\n    let wanted = i64::from(lower)..=i64::from(upper);\n    let mut count = 0;\n    for start in 0..nums.len() {\n        // zbir dela nums[start..=end] raste za po jedan broj\n        let mut sum = 0;\n        for &x in &nums[start..] {\n            sum += i64::from(x);\n            count += i32::from(wanted.contains(&sum));\n        }\n    }\n    count\n}\n",
  "fenwick": "/// O(n log n) za svaki ulaz.\npub fn count_range_sum(nums: Vec<i32>, lower: i32, upper: i32) -> i32 {\n    let (lower, upper) = (i64::from(lower), i64::from(upper));\n    let mut sums = Vec::with_capacity(nums.len() + 1);\n    let mut sum = 0;\n    sums.push(sum);\n    for x in nums {\n        sum += i64::from(x);\n        sums.push(sum);\n    }\n    // Zbirovi su preveliki da budu mesta u nizu, pa svaki dobija\n    // svoj redni broj među različitim zbirovima.\n    let mut known = sums.clone();\n    known.sort_unstable();\n    known.dedup();\n    let mut tree = vec![0; known.len() + 1];\n\n    // koliko je do sada viđeno među prvih i različitih zbirova\n    fn seen(tree: &[i32], mut i: usize) -> i32 {\n        let mut total = 0;\n        while i > 0 {\n            total += tree[i];\n            i &= i - 1;\n        }\n        total\n    }\n\n    let mut count = 0;\n    for &sum in &sums {\n        // raniji zbir treba da je od sum - upper do sum - lower\n        let from = known.partition_point(|&s| s < sum - upper);\n        let to = known.partition_point(|&s| s <= sum - lower);\n        count += seen(&tree, to) - seen(&tree, from);\n        // tek sada se beleži i ovaj zbir\n        let mut i = known.partition_point(|&s| s < sum) + 1;\n        while i < tree.len() {\n            tree[i] += 1;\n            i += i & i.wrapping_neg();\n        }\n    }\n    count\n}\n",
  "merge_sort": "/// O(n log n) za svaki ulaz.\npub fn count_range_sum(nums: Vec<i32>, lower: i32, upper: i32) -> i32 {\n    let (lower, upper) = (i64::from(lower), i64::from(upper));\n    // Zbir dela je razlika dva prefiksna zbira, pa se broje parovi.\n    let mut sums = Vec::with_capacity(nums.len() + 1);\n    let mut sum = 0;\n    sums.push(sum);\n    for x in nums {\n        sum += i64::from(x);\n        sums.push(sum);\n    }\n\n    let mut count = 0;\n    let mut half = 1;\n    while half < sums.len() {\n        for block in sums.chunks_mut(2 * half) {\n            // obe polovine su uređene; cela leva je iz ranijih mesta\n            let (left, right) = block.split_at(half.min(block.len()));\n            // left[from..to] su levi zbirovi dobri za trenutni desni\n            let (mut from, mut to) = (0, 0);\n            for sum in right {\n                // Desni zbirovi rastu, pa se obe granice samo\n                // pomeraju udesno.\n                while from < left.len() && left[from] < sum - upper {\n                    from += 1;\n                }\n                while to < left.len() && left[to] <= sum - lower {\n                    to += 1;\n                }\n                count += to - from;\n            }\n            // Dva uređena dela biblioteka prepozna i samo ih spoji.\n            block.sort();\n        }\n        half *= 2;\n    }\n    count as i32\n}\n",
  "sorted_list": "/// O(n²) u najgorem slučaju, zbog pomeranja pri ubacivanju.\npub fn count_range_sum(nums: Vec<i32>, lower: i32, upper: i32) -> i32 {\n    let (lower, upper) = (i64::from(lower), i64::from(upper));\n    let mut seen = Vec::with_capacity(nums.len() + 1);\n    // pre prvog broja zbir je 0\n    seen.push(0);\n    let (mut sum, mut count) = (0, 0);\n    for x in nums {\n        sum += i64::from(x);\n        // Deo je dobar ako je raniji zbir od sum - upper do\n        // sum - lower, sa oba kraja.\n        let from = seen.partition_point(|&s| s < sum - upper);\n        let to = seen.partition_point(|&s| s <= sum - lower);\n        count += to - from;\n        // sve iza tog mesta se pomera za jedno polje\n        let at = seen.partition_point(|&s| s < sum);\n        seen.insert(at, sum);\n    }\n    count as i32\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 10,
    "brute_force": 76.6,
    "sorted_list": 243.1,
    "fenwick": 533.5,
    "merge_sort": 248.6,
    "blocks": 188.5
   },
   {
    "n": 100,
    "brute_force": 5888,
    "sorted_list": 4134.4,
    "fenwick": 6677.1,
    "merge_sort": 4753.9,
    "blocks": 4226.7
   },
   {
    "n": 1000,
    "brute_force": 551155.4,
    "sorted_list": 104066.1,
    "fenwick": 92808.9,
    "merge_sort": 62910.6,
    "blocks": 57829.9
   },
   {
    "n": 10000,
    "brute_force": 55424890.7,
    "sorted_list": 6789167.2,
    "fenwick": 1314089.8,
    "merge_sort": 819414.4,
    "blocks": 790368.9
   },
   {
    "n": 100000,
    "brute_force": null,
    "sorted_list": 1259978331,
    "fenwick": 17001813,
    "merge_sort": 10217347,
    "blocks": 9917812
   }
  ],
  "small": [
   {
    "n": 10,
    "brute_force": 75.9,
    "sorted_list": 242.7,
    "fenwick": 548.9,
    "merge_sort": 270.5,
    "blocks": 188.3
   },
   {
    "n": 100,
    "brute_force": 5861.3,
    "sorted_list": 4120.7,
    "fenwick": 7481,
    "merge_sort": 5418.9,
    "blocks": 4571.6
   },
   {
    "n": 1000,
    "brute_force": 554917.5,
    "sorted_list": 104818.2,
    "fenwick": 99607.6,
    "merge_sort": 72354.1,
    "blocks": 65091.7
   },
   {
    "n": 10000,
    "brute_force": 54901553.9,
    "sorted_list": 6143732.9,
    "fenwick": 1372718.6,
    "merge_sort": 942776,
    "blocks": 882163.7
   },
   {
    "n": 100000,
    "brute_force": null,
    "sorted_list": 530214913,
    "fenwick": 17778689,
    "merge_sort": 12005893,
    "blocks": 11375048
   }
  ],
  "positive": [
   {
    "n": 10,
    "brute_force": 76,
    "sorted_list": 171.7,
    "fenwick": 415.7,
    "merge_sort": 189.9,
    "blocks": 116.2
   },
   {
    "n": 100,
    "brute_force": 5880.9,
    "sorted_list": 2630.4,
    "fenwick": 5802.1,
    "merge_sort": 2264.6,
    "blocks": 1859.8
   },
   {
    "n": 1000,
    "brute_force": 553442.6,
    "sorted_list": 41301.4,
    "fenwick": 82023.9,
    "merge_sort": 26649.4,
    "blocks": 23230.9
   },
   {
    "n": 10000,
    "brute_force": 54941836.4,
    "sorted_list": 604467.5,
    "fenwick": 1146171.7,
    "merge_sort": 324361.8,
    "blocks": 305205.3
   },
   {
    "n": 100000,
    "brute_force": null,
    "sorted_list": 8014032,
    "fenwick": 14761904,
    "merge_sort": 3977544,
    "blocks": 3730737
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
    ],
    [
     "Subsequence and subarray",
     "podniz.html"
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
     "Prefix sums",
     "prefiksni-zbirovi.html"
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
    ]
   ]
  ]
 ]
};
