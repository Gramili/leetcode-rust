// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "both_halves": "pub fn search(nums: Vec<i32>, target: i32) -> bool {\n    fn inside(part: &[i32], target: i32) -> bool {\n        // Prazan deo nema ni prvi ni poslednji broj.\n        let (Some(&first), Some(&last)) = (part.first(), part.last()) else {\n            return false;\n        };\n\n        // Iza prekida nijedan broj nije veći od onih ispred njega. Ako je\n        // poslednji ipak veći od prvog, prekida ovde nema.\n        if first < last {\n            return part.binary_search(&target).is_ok();\n        }\n\n        // Svi brojevi dela su ili >= first ili <= last. Između je rupa.\n        if last < target && target < first {\n            return false;\n        }\n\n        if part.len() == 1 {\n            return first == target;\n        }\n\n        // Ne zna se gde je prekid, pa se gledaju obe polovine. Operator ||\n        // drugu preskače ako je broj nađen u prvoj.\n        let (left, right) = part.split_at(part.len() / 2);\n        inside(left, target) || inside(right, target)\n    }\n\n    inside(&nums, target)\n}\n",
  "linear_scan": "pub fn search(nums: Vec<i32>, target: i32) -> bool {\n    // Pita se samo da li broj postoji, a ne i gde je. Za to isečak već\n    // ima metodu, i ona poredi po nekoliko brojeva odjednom.\n    nums.contains(&target)\n}\n",
  "sorted_half": "pub fn search(nums: Vec<i32>, target: i32) -> bool {\n    // Ako broj postoji, on je u delu [low, high), bez samog high.\n    let (mut low, mut high) = (0, nums.len());\n\n    while low < high {\n        let middle = low + (high - low) / 2;\n        if nums[middle] == target {\n            return true;\n        }\n\n        // Oba kraja i sredina su isti. Prekid može da bude sa bilo koje\n        // strane, pa nijedna polovina ne sme da se odbaci.\n        if nums[low] == nums[middle] && nums[middle] == nums[high - 1] {\n            // Sredina nije traženi broj, pa nisu ni krajevi. Oni otpadaju,\n            // i to je sve što se iz ovog kruga saznalo.\n            low += 1;\n            high -= 1;\n            continue;\n        }\n\n        if nums[low] <= nums[middle] {\n            // Od low do middle nema prekida, pa krajevi govore sve.\n            if nums[low] <= target && target < nums[middle] {\n                high = middle;\n            } else {\n                low = middle + 1;\n            }\n        } else {\n            // Prekid je levo, dakle desno od middle je sve uređeno.\n            if nums[middle] < target && target <= nums[high - 1] {\n                low = middle + 1;\n            } else {\n                high = middle;\n            }\n        }\n    }\n\n    false\n}\n",
  "trimmed_tail": "pub fn search(nums: Vec<i32>, target: i32) -> bool {\n    let first = nums[0];\n\n    // Broj jednak prvom sme da stoji i iza prekida, ali tamo samo na\n    // samom kraju niza. Taj kraj treba skinuti. Dok je dugačak, skida se\n    // po 16 brojeva: XOR je nula samo za jednake, a OR skupi razlike.\n    let mut end = nums.len();\n    for tail in nums.rchunks_exact(16) {\n        if tail.iter().fold(0, |diff, &x| diff | (x ^ first)) != 0 {\n            break;\n        }\n        end -= 16;\n    }\n\n    // Ostatak se skida broj po broj, do poslednjeg koji je različit.\n    // Ako su svi isti, ostaje samo prvi broj.\n    let end = nums[..end]\n        .iter()\n        .rposition(|&x| x != first)\n        .map_or(1, |i| i + 1);\n\n    // Iza prekida su sada samo brojevi manji od prvog. Ključ je par: da\n    // li je broj iza prekida, pa vrednost. Po njemu ostatak niza raste.\n    let key = |x: i32| (x < first, x);\n\n    nums[..end]\n        .binary_search_by_key(&key(target), |&x| key(x))\n        .is_ok()\n}\n"
 },
 "bench": {
  "hit": [
   {
    "n": 10,
    "linear_scan": 21.1,
    "sorted_half": 32.3,
    "both_halves": 35.2,
    "trimmed_tail": 26.8
   },
   {
    "n": 30,
    "linear_scan": 22.4,
    "sorted_half": 37.9,
    "both_halves": 37.1,
    "trimmed_tail": 30.7
   },
   {
    "n": 100,
    "linear_scan": 24.5,
    "sorted_half": 51.7,
    "both_halves": 47,
    "trimmed_tail": 44.2
   },
   {
    "n": 300,
    "linear_scan": 43,
    "sorted_half": 70.3,
    "both_halves": 64.4,
    "trimmed_tail": 63.6
   },
   {
    "n": 1000,
    "linear_scan": 104.2,
    "sorted_half": 107.9,
    "both_halves": 96.8,
    "trimmed_tail": 96.6
   },
   {
    "n": 3000,
    "linear_scan": 277.8,
    "sorted_half": 187.3,
    "both_halves": 178.2,
    "trimmed_tail": 177
   },
   {
    "n": 10000,
    "linear_scan": 860.9,
    "sorted_half": 371.9,
    "both_halves": 372.1,
    "trimmed_tail": 375
   }
  ],
  "miss": [
   {
    "n": 10,
    "linear_scan": 14.4,
    "sorted_half": 31.7,
    "both_halves": 29.2,
    "trimmed_tail": 23.2
   },
   {
    "n": 30,
    "linear_scan": 18.3,
    "sorted_half": 38.8,
    "both_halves": 36.6,
    "trimmed_tail": 31
   },
   {
    "n": 100,
    "linear_scan": 21.1,
    "sorted_half": 56.7,
    "both_halves": 48,
    "trimmed_tail": 44.2
   },
   {
    "n": 300,
    "linear_scan": 52.7,
    "sorted_half": 77.5,
    "both_halves": 67.9,
    "trimmed_tail": 64.1
   },
   {
    "n": 1000,
    "linear_scan": 148.4,
    "sorted_half": 114.4,
    "both_halves": 101.2,
    "trimmed_tail": 96.4
   },
   {
    "n": 3000,
    "linear_scan": 417.3,
    "sorted_half": 195.6,
    "both_halves": 184,
    "trimmed_tail": 177.1
   },
   {
    "n": 10000,
    "linear_scan": 1431.3,
    "sorted_half": 389.2,
    "both_halves": 391.9,
    "trimmed_tail": 374.8
   }
  ],
  "flat": [
   {
    "n": 10,
    "linear_scan": 13.8,
    "sorted_half": 27.3,
    "both_halves": 45.5,
    "trimmed_tail": 25.8
   },
   {
    "n": 30,
    "linear_scan": 17.8,
    "sorted_half": 40.5,
    "both_halves": 125.9,
    "trimmed_tail": 41.4
   },
   {
    "n": 100,
    "linear_scan": 21.1,
    "sorted_half": 86.3,
    "both_halves": 427.4,
    "trimmed_tail": 59.5
   },
   {
    "n": 300,
    "linear_scan": 53,
    "sorted_half": 205.4,
    "both_halves": 1315,
    "trimmed_tail": 87.2
   },
   {
    "n": 1000,
    "linear_scan": 148.1,
    "sorted_half": 607.3,
    "both_halves": 4436.9,
    "trimmed_tail": 162.1
   },
   {
    "n": 3000,
    "linear_scan": 414.8,
    "sorted_half": 1736.1,
    "both_halves": 13413.5,
    "trimmed_tail": 356.4
   },
   {
    "n": 10000,
    "linear_scan": 1419.3,
    "sorted_half": 5596.1,
    "both_halves": 43992,
    "trimmed_tail": 1022.6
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
    ],
    [
     "Rotated array",
     "rotiran-niz.html"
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
     "Divide and conquer",
     "podeli-pa-vladaj.html"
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
     "binary_search",
     "binary-search.html"
    ],
    [
     "chunks_exact",
     "chunks-exact.html"
    ],
    [
     "fold",
     "fold.html"
    ],
    [
     "let else",
     "let-else.html"
    ],
    [
     "rposition",
     "rposition.html"
    ],
    [
     "Slice",
     "isecak.html"
    ]
   ]
  ]
 ]
};
