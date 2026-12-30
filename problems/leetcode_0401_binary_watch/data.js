// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "all_times": "pub fn read_binary_watch(turned_on: i32) -> Vec<String> {\n    let mut times = Vec::new();\n    // Granice petlji su pravila sata, pa nemoguće vreme i ne nastaje.\n    for hour in 0..12_u32 {\n        for minute in 0..60_u32 {\n            // Lampica svetli za svaku jedinicu u binarnom zapisu.\n            let lit = hour.count_ones() + minute.count_ones();\n            if lit as i32 == turned_on {\n                // Sat ide bez nule ispred, a minuti uvek sa dve cifre.\n                times.push(format!(\"{hour}:{minute:02}\"));\n            }\n        }\n    }\n    times\n}\n",
  "choose_lamps": "pub fn read_binary_watch(turned_on: i32) -> Vec<String> {\n    /// Vrednosti lampica: četiri za sate, pa šest za minute.\n    const LAMPS: [(u32, u32); 10] = [\n        (8, 0),\n        (4, 0),\n        (2, 0),\n        (1, 0),\n        (0, 32),\n        (0, 16),\n        (0, 8),\n        (0, 4),\n        (0, 2),\n        (0, 1),\n    ];\n\n    /// Pali još `left` lampica, i to samo među onima u `lamps`.\n    fn light(\n        lamps: &[(u32, u32)],\n        left: usize,\n        (hour, minute): (u32, u32),\n        times: &mut Vec<String>,\n    ) {\n        // Lampice samo dodaju, pa se preveliko vreme više ne popravlja.\n        if hour > 11 || minute > 59 {\n            return;\n        }\n        if left == 0 {\n            times.push(format!(\"{hour}:{minute:02}\"));\n            return;\n        }\n        // Sledeća upaljena sme da bude ona iza koje ih ostaje dovoljno.\n        // One pre nje ostaju ugašene, pa se isti skup ne pravi dvaput.\n        let last = lamps.len() - left;\n        for (i, &(h, m)) in lamps[..=last].iter().enumerate() {\n            light(&lamps[i + 1..], left - 1, (hour + h, minute + m), times);\n        }\n    }\n\n    let mut times = Vec::new();\n    light(&LAMPS, turned_on as usize, (0, 0), &mut times);\n    times\n}\n",
  "exact_masks": "pub fn read_binary_watch(turned_on: i32) -> Vec<String> {\n    const LAMPS: u32 = 10;\n\n    let mut times = Vec::new();\n    // Najmanja maska: sve upaljene lampice su na desnom kraju.\n    let mut mask = (1_u32 << turned_on) - 1;\n    while mask < 1 << LAMPS {\n        // Gornja četiri bita su sat, a donjih šest minuti.\n        let (hour, minute) = (mask >> 6, mask & 0b11_1111);\n        if hour < 12 && minute < 60 {\n            times.push(format!(\"{hour}:{minute:02}\"));\n        }\n        // Bez upaljenih lampica postoji samo jedna maska, i nema grupu\n        // jedinica koju bi trebalo pomeriti.\n        if mask == 0 {\n            break;\n        }\n        // Prenos gasi najnižu grupu jedinica i pali nulu iznad nje.\n        let shift = mask.trailing_zeros();\n        let moved = mask + (1 << shift);\n        // Ostatak grupe se vraća na desni kraj.\n        mask = moved | (mask ^ moved) >> (shift + 2);\n    }\n    times\n}\n"
 },
 "bench": {
  "count": [
   {
    "n": 1,
    "all_times": 4611,
    "choose_lamps": 1287.1,
    "exact_masks": 1288.9,
    "by_hand": 2337.8
   },
   {
    "n": 2,
    "all_times": 9790.4,
    "choose_lamps": 6854.5,
    "exact_masks": 6625,
    "by_hand": 4150.3
   },
   {
    "n": 3,
    "all_times": 19903.7,
    "choose_lamps": 17532.5,
    "exact_masks": 16227.9,
    "by_hand": 7299
   },
   {
    "n": 4,
    "all_times": 29432.4,
    "choose_lamps": 27734.4,
    "exact_masks": 25359,
    "by_hand": 10450.2
   },
   {
    "n": 5,
    "all_times": 29884.5,
    "choose_lamps": 29421.7,
    "exact_masks": 26107,
    "by_hand": 10846.8
   },
   {
    "n": 6,
    "all_times": 16418.1,
    "choose_lamps": 14962.7,
    "exact_masks": 13601.5,
    "by_hand": 5346.3
   },
   {
    "n": 7,
    "all_times": 8363.9,
    "choose_lamps": 6320.3,
    "exact_masks": 5542.7,
    "by_hand": 3419.7
   },
   {
    "n": 8,
    "all_times": 4145.5,
    "choose_lamps": 1379.1,
    "exact_masks": 1162.2,
    "by_hand": 2326.7
   },
   {
    "n": 9,
    "all_times": 3226.1,
    "choose_lamps": 103.8,
    "exact_masks": 56,
    "by_hand": 1984.3
   },
   {
    "n": 10,
    "all_times": 3227.3,
    "choose_lamps": 30.4,
    "exact_masks": 22.3,
    "by_hand": 1984.8
   }
  ],
  "zero": [
   {
    "n": 0,
    "all_times": 3360.4,
    "choose_lamps": 150.8,
    "exact_masks": 166.8,
    "by_hand": 2030.3
   }
  ],
  "mixed": [
   {
    "n": 11,
    "all_times": 10500.6,
    "choose_lamps": 9910.5,
    "exact_masks": 8745.7,
    "by_hand": 5369.1
   }
  ]
 },
 "concepts": [
  [
   "Teme",
   [
    [
     "Binary representation",
     "binarni-zapis.html"
    ],
    [
     "Bit manipulation",
     "operacije-nad-bitovima.html"
    ],
    [
     "Combinations",
     "kombinacije.html"
    ]
   ]
  ],
  [
   "Tehnike",
   [
    [
     "Backtracking",
     "vracanje-unazad.html"
    ],
    [
     "Bitmask",
     "bitmaska.html"
    ],
    [
     "Brute force",
     "gruba-sila.html"
    ],
    [
     "Gosper's hack",
     "gosperov-postupak.html"
    ],
    [
     "Pruning",
     "odsecanje.html"
    ]
   ]
  ],
  [
   "Strukture podataka",
   [
    [
     "Bitmask",
     "bitmaska.html"
    ],
    [
     "String",
     "string.html"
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
     "enumerate",
     "enumerate.html"
    ],
    [
     "format!",
     "format.html"
    ],
    [
     "Slice",
     "isecak.html"
    ],
    [
     "trailing_zeros and count_ones",
     "trailing-zeros-i-count-ones.html"
    ]
   ]
  ]
 ]
};
