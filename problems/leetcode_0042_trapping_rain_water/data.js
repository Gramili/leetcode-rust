// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "brute_force": "pub fn trap(height: Vec<i32>) -> i32 {\n    let mut water = 0;\n\n    for (i, &h) in height.iter().enumerate() {\n        // Obe strane uključuju i sam stub, pa nijedna nije prazna i\n        // razlika na kraju nije negativna.\n        let left = height[..=i].iter().max().unwrap();\n        let right = height[i..].iter().max().unwrap();\n\n        // Voda stoji do niže od dve ivice, umanjeno za sam stub.\n        water += left.min(right) - h;\n    }\n    water\n}\n",
  "monotonic_stack": "pub fn trap(height: Vec<i32>) -> i32 {\n    // Mesta stubova; visine od dna ka vrhu steka nikad ne rastu.\n    let mut stack: Vec<usize> = Vec::new();\n    let mut water = 0;\n\n    for (i, &h) in height.iter().enumerate() {\n        // Dok je novi stub viši od vrha, vrh je dno neke udubine.\n        while let Some(&bottom) = stack.last() {\n            if height[bottom] >= h {\n                break;\n            }\n            stack.pop();\n\n            // Ispod vrha je leva ivica; bez nje voda ističe ulevo.\n            let Some(&left) = stack.last() else {\n                break;\n            };\n\n            // Sloj od dna do niže ivice, širok koliko i razmak ivica.\n            let level = height[left].min(h) - height[bottom];\n            let width = (i - left - 1) as i32;\n            water += level * width;\n        }\n        stack.push(i);\n    }\n    water\n}\n",
  "prefix_maxima": "pub fn trap(height: Vec<i32>) -> i32 {\n    // left[i] je najviši stub od početka do mesta i.\n    let left: Vec<i32> = height\n        .iter()\n        .scan(0, |top, &h| {\n            *top = (*top).max(h);\n            Some(*top)\n        })\n        .collect();\n\n    // Zdesna nalevo: za desnu ivicu je dovoljan jedan broj.\n    let mut right = 0;\n    let mut water = 0;\n    for (&h, &left) in height.iter().zip(&left).rev() {\n        right = right.max(h);\n        water += left.min(right) - h;\n    }\n    water\n}\n",
  "toward_highest": "pub fn trap(height: Vec<i32>) -> i32 {\n    /// Voda iznad stubova kad se od ivice ide ka najvišem.\n    fn fill<'a>(side: impl Iterator<Item = &'a i32>) -> i32 {\n        let mut top = 0;\n        let mut water = 0;\n        for &h in side {\n            // Nivo je najviši stub do sada; niži od njega je pod vodom.\n            top = top.max(h);\n            water += top - h;\n        }\n        water\n    }\n\n    // Najviši stub je ivica za obe strane. Ako ih je više, dobar je\n    // bilo koji: između dva najviša nivo je ionako njihova visina.\n    let highest = (0..height.len()).max_by_key(|&i| height[i]).unwrap_or(0);\n\n    fill(height[..highest].iter()) + fill(height[highest..].iter().rev())\n}\n",
  "two_pointers": "pub fn trap(height: Vec<i32>) -> i32 {\n    let (mut left, mut right) = (0, height.len() - 1);\n    // Najviši stub pređen sleva, odnosno zdesna.\n    let (mut left_top, mut right_top) = (0, 0);\n    let mut water = 0;\n\n    while left < right {\n        if height[left] < height[right] {\n            // Desno postoji viši stub, pa nivo zavisi samo od leve ivice.\n            left_top = left_top.max(height[left]);\n            water += left_top - height[left];\n            left += 1;\n        } else {\n            // Isto to u ogledalu.\n            right_top = right_top.max(height[right]);\n            water += right_top - height[right];\n            right -= 1;\n        }\n    }\n    water\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 10,
    "brute_force": 131.3,
    "prefix_maxima": 121.4,
    "monotonic_stack": 114.4,
    "two_pointers": 38.9,
    "toward_highest": 39.3
   },
   {
    "n": 30,
    "brute_force": 1330,
    "prefix_maxima": 207.6,
    "monotonic_stack": 311.9,
    "two_pointers": 76.8,
    "toward_highest": 84.1
   },
   {
    "n": 100,
    "brute_force": 8163.2,
    "prefix_maxima": 549.6,
    "monotonic_stack": 982.1,
    "two_pointers": 190.1,
    "toward_highest": 195.9
   },
   {
    "n": 300,
    "brute_force": 48253.8,
    "prefix_maxima": 1117,
    "monotonic_stack": 2639.1,
    "two_pointers": 451.5,
    "toward_highest": 436.8
   },
   {
    "n": 1000,
    "brute_force": 417892.4,
    "prefix_maxima": 2648.1,
    "monotonic_stack": 8315,
    "two_pointers": 1339,
    "toward_highest": 1246.5
   },
   {
    "n": 3000,
    "brute_force": 3356178.1,
    "prefix_maxima": 7078.6,
    "monotonic_stack": 24512.3,
    "two_pointers": 3791.7,
    "toward_highest": 3580.5
   },
   {
    "n": 10000,
    "brute_force": 35133435.7,
    "prefix_maxima": 26430.1,
    "monotonic_stack": 81155.8,
    "two_pointers": 12298.6,
    "toward_highest": 11229.7
   },
   {
    "n": 20000,
    "brute_force": null,
    "prefix_maxima": 54682.1,
    "monotonic_stack": 164968.2,
    "two_pointers": 27168.8,
    "toward_highest": 24753.5
   }
  ],
  "valley": [
   {
    "n": 10,
    "brute_force": 110.9,
    "prefix_maxima": 121.8,
    "monotonic_stack": 120.2,
    "two_pointers": 26.4,
    "toward_highest": 26.9
   },
   {
    "n": 30,
    "brute_force": 957.8,
    "prefix_maxima": 224.8,
    "monotonic_stack": 392.3,
    "two_pointers": 58.7,
    "toward_highest": 57.8
   },
   {
    "n": 100,
    "brute_force": 9562.7,
    "prefix_maxima": 584.9,
    "monotonic_stack": 1107.1,
    "two_pointers": 161.8,
    "toward_highest": 165
   },
   {
    "n": 300,
    "brute_force": 51184.9,
    "prefix_maxima": 1187,
    "monotonic_stack": 2764.6,
    "two_pointers": 410,
    "toward_highest": 407.5
   },
   {
    "n": 1000,
    "brute_force": 417013.9,
    "prefix_maxima": 2638.2,
    "monotonic_stack": 8510.9,
    "two_pointers": 1267.6,
    "toward_highest": 1241.8
   },
   {
    "n": 3000,
    "brute_force": 3367034.7,
    "prefix_maxima": 7132.7,
    "monotonic_stack": 24729.8,
    "two_pointers": 3712.6,
    "toward_highest": 3485.8
   },
   {
    "n": 10000,
    "brute_force": 36469043.3,
    "prefix_maxima": 26972.8,
    "monotonic_stack": 82883.6,
    "two_pointers": 13567.9,
    "toward_highest": 12491.7
   },
   {
    "n": 20000,
    "brute_force": null,
    "prefix_maxima": 54577.8,
    "monotonic_stack": 165270,
    "two_pointers": 27125,
    "toward_highest": 25150.8
   }
  ],
  "hill": [
   {
    "n": 10,
    "brute_force": 101.8,
    "prefix_maxima": 122.2,
    "monotonic_stack": 93.9,
    "two_pointers": 38.3,
    "toward_highest": 28.3
   },
   {
    "n": 30,
    "brute_force": 1396.8,
    "prefix_maxima": 222.9,
    "monotonic_stack": 306.8,
    "two_pointers": 120.6,
    "toward_highest": 97.6
   },
   {
    "n": 100,
    "brute_force": 10843,
    "prefix_maxima": 587.5,
    "monotonic_stack": 970.5,
    "two_pointers": 298.2,
    "toward_highest": 332.2
   },
   {
    "n": 300,
    "brute_force": 52142.1,
    "prefix_maxima": 1205.7,
    "monotonic_stack": 2642.1,
    "two_pointers": 702.2,
    "toward_highest": 694.2
   },
   {
    "n": 1000,
    "brute_force": 430301.2,
    "prefix_maxima": 2713.5,
    "monotonic_stack": 8225.2,
    "two_pointers": 2173.6,
    "toward_highest": 1786.5
   },
   {
    "n": 3000,
    "brute_force": 3507686.1,
    "prefix_maxima": 7240.2,
    "monotonic_stack": 24276.1,
    "two_pointers": 6036.9,
    "toward_highest": 4578
   },
   {
    "n": 10000,
    "brute_force": 37909554.5,
    "prefix_maxima": 26882.5,
    "monotonic_stack": 82125.1,
    "two_pointers": 18662,
    "toward_highest": 15162.1
   },
   {
    "n": 20000,
    "brute_force": null,
    "prefix_maxima": 56688.8,
    "monotonic_stack": 165339.8,
    "two_pointers": 34939.6,
    "toward_highest": 29633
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
     "Forward and backward passes",
     "dva-prolaza-u-suprotnim-smerovima.html"
    ],
    [
     "Monotonic stack",
     "monotoni-stek.html"
    ],
    [
     "Prefix maxima",
     "prefiksni-maksimumi.html"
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
     "Stack",
     "stek.html"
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
     "enumerate",
     "enumerate.html"
    ],
    [
     "let else",
     "let-else.html"
    ],
    [
     "Lifetimes",
     "zivotni-vek.html"
    ],
    [
     "max_by_key",
     "max-by-key.html"
    ],
    [
     "push and pop",
     "push-i-pop.html"
    ],
    [
     "rev",
     "rev.html"
    ],
    [
     "scan",
     "scan.html"
    ],
    [
     "Slice",
     "isecak.html"
    ],
    [
     "while let",
     "while-let.html"
    ],
    [
     "zip",
     "zip.html"
    ]
   ]
  ]
 ]
};
