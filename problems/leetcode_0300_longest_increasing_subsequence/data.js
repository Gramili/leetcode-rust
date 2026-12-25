// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "best_ending_here": "/// Za svako mesto pregleda sve ranije manje brojeve.\npub fn length_of_lis(nums: Vec<i32>) -> i32 {\n    let mut lengths: Vec<i32> = Vec::with_capacity(nums.len());\n    for (i, &x) in nums.iter().enumerate() {\n        let earlier = nums[..i].iter().zip(&lengths);\n        // najduži na koji x sme da se nastavi; nula ako takvog nema\n        let before = earlier.fold(0, |best, (&y, &length)| {\n            // vrednost umesto grananja: prevodilac tada uzima po četiri\n            best.max(if y < x { length } else { 0 })\n        });\n        lengths.push(before + 1);\n    }\n    // najduži se ne mora završiti na kraju niza\n    lengths.into_iter().max().unwrap_or(0)\n}\n",
  "tails": "/// Repovi su uvek uređeni, pa se mesto za novi broj nalazi u O(log n).\npub fn length_of_lis(nums: Vec<i32>) -> i32 {\n    // tails[k] je najmanji kraj rastućeg podniza dužine k + 1\n    // više od n ih ne može biti, pa se memorija uzima samo jednom\n    let mut tails: Vec<i32> = Vec::with_capacity(nums.len());\n    for x in nums {\n        // koliko repova je strogo manje: toliko dug podniz x nastavlja\n        let at = tails.partition_point(|&tail| tail < x);\n        if at == tails.len() {\n            // veći je od svih, pa postoji podniz duži nego do sada\n            tails.push(x);\n        } else {\n            // ista dužina, ali manji ili jednak kraj\n            tails[at] = x;\n        }\n    }\n    tails.len() as i32\n}\n",
  "take_or_skip": "/// Prolazi kroz sve rastuće podnizove, bez pamćenja.\npub fn length_of_lis(nums: Vec<i32>) -> i32 {\n    fn longest(rest: &[i32], last: Option<i32>) -> i32 {\n        let Some((&x, rest)) = rest.split_first() else {\n            return 0;\n        };\n        let skip = longest(rest, last);\n        // None znači da još ništa nije uzeto, pa sme svaki broj\n        if last.is_some_and(|last| last >= x) {\n            return skip;\n        }\n        skip.max(1 + longest(rest, Some(x)))\n    }\n    longest(&nums, None)\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 10,
    "take_or_skip": 775.4,
    "best_ending_here": 145.3,
    "tails": 116.9,
    "fenwick": 362.2,
    "linear": 121.1,
    "in_place": 89.3
   },
   {
    "n": 20,
    "take_or_skip": 9165.2,
    "best_ending_here": 325.2,
    "tails": 237.8,
    "fenwick": 793.3,
    "linear": 236.6,
    "in_place": 204.8
   },
   {
    "n": 100,
    "take_or_skip": null,
    "best_ending_here": 3033.7,
    "tails": 1299.4,
    "fenwick": 4174.5,
    "linear": 1274.9,
    "in_place": 1357.2
   },
   {
    "n": 1000,
    "take_or_skip": null,
    "best_ending_here": 142907.8,
    "tails": 14889.4,
    "fenwick": 53697.6,
    "linear": 20246.3,
    "in_place": 18124
   },
   {
    "n": 2500,
    "take_or_skip": null,
    "best_ending_here": 813038.6,
    "tails": 42167.2,
    "fenwick": 157728.8,
    "linear": 75591.6,
    "in_place": 51095.2
   },
   {
    "n": 25000,
    "take_or_skip": null,
    "best_ending_here": 79804190.5,
    "tails": 401855.9,
    "fenwick": 2055695.2,
    "linear": 1920192.2,
    "in_place": 605503
   }
  ],
  "rising": [
   {
    "n": 10,
    "take_or_skip": 3562.2,
    "best_ending_here": 88.7,
    "tails": 78.3,
    "fenwick": 233.1,
    "linear": 163.3,
    "in_place": 100.9
   },
   {
    "n": 20,
    "take_or_skip": 2026562.6,
    "best_ending_here": 198.9,
    "tails": 160.3,
    "fenwick": 570,
    "linear": 332.7,
    "in_place": 247.2
   },
   {
    "n": 100,
    "take_or_skip": null,
    "best_ending_here": 2049.3,
    "tails": 1046.7,
    "fenwick": 3820.5,
    "linear": 3261.4,
    "in_place": 1823.1
   },
   {
    "n": 1000,
    "take_or_skip": null,
    "best_ending_here": 134829,
    "tails": 15543.5,
    "fenwick": 53236.7,
    "linear": 234056.7,
    "in_place": 25932.5
   },
   {
    "n": 2500,
    "take_or_skip": null,
    "best_ending_here": 800562,
    "tails": 46411.6,
    "fenwick": 150340,
    "linear": 1399152.9,
    "in_place": 72071.8
   },
   {
    "n": 25000,
    "take_or_skip": null,
    "best_ending_here": 79738297.5,
    "tails": 759836,
    "fenwick": 1856168.2,
    "linear": 87067694.8,
    "in_place": 886853.8
   }
  ],
  "falling": [
   {
    "n": 10,
    "take_or_skip": 171.4,
    "best_ending_here": 89.1,
    "tails": 57.8,
    "fenwick": 252.2,
    "linear": 53.5,
    "in_place": 43.2
   },
   {
    "n": 20,
    "take_or_skip": 644.2,
    "best_ending_here": 185.8,
    "tails": 94.6,
    "fenwick": 611.4,
    "linear": 72.6,
    "in_place": 79.1
   },
   {
    "n": 100,
    "take_or_skip": null,
    "best_ending_here": 1889.5,
    "tails": 385.3,
    "fenwick": 3073.1,
    "linear": 164.5,
    "in_place": 372.9
   },
   {
    "n": 1000,
    "take_or_skip": null,
    "best_ending_here": 133069.8,
    "tails": 3671.8,
    "fenwick": 48690.3,
    "linear": 1137.6,
    "in_place": 3588.1
   },
   {
    "n": 2500,
    "take_or_skip": null,
    "best_ending_here": 787598.3,
    "tails": 8988.9,
    "fenwick": 145182.5,
    "linear": 2748.1,
    "in_place": 9381.6
   },
   {
    "n": 25000,
    "take_or_skip": null,
    "best_ending_here": 79847593.5,
    "tails": 94049.8,
    "fenwick": 1846164.2,
    "linear": 29992,
    "in_place": 92672.9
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
     "Dynamic programming",
     "dinamicko-programiranje.html"
    ],
    [
     "Longest increasing subsequence",
     "najduzi-rastuci-podniz.html"
    ],
    [
     "Recursion",
     "rekurzija.html"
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
     "enumerate",
     "enumerate.html"
    ],
    [
     "fold",
     "fold.html"
    ],
    [
     "is_some_and and is_none_or",
     "is-some-and-i-is-none-or.html"
    ],
    [
     "let else",
     "let-else.html"
    ],
    [
     "partition_point",
     "partition-point.html"
    ],
    [
     "split_first and split_last",
     "split-first.html"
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
