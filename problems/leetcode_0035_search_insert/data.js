// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "branchless": "pub fn search_insert(nums: Vec<i32>, target: i32) -> i32 {\n    // Sve pre start je manje od traženog. Odgovor je između start i\n    // start + size, uključujući oba kraja.\n    let mut start = 0;\n    let mut size = nums.len();\n\n    while size > 1 {\n        let half = size / 2;\n        // Poslednji broj prve polovine je manji? Onda cela ta polovina\n        // otpada. Umesto grananja se množi: true je 1, a false je 0.\n        start += usize::from(nums[start + half - 1] < target) * half;\n        // Dužina se smanjuje isto, ma kako poređenje ispalo.\n        size -= half;\n    }\n\n    // Ostao je jedan broj. Ako je i on manji, mesto je iza njega.\n    (start + usize::from(nums[start] < target)) as i32\n}\n",
  "classic": "use std::cmp::Ordering;\n\npub fn search_insert(nums: Vec<i32>, target: i32) -> i32 {\n    // Levo od low je sve manje, a od high nadalje sve veće.\n    let (mut low, mut high) = (0, nums.len());\n\n    while low < high {\n        let middle = low + (high - low) / 2;\n        match nums[middle].cmp(&target) {\n            // I middle je premali: otpada sa levom polovinom.\n            Ordering::Less => low = middle + 1,\n            // middle je prevelik, a high ionako nije kandidat.\n            Ordering::Greater => high = middle,\n            Ordering::Equal => return middle as i32,\n        }\n    }\n\n    // Nema ga. Granica između manjih i većih je baš mesto umetanja.\n    low as i32\n}\n",
  "interpolation": "pub fn search_insert(nums: Vec<i32>, target: i32) -> i32 {\n    let (mut low, mut high) = (0, nums.len() - 1);\n\n    // Van opsega nema šta da se procenjuje.\n    if target <= nums[low] {\n        return 0;\n    }\n    if target > nums[high] {\n        return nums.len() as i32;\n    }\n\n    // Dalje uvek važi: nums[low] < target <= nums[high].\n    while high - low > 1 {\n        let (a, b) = (i64::from(nums[low]), i64::from(nums[high]));\n\n        // Koliki deo puta od a do b je prešao target, toliki deo puta\n        // od low do high treba preći i po mestima.\n        let part = (i64::from(target) - a) * (high - low) as i64 / (b - a);\n\n        // Bar jedno mesto od svakog kraja, da se opseg uvek smanji.\n        let guess = (low + part as usize).clamp(low + 1, high - 1);\n\n        if nums[guess] < target {\n            low = guess;\n        } else {\n            high = guess;\n        }\n    }\n\n    high as i32\n}\n",
  "linear_scan": "pub fn search_insert(nums: Vec<i32>, target: i32) -> i32 {\n    nums.iter()\n        // Prvi broj koji je jednak ili veći: tu je mesto u oba slučaja.\n        .position(|&x| x >= target)\n        // Svi su manji: broj ide na kraj.\n        .unwrap_or(nums.len()) as i32\n}\n"
 },
 "bench": {
  "even": [
   {
    "n": 10,
    "linear_scan": 16.3,
    "classic": 26.9,
    "interpolation": 28.3,
    "branchless": 24.4
   },
   {
    "n": 30,
    "linear_scan": 21.9,
    "classic": 34.7,
    "interpolation": 34.6,
    "branchless": 33.9
   },
   {
    "n": 100,
    "linear_scan": 43.6,
    "classic": 46.6,
    "interpolation": 43.9,
    "branchless": 44.7
   },
   {
    "n": 300,
    "linear_scan": 104,
    "classic": 64,
    "interpolation": 55.5,
    "branchless": 61.1
   },
   {
    "n": 1000,
    "linear_scan": 314.6,
    "classic": 101.1,
    "interpolation": 83,
    "branchless": 94.8
   },
   {
    "n": 3000,
    "linear_scan": 914.4,
    "classic": 183.7,
    "interpolation": 157.4,
    "branchless": 173.9
   },
   {
    "n": 10000,
    "linear_scan": 2974.8,
    "classic": 367.7,
    "interpolation": 325.1,
    "branchless": 350.8
   },
   {
    "n": 30000,
    "linear_scan": 8311.7,
    "classic": 408.8,
    "interpolation": 340,
    "branchless": 395.9
   },
   {
    "n": 100000,
    "linear_scan": 26222.3,
    "classic": 445.2,
    "interpolation": 363.1,
    "branchless": 426
   }
  ],
  "uneven": [
   {
    "n": 10,
    "linear_scan": 16.4,
    "classic": 27.8,
    "interpolation": 42.1,
    "branchless": 24.4
   },
   {
    "n": 30,
    "linear_scan": 21.9,
    "classic": 35.7,
    "interpolation": 93.1,
    "branchless": 33.9
   },
   {
    "n": 100,
    "linear_scan": 43.6,
    "classic": 47.5,
    "interpolation": 222.2,
    "branchless": 44.7
   },
   {
    "n": 300,
    "linear_scan": 104.1,
    "classic": 65.1,
    "interpolation": 497.9,
    "branchless": 61
   },
   {
    "n": 1000,
    "linear_scan": 314.7,
    "classic": 102.4,
    "interpolation": 1193.4,
    "branchless": 94.8
   },
   {
    "n": 3000,
    "linear_scan": 914.3,
    "classic": 184.5,
    "interpolation": 2755.4,
    "branchless": 174.2
   },
   {
    "n": 10000,
    "linear_scan": 2942.6,
    "classic": 356.5,
    "interpolation": 6563.9,
    "branchless": 341.3
   },
   {
    "n": 30000,
    "linear_scan": 8325.1,
    "classic": 407.2,
    "interpolation": 13888.5,
    "branchless": 393.9
   },
   {
    "n": 100000,
    "linear_scan": 26143.8,
    "classic": 453.9,
    "interpolation": 30300.9,
    "branchless": 427.8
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
     "Binary search",
     "binarna-pretraga.html"
    ],
    [
     "Branchless search",
     "pretraga-bez-grananja.html"
    ],
    [
     "Brute force",
     "gruba-sila.html"
    ],
    [
     "Interpolation search",
     "interpolaciona-pretraga.html"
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
     "match",
     "match.html"
    ],
    [
     "Ordering",
     "ordering.html"
    ]
   ]
  ]
 ]
};
