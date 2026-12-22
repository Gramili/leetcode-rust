// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "all_previous": "/// Pravilo iz zadatka 256 za k boja: k puta po k - 1 poređenja za kuću.\npub fn min_cost_ii(costs: Vec<Vec<i32>>) -> i32 {\n    /// Najmanji broj iz dela niza; za prazan deo najveći mogući.\n    fn low(sums: &[i32]) -> i32 {\n        sums.iter().fold(i32::MAX, |least, &sum| least.min(sum))\n    }\n\n    let k = costs[0].len();\n    // pre prve kuće ništa nije plaćeno, pa su svi zbirovi nula\n    let (mut before, mut now) = (vec![0; k], vec![0; k]);\n    for house in &costs {\n        for (color, price) in house.iter().enumerate() {\n            // sve boje prethodne kuće, osim ove\n            let (left, right) = (&before[..color], &before[color + 1..]);\n            now[color] = price + low(left).min(low(right));\n        }\n        // novi zbirovi postaju stari, a stari niz se koristi ponovo\n        std::mem::swap(&mut before, &mut now);\n    }\n    low(&before)\n}\n",
  "both_sides": "/// „Svi osim ovog“ su sve boje pre njega i sve boje posle njega.\npub fn min_cost_ii(costs: Vec<Vec<i32>>) -> i32 {\n    const NONE: i32 = i32::MAX / 2; // sabira se, pa mora da ima mesta\n    let k = costs[0].len();\n    let mut sums = vec![0; k];\n    let mut right = vec![NONE; k + 1];\n    for (i, house) in costs.iter().enumerate() {\n        if i == 0 {\n            sums.copy_from_slice(house);\n            continue;\n        }\n        // right[c]: najmanji zbir među bojama od c do kraja\n        for c in (0..k).rev() {\n            right[c] = right[c + 1].min(sums[c]);\n        }\n        let mut left = NONE;\n        for c in 0..k {\n            let best = left.min(right[c + 1]);\n            // stari zbir uđe u levi minimum, pa tek onda sme da nestane\n            left = left.min(sums[c]);\n            sums[c] = house[c] + best;\n        }\n    }\n    sums.into_iter().min().unwrap_or(0)\n}\n",
  "two_smallest": "/// Svaka boja uzima najmanji zbir, a samo boja koja ga je dala drugi.\npub fn min_cost_ii(costs: Vec<Vec<i32>>) -> i32 {\n    // pre prve kuće: ništa nije plaćeno, i nijedna boja nije zabranjena\n    let (mut first, mut second, mut owner) = (0, 0, usize::MAX);\n    for house in &costs {\n        let (mut low, mut next, mut at) = (i32::MAX, i32::MAX, usize::MAX);\n        for (color, price) in house.iter().enumerate() {\n            let sum = price + if color == owner { second } else { first };\n            // veći od ova dva je kandidat za drugo mesto\n            next = next.min(sum.max(low));\n            if sum < low {\n                at = color;\n            }\n            low = low.min(sum);\n        }\n        (first, second, owner) = (low, next, at);\n    }\n    first\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 2,
    "all_previous": 1139.5,
    "both_sides": 1019.1,
    "two_smallest": 969.3,
    "branches": 892.3
   },
   {
    "n": 3,
    "all_previous": 1517.2,
    "both_sides": 1222.4,
    "two_smallest": 1123.6,
    "branches": 1037.6
   },
   {
    "n": 5,
    "all_previous": 2684.9,
    "both_sides": 2103.6,
    "two_smallest": 1492,
    "branches": 1717
   },
   {
    "n": 10,
    "all_previous": 7559.5,
    "both_sides": 3131.6,
    "two_smallest": 2471.9,
    "branches": 2983.5
   },
   {
    "n": 20,
    "all_previous": 22645.8,
    "both_sides": 5547.7,
    "two_smallest": 4409.4,
    "branches": 5096.6
   },
   {
    "n": 100,
    "all_previous": 300346.9,
    "both_sides": 20718,
    "two_smallest": 19702.4,
    "branches": 19876.2
   },
   {
    "n": 1000,
    "all_previous": 22640811,
    "both_sides": 180875.9,
    "two_smallest": 193931.2,
    "branches": 181319.7
   }
  ],
  "down": [
   {
    "n": 2,
    "all_previous": 1082.1,
    "both_sides": 1019.3,
    "two_smallest": 949,
    "branches": 895.5
   },
   {
    "n": 3,
    "all_previous": 1512.4,
    "both_sides": 1201,
    "two_smallest": 1121.4,
    "branches": 1039.4
   },
   {
    "n": 5,
    "all_previous": 2683.2,
    "both_sides": 1539.4,
    "two_smallest": 1505.5,
    "branches": 1412.2
   },
   {
    "n": 10,
    "all_previous": 7572.4,
    "both_sides": 2497.1,
    "two_smallest": 2475.7,
    "branches": 2482.3
   },
   {
    "n": 20,
    "all_previous": 22612.8,
    "both_sides": 4415.4,
    "two_smallest": 4552,
    "branches": 5233.1
   },
   {
    "n": 100,
    "all_previous": 298336.4,
    "both_sides": 19610.6,
    "two_smallest": 19773.8,
    "branches": 29062.4
   },
   {
    "n": 1000,
    "all_previous": 22477461,
    "both_sides": 180572.1,
    "two_smallest": 193542.6,
    "branches": 188950.6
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
     "Dynamic programming",
     "dinamicko-programiranje.html"
    ]
   ]
  ],
  [
   "Tehnike",
   [
    [
     "Forward and backward passes",
     "dva-prolaza-u-suprotnim-smerovima.html"
    ],
    [
     "Rolling array",
     "jedan-red-tabele.html"
    ],
    [
     "State machine DP",
     "dp-sa-stanjima.html"
    ]
   ]
  ],
  [
   "Strukture podataka",
   [
    [
     "Matrix",
     "matrica.html"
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
     "copy_from_slice",
     "copy-from-slice.html"
    ],
    [
     "enumerate",
     "enumerate.html"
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
     "Slice",
     "isecak.html"
    ]
   ]
  ]
 ]
};
