// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "fast_set": "use std::collections::HashSet;\nuse std::hash::{BuildHasherDefault, Hasher};\n\npub fn contains_duplicate(nums: Vec<i32>) -> bool {\n    #[derive(Default)]\n    struct Mix(u64);\n    impl Hasher for Mix {\n        fn write_i32(&mut self, x: i32) {\n            // Množenje neparnim brojem meša bitove samo naviše, a tabela\n            // bira mesto po najnižim. Zato se gornja polovina spusti dole.\n            let product = (x as u64).wrapping_mul(0x9E37_79B9_7F4A_7C15);\n            self.0 = product ^ (product >> 32);\n        }\n        fn write(&mut self, _: &[u8]) {\n            unreachable!(\"ključevi su samo i32\")\n        }\n        fn finish(&self) -> u64 {\n            self.0\n        }\n    }\n\n    // Više od n vrednosti ne može da uđe, pa se tabela nikad ne širi.\n    let mut seen: HashSet<i32, BuildHasherDefault<Mix>> =\n        HashSet::with_capacity_and_hasher(nums.len(), Default::default());\n    nums.into_iter().any(|x| !seen.insert(x))\n}\n",
  "hash_set": "use std::collections::HashSet;\n\npub fn contains_duplicate(nums: Vec<i32>) -> bool {\n    let mut seen = HashSet::new();\n    // insert vraća false kad je vrednost već bila u skupu, pa su provera\n    // i upis jedan poziv. any staje na prvom takvom.\n    nums.into_iter().any(|x| !seen.insert(x))\n}\n",
  "pairs": "pub fn contains_duplicate(nums: Vec<i32>) -> bool {\n    // Par se gleda jednom, kad naiđe njegov kasniji član. Zato se traži\n    // samo levo od njega, a ne u celom nizu.\n    (1..nums.len()).any(|i| nums[..i].contains(&nums[i]))\n}\n",
  "radix_sort": "pub fn contains_duplicate(mut nums: Vec<i32>) -> bool {\n    let mut spare = vec![0; nums.len()];\n    for shift in [0, 8, 16, 24] {\n        let byte = |x: i32| (x >> shift & 0xFF) as usize;\n        // Koliko brojeva ima koji bajt, pomereno za jedno mesto...\n        let mut start = [0; 257];\n        for &x in &nums {\n            start[byte(x) + 1] += 1;\n        }\n        // ...da bi zbir svih pre njega bio mesto gde njegovi počinju.\n        for b in 0..256 {\n            start[b + 1] += start[b];\n        }\n        // Prepisuje se redom, pa raspored iz prethodnih prolaza ostaje\n        // sačuvan među brojevima sa istim bajtom.\n        for &x in &nums {\n            let place = &mut start[byte(x)];\n            spare[*place] = x;\n            *place += 1;\n        }\n        std::mem::swap(&mut nums, &mut spare);\n    }\n    // Negativni su završili iza pozitivnih. Za jednakost to ne smeta.\n    nums.windows(2).any(|pair| pair[0] == pair[1])\n}\n",
  "sort": "pub fn contains_duplicate(mut nums: Vec<i32>) -> bool {\n    // Redosled jednakih nije bitan, pa je dovoljno nestabilno uređivanje,\n    // koje radi na mestu.\n    nums.sort_unstable();\n    // Dovoljno je pogledati susede: između dva jednaka ne može da stoji\n    // ništa drugačije.\n    nums.windows(2).any(|pair| pair[0] == pair[1])\n}\n"
 },
 "bench": {
  "none": [
   {
    "n": 10,
    "pairs": 57.8,
    "sort": 89.7,
    "radix_sort": 583.7,
    "hash_set": 404.3,
    "fast_set": 124.6
   },
   {
    "n": 100,
    "pairs": 1016.9,
    "sort": 934.4,
    "radix_sort": 1522.2,
    "hash_set": 3406.6,
    "fast_set": 863.2
   },
   {
    "n": 1000,
    "pairs": 51604.9,
    "sort": 12066.8,
    "radix_sort": 9916.6,
    "hash_set": 44577.9,
    "fast_set": 9351.5
   },
   {
    "n": 10000,
    "pairs": 4109567.8,
    "sort": 148636,
    "radix_sort": 97725.9,
    "hash_set": 395484.9,
    "fast_set": 92320.4
   },
   {
    "n": 100000,
    "pairs": null,
    "sort": 1763999.8,
    "radix_sort": 1122678.8,
    "hash_set": 4015328.5,
    "fast_set": 1377028.2
   }
  ],
  "end": [
   {
    "n": 10,
    "pairs": 57.7,
    "sort": 82.5,
    "radix_sort": 595.9,
    "hash_set": 452.2,
    "fast_set": 133.4
   },
   {
    "n": 100,
    "pairs": 996.2,
    "sort": 883.3,
    "radix_sort": 1485.1,
    "hash_set": 3481.1,
    "fast_set": 856.2
   },
   {
    "n": 1000,
    "pairs": 51476.8,
    "sort": 11595,
    "radix_sort": 9333.8,
    "hash_set": 45132.7,
    "fast_set": 7981.9
   },
   {
    "n": 10000,
    "pairs": 4111002.9,
    "sort": 143497.6,
    "radix_sort": 92620.7,
    "hash_set": 392300.2,
    "fast_set": 89317.4
   },
   {
    "n": 100000,
    "pairs": null,
    "sort": 1722027.2,
    "radix_sort": 1105970,
    "hash_set": 4013652.2,
    "fast_set": 1377098
   }
  ],
  "start": [
   {
    "n": 10,
    "pairs": 15.6,
    "sort": 84.6,
    "radix_sort": 594.1,
    "hash_set": 73.7,
    "fast_set": 52.8
   },
   {
    "n": 100,
    "pairs": 22.8,
    "sort": 883.3,
    "radix_sort": 1523.3,
    "hash_set": 79.7,
    "fast_set": 65.4
   },
   {
    "n": 1000,
    "pairs": 28.4,
    "sort": 11562.5,
    "radix_sort": 9453.4,
    "hash_set": 86.3,
    "fast_set": 140.7
   },
   {
    "n": 10000,
    "pairs": 76.6,
    "sort": 143836.3,
    "radix_sort": 91485.9,
    "hash_set": 137.2,
    "fast_set": 441.1
   },
   {
    "n": 100000,
    "pairs": 9935.4,
    "sort": 1729482.5,
    "radix_sort": 1090850.2,
    "hash_set": 10050.4,
    "fast_set": 24599.2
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
     "Hash table",
     "hes-tabela.html"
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
     "Brute force",
     "gruba-sila.html"
    ],
    [
     "Hash table",
     "hes-tabela.html"
    ],
    [
     "Radix sort",
     "radiks-sortiranje.html"
    ],
    [
     "Sorting",
     "sortiranje.html"
    ]
   ]
  ],
  [
   "Strukture podataka",
   [
    [
     "HashSet",
     "hashset.html"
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
     "any and all",
     "any-i-all.html"
    ],
    [
     "Hasher and BuildHasherDefault",
     "hasher-i-buildhasherdefault.html"
    ],
    [
     "mem::swap",
     "mem-swap.html"
    ],
    [
     "Slice",
     "isecak.html"
    ],
    [
     "windows",
     "windows.html"
    ],
    [
     "with_capacity",
     "with-capacity.html"
    ]
   ]
  ]
 ]
};
