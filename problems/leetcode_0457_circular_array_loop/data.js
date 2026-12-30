// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "from_each": "pub fn circular_array_loop(nums: Vec<i32>) -> bool {\n    let n = nums.len();\n    // Mesto na koje se stiže sa `at`. Ostatak mora da bude od 0 do n - 1 i\n    // kad je zbir negativan, a korak sme da bude duži od niza.\n    let next = |at: usize| (at as i32 + nums[at]).rem_euclid(n as i32) as usize;\n\n    // Uspe li n koraka u istom smeru, neko mesto se ponovilo: krug postoji.\n    let survives = |start: usize| {\n        let mut at = start;\n        for _ in 0..n {\n            let to = next(at);\n            // Mesto koje vodi na sebe nije krug, a drugi znak je okret.\n            if to == at || (nums[to] > 0) != (nums[start] > 0) {\n                return false;\n            }\n            at = to;\n        }\n        true\n    };\n    (0..n).any(survives)\n}\n",
  "slow_fast": "pub fn circular_array_loop(nums: Vec<i32>) -> bool {\n    /// Sledeće mesto, ili `None` kad se odatle ne može dalje u smeru\n    /// `forward`: obrisano je, suprotnog je smera, ili vodi na sebe.\n    fn step(nums: &[i32], at: usize, forward: bool) -> Option<usize> {\n        if nums[at] == 0 || (nums[at] > 0) != forward {\n            return None;\n        }\n        let to = (at as i32 + nums[at]).rem_euclid(nums.len() as i32) as usize;\n        (to != at).then_some(to)\n    }\n\n    let mut nums = nums;\n    for start in 0..nums.len() {\n        let forward = nums[start] > 0;\n        let (mut slow, mut fast) = (start, start);\n        // Dok brzi može da napravi dva koraka, spori može jedan.\n        while let Some(to) =\n            step(&nums, fast, forward).and_then(|middle| step(&nums, middle, forward))\n        {\n            fast = to;\n            slow = (slow as i32 + nums[slow]).rem_euclid(nums.len() as i32) as usize;\n            if slow == fast {\n                return true;\n            }\n        }\n        // Brzi je zapeo, pa ceo put vodi u ćorsokak. Nula to pamti.\n        let mut at = start;\n        while let Some(to) = step(&nums, at, forward) {\n            nums[at] = 0;\n            at = to;\n        }\n    }\n    false\n}\n",
  "tour_marks": "pub fn circular_array_loop(nums: Vec<i32>) -> bool {\n    /// Koraci su od -1000 do 1000, pa je sve veće slobodno za oznake.\n    const LONGEST: i32 = 1000;\n\n    let mut nums = nums;\n    let n = nums.len() as i32;\n    for start in 0..nums.len() {\n        let forward = nums[start] > 0;\n        let mark = LONGEST + 1 + start as i32;\n        let mut at = start;\n        loop {\n            let step = nums[at];\n            if step == mark {\n                // Moja oznaka: ovaj obilazak je već bio ovde. Krug.\n                return true;\n            }\n            if step > LONGEST || (step > 0) != forward {\n                // Tuđa oznaka je ćorsokak, a drugi znak je okret.\n                break;\n            }\n            let to = (at as i32 + step).rem_euclid(n) as usize;\n            if to == at {\n                break;\n            }\n            // Korak je pročitan i više ne treba, pa oznaka ide preko njega.\n            nums[at] = mark;\n            at = to;\n        }\n    }\n    false\n}\n"
 },
 "bench": {
  "chain": [
   {
    "n": 10,
    "from_each": 412.7,
    "slow_fast": 226.2,
    "tour_marks": 134.2,
    "side_marks": 160.4
   },
   {
    "n": 100,
    "from_each": 53640.3,
    "slow_fast": 2433.2,
    "tour_marks": 1275.9,
    "side_marks": 1339.7
   },
   {
    "n": 1000,
    "from_each": 5409597.2,
    "slow_fast": 24080.5,
    "tour_marks": 12463.8,
    "side_marks": 12380.6
   },
   {
    "n": 5000,
    "from_each": 132779333.8,
    "slow_fast": 116858,
    "tour_marks": 60543.2,
    "side_marks": 59871.6
   }
  ],
  "circle": [
   {
    "n": 10,
    "from_each": 117,
    "slow_fast": 226.7,
    "tour_marks": 118.3,
    "side_marks": 149.6
   },
   {
    "n": 100,
    "from_each": 1091.9,
    "slow_fast": 2216.8,
    "tour_marks": 1135.5,
    "side_marks": 1190.5
   },
   {
    "n": 1000,
    "from_each": 10899.1,
    "slow_fast": 22134.8,
    "tour_marks": 11167.7,
    "side_marks": 11399.1
   },
   {
    "n": 5000,
    "from_each": 52958.2,
    "slow_fast": 107246.5,
    "tour_marks": 54227.2,
    "side_marks": 55163.6
   }
  ],
  "turns": [
   {
    "n": 10,
    "from_each": 72.8,
    "slow_fast": 136.6,
    "tour_marks": 79.9,
    "side_marks": 116.4
   },
   {
    "n": 100,
    "from_each": 569.4,
    "slow_fast": 2336.9,
    "tour_marks": 661,
    "side_marks": 766.2
   },
   {
    "n": 1000,
    "from_each": 5423.9,
    "slow_fast": 25649.3,
    "tour_marks": 6282.6,
    "side_marks": 6959.8
   },
   {
    "n": 5000,
    "from_each": 26960.2,
    "slow_fast": 128431.8,
    "tour_marks": 30941.3,
    "side_marks": 34355.6
   }
  ],
  "random": [
   {
    "n": 10,
    "from_each": 221.1,
    "slow_fast": 238.3,
    "tour_marks": 171.3,
    "side_marks": 205.4
   },
   {
    "n": 100,
    "from_each": 2339.6,
    "slow_fast": 2022,
    "tour_marks": 1301.2,
    "side_marks": 1400.3
   },
   {
    "n": 1000,
    "from_each": 23112.1,
    "slow_fast": 19209.8,
    "tour_marks": 12338.1,
    "side_marks": 12855.6
   },
   {
    "n": 5000,
    "from_each": 130101.4,
    "slow_fast": 117182.1,
    "tour_marks": 73887.2,
    "side_marks": 80183.2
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
     "Graph",
     "graf.html"
    ],
    [
     "Modular arithmetic",
     "modularna-aritmetika.html"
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
     "In-place modification",
     "izmena-u-mestu.html"
    ],
    [
     "Pigeonhole principle",
     "golubiji-princip.html"
    ],
    [
     "Slow and fast pointers",
     "spori-i-brzi-pokazivac.html"
    ],
    [
     "Three-color DFS",
     "dfs-sa-tri-boje.html"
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
     "any and all",
     "any-i-all.html"
    ],
    [
     "const",
     "const.html"
    ],
    [
     "div_euclid",
     "div-euclid.html"
    ],
    [
     "while let",
     "while-let.html"
    ]
   ]
  ]
 ]
};
