// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "binary_search": "pub fn search(nums: &[i32], target: i32) -> i32 {\n    // Vrednost, ako postoji, uvek je na nekom indeksu i za koji važi\n    // lo <= i < hi. Na početku je to ceo niz.\n    let (mut lo, mut hi) = (0, nums.len());\n    while lo < hi {\n        // Isto što i prosek granica, ali međuzbir ne može da prekorači tip.\n        let mid = lo + (hi - lo) / 2;\n        if nums[mid] == target {\n            return mid as i32;\n        }\n        if nums[mid] < target {\n            // Sredina je premala, a levo od nje je sve još manje.\n            lo = mid + 1;\n        } else {\n            // Sredina je prevelika. Desna granica se ne uključuje, pa\n            // time otpada i sama sredina.\n            hi = mid;\n        }\n    }\n    // Nijedan indeks više ne dolazi u obzir.\n    -1\n}\n",
  "linear": "pub fn search(nums: &[i32], target: i32) -> i32 {\n    for (i, &x) in nums.iter().enumerate() {\n        // Čim se vrednost poklopi, ostatak niza nas ne zanima.\n        if x == target {\n            return i as i32;\n        }\n    }\n    // Tek posle celog niza smemo da kažemo da vrednosti nema.\n    -1\n}\n"
 },
 "bench": {
  "ima": [
   {
    "n": 10,
    "linear": 8.2,
    "binary_search": 10.9,
    "std": 10.5
   },
   {
    "n": 100,
    "linear": 42.9,
    "binary_search": 31.1,
    "std": 15.9
   },
   {
    "n": 1000,
    "linear": 323.2,
    "binary_search": 49.9,
    "std": 23.1
   },
   {
    "n": 10000,
    "linear": 3149.5,
    "binary_search": 72,
    "std": 35.2
   },
   {
    "n": 100000,
    "linear": 31914.1,
    "binary_search": 102.1,
    "std": 53.4
   },
   {
    "n": 1000000,
    "linear": 323655.7,
    "binary_search": 166.2,
    "std": 121.4
   }
  ],
  "nema": [
   {
    "n": 10,
    "linear": 9.4,
    "binary_search": 14.4,
    "std": 10.1
   },
   {
    "n": 100,
    "linear": 75.8,
    "binary_search": 36.4,
    "std": 15.5
   },
   {
    "n": 1000,
    "linear": 639.2,
    "binary_search": 55.2,
    "std": 27.9
   },
   {
    "n": 10000,
    "linear": 6285.8,
    "binary_search": 77.8,
    "std": 33.5
   },
   {
    "n": 100000,
    "linear": 63330,
    "binary_search": 108,
    "std": 52.3
   },
   {
    "n": 1000000,
    "linear": 638648.4,
    "binary_search": 168.2,
    "std": 111.9
   }
  ]
 },
 "concepts": []
};
