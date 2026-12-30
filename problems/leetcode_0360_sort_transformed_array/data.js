// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "compute_and_sort": "/// Uređenost ulaza se ne koristi: posle računanja je ionako izgubljena.\npub fn sort_transformed_array(nums: Vec<i32>, a: i32, b: i32, c: i32) -> Vec<i32> {\n    // najviše 100 · 100² + 100 · 100 + 100, pa staje u i32\n    let mut values: Vec<i32> = nums.iter().map(|x| a * x * x + b * x + c).collect();\n    values.sort_unstable();\n    values\n}\n",
  "from_vertex": "/// Od temena ka krajevima se vrednosti sa obe strane menjaju u istom smeru.\npub fn sort_transformed_array(nums: Vec<i32>, a: i32, b: i32, c: i32) -> Vec<i32> {\n    let f = |x: i32| a * x * x + b * x + c;\n    // znak nagiba 2ax + b kaže sa koje je strane temena broj x\n    let cut = nums.partition_point(|x| {\n        let slope = 2 * a * x + b;\n        if a < 0 { slope > 0 } else { slope < 0 }\n    });\n    // levi deo se čita unazad, da i on krene od temena\n    let mut left = nums[..cut].iter().rev().map(|&x| f(x)).peekable();\n    let mut right = nums[cut..].iter().map(|&x| f(x)).peekable();\n    let mut answer = Vec::with_capacity(nums.len());\n    loop {\n        let from_left = match (left.peek(), right.peek()) {\n            // kad je teme dole, prvo ide manja vrednost, a inače veća\n            (Some(l), Some(r)) => (l < r) == (a >= 0),\n            (Some(_), None) => true,\n            (None, Some(_)) => false,\n            (None, None) => break,\n        };\n        answer.extend(if from_left { left.next() } else { right.next() });\n    }\n    if a < 0 {\n        // teme je bilo najveća vrednost, pa je sve složeno naopako\n        answer.reverse();\n    }\n    answer\n}\n",
  "two_pointers": "/// Svako poređenje odredi tačno mesto jedne vrednosti u odgovoru.\npub fn sort_transformed_array(mut nums: Vec<i32>, a: i32, b: i32, c: i32) -> Vec<i32> {\n    let n = nums.len();\n    for x in &mut nums {\n        // sami brojevi više nisu potrebni, samo vrednosti\n        *x = a * *x * *x + b * *x + c;\n    }\n    // otvorena nagore: na krajevima su najveće vrednosti, a ne najmanje\n    let up = a >= 0;\n    let mut answer = vec![0; n];\n    let (mut l, mut r) = (0, n);\n    for step in 0..n {\n        // r je iza poslednje preostale, pa nikad ne silazi ispod nule\n        let (left, right) = (nums[l], nums[r - 1]);\n        let take_left = (left > right) == up;\n        // najveće se pišu od kraja odgovora, a najmanje od početka\n        let slot = if up { n - 1 - step } else { step };\n        answer[slot] = if take_left { left } else { right };\n        // uslov kao broj 0 ili 1: pomeri se tačno jedan pokazivač\n        l += usize::from(take_left);\n        r -= usize::from(!take_left);\n    }\n    answer\n}\n"
 },
 "bench": {
  "up": [
   {
    "n": 10,
    "compute_and_sort": 95.7,
    "from_vertex": 152.2,
    "two_pointers": 85.5,
    "stable_sort": 95.7,
    "branching": 125.5
   },
   {
    "n": 50,
    "compute_and_sort": 473.8,
    "from_vertex": 504.6,
    "two_pointers": 286.1,
    "stable_sort": 693.6,
    "branching": 467.5
   },
   {
    "n": 100,
    "compute_and_sort": 1084.2,
    "from_vertex": 950.4,
    "two_pointers": 482.5,
    "stable_sort": 1202.5,
    "branching": 810.7
   },
   {
    "n": 200,
    "compute_and_sort": 2336.9,
    "from_vertex": 1725.8,
    "two_pointers": 856.4,
    "stable_sort": 2487.9,
    "branching": 1522.6
   }
  ],
  "down": [
   {
    "n": 10,
    "compute_and_sort": 105.3,
    "from_vertex": 155.1,
    "two_pointers": 86.1,
    "stable_sort": 104.5,
    "branching": 117.3
   },
   {
    "n": 50,
    "compute_and_sort": 490,
    "from_vertex": 511.5,
    "two_pointers": 284.2,
    "stable_sort": 603.1,
    "branching": 428.6
   },
   {
    "n": 100,
    "compute_and_sort": 1099.2,
    "from_vertex": 932.4,
    "two_pointers": 465.5,
    "stable_sort": 1277.1,
    "branching": 737.5
   },
   {
    "n": 200,
    "compute_and_sort": 2427.9,
    "from_vertex": 1747.9,
    "two_pointers": 853.2,
    "stable_sort": 2334,
    "branching": 1384.1
   }
  ],
  "side": [
   {
    "n": 10,
    "compute_and_sort": 79.4,
    "from_vertex": 98.3,
    "two_pointers": 84.9,
    "stable_sort": 79.6,
    "branching": 86.5
   },
   {
    "n": 50,
    "compute_and_sort": 291.1,
    "from_vertex": 249.1,
    "two_pointers": 279.9,
    "stable_sort": 447.5,
    "branching": 232.9
   },
   {
    "n": 100,
    "compute_and_sort": 613.7,
    "from_vertex": 406,
    "two_pointers": 479.8,
    "stable_sort": 833.4,
    "branching": 342.2
   },
   {
    "n": 200,
    "compute_and_sort": 1340.5,
    "from_vertex": 712.8,
    "two_pointers": 859.9,
    "stable_sort": 1741.6,
    "branching": 580.5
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
     "Math",
     "matematika.html"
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
     "Merging sorted arrays",
     "spajanje-sortiranih-nizova.html"
    ],
    [
     "Sorting",
     "sortiranje.html"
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
     "extend",
     "extend.html"
    ],
    [
     "partition_point",
     "partition-point.html"
    ],
    [
     "peekable",
     "peekable.html"
    ],
    [
     "rev",
     "rev.html"
    ],
    [
     "with_capacity",
     "with-capacity.html"
    ]
   ]
  ]
 ]
};
