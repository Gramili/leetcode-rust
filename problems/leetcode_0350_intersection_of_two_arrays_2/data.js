// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "count_table": "/// Vreme O(m + n), dodatna memorija O(1): uvek 1001 brojač.\npub fn intersect(nums1: Vec<i32>, mut nums2: Vec<i32>) -> Vec<i32> {\n    // Iz zadatka: vrednosti su od 0 do 1000, a dužina najviše 1000.\n    let mut left = [0_u16; 1001];\n    for x in nums1 {\n        left[x as usize] += 1;\n    }\n    // Prvih `len` mesta drugog niza je do sada nađen presek.\n    let mut len = 0;\n    for i in 0..nums2.len() {\n        let x = nums2[i];\n        // Broj se upiše u svakom slučaju, a važi samo ako len poraste.\n        // len nikad ne pretekne i, pa se ništa nepročitano ne gubi.\n        nums2[len] = x;\n        let times = &mut left[x as usize];\n        // Nula znači: nije ga ni bilo, ili su svi primerci upareni.\n        let paired = *times > 0;\n        len += usize::from(paired);\n        *times -= u16::from(paired);\n    }\n    nums2.truncate(len);\n    nums2\n}\n",
  "crossing_out": "/// Vreme O(m · n), dodatna memorija O(1) pored odgovora.\npub fn intersect(nums1: Vec<i32>, mut nums2: Vec<i32>) -> Vec<i32> {\n    let mut answer = Vec::new();\n    for x in nums1 {\n        if let Some(at) = nums2.iter().position(|&y| y == x) {\n            // Iskorišćen primerak se uklanja. Na njegovo mesto dolazi\n            // poslednji, jer red ovde ništa ne znači.\n            nums2.swap_remove(at);\n            answer.push(x);\n        }\n    }\n    answer\n}\n",
  "gallop": "/// Vreme O((m + n) log(m + n)) zbog uređivanja. Kad su nizovi već uređeni,\n/// samo traženje je O(m log(1 + n/m)), gde je m dužina kraćeg.\npub fn intersect(nums1: Vec<i32>, nums2: Vec<i32>) -> Vec<i32> {\n    let (mut short, mut long) = (nums1, nums2);\n    if short.len() > long.len() {\n        std::mem::swap(&mut short, &mut long);\n    }\n    short.sort_unstable();\n    long.sort_unstable();\n\n    let mut answer = Vec::new();\n    // Sve pre ovog mesta u dužem nizu je manje od x ili već potrošeno.\n    let mut at = 0;\n    for x in short {\n        let rest = &long[at..];\n        // Gledaju se mesta 0, 1, 3, 7, 15... dok su tamo manji od x.\n        let mut jump = 1;\n        while jump <= rest.len() && rest[jump - 1] < x {\n            jump *= 2;\n        }\n        // Prvih jump / 2 je sigurno manje; polovi se samo poslednji skok.\n        let (low, high) = (jump / 2, (jump - 1).min(rest.len()));\n        at += low + rest[low..high].partition_point(|&y| y < x);\n        if long.get(at) == Some(&x) {\n            answer.push(x);\n            // Potrošen primerak se preskače.\n            at += 1;\n        }\n    }\n    answer\n}\n",
  "hash_map": "use std::collections::HashMap;\n\n/// Vreme u proseku O(m + n), dodatna memorija O(min(m, n)).\npub fn intersect(nums1: Vec<i32>, nums2: Vec<i32>) -> Vec<i32> {\n    // Mapa se pravi od kraćeg, pa je manja. Rezultat je isti.\n    let (short, long) = if nums1.len() <= nums2.len() {\n        (nums1, nums2)\n    } else {\n        (nums2, nums1)\n    };\n    let mut left: HashMap<i32, u32> = HashMap::new();\n    for x in short {\n        *left.entry(x).or_default() += 1;\n    }\n    let mut answer = Vec::new();\n    for x in long {\n        // Nema ga u mapi, ili su svi njegovi primerci već upareni.\n        if let Some(times @ 1..) = left.get_mut(&x) {\n            *times -= 1;\n            answer.push(x);\n        }\n    }\n    answer\n}\n",
  "two_pointers": "use std::cmp::Ordering;\n\n/// Vreme O((m + n) log(m + n)), dodatna memorija O(1) pored odgovora.\npub fn intersect(mut nums1: Vec<i32>, mut nums2: Vec<i32>) -> Vec<i32> {\n    nums1.sort_unstable();\n    nums2.sort_unstable();\n    let (mut i, mut j) = (0, 0);\n    let mut answer = Vec::new();\n    while i < nums1.len() && j < nums2.len() {\n        match nums1[i].cmp(&nums2[j]) {\n            // Manji nema para: u drugom nizu su odavde svi veći od njega.\n            Ordering::Less => i += 1,\n            Ordering::Greater => j += 1,\n            // Po jedan primerak sa svake strane, i oba su potrošena.\n            Ordering::Equal => {\n                answer.push(nums1[i]);\n                i += 1;\n                j += 1;\n            }\n        }\n    }\n    answer\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 10,
    "crossing_out": 95.5,
    "two_pointers": 310.1,
    "gallop": 304.5,
    "hash_map": 677.5,
    "count_table": 80.9,
    "merge_only": null,
    "gallop_only": null
   },
   {
    "n": 100,
    "crossing_out": 6555.8,
    "two_pointers": 3295.3,
    "gallop": 3303.9,
    "hash_map": 6254.1,
    "count_table": 296.2,
    "merge_only": null,
    "gallop_only": null
   },
   {
    "n": 1000,
    "crossing_out": 342366.1,
    "two_pointers": 37816.3,
    "gallop": 38389.9,
    "hash_map": 66127.1,
    "count_table": 2301.3,
    "merge_only": null,
    "gallop_only": null
   }
  ],
  "short": [
   {
    "n": 10,
    "crossing_out": 94.2,
    "two_pointers": 310.1,
    "gallop": 305.8,
    "hash_map": 685.1,
    "count_table": 81.4,
    "merge_only": null,
    "gallop_only": null
   },
   {
    "n": 100,
    "crossing_out": 725.1,
    "two_pointers": 1384.9,
    "gallop": 1351.5,
    "hash_map": 2019.7,
    "count_table": 215.3,
    "merge_only": null,
    "gallop_only": null
   },
   {
    "n": 1000,
    "crossing_out": 4238.2,
    "two_pointers": 14933.2,
    "gallop": 13945.4,
    "hash_map": 16245.7,
    "count_table": 1575.6,
    "merge_only": null,
    "gallop_only": null
   }
  ],
  "sorted": [
   {
    "n": 10,
    "crossing_out": 95.8,
    "two_pointers": 149.6,
    "gallop": 152.3,
    "hash_map": 681.5,
    "count_table": 81.7,
    "merge_only": 146.9,
    "gallop_only": 140.3
   },
   {
    "n": 100,
    "crossing_out": 6617.6,
    "two_pointers": 1480.7,
    "gallop": 1476,
    "hash_map": 6297.9,
    "count_table": 316.5,
    "merge_only": 1359.5,
    "gallop_only": 1308
   },
   {
    "n": 1000,
    "crossing_out": 360503,
    "two_pointers": 12614.2,
    "gallop": 13144.1,
    "hash_map": 66257.5,
    "count_table": 3147.4,
    "merge_only": 11409.5,
    "gallop_only": 12121.4
   }
  ],
  "sorted_short": [
   {
    "n": 10,
    "crossing_out": 95.2,
    "two_pointers": 148.7,
    "gallop": 151.8,
    "hash_map": 689.7,
    "count_table": 86.1,
    "merge_only": 145.8,
    "gallop_only": 138.4
   },
   {
    "n": 100,
    "crossing_out": 725.6,
    "two_pointers": 379.2,
    "gallop": 346.5,
    "hash_map": 2029.6,
    "count_table": 236.2,
    "merge_only": 324.1,
    "gallop_only": 268.1
   },
   {
    "n": 1000,
    "crossing_out": 4555.3,
    "two_pointers": 2167.3,
    "gallop": 1181.3,
    "hash_map": 15340.6,
    "count_table": 2368,
    "merge_only": 1550.5,
    "gallop_only": 580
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
     "Counting",
     "prebrojavanje.html"
    ],
    [
     "Direct addressing",
     "direktno-adresiranje.html"
    ],
    [
     "Exponential search",
     "eksponencijalna-pretraga.html"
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
     "HashMap",
     "hashmap.html"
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
     "entry",
     "entry.html"
    ],
    [
     "get",
     "get.html"
    ],
    [
     "if let",
     "if-let.html"
    ],
    [
     "mem::swap",
     "mem-swap.html"
    ],
    [
     "or_default",
     "or-default.html"
    ],
    [
     "Ordering",
     "ordering.html"
    ],
    [
     "partition_point",
     "partition-point.html"
    ],
    [
     "position",
     "position.html"
    ],
    [
     "swap_remove",
     "swap-remove.html"
    ],
    [
     "truncate",
     "truncate.html"
    ]
   ]
  ]
 ]
};
