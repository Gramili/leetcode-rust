// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "bitset": "/// Vreme O(m + n), dodatna memorija O(1): dva puta po 16 brojeva.\npub fn intersection(nums1: Vec<i32>, nums2: Vec<i32>) -> Vec<i32> {\n    // Iz zadatka: vrednosti su od 0 do 1000, a u u64 ih staje 64.\n    const WORDS: usize = 1000 / 64 + 1;\n\n    let to_bits = |nums: Vec<i32>| {\n        let mut set = [0_u64; WORDS];\n        for x in nums {\n            let x = x as usize;\n            // Ponovljen broj uključi bit koji je već uključen.\n            set[x / 64] |= 1 << (x % 64);\n        }\n        set\n    };\n    let (a, b) = (to_bits(nums1), to_bits(nums2));\n\n    let mut answer = Vec::new();\n    for (word, (x, y)) in a.iter().zip(&b).enumerate() {\n        // Ostaju samo bitovi uključeni u oba: 64 vrednosti odjednom.\n        let mut common = x & y;\n        while common != 0 {\n            // Mesto najnižeg uključenog bita je broj iz preseka.\n            answer.push(word as i32 * 64 + common.trailing_zeros() as i32);\n            // Ugasi taj bit, pa je sledeći na redu.\n            common &= common - 1;\n        }\n    }\n    answer\n}\n",
  "brute_force": "/// Vreme O(m · n), dodatna memorija O(1) pored odgovora.\npub fn intersection(nums1: Vec<i32>, nums2: Vec<i32>) -> Vec<i32> {\n    let mut answer = Vec::new();\n    for x in nums1 {\n        // Drugi uslov čuva od ponavljanja: isti broj ulazi samo jednom.\n        if nums2.contains(&x) && !answer.contains(&x) {\n            answer.push(x);\n        }\n    }\n    answer\n}\n",
  "hash_set": "use std::collections::HashSet;\n\n/// Vreme u proseku O(m + n), dodatna memorija O(m).\npub fn intersection(nums1: Vec<i32>, nums2: Vec<i32>) -> Vec<i32> {\n    // Ponavljanja u prvom nizu ovde nestaju sama.\n    let mut waiting: HashSet<i32> = nums1.into_iter().collect();\n    // remove vraća true samo ako je broj bio u skupu, a posle ga više\n    // nema. Zato drugi primerak istog broja ne prolazi.\n    nums2.into_iter().filter(|x| waiting.remove(x)).collect()\n}\n",
  "marks": "/// Vreme O(m + n), dodatna memorija O(1): uvek 1001 oznaka.\npub fn intersection(nums1: Vec<i32>, mut nums2: Vec<i32>) -> Vec<i32> {\n    // Iz zadatka: vrednosti su od 0 do 1000.\n    let mut waiting = [false; 1001];\n    for x in nums1 {\n        waiting[x as usize] = true;\n    }\n    // Prvih `len` mesta drugog niza je do sada nađen presek.\n    let mut len = 0;\n    for i in 0..nums2.len() {\n        let x = nums2[i];\n        // Broj se upiše u svakom slučaju, a važi samo ako len poraste.\n        // len nikad ne pretekne i, pa se ništa nepročitano ne gubi.\n        nums2[len] = x;\n        let mark = &mut waiting[x as usize];\n        // true je 1, false je 0: nema grananja koje bi se pogađalo.\n        len += usize::from(*mark);\n        // Drugi primerak istog broja više neće naći oznaku.\n        *mark = false;\n    }\n    nums2.truncate(len);\n    nums2\n}\n",
  "two_pointers": "use std::cmp::Ordering;\n\n/// Vreme O((m + n) log(m + n)), dodatna memorija O(1) pored odgovora.\npub fn intersection(mut nums1: Vec<i32>, mut nums2: Vec<i32>) -> Vec<i32> {\n    // Od niza napravi uređen skup: dedup briše samo susedne jednake.\n    for nums in [&mut nums1, &mut nums2] {\n        nums.sort_unstable();\n        nums.dedup();\n    }\n    let (mut i, mut j) = (0, 0);\n    let mut answer = Vec::new();\n    while i < nums1.len() && j < nums2.len() {\n        match nums1[i].cmp(&nums2[j]) {\n            // Manji nema para: u drugom nizu su odavde svi veći od njega.\n            Ordering::Less => i += 1,\n            Ordering::Greater => j += 1,\n            Ordering::Equal => {\n                answer.push(nums1[i]);\n                i += 1;\n                j += 1;\n            }\n        }\n    }\n    answer\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 10,
    "brute_force": 108.9,
    "two_pointers": 342.5,
    "hash_set": 427.8,
    "bitset": 70.9,
    "marks": 54.9
   },
   {
    "n": 100,
    "brute_force": 1606.5,
    "two_pointers": 3637.5,
    "hash_set": 4163.8,
    "bitset": 524,
    "marks": 241.3
   },
   {
    "n": 1000,
    "brute_force": 91342.6,
    "two_pointers": 42470.1,
    "hash_set": 46069.4,
    "bitset": 3958.7,
    "marks": 2012.4
   }
  ],
  "disjoint": [
   {
    "n": 10,
    "brute_force": 102.8,
    "two_pointers": 337.9,
    "hash_set": 423.5,
    "bitset": 65.6,
    "marks": 56.5
   },
   {
    "n": 100,
    "brute_force": 1395.1,
    "two_pointers": 3512,
    "hash_set": 3966.3,
    "bitset": 335.6,
    "marks": 237.4
   },
   {
    "n": 1000,
    "brute_force": 105380.1,
    "two_pointers": 37715.9,
    "hash_set": 38368.9,
    "bitset": 2851.7,
    "marks": 1925.6
   }
  ],
  "short": [
   {
    "n": 10,
    "brute_force": 110.1,
    "two_pointers": 348.5,
    "hash_set": 431.6,
    "bitset": 72,
    "marks": 56.2
   },
   {
    "n": 100,
    "brute_force": 205.2,
    "two_pointers": 1571.8,
    "hash_set": 1930.7,
    "bitset": 234.3,
    "marks": 161.6
   },
   {
    "n": 1000,
    "brute_force": 961.6,
    "two_pointers": 18616,
    "hash_set": 16498.1,
    "bitset": 1631.4,
    "marks": 1187.4
   }
  ],
  "sorted": [
   {
    "n": 10,
    "brute_force": 109.6,
    "two_pointers": 180.2,
    "hash_set": 427.9,
    "bitset": 72.8,
    "marks": 56.3
   },
   {
    "n": 100,
    "brute_force": 1615.2,
    "two_pointers": 1762.7,
    "hash_set": 4222.8,
    "bitset": 557,
    "marks": 304.7
   },
   {
    "n": 1000,
    "brute_force": 97795.7,
    "two_pointers": 16771.6,
    "hash_set": 46587.9,
    "bitset": 4983.2,
    "marks": 2967.6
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
     "Bitmask",
     "bitmaska.html"
    ],
    [
     "Brute force",
     "gruba-sila.html"
    ],
    [
     "Clearing the lowest set bit",
     "brisanje-najnizeg-bita.html"
    ],
    [
     "Direct addressing",
     "direktno-adresiranje.html"
    ],
    [
     "Hash table",
     "hes-tabela.html"
    ],
    [
     "Read and write pointers",
     "citanje-i-pisanje.html"
    ],
    [
     "Set intersection",
     "presek-skupova.html"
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
     "Array",
     "niz.html"
    ],
    [
     "Bitmask",
     "bitmaska.html"
    ],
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
     "Bit shifts",
     "pomeranje-bitova.html"
    ],
    [
     "const",
     "const.html"
    ],
    [
     "dedup",
     "dedup.html"
    ],
    [
     "match",
     "match.html"
    ],
    [
     "Ordering",
     "ordering.html"
    ],
    [
     "trailing_zeros and count_ones",
     "trailing-zeros-i-count-ones.html"
    ],
    [
     "truncate",
     "truncate.html"
    ],
    [
     "zip",
     "zip.html"
    ]
   ]
  ]
 ]
};
