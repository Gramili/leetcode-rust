// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "all_pairs": "pub struct NumArray {\n    // Redovi tabele jedan za drugim: prvo svi delovi koji počinju na\n    // mestu 0, pa svi koji počinju na mestu 1, i tako redom.\n    answers: Vec<i32>,\n    n: usize,\n}\n\nimpl NumArray {\n    pub fn new(nums: Vec<i32>) -> Self {\n        let n = nums.len();\n        let mut answers = Vec::with_capacity(n * (n + 1) / 2);\n        for left in 0..n {\n            let mut sum = 0;\n            for x in &nums[left..] {\n                // Duži deo je prethodni i još jedan broj.\n                sum += x;\n                answers.push(sum);\n            }\n        }\n        NumArray { answers, n }\n    }\n\n    pub fn sum_range(&self, left: i32, right: i32) -> i32 {\n        let (left, right) = (left as usize, right as usize);\n        // Redovi iznad imaju n, n - 1, n - 2... polja: zbir uzastopnih.\n        let row = left * (2 * self.n + 1 - left) / 2;\n        self.answers[row + (right - left)]\n    }\n}\n",
  "per_query": "pub struct NumArray {\n    // Niz kakav je stigao, bez ikakve pripreme.\n    nums: Vec<i32>,\n}\n\nimpl NumArray {\n    pub fn new(nums: Vec<i32>) -> Self {\n        // Niz se samo preuzme; brojevi se ne kopiraju.\n        NumArray { nums }\n    }\n\n    pub fn sum_range(&self, left: i32, right: i32) -> i32 {\n        // Oba kraja su uključena, zato ..= umesto ..\n        let part = &self.nums[left as usize..=right as usize];\n        part.iter().sum()\n    }\n}\n",
  "prefix": "pub struct NumArray {\n    // sums[k] je zbir prvih k brojeva, pa ih ima n + 1.\n    sums: Vec<i32>,\n}\n\nimpl NumArray {\n    pub fn new(nums: Vec<i32>) -> Self {\n        let mut sums = Vec::with_capacity(nums.len() + 1);\n        let mut sum = 0;\n        // Zbir nula brojeva. Zbog njega left = 0 nije poseban slučaj.\n        sums.push(0);\n        for x in nums {\n            sum += x;\n            sums.push(sum);\n        }\n        NumArray { sums }\n    }\n\n    pub fn sum_range(&self, left: i32, right: i32) -> i32 {\n        // Sve do kraja dela, zajedno sa mestom right...\n        let through = self.sums[right as usize + 1];\n        // ...bez onoga što stoji ispred mesta left.\n        let before = self.sums[left as usize];\n        through - before\n    }\n}\n"
 },
 "bench": {
  "many": [
   {
    "n": 10,
    "per_query": 124163.4,
    "all_pairs": 24566.5,
    "prefix": 23919.1
   },
   {
    "n": 100,
    "per_query": 187557,
    "all_pairs": 29313.2,
    "prefix": 24078.3
   },
   {
    "n": 1000,
    "per_query": 419015.5,
    "all_pairs": 470195,
    "prefix": 24880.6
   },
   {
    "n": 10000,
    "per_query": 3095248.5,
    "all_pairs": null,
    "prefix": 33218
   }
  ],
  "short": [
   {
    "n": 10,
    "per_query": 99273.2,
    "all_pairs": 24634.3,
    "prefix": 23934.1
   },
   {
    "n": 100,
    "per_query": 100556.8,
    "all_pairs": 29184.9,
    "prefix": 24387.3
   },
   {
    "n": 1000,
    "per_query": 97172.7,
    "all_pairs": 460999.8,
    "prefix": 24791.4
   },
   {
    "n": 10000,
    "per_query": 98773.5,
    "all_pairs": null,
    "prefix": 33188.6
   }
  ],
  "one": [
   {
    "n": 10,
    "per_query": 42.6,
    "all_pairs": 105.7,
    "prefix": 57
   },
   {
    "n": 100,
    "per_query": 52,
    "all_pairs": 4635.9,
    "prefix": 130.4
   },
   {
    "n": 1000,
    "per_query": 136.3,
    "all_pairs": 430949.9,
    "prefix": 955.8
   },
   {
    "n": 10000,
    "per_query": 621.1,
    "all_pairs": null,
    "prefix": 8870.8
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
     "Prefix sums",
     "prefiksni-zbirovi.html"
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
     "impl and methods",
     "impl-i-metode.html"
    ],
    [
     "Slice",
     "isecak.html"
    ],
    [
     "sum and product",
     "sum-i-product.html"
    ],
    [
     "with_capacity",
     "with-capacity.html"
    ]
   ]
  ]
 ]
};
