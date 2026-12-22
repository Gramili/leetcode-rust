// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "backwards": "pub fn jump(nums: Vec<i32>) -> i32 {\n    let mut goal = nums.len() - 1;\n    let mut jumps = 0;\n\n    while goal > 0 {\n        // Najranije mesto je najbolje: sa njega ostaje najkraći put.\n        goal = nums\n            .iter()\n            .enumerate()\n            .position(|(i, &jump)| i + jump as usize >= goal)\n            .expect(\"zadatak garantuje da se stiže do kraja\");\n        jumps += 1;\n    }\n    jumps\n}\n",
  "brute_force": "pub fn jump(nums: Vec<i32>) -> i32 {\n    /// Najmanje skokova od mesta `from` do kraja; `None` ako se ne stiže.\n    fn fewest(nums: &[i32], from: usize) -> Option<i32> {\n        let last = nums.len() - 1;\n        if from == last {\n            return Some(0);\n        }\n\n        // Skok sme da bude i kraći od broja na mestu, ali ne preko kraja.\n        let reach = (from + nums[from] as usize).min(last);\n        (from + 1..=reach)\n            // Mesto sa kog se ne stiže do kraja ne učestvuje.\n            .filter_map(|next| fewest(nums, next))\n            .min()\n            .map(|jumps| jumps + 1)\n    }\n\n    fewest(&nums, 0).expect(\"zadatak garantuje da se stiže do kraja\")\n}\n",
  "jump_table": "pub fn jump(nums: Vec<i32>) -> i32 {\n    let last = nums.len() - 1;\n\n    // i32::MAX znači da do mesta još nije nađen nijedan put.\n    let mut jumps = vec![i32::MAX; nums.len()];\n    jumps[0] = 0;\n\n    for from in 0..last {\n        // Sva ranija mesta su obrađena, pa je jumps[from] konačan.\n        let reach = (from + nums[from] as usize).min(last);\n        let next = jumps[from] + 1;\n        for best in &mut jumps[from + 1..=reach] {\n            *best = next.min(*best);\n        }\n    }\n    jumps[last]\n}\n",
  "layers": "pub fn jump(nums: Vec<i32>) -> i32 {\n    let last = nums.len() - 1;\n    if last == 0 {\n        return 0;\n    }\n\n    // Sloj čine mesta do kojih treba isti broj skokova. end je njegov\n    // kraj, a farthest dokle se stiže jednim skokom više.\n    let (mut end, mut farthest) = (0, 0);\n    let mut jumps = 1;\n\n    for (i, &jump) in nums.iter().enumerate() {\n        // Iza kraja sloja počinje sledeći, a za njega treba skok više.\n        if i > end {\n            jumps += 1;\n            end = farthest;\n        }\n\n        farthest = farthest.max(i + jump as usize);\n        // Čim se odavde vidi kraj, ostatak niza nije potreban.\n        if farthest >= last {\n            break;\n        }\n    }\n    jumps\n}\n",
  "queue": "use std::collections::VecDeque;\n\npub fn jump(nums: Vec<i32>) -> i32 {\n    let last = nums.len() - 1;\n\n    // U redu su parovi: mesto i broj skokova do njega.\n    let mut queue = VecDeque::from([(0, 0)]);\n    // Prvo mesto koje još nije ušlo u red; sva pre njega jesu.\n    let mut fresh = 1;\n\n    while let Some((place, jumps)) = queue.pop_front() {\n        if place == last {\n            return jumps;\n        }\n\n        // Dodaju se samo nova mesta, pa svako uđe u red tačno jednom.\n        let reach = (place + nums[place] as usize).min(last);\n        while fresh <= reach {\n            queue.push_back((fresh, jumps + 1));\n            fresh += 1;\n        }\n    }\n    unreachable!(\"zadatak garantuje da se stiže do kraja\")\n}\n"
 },
 "bench": {
  "short": [
   {
    "n": 10,
    "brute_force": 967.5,
    "jump_table": 111.3,
    "backwards": 33.9,
    "queue": 188.1,
    "layers": 35.7
   },
   {
    "n": 20,
    "brute_force": 205639.5,
    "jump_table": 215.5,
    "backwards": 70.3,
    "queue": 300.6,
    "layers": 46.2
   },
   {
    "n": 30,
    "brute_force": null,
    "jump_table": 312.4,
    "backwards": 125.4,
    "queue": 414.5,
    "layers": 61.4
   },
   {
    "n": 100,
    "brute_force": null,
    "jump_table": 979.6,
    "backwards": 930.5,
    "queue": 1136.9,
    "layers": 182.9
   },
   {
    "n": 300,
    "brute_force": null,
    "jump_table": 2926.6,
    "backwards": 7327.2,
    "queue": 3014.3,
    "layers": 502.1
   },
   {
    "n": 1000,
    "brute_force": null,
    "jump_table": 9527.6,
    "backwards": 77865.8,
    "queue": 9482.2,
    "layers": 1618.9
   },
   {
    "n": 3000,
    "brute_force": null,
    "jump_table": 28413.4,
    "backwards": 694448.9,
    "queue": 28234,
    "layers": 4810.6
   },
   {
    "n": 10000,
    "brute_force": null,
    "jump_table": 94596.8,
    "backwards": 7650600.7,
    "queue": 93589.7,
    "layers": 15985.6
   }
  ],
  "long": [
   {
    "n": 10,
    "brute_force": 1784.9,
    "jump_table": 82.9,
    "backwards": 14.4,
    "queue": 223.8,
    "layers": 14.7
   },
   {
    "n": 20,
    "brute_force": 1853933.5,
    "jump_table": 166.9,
    "backwards": 14.7,
    "queue": 310.8,
    "layers": 14.9
   },
   {
    "n": 30,
    "brute_force": null,
    "jump_table": 268.8,
    "backwards": 14.9,
    "queue": 347.6,
    "layers": 15
   },
   {
    "n": 100,
    "brute_force": null,
    "jump_table": 1509.4,
    "backwards": 23.1,
    "queue": 851.4,
    "layers": 22.9
   },
   {
    "n": 300,
    "brute_force": null,
    "jump_table": 10891.9,
    "backwards": 29.2,
    "queue": 1881.1,
    "layers": 29.2
   },
   {
    "n": 1000,
    "brute_force": null,
    "jump_table": 69670.3,
    "backwards": 62.9,
    "queue": 4805.7,
    "layers": 99.5
   },
   {
    "n": 3000,
    "brute_force": null,
    "jump_table": 274297.8,
    "backwards": 1788.6,
    "queue": 14380,
    "layers": 3289.5
   },
   {
    "n": 10000,
    "brute_force": null,
    "jump_table": 982605.1,
    "backwards": 26426.7,
    "queue": 47164.6,
    "layers": 15867.2
   }
  ],
  "ones": [
   {
    "n": 10,
    "brute_force": 58.1,
    "jump_table": 59.8,
    "backwards": 39.6,
    "queue": 70.9,
    "layers": 26.9
   },
   {
    "n": 20,
    "brute_force": 126.2,
    "jump_table": 92.9,
    "backwards": 119.4,
    "queue": 117.1,
    "layers": 42.9
   },
   {
    "n": 30,
    "brute_force": 173.5,
    "jump_table": 126.8,
    "backwards": 257.8,
    "queue": 164.4,
    "layers": 59
   },
   {
    "n": 100,
    "brute_force": 509,
    "jump_table": 364.6,
    "backwards": 3077.1,
    "queue": 488.6,
    "layers": 188.8
   },
   {
    "n": 300,
    "brute_force": 1496.6,
    "jump_table": 1071.8,
    "backwards": 25282.4,
    "queue": 1386.7,
    "layers": 507.8
   },
   {
    "n": 1000,
    "brute_force": 6510.5,
    "jump_table": 3345.9,
    "backwards": 269080.5,
    "queue": 4531.2,
    "layers": 1623.7
   },
   {
    "n": 3000,
    "brute_force": 23810.8,
    "jump_table": 9839.2,
    "backwards": 2392506.3,
    "queue": 13409.3,
    "layers": 4815.7
   },
   {
    "n": 10000,
    "brute_force": 99809.5,
    "jump_table": 35326.3,
    "backwards": 26442725.6,
    "queue": 46003,
    "layers": 17366.1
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
    ]
   ]
  ],
  [
   "Tehnike",
   [
    [
     "Breadth-first search",
     "pretraga-u-sirinu.html"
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
     "Greedy",
     "pohlepni-izbor.html"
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
    ],
    [
     "VecDeque",
     "vecdeque.html"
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
     "Slice",
     "isecak.html"
    ],
    [
     "while let",
     "while-let.html"
    ]
   ]
  ]
 ]
};
