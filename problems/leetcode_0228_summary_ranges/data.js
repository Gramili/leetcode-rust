// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "gallop": "pub fn summary_ranges(nums: Vec<i32>) -> Vec<String> {\n    let mut ranges = Vec::new();\n    let mut start = 0;\n    while start < nums.len() {\n        let rest = &nums[start..];\n        // Bez rupe je vrednost porasla tačno koliko i mesto. Razlika može\n        // da bude veća od i32::MAX, a abs_diff je vraća kao u32.\n        let joined = |at: usize| rest[at].abs_diff(rest[0]) as usize == at;\n        let mut step = 1;\n        while step < rest.len() && joined(step) {\n            step *= 2;\n        }\n        // `good` je u opsegu, `bad` nije (ili je iza kraja niza).\n        let (mut good, mut bad) = (step / 2, step.min(rest.len()));\n        while bad - good > 1 {\n            let middle = (good + bad) / 2;\n            if joined(middle) {\n                good = middle;\n            } else {\n                bad = middle;\n            }\n        }\n        let (first, last) = (rest[0], rest[good]);\n        ranges.push(if good == 0 {\n            first.to_string()\n        } else {\n            format!(\"{first}->{last}\")\n        });\n        start += bad;\n    }\n    ranges\n}\n",
  "key_groups": "use std::collections::HashMap;\n\npub fn summary_ranges(nums: Vec<i32>) -> Vec<String> {\n    let mut groups: HashMap<i64, (i32, i32)> = HashMap::new();\n    for (i, &x) in nums.iter().enumerate() {\n        // Unutar opsega vrednost i mesto rastu zajedno, pa se razlika ne\n        // menja. U i64, jer i32::MIN − 1 ne staje u i32.\n        let key = i64::from(x) - i as i64;\n        // Prvi broj otvara grupu, a svaki sledeći joj pomera kraj.\n        groups.entry(key).or_insert((x, x)).1 = x;\n    }\n    // Mapa ne čuva redosled, pa se grupe na kraju uređuju po početku.\n    let mut groups: Vec<_> = groups.into_values().collect();\n    groups.sort_unstable();\n    groups\n        .into_iter()\n        .map(|(first, last)| {\n            if first == last {\n                first.to_string()\n            } else {\n                format!(\"{first}->{last}\")\n            }\n        })\n        .collect()\n}\n",
  "walk": "pub fn summary_ranges(nums: Vec<i32>) -> Vec<String> {\n    let mut ranges = Vec::new();\n    let mut start = 0;\n    // `end` je prvo mesto iza opsega, pa petlja ide do nums.len() uključivo:\n    // tako se i poslednji opseg zatvara ovde, a ne posebno posle petlje.\n    for end in 1..=nums.len() {\n        // Sabiranje ne može da se prelije: iza tog broja stoji veći.\n        if end < nums.len() && nums[end - 1] + 1 == nums[end] {\n            continue;\n        }\n        let (first, last) = (nums[start], nums[end - 1]);\n        ranges.push(if first == last {\n            first.to_string()\n        } else {\n            format!(\"{first}->{last}\")\n        });\n        start = end;\n    }\n    ranges\n}\n"
 },
 "bench": {
  "short": [
   {
    "n": 10,
    "walk": 577.6,
    "key_groups": 912.1,
    "gallop": 583.2
   },
   {
    "n": 20,
    "walk": 1110.2,
    "key_groups": 1672.4,
    "gallop": 1114.1
   },
   {
    "n": 100,
    "walk": 5262.8,
    "key_groups": 8611.4,
    "gallop": 5190.9
   },
   {
    "n": 1000,
    "walk": 50605.9,
    "key_groups": 90486.2,
    "gallop": 56871.8
   },
   {
    "n": 10000,
    "walk": 615998.2,
    "key_groups": 933621,
    "gallop": 622136.9
   },
   {
    "n": 100000,
    "walk": 6707720,
    "key_groups": 9189829,
    "gallop": 6750810
   }
  ],
  "singles": [
   {
    "n": 10,
    "walk": 516.6,
    "key_groups": 986.9,
    "gallop": 514
   },
   {
    "n": 20,
    "walk": 912.5,
    "key_groups": 1978,
    "gallop": 928.3
   },
   {
    "n": 100,
    "walk": 5413.7,
    "key_groups": 11394.3,
    "gallop": 5473.3
   },
   {
    "n": 1000,
    "walk": 52002.7,
    "key_groups": 128871.2,
    "gallop": 53668.3
   },
   {
    "n": 10000,
    "walk": 510172.9,
    "key_groups": 1231060.5,
    "gallop": 528002.4
   },
   {
    "n": 100000,
    "walk": 6898588,
    "key_groups": 14395476,
    "gallop": 7125351
   }
  ],
  "long": [
   {
    "n": 10,
    "walk": 530,
    "key_groups": 767,
    "gallop": 521.3
   },
   {
    "n": 20,
    "walk": 531.9,
    "key_groups": 926.2,
    "gallop": 527.2
   },
   {
    "n": 100,
    "walk": 647.4,
    "key_groups": 2296.8,
    "gallop": 578.9
   },
   {
    "n": 1000,
    "walk": 1644,
    "key_groups": 17060.5,
    "gallop": 648.9
   },
   {
    "n": 10000,
    "walk": 11427.1,
    "key_groups": 164742.4,
    "gallop": 817.5
   },
   {
    "n": 100000,
    "walk": 108274.1,
    "key_groups": 1640614.5,
    "gallop": 1916.8
   }
  ],
  "borders": [
   {
    "n": 20,
    "short": [
     171.6,
     1133.2
    ],
    "singles": [
     238.8,
     896.1
    ],
    "long": [
     61.2,
     530.4
    ]
   },
   {
    "n": 10000,
    "short": [
     37037.1,
     616102.9
    ],
    "singles": [
     32013.7,
     509292.8
    ],
    "long": [
     10797.1,
     11378
    ]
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
     "Doubling",
     "udvostrucavanje.html"
    ],
    [
     "Grouping consecutive runs",
     "grupisanje-uzastopnih.html"
    ],
    [
     "Hash table",
     "hes-tabela.html"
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
     "abs_diff",
     "abs-diff.html"
    ],
    [
     "entry",
     "entry.html"
    ],
    [
     "format!",
     "format.html"
    ],
    [
     "i64::from",
     "i64-from.html"
    ],
    [
     "into_values",
     "into-values.html"
    ],
    [
     "Slice",
     "isecak.html"
    ]
   ]
  ]
 ]
};
