// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "backwards": "pub fn can_jump(nums: Vec<i32>) -> bool {\n    let last = nums.len() - 1;\n\n    // Koliko dug skok treba sa prvog sledećeg mesta da bi se stiglo do\n    // najbližeg dobrog. Na početku je dobro samo poslednje mesto.\n    let mut need = 1;\n\n    for &jump in nums[..last].iter().rev() {\n        // Ko dobaci, postaje novo najbliže dobro mesto.\n        need = if jump >= need { 1 } else { need + 1 };\n    }\n    // Ako je mesto 0 dobro, posle njega bi trebao skok dužine 1.\n    need == 1\n}\n",
  "brute_force": "pub fn can_jump(nums: Vec<i32>) -> bool {\n    /// Da li se sa mesta from može stići do kraja?\n    fn reaches(nums: &[i32], from: usize) -> bool {\n        // Poslednje mesto, ili skok koji bi ga preleteo.\n        if from + 1 >= nums.len() {\n            return true;\n        }\n\n        // any staje čim jedan skok uspe. Za nulu je opseg prazan, pa je\n        // odgovor false.\n        (1..=nums[from] as usize).any(|jump| reaches(nums, from + jump))\n    }\n\n    reaches(&nums, 0)\n}\n",
  "farthest": "pub fn can_jump(nums: Vec<i32>) -> bool {\n    let last = nums.len() - 1;\n    let mut farthest = 0;\n\n    for (i, &jump) in nums.iter().enumerate() {\n        // Do ovog mesta se ne stiže, pa ni do onih iza njega.\n        if i > farthest {\n            return false;\n        }\n\n        farthest = farthest.max(i + jump as usize);\n        // Cilj je dohvatljiv, pa ostatak niza nije potreban.\n        if farthest >= last {\n            break;\n        }\n    }\n    true\n}\n",
  "reach_table": "pub fn can_jump(nums: Vec<i32>) -> bool {\n    let last = nums.len() - 1;\n\n    // Na početku je sigurno dostižno samo mesto sa kog se kreće.\n    let mut can = vec![false; nums.len()];\n    can[0] = true;\n\n    for from in 0..last {\n        // Sa mesta do kog se ne stiže ne može ni da se skoči.\n        if !can[from] {\n            continue;\n        }\n        let reach = (from + nums[from] as usize).min(last);\n        can[from..=reach].fill(true);\n    }\n    can[last]\n}\n"
 },
 "bench": {
  "short": [
   {
    "n": 10,
    "brute_force": 49.5,
    "reach_table": 91,
    "backwards": 15,
    "farthest": 21.9
   },
   {
    "n": 20,
    "brute_force": 103.8,
    "reach_table": 168.6,
    "backwards": 23.4,
    "farthest": 33.9
   },
   {
    "n": 30,
    "brute_force": null,
    "reach_table": 242.5,
    "backwards": 32.3,
    "farthest": 43.9
   },
   {
    "n": 100,
    "brute_force": null,
    "reach_table": 698.3,
    "backwards": 93.8,
    "farthest": 122.2
   },
   {
    "n": 300,
    "brute_force": null,
    "reach_table": 2003,
    "backwards": 266.9,
    "farthest": 348.3
   },
   {
    "n": 1000,
    "brute_force": null,
    "reach_table": 6561.4,
    "backwards": 871.2,
    "farthest": 1141.4
   },
   {
    "n": 3000,
    "brute_force": null,
    "reach_table": 19647.9,
    "backwards": 2593.4,
    "farthest": 3390.9
   },
   {
    "n": 10000,
    "brute_force": null,
    "reach_table": 65198,
    "backwards": 8520.8,
    "farthest": 11218.7
   }
  ],
  "mixed": [
   {
    "n": 10,
    "brute_force": 70.2,
    "reach_table": 103.1,
    "backwards": 15,
    "farthest": 20.7
   },
   {
    "n": 20,
    "brute_force": 184.2,
    "reach_table": 184.8,
    "backwards": 23.4,
    "farthest": 22.4
   },
   {
    "n": 30,
    "brute_force": null,
    "reach_table": 263.9,
    "backwards": 32.3,
    "farthest": 22.6
   },
   {
    "n": 100,
    "brute_force": null,
    "reach_table": 820.3,
    "backwards": 93.7,
    "farthest": 97.8
   },
   {
    "n": 300,
    "brute_force": null,
    "reach_table": 2404.8,
    "backwards": 266.5,
    "farthest": 323
   },
   {
    "n": 1000,
    "brute_force": null,
    "reach_table": 7918.1,
    "backwards": 868.6,
    "farthest": 1112.7
   },
   {
    "n": 3000,
    "brute_force": null,
    "reach_table": 23715.4,
    "backwards": 2590.9,
    "farthest": 3358.7
   },
   {
    "n": 10000,
    "brute_force": null,
    "reach_table": 79764.8,
    "backwards": 8539.2,
    "farthest": 11194.6
   }
  ],
  "long": [
   {
    "n": 10,
    "brute_force": 42.1,
    "reach_table": 64.3,
    "backwards": 15,
    "farthest": 8.6
   },
   {
    "n": 20,
    "brute_force": 90.6,
    "reach_table": 102,
    "backwards": 23.4,
    "farthest": 9.1
   },
   {
    "n": 30,
    "brute_force": null,
    "reach_table": 136.7,
    "backwards": 32.3,
    "farthest": 9.3
   },
   {
    "n": 100,
    "brute_force": null,
    "reach_table": 487.1,
    "backwards": 93.6,
    "farthest": 10.2
   },
   {
    "n": 300,
    "brute_force": null,
    "reach_table": 1854.3,
    "backwards": 266.4,
    "farthest": 20.4
   },
   {
    "n": 1000,
    "brute_force": null,
    "reach_table": 11069,
    "backwards": 868.9,
    "farthest": 93.1
   },
   {
    "n": 3000,
    "brute_force": null,
    "reach_table": 41119.2,
    "backwards": 2585.9,
    "farthest": 2347.6
   },
   {
    "n": 10000,
    "brute_force": null,
    "reach_table": 145987.4,
    "backwards": 8541.5,
    "farthest": 10154.4
   }
  ],
  "wall": [
   {
    "n": 10,
    "brute_force": 411.3,
    "reach_table": 84.1,
    "backwards": 15,
    "farthest": 18.4
   },
   {
    "n": 20,
    "brute_force": 76917.8,
    "reach_table": 164.4,
    "backwards": 23.4,
    "farthest": 29.1
   },
   {
    "n": 30,
    "brute_force": null,
    "reach_table": 235.7,
    "backwards": 32.4,
    "farthest": 39.8
   },
   {
    "n": 100,
    "brute_force": null,
    "reach_table": 702,
    "backwards": 93.6,
    "farthest": 125.9
   },
   {
    "n": 300,
    "brute_force": null,
    "reach_table": 2006,
    "backwards": 266.4,
    "farthest": 351.3
   },
   {
    "n": 1000,
    "brute_force": null,
    "reach_table": 6563.3,
    "backwards": 870.2,
    "farthest": 1137.6
   },
   {
    "n": 3000,
    "brute_force": null,
    "reach_table": 19601.6,
    "backwards": 2591.5,
    "farthest": 3395.6
   },
   {
    "n": 10000,
    "brute_force": null,
    "reach_table": 65263.5,
    "backwards": 8536.8,
    "farthest": 11191.1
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
     "enumerate",
     "enumerate.html"
    ],
    [
     "rev",
     "rev.html"
    ],
    [
     "Slice",
     "isecak.html"
    ]
   ]
  ]
 ]
};
