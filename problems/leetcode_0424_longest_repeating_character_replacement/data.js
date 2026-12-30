// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "brute_force": "pub fn character_replacement(s: String, k: i32) -> i32 {\n    let bytes = s.as_bytes();\n    let k = k as usize;\n    let mut best = 0;\n    for start in 0..bytes.len() {\n        // Za svaki početak se slova broje iznova.\n        let mut counts = [0; 26];\n        let mut most = 0;\n        for (len, &byte) in (1..).zip(&bytes[start..]) {\n            let slot = &mut counts[usize::from(byte - b'A')];\n            *slot += 1;\n            most = most.max(*slot);\n            // Menja se sve osim najčešćeg slova. Kad je to previše,\n            // previše je i za svaki duži deo sa istim početkom.\n            if len - most > k {\n                break;\n            }\n            best = best.max(len);\n        }\n    }\n    best as i32\n}\n",
  "steady_window": "pub fn character_replacement(s: String, k: i32) -> i32 {\n    let bytes = s.as_bytes();\n    let k = k as usize;\n    // Koliko kog slova ima u prozoru.\n    let mut counts = [0; 26];\n    // Najviše primeraka jednog slova u bilo kom prozoru do sada, a ne\n    // nužno u ovom.\n    let mut most = 0;\n    let mut left = 0;\n    for (right, &byte) in bytes.iter().enumerate() {\n        let slot = &mut counts[usize::from(byte - b'A')];\n        *slot += 1;\n        most = most.max(*slot);\n        // Predug je: izlazi tačno jedno slovo, i prozor se samo pomeri.\n        // Rekord se ne ispravlja, jer kraći prozor ionako ne treba.\n        if right + 1 - left > most + k {\n            counts[usize::from(bytes[left] - b'A')] -= 1;\n            left += 1;\n        }\n    }\n    // Dužina nikad nije opala, pa je poslednja ujedno i najveća.\n    (bytes.len() - left) as i32\n}\n",
  "window_per_letter": "pub fn character_replacement(s: String, k: i32) -> i32 {\n    let bytes = s.as_bytes();\n    let k = k as usize;\n    let mut best = 0;\n    for letter in b'A'..=b'Z' {\n        // Slovo kog nema ne može da bude bolje od nekog kog ima.\n        if !bytes.contains(&letter) {\n            continue;\n        }\n        // Koliko u prozoru ima drugih slova; svako traži izmenu.\n        let mut others = 0;\n        let mut left = 0;\n        for (right, &byte) in bytes.iter().enumerate() {\n            others += usize::from(byte != letter);\n            // Previše izmena: levi kraj ide dok jedno drugo slovo\n            // ne ispadne.\n            while others > k {\n                others -= usize::from(bytes[left] != letter);\n                left += 1;\n            }\n            best = best.max(right + 1 - left);\n        }\n    }\n    best as i32\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 10,
    "brute_force": 167.3,
    "window_per_letter": 391.3,
    "steady_window": 41.1,
    "by_length": 18.5,
    "exact_most": 189.1
   },
   {
    "n": 100,
    "brute_force": 3430.8,
    "window_per_letter": 8739.6,
    "steady_window": 364.4,
    "by_length": 1342.9,
    "exact_most": 3224.4
   },
   {
    "n": 1000,
    "brute_force": 35782.1,
    "window_per_letter": 83195,
    "steady_window": 3330.9,
    "by_length": 21045.5,
    "exact_most": 33988.2
   },
   {
    "n": 10000,
    "brute_force": 360246.9,
    "window_per_letter": 824051.7,
    "steady_window": 32940,
    "by_length": 282689.7,
    "exact_most": 340841.3
   },
   {
    "n": 100000,
    "brute_force": 3602236,
    "window_per_letter": 8216073,
    "steady_window": 327862.5,
    "by_length": 3735835.5,
    "exact_most": 3418318
   }
  ],
  "two": [
   {
    "n": 10,
    "brute_force": 172.3,
    "window_per_letter": 258.7,
    "steady_window": 40.7,
    "by_length": 18.1,
    "exact_most": 196.9
   },
   {
    "n": 100,
    "brute_force": 6384.9,
    "window_per_letter": 2150.7,
    "steady_window": 405.8,
    "by_length": 1196.7,
    "exact_most": 3667
   },
   {
    "n": 1000,
    "brute_force": 72569.2,
    "window_per_letter": 22861.6,
    "steady_window": 3478.6,
    "by_length": 19293.4,
    "exact_most": 41866.4
   },
   {
    "n": 10000,
    "brute_force": 733094.9,
    "window_per_letter": 226528.8,
    "steady_window": 33449.5,
    "by_length": 273017.1,
    "exact_most": 423412.9
   },
   {
    "n": 100000,
    "brute_force": 7336186,
    "window_per_letter": 2267075.7,
    "steady_window": 332017.6,
    "by_length": 3622873.5,
    "exact_most": 4238598.5
   }
  ],
  "runs": [
   {
    "n": 10,
    "brute_force": 169.6,
    "window_per_letter": 251.2,
    "steady_window": 41.5,
    "by_length": 18.2,
    "exact_most": 186.6
   },
   {
    "n": 100,
    "brute_force": 5220.2,
    "window_per_letter": 4061.1,
    "steady_window": 361.9,
    "by_length": 1262.3,
    "exact_most": 3152.3
   },
   {
    "n": 1000,
    "brute_force": 57179.7,
    "window_per_letter": 70576,
    "steady_window": 3320.3,
    "by_length": 19818.6,
    "exact_most": 34445.9
   },
   {
    "n": 10000,
    "brute_force": 577482.2,
    "window_per_letter": 695515,
    "steady_window": 32441.7,
    "by_length": 272224.4,
    "exact_most": 346977.7
   },
   {
    "n": 100000,
    "brute_force": 5788579,
    "window_per_letter": 6953335,
    "steady_window": 323061.1,
    "by_length": 3529500,
    "exact_most": 3479915
   }
  ],
  "rare": [
   {
    "n": 10,
    "brute_force": 166.9,
    "window_per_letter": 226.3,
    "steady_window": 43.1,
    "by_length": 89.6,
    "exact_most": 205.1
   },
   {
    "n": 100,
    "brute_force": 12516.1,
    "window_per_letter": 903.1,
    "steady_window": 275.2,
    "by_length": 1294.5,
    "exact_most": 1965.7
   },
   {
    "n": 1000,
    "brute_force": 1212844.4,
    "window_per_letter": 24676.5,
    "steady_window": 2478.2,
    "by_length": 18069.6,
    "exact_most": 19032
   },
   {
    "n": 10000,
    "brute_force": 122898369.4,
    "window_per_letter": 639784.4,
    "steady_window": 23905.2,
    "by_length": 250655,
    "exact_most": 181033.6
   },
   {
    "n": 100000,
    "brute_force": null,
    "window_per_letter": 6542339,
    "steady_window": 234715.5,
    "by_length": 3114034.5,
    "exact_most": 1778025
   }
  ]
 },
 "concepts": [
  [
   "Teme",
   [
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
     "String",
     "string.html"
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
     "zip",
     "zip.html"
    ]
   ]
  ]
 ]
};
