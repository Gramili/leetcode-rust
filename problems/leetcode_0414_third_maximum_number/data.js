// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "ordered_set": "use std::collections::BTreeSet;\n\n/// Vreme O(n log k), dodatna memorija O(k); ovde je k = 3.\npub fn third_max(nums: Vec<i32>) -> i32 {\n    let mut top = BTreeSet::new();\n    for x in nums {\n        // skup sam odbija broj koji već ima\n        if top.insert(x) && top.len() > 3 {\n            top.pop_first(); // najmanji od četiri više nije kandidat\n        }\n    }\n    // sa tri člana je traženi prvi, a sa manje se uzima najveći\n    let wanted = if top.len() == 3 {\n        top.first()\n    } else {\n        top.last()\n    };\n    *wanted.unwrap()\n}\n",
  "sorting": "/// Vreme O(n log n), dodatna memorija O(log n).\npub fn third_max(mut nums: Vec<i32>) -> i32 {\n    nums.sort_unstable_by(|a, b| b.cmp(a));\n    // jednaki su posle uređivanja susedi, pa ih dedup ostavi po jednog\n    nums.dedup();\n    // manje od tri različita: zadatak tada traži najveći\n    *nums.get(2).unwrap_or(&nums[0])\n}\n",
  "three_variables": "/// Vreme O(n), dodatna memorija O(1).\npub fn third_max(nums: Vec<i32>) -> i32 {\n    // Prazno mesto. Ulaz je i32, pa ovako mali broj ne može da sadrži.\n    // Sa i32::MIN bi se prazno mesto pomešalo sa pravim brojem.\n    const EMPTY: i64 = i64::MIN;\n\n    let (mut first, mut second, mut third) = (EMPTY, EMPTY, EMPTY);\n    for x in nums {\n        let x = i64::from(x);\n        // najčešći slučaj: broj nije ni blizu vrha, jedno pitanje je dosta\n        if x <= third {\n            continue;\n        }\n        if x > first {\n            (first, second, third) = (x, first, second);\n        } else if x > second && x < first {\n            (second, third) = (x, second);\n        } else if x < second {\n            third = x;\n        }\n        // ostalo je jednako prvom ili drugom, pa se ne upisuje\n    }\n    // niz nije prazan, pa je prvo mesto sigurno popunjeno brojem iz ulaza\n    let answer = if third == EMPTY { first } else { third };\n    answer as i32\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 3,
    "sorting": 34.8,
    "ordered_set": 89.1,
    "three_variables": 32.4,
    "option": 33.8,
    "top_down": 33.4
   },
   {
    "n": 10,
    "sorting": 125.2,
    "ordered_set": 352.9,
    "three_variables": 87.4,
    "option": 86.6,
    "top_down": 81.3
   },
   {
    "n": 100,
    "sorting": 1104.8,
    "ordered_set": 3100.7,
    "three_variables": 255.9,
    "option": 264.1,
    "top_down": 404
   },
   {
    "n": 1000,
    "sorting": 14245.3,
    "ordered_set": 29141.9,
    "three_variables": 1116.1,
    "option": 1133.3,
    "top_down": 2922.1
   },
   {
    "n": 10000,
    "sorting": 175693.4,
    "ordered_set": 287281.5,
    "three_variables": 8509.9,
    "option": 8555.4,
    "top_down": 27196.7
   }
  ],
  "rising": [
   {
    "n": 3,
    "sorting": 30.3,
    "ordered_set": 102.5,
    "three_variables": 28.2,
    "option": 30.6,
    "top_down": 31.5
   },
   {
    "n": 10,
    "sorting": 66.4,
    "ordered_set": 394.8,
    "three_variables": 38.9,
    "option": 50.2,
    "top_down": 55.4
   },
   {
    "n": 100,
    "sorting": 210.4,
    "ordered_set": 3815.7,
    "three_variables": 177.1,
    "option": 247.9,
    "top_down": 278.7
   },
   {
    "n": 1000,
    "sorting": 1608.7,
    "ordered_set": 37789.3,
    "three_variables": 1467.2,
    "option": 2097.8,
    "top_down": 2418.2
   },
   {
    "n": 10000,
    "sorting": 15567.6,
    "ordered_set": 380679.2,
    "three_variables": 14412.8,
    "option": 20627,
    "top_down": 23738.3
   }
  ],
  "few": [
   {
    "n": 3,
    "sorting": 45.8,
    "ordered_set": 90.5,
    "three_variables": 39.5,
    "option": 41.5,
    "top_down": 42.3
   },
   {
    "n": 10,
    "sorting": 138.5,
    "ordered_set": 218.7,
    "three_variables": 77.7,
    "option": 81.5,
    "top_down": 89.2
   },
   {
    "n": 100,
    "sorting": 852.2,
    "ordered_set": 1770.4,
    "three_variables": 507.5,
    "option": 524.4,
    "top_down": 567.6
   },
   {
    "n": 1000,
    "sorting": 4448.4,
    "ordered_set": 17182,
    "three_variables": 4744.1,
    "option": 4933.6,
    "top_down": 5329
   },
   {
    "n": 10000,
    "sorting": 41373.3,
    "ordered_set": 170355.5,
    "three_variables": 47060.6,
    "option": 48620.3,
    "top_down": 52632.4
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
     "Simulation",
     "simulacija.html"
    ],
    [
     "Sorting",
     "sortiranje.html"
    ]
   ]
  ],
  [
   "Strukture podataka",
   [
    [
     "BTreeSet",
     "btreeset.html"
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
     "const",
     "const.html"
    ],
    [
     "dedup",
     "dedup.html"
    ],
    [
     "get",
     "get.html"
    ],
    [
     "i32::MIN and i32::MAX",
     "min-max.html"
    ],
    [
     "i64::from",
     "i64-from.html"
    ],
    [
     "sort_by",
     "sort-by.html"
    ]
   ]
  ]
 ]
};
