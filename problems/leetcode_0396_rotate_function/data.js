// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "brute_force": "/// Niz se ne okreće: broj sa mesta i posle k koraka stoji na (i + k) % n.\npub fn max_rotate_function(nums: Vec<i32>) -> i32 {\n    let n = nums.len();\n    let mut best = i64::MIN;\n    for k in 0..n {\n        let mut value = 0;\n        for (i, &x) in nums.iter().enumerate() {\n            // ko pređe kraj, nastavlja od mesta 0\n            let place = if i + k < n { i + k } else { i + k - n };\n            // jedan zbir može da bude mnogo veći od odgovora\n            value += place as i64 * i64::from(x);\n        }\n        best = best.max(value);\n    }\n    best as i32\n}\n",
  "difference": "/// F(k) = F(k - 1) + zbir - n * poslednji: svaka rotacija je jedan korak.\npub fn max_rotate_function(nums: Vec<i32>) -> i32 {\n    let n = nums.len() as i64;\n    let mut sum = 0;\n    let mut value = 0;\n    for (i, &x) in nums.iter().enumerate() {\n        sum += i64::from(x);\n        value += i as i64 * i64::from(x);\n    }\n    // F(0) je prvi kandidat; 0 bi bila greška kad su svi zbirovi negativni\n    let mut best = value;\n    // u rotaciji k je na kraju bio broj sa mesta n - k; mesto 0 ne treba,\n    // jer bi ta rotacija vratila početni niz\n    for &last in nums[1..].iter().rev() {\n        value += sum - n * i64::from(last);\n        best = best.max(value);\n    }\n    best as i32\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 1,
    "brute_force": 17.2,
    "difference": 16.1
   },
   {
    "n": 3,
    "brute_force": 27.5,
    "difference": 19.8
   },
   {
    "n": 10,
    "brute_force": 136.8,
    "difference": 29.6
   },
   {
    "n": 100,
    "brute_force": 11602.8,
    "difference": 185.7
   },
   {
    "n": 1000,
    "brute_force": 1098443.1,
    "difference": 1578.4
   },
   {
    "n": 10000,
    "brute_force": 108177279,
    "difference": 14730
   },
   {
    "n": 100000,
    "brute_force": null,
    "difference": 138885.2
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
     "Sliding window",
     "klizni-prozor.html"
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
     "i32::MIN and i32::MAX",
     "min-max.html"
    ],
    [
     "i64::from",
     "i64-from.html"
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
