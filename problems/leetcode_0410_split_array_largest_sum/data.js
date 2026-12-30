// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "answer_search": "/// Najmanja granica sa kojom je dovoljno najviše `k` delova.\npub fn split_array(nums: Vec<i32>, k: i32) -> i32 {\n    // Ok: dovoljno je k delova, i toliki je najteži među njima.\n    // Err: nije, a toliko bi najmanje trebalo da punjenje krene drugačije.\n    let fill = |limit: i32| -> Result<i32, i32> {\n        let (mut parts, mut sum, mut heaviest) = (1, 0, 0);\n        let mut needed = i32::MAX;\n        for &x in &nums {\n            if sum + x > limit {\n                needed = needed.min(sum + x);\n                heaviest = heaviest.max(sum);\n                parts += 1;\n                if parts > k {\n                    return Err(needed); // ostatak to ne može da popravi\n                }\n                sum = 0;\n            }\n            sum += x;\n        }\n        Ok(heaviest.max(sum))\n    };\n\n    let total: i32 = nums.iter().sum();\n    let largest = nums.iter().copied().max().unwrap_or(0);\n    // ravnomerna podela, zaokružena naviše\n    let share = (total + k - 1) / k;\n    // odgovor nije manji ni od najvećeg broja ni od proseka\n    let mut low = largest.max(share);\n    // a prosek i još jedan broj su uvek dovoljni\n    let mut high = total.min(share + largest);\n    while low < high {\n        let middle = low + (high - low) / 2;\n        match fill(middle) {\n            Ok(heaviest) => high = heaviest, // može, možda i sa manje\n            Err(needed) => low = needed,     // sve ispod toga je premalo\n        }\n    }\n    low\n}\n",
  "moving_cut": "use std::mem;\n\n/// Za duži početak niza najbolji rez nije levo od prethodnog.\npub fn split_array(nums: Vec<i32>, k: i32) -> i32 {\n    let n = nums.len();\n    let mut sums = vec![0; n + 1];\n    for (i, &x) in nums.iter().enumerate() {\n        sums[i + 1] = sums[i] + x;\n    }\n    let mut best = sums.clone();\n    let mut next = vec![0; n + 1];\n    for parts in 2..=k as usize {\n        let first = parts - 1;\n        let mut cut = first;\n        for end in parts..=n {\n            // dok je ono ispred reza lakše od poslednjeg dela, rez udesno\n            while best[cut] < sums[end] - sums[cut] {\n                cut += 1;\n            }\n            // ovde je teži početak, a jedno mesto ranije poslednji deo\n            next[end] = best[cut];\n            if cut > first {\n                next[end] = next[end].min(sums[end] - sums[cut - 1]);\n            }\n        }\n        // novi red postaje prethodni, bez prepisivanja\n        mem::swap(&mut best, &mut next);\n    }\n    best[n]\n}\n",
  "table": "/// `best[end]` je najmanji mogući najveći zbir za prvih `end` brojeva.\npub fn split_array(nums: Vec<i32>, k: i32) -> i32 {\n    let n = nums.len();\n    // sums[i] je zbir prvih i brojeva, pa je deo od a do b razlika dva\n    let mut sums = vec![0; n + 1];\n    for (i, &x) in nums.iter().enumerate() {\n        sums[i + 1] = sums[i] + x;\n    }\n    // sa jednim delom nema izbora\n    let mut best = sums.clone();\n    for parts in 2..=k as usize {\n        // od kraja: levo od end još stoje vrednosti za jedan deo manje\n        for end in (parts..=n).rev() {\n            let mut least = i32::MAX;\n            // ispred reza mora da ostane bar parts - 1 brojeva\n            for cut in parts - 1..end {\n                let worst = best[cut].max(sums[end] - sums[cut]);\n                least = least.min(worst);\n            }\n            best[end] = least;\n        }\n    }\n    best[n]\n}\n"
 },
 "bench": {
  "one": [
   {
    "n": 10,
    "table": 109.6,
    "moving_cut": 156.2,
    "answer_search": 62.4,
    "wide": 244.5,
    "jumps": 86.5
   },
   {
    "n": 100,
    "table": 311,
    "moving_cut": 363.8,
    "answer_search": 185.6,
    "wide": 1937.7,
    "jumps": 361.1
   },
   {
    "n": 300,
    "table": 775.1,
    "moving_cut": 850.1,
    "answer_search": 514.2,
    "wide": 5677.2,
    "jumps": 913.4
   },
   {
    "n": 1000,
    "table": 1669.2,
    "moving_cut": 1841,
    "answer_search": 1074.2,
    "wide": 18267.2,
    "jumps": 2374.2
   }
  ],
  "two": [
   {
    "n": 10,
    "table": 201.5,
    "moving_cut": 222.1,
    "answer_search": 109,
    "wide": 361.4,
    "jumps": 173.8
   },
   {
    "n": 100,
    "table": 3526.6,
    "moving_cut": 1104.6,
    "answer_search": 441,
    "wide": 2239.4,
    "jumps": 463.4
   },
   {
    "n": 300,
    "table": 25937.3,
    "moving_cut": 3013.4,
    "answer_search": 1099,
    "wide": 6009.5,
    "jumps": 1108.3
   },
   {
    "n": 1000,
    "table": 256112.8,
    "moving_cut": 8903.5,
    "answer_search": 2773.4,
    "wide": 19195.4,
    "jumps": 2551
   }
  ],
  "ten": [
   {
    "n": 10,
    "table": 482.2,
    "moving_cut": 499.7,
    "answer_search": 163.1,
    "wide": 482.7,
    "jumps": 339.1
   },
   {
    "n": 100,
    "table": 27417.3,
    "moving_cut": 7888.7,
    "answer_search": 965.7,
    "wide": 2964.8,
    "jumps": 1462.2
   },
   {
    "n": 300,
    "table": 213224.4,
    "moving_cut": 24533.7,
    "answer_search": 2117.4,
    "wide": 7515.9,
    "jumps": 2286.9
   },
   {
    "n": 1000,
    "table": 2205066.7,
    "moving_cut": 78511.7,
    "answer_search": 4801.1,
    "wide": 21803.4,
    "jumps": 3975.5
   }
  ],
  "many": [
   {
    "n": 10,
    "table": 482.8,
    "moving_cut": 499.2,
    "answer_search": 163.1,
    "wide": 482.6,
    "jumps": 339.6
   },
   {
    "n": 100,
    "table": 102587.5,
    "moving_cut": 29997.1,
    "answer_search": 2447.9,
    "wide": 4593.8,
    "jumps": 8465.7
   },
   {
    "n": 300,
    "table": 995282.2,
    "moving_cut": 120140.1,
    "answer_search": 4460.9,
    "wide": 10172.2,
    "jumps": 10911.6
   },
   {
    "n": 1000,
    "table": 11617383,
    "moving_cut": 428451.6,
    "answer_search": 10126.3,
    "wide": 27233.3,
    "jumps": 14179.3
   }
  ],
  "zeros": [
   {
    "n": 10,
    "table": 483,
    "moving_cut": 308.8,
    "answer_search": 73.5,
    "wide": 112.5,
    "jumps": 102.5
   },
   {
    "n": 100,
    "table": 27285.3,
    "moving_cut": 3984.9,
    "answer_search": 561.1,
    "wide": 2183.9,
    "jumps": 774.1
   },
   {
    "n": 300,
    "table": 213923.8,
    "moving_cut": 12326.9,
    "answer_search": 2016.2,
    "wide": 6630.2,
    "jumps": 2207.9
   },
   {
    "n": 1000,
    "table": 2232631.6,
    "moving_cut": 40318.2,
    "answer_search": 4755.3,
    "wide": 19289.6,
    "jumps": 3978.2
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
     "Binary search",
     "binarna-pretraga.html"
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
     "Binary search on the answer",
     "pretraga-po-odgovoru.html"
    ],
    [
     "DP over prefixes",
     "dp-nad-prefiksima.html"
    ],
    [
     "Greedy",
     "pohlepni-izbor.html"
    ],
    [
     "Prefix sums",
     "prefiksni-zbirovi.html"
    ],
    [
     "Rolling array",
     "jedan-red-tabele.html"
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
     "Vec",
     "vec.html"
    ]
   ]
  ],
  [
   "Iz Rusta",
   [
    [
     "i32::MIN and i32::MAX",
     "min-max.html"
    ],
    [
     "match",
     "match.html"
    ],
    [
     "mem::swap",
     "mem-swap.html"
    ],
    [
     "rev",
     "rev.html"
    ],
    [
     "sum and product",
     "sum-i-product.html"
    ]
   ]
  ]
 ]
};
