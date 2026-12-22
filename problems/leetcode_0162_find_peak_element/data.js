// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "binary_slope": "pub fn find_peak_element(nums: Vec<i32>) -> i32 {\n    // Vrh je uvek u [lo, hi]: na početku je to ceo niz.\n    let (mut lo, mut hi) = (0, nums.len() - 1);\n    while lo < hi {\n        // mid < hi, pa mid + 1 postoji u nizu.\n        let mid = lo + (hi - lo) / 2;\n        if nums[mid] < nums[mid + 1] {\n            // Uzbrdo udesno: desno od mid sigurno ima vrh,\n            // a mid nije vrh jer mu je desni sused veći.\n            lo = mid + 1;\n        } else {\n            // Nizbrdo: mid ili nešto levo od njega je vrh.\n            hi = mid;\n        }\n    }\n    // lo == hi: ostalo je jedno mesto, i ono je vrh.\n    lo as i32\n}\n",
  "first_descent": "pub fn find_peak_element(nums: Vec<i32>) -> i32 {\n    // Prvi par susednih gde levi je veći. Sve do njega niz raste,\n    // pa je levi veći i od svog levog suseda (ili je prvi u nizu).\n    let peak = nums.windows(2).position(|w| w[0] > w[1]);\n    // Bez pada niz raste do kraja, a desno od kraja je −∞.\n    peak.unwrap_or(nums.len() - 1) as i32\n}\n",
  "global_max": "pub fn find_peak_element(nums: Vec<i32>) -> i32 {\n    // Najveći nije manji ni od jednog suseda, a susedi nisu\n    // jednaki njemu, pa su strogo manji: to je vrh.\n    let (best, _) = nums\n        .iter()\n        .enumerate()\n        .max_by_key(|&(_, value)| value)\n        .expect(\"zadatak garantuje bar jedan element\");\n    best as i32\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 10,
    "first_descent": 14.1,
    "global_max": 19.1,
    "binary_slope": 24
   },
   {
    "n": 30,
    "first_descent": 14.4,
    "global_max": 32.9,
    "binary_slope": 34.6
   },
   {
    "n": 100,
    "first_descent": 16.1,
    "global_max": 73.8,
    "binary_slope": 43.9
   },
   {
    "n": 300,
    "first_descent": 23.8,
    "global_max": 185.8,
    "binary_slope": 64
   },
   {
    "n": 1000,
    "first_descent": 48.9,
    "global_max": 554,
    "binary_slope": 101.5
   }
  ],
  "mountain": [
   {
    "n": 10,
    "first_descent": 16.4,
    "global_max": 18.7,
    "binary_slope": 25.9
   },
   {
    "n": 30,
    "first_descent": 24.1,
    "global_max": 30.8,
    "binary_slope": 34
   },
   {
    "n": 100,
    "first_descent": 48.8,
    "global_max": 71.9,
    "binary_slope": 45.7
   },
   {
    "n": 300,
    "first_descent": 110.9,
    "global_max": 185.3,
    "binary_slope": 65.3
   },
   {
    "n": 1000,
    "first_descent": 330.2,
    "global_max": 560.8,
    "binary_slope": 102.1
   }
  ],
  "rising": [
   {
    "n": 10,
    "first_descent": 13.2,
    "global_max": 13.4,
    "binary_slope": 10.6
   },
   {
    "n": 30,
    "first_descent": 29,
    "global_max": 23.8,
    "binary_slope": 12.3
   },
   {
    "n": 100,
    "first_descent": 77.8,
    "global_max": 63.2,
    "binary_slope": 17.1
   },
   {
    "n": 300,
    "first_descent": 190.1,
    "global_max": 176.9,
    "binary_slope": 26.9
   },
   {
    "n": 1000,
    "first_descent": 590.3,
    "global_max": 559.7,
    "binary_slope": 52.5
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
    ]
   ]
  ],
  [
   "Tehnike",
   [
    [
     "Binary search",
     "binarna-pretraga.html"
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
     "max_by_key",
     "max-by-key.html"
    ],
    [
     "position",
     "position.html"
    ],
    [
     "windows",
     "windows.html"
    ]
   ]
  ]
 ]
};
