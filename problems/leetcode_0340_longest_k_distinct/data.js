// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "brute_force": "pub fn length_of_longest_substring_k_distinct(s: String, k: i32) -> i32 {\n    let bytes = s.as_bytes();\n    let mut best = 0;\n    for start in 0..bytes.len() {\n        // Za svaki početak nova, prazna tabela viđenih znakova.\n        let mut seen = [false; 256];\n        let mut distinct = 0;\n        let mut len = 0;\n        for &byte in &bytes[start..] {\n            let slot = &mut seen[usize::from(byte)];\n            if !*slot {\n                // Nov znak, a svih k mesta je zauzeto: ovde je kraj.\n                if distinct == k {\n                    break;\n                }\n                *slot = true;\n                distinct += 1;\n            }\n            len += 1;\n        }\n        best = best.max(len);\n    }\n    best\n}\n",
  "last_seen": "pub fn length_of_longest_substring_k_distinct(s: String, k: i32) -> i32 {\n    let k = k as usize;\n    if k == 0 {\n        return 0;\n    }\n    // Najviše k parova (znak, mesto poslednjeg viđenja). Prvi je onaj\n    // koji najduže nije viđen, a poslednji je tekući znak.\n    let mut recent: Vec<(u8, usize)> = Vec::with_capacity(k);\n    let mut left = 0;\n    let mut best = 0;\n    for (right, byte) in s.bytes().enumerate() {\n        let known = recent.iter().rposition(|&(kind, _)| kind == byte);\n        if let Some(at) = known {\n            // Znak je već u prozoru: samo prelazi na kraj reda.\n            recent[at].1 = right;\n            recent[at..].rotate_left(1);\n        } else {\n            if recent.len() == k {\n                // Izlazi najdavnije viđen. Prozor počinje odmah iza\n                // njegovog poslednjeg pojavljivanja.\n                let (_, last) = recent.remove(0);\n                left = last + 1;\n            }\n            recent.push((byte, right));\n        }\n        best = best.max(right + 1 - left);\n    }\n    best as i32\n}\n",
  "steady_window": "pub fn length_of_longest_substring_k_distinct(s: String, k: i32) -> i32 {\n    let bytes = s.as_bytes();\n    // Koliko primeraka svakog znaka je u prozoru.\n    let mut counts = [0u32; 256];\n    let mut distinct = 0;\n    let mut left = 0;\n    for &byte in bytes {\n        let slot = &mut counts[usize::from(byte)];\n        // Poređenje daje 0 ili 1, pa nema skoka koji se pogađa.\n        distinct += i32::from(*slot == 0);\n        *slot += 1;\n        // Previše različitih: izlazi tačno jedan znak. Prozor se time\n        // pomera, a dužina mu ostaje ista. Inače levi kraj miruje.\n        if distinct > k {\n            let gone = &mut counts[usize::from(bytes[left])];\n            *gone -= 1;\n            distinct -= i32::from(*gone == 0);\n            left += 1;\n        }\n    }\n    // Dužina nikad nije opala, pa je poslednja ujedno i najveća.\n    (bytes.len() - left) as i32\n}\n",
  "window_counts": "pub fn length_of_longest_substring_k_distinct(s: String, k: i32) -> i32 {\n    let bytes = s.as_bytes();\n    // Koliko primeraka svakog znaka je u prozoru.\n    let mut counts = [0u32; 256];\n    // Koliko brojača nije nula.\n    let mut distinct = 0;\n    let mut left = 0;\n    let mut best = 0;\n    for (right, &byte) in bytes.iter().enumerate() {\n        let slot = &mut counts[usize::from(byte)];\n        if *slot == 0 {\n            distinct += 1;\n        }\n        *slot += 1;\n        // Previše različitih: levi kraj ide napred, znak po znak.\n        while distinct > k {\n            let gone = &mut counts[usize::from(bytes[left])];\n            *gone -= 1;\n            if *gone == 0 {\n                distinct -= 1;\n            }\n            left += 1;\n        }\n        // Prozor je opet ispravan, i to najduži sa ovim krajem.\n        best = best.max(right + 1 - left);\n    }\n    best as i32\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 10,
    "brute_force": 156.2,
    "last_seen": 125.9,
    "window_counts": 53.5,
    "steady_window": 49.8
   },
   {
    "n": 100,
    "brute_force": 4037.9,
    "last_seen": 1755.8,
    "window_counts": 895.8,
    "steady_window": 295
   },
   {
    "n": 1000,
    "brute_force": 42608.8,
    "last_seen": 18148.5,
    "window_counts": 9425.2,
    "steady_window": 2199.4
   },
   {
    "n": 5000,
    "brute_force": 213450.7,
    "last_seen": 90412.1,
    "window_counts": 47443.8,
    "steady_window": 10520.9
   },
   {
    "n": 10000,
    "brute_force": 427756.8,
    "last_seen": 180449.4,
    "window_counts": 94380,
    "steady_window": 20889.4
   },
   {
    "n": 50000,
    "brute_force": 2140914,
    "last_seen": 905648.4,
    "window_counts": 475386.2,
    "steady_window": 107096.3
   }
  ],
  "runs": [
   {
    "n": 10,
    "brute_force": 122.7,
    "last_seen": 92.3,
    "window_counts": 63,
    "steady_window": 61.1
   },
   {
    "n": 100,
    "brute_force": 8670.2,
    "last_seen": 643.1,
    "window_counts": 308.8,
    "steady_window": 224.6
   },
   {
    "n": 1000,
    "brute_force": 129966.1,
    "last_seen": 6642.7,
    "window_counts": 5033.8,
    "steady_window": 2321.2
   },
   {
    "n": 5000,
    "brute_force": 668903.4,
    "last_seen": 33181.7,
    "window_counts": 25993.7,
    "steady_window": 11320.7
   },
   {
    "n": 10000,
    "brute_force": 1342129.8,
    "last_seen": 66275.2,
    "window_counts": 52194,
    "steady_window": 22532.7
   },
   {
    "n": 50000,
    "brute_force": 6739980.8,
    "last_seen": 333462.6,
    "window_counts": 264241.9,
    "steady_window": 114542
   }
  ],
  "rare": [
   {
    "n": 10,
    "brute_force": 233.7,
    "last_seen": 152.4,
    "window_counts": 61.3,
    "steady_window": 57.7
   },
   {
    "n": 100,
    "brute_force": 10158.9,
    "last_seen": 1843.9,
    "window_counts": 227.9,
    "steady_window": 160.7
   },
   {
    "n": 1000,
    "brute_force": 268561.4,
    "last_seen": 18798.5,
    "window_counts": 2456,
    "steady_window": 1510.5
   },
   {
    "n": 5000,
    "brute_force": 1849107.1,
    "last_seen": 94231.1,
    "window_counts": 13791.7,
    "steady_window": 9136.8
   },
   {
    "n": 10000,
    "brute_force": 3962376,
    "last_seen": 188487.7,
    "window_counts": 28070.9,
    "steady_window": 19267.2
   },
   {
    "n": 50000,
    "brute_force": 19901831.5,
    "last_seen": 946556.1,
    "window_counts": 144954.2,
    "steady_window": 105062.3
   }
  ],
  "wide": [
   {
    "n": 10,
    "brute_force": 131.9,
    "last_seen": 121,
    "window_counts": 60.7,
    "steady_window": 57.3
   },
   {
    "n": 100,
    "brute_force": 11589.3,
    "last_seen": 3863.4,
    "window_counts": 448.7,
    "steady_window": 220.7
   },
   {
    "n": 1000,
    "brute_force": 176779.9,
    "last_seen": 53599.8,
    "window_counts": 9936,
    "steady_window": 2159.9
   },
   {
    "n": 5000,
    "brute_force": 910891.6,
    "last_seen": 273719,
    "window_counts": 52029.9,
    "steady_window": 10357.2
   },
   {
    "n": 10000,
    "brute_force": 1827516.9,
    "last_seen": 549274.7,
    "window_counts": 104696.7,
    "steady_window": 20452.2
   },
   {
    "n": 50000,
    "brute_force": 9181669.2,
    "last_seen": 2755522.2,
    "window_counts": 528852.9,
    "steady_window": 104534.2
   }
  ]
 },
 "concepts": [
  [
   "Teme",
   [
    [
     "Hash table",
     "hes-tabela.html"
    ],
    [
     "Sliding window",
     "klizni-prozor.html"
    ],
    [
     "Strings",
     "tekst.html"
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
     "Sliding window",
     "klizni-prozor.html"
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
     "Vec",
     "vec.html"
    ]
   ]
  ],
  [
   "Iz Rusta",
   [
    [
     "as_bytes",
     "as-bytes.html"
    ],
    [
     "enumerate",
     "enumerate.html"
    ],
    [
     "rotate_left and rotate_right",
     "rotate-left-i-rotate-right.html"
    ],
    [
     "rposition",
     "rposition.html"
    ]
   ]
  ]
 ]
};
