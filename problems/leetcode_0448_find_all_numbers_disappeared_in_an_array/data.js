// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "hash_set": "use std::collections::HashSet;\n\npub fn find_disappeared_numbers(nums: Vec<i32>) -> Vec<i32> {\n    let n = nums.len() as i32;\n\n    // Ponovljen broj se u skup upisuje samo jednom, i to ne smeta.\n    let present: HashSet<i32> = nums.into_iter().collect();\n\n    // Prozivka ide redom, pa je i odgovor uređen.\n    (1..=n).filter(|v| !present.contains(v)).collect()\n}\n",
  "own_place": "pub fn find_disappeared_numbers(mut nums: Vec<i32>) -> Vec<i32> {\n    for i in 0..nums.len() {\n        // Na mesto i posle zamene stigne drugi broj, pa i on ide dalje.\n        // Kad kod kuće već stoji isti takav, ovaj je višak i ostaje tu.\n        loop {\n            let home = nums[i] as usize - 1;\n            if nums[home] == nums[i] {\n                break;\n            }\n            nums.swap(i, home);\n        }\n    }\n\n    // Na mestu v - 1 bi stajao v da ga ima. Višak koji tu stoji se ne gleda.\n    let wanted = 1..=nums.len() as i32;\n    let pairs = wanted.zip(&nums).filter(|(v, x)| v != *x);\n    pairs.map(|(v, _)| v).collect()\n}\n",
  "seen_table": "pub fn find_disappeared_numbers(nums: Vec<i32>) -> Vec<i32> {\n    // Polje 0 se ne koristi, ali zbog njega nema oduzimanja jedinice.\n    let mut seen = vec![false; nums.len() + 1];\n    for &x in &nums {\n        seen[x as usize] = true;\n    }\n\n    // Tek kad je pročitan ceo niz, prazno polje znači „nema ga“.\n    let missing = (1..seen.len()).filter(|&v| !seen[v]);\n    missing.map(|v| v as i32).collect()\n}\n",
  "sign_marks": "pub fn find_disappeared_numbers(mut nums: Vec<i32>) -> Vec<i32> {\n    for i in 0..nums.len() {\n        // Vrednost se čita bez znaka: minus je možda već tuđa oznaka.\n        let place = nums[i].unsigned_abs() as usize - 1;\n\n        // Prvo abs, pa minus. Samo okretanje znaka bi kod broja koji se\n        // javlja dvaput oznaku skinulo, i on bi izgledao kao da ga nema.\n        nums[place] = -nums[place].abs();\n    }\n\n    // Prvih `count` polja je odgovor. Nikad ih nema više od pročitanih,\n    // pa upis ne može da pokvari oznaku koja tek treba da se pročita.\n    let mut count = 0;\n    for i in 0..nums.len() {\n        let missing = nums[i] > 0;\n        // Kandidat se upiše uvek, a ostaje samo ako brojač poraste. Tako\n        // procesor nema grananje koje bi pogađao.\n        nums[count] = i as i32 + 1;\n        count += usize::from(missing);\n    }\n    nums.truncate(count);\n    nums\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 10,
    "hash_set": 547.4,
    "seen_table": 136.4,
    "own_place": 160.9,
    "sign_marks": 62.6,
    "push": 131.7,
    "table_reuse": 59.6
   },
   {
    "n": 100,
    "hash_set": 5112.6,
    "seen_table": 1008.5,
    "own_place": 1532,
    "sign_marks": 347,
    "push": 1097.5,
    "table_reuse": 213.9
   },
   {
    "n": 1000,
    "hash_set": 48920,
    "seen_table": 7253.1,
    "own_place": 13010.4,
    "sign_marks": 2746.4,
    "push": 7779.5,
    "table_reuse": 1826.5
   },
   {
    "n": 10000,
    "hash_set": 489849.8,
    "seen_table": 65521.8,
    "own_place": 125729.1,
    "sign_marks": 28198.8,
    "push": 72068.1,
    "table_reuse": 17609
   },
   {
    "n": 100000,
    "hash_set": 5953852,
    "seen_table": 791158.5,
    "own_place": 1551133.5,
    "sign_marks": 375541.5,
    "push": 844741.5,
    "table_reuse": 280302.9
   }
  ],
  "full": [
   {
    "n": 10,
    "hash_set": 428.7,
    "seen_table": 60.3,
    "own_place": 91.9,
    "sign_marks": 62.6,
    "push": 65.1,
    "table_reuse": 57
   },
   {
    "n": 100,
    "hash_set": 3833.6,
    "seen_table": 222.2,
    "own_place": 720.2,
    "sign_marks": 347.4,
    "push": 453.7,
    "table_reuse": 211.7
   },
   {
    "n": 1000,
    "hash_set": 37215.2,
    "seen_table": 1812.5,
    "own_place": 6730.7,
    "sign_marks": 2736.5,
    "push": 3383.8,
    "table_reuse": 1829.5
   },
   {
    "n": 10000,
    "hash_set": 384981.2,
    "seen_table": 17378.6,
    "own_place": 70289.4,
    "sign_marks": 28127.2,
    "push": 34839.8,
    "table_reuse": 17625.9
   },
   {
    "n": 100000,
    "hash_set": 5240982,
    "seen_table": 278347.4,
    "own_place": 1242136,
    "sign_marks": 375972.2,
    "push": 437336.2,
    "table_reuse": 280329.1
   }
  ],
  "same": [
   {
    "n": 10,
    "hash_set": 526.1,
    "seen_table": 188.1,
    "own_place": 159.7,
    "sign_marks": 63.7,
    "push": 175.6,
    "table_reuse": 55.6
   },
   {
    "n": 100,
    "hash_set": 3667.4,
    "seen_table": 585.1,
    "own_place": 622.3,
    "sign_marks": 393.8,
    "push": 800.6,
    "table_reuse": 207
   },
   {
    "n": 1000,
    "hash_set": 38781.7,
    "seen_table": 2940.5,
    "own_place": 4271.3,
    "sign_marks": 3806.9,
    "push": 6133.2,
    "table_reuse": 1718.7
   },
   {
    "n": 10000,
    "hash_set": 376076.9,
    "seen_table": 60708.3,
    "own_place": 41906.9,
    "sign_marks": 38010.4,
    "push": 60584.4,
    "table_reuse": 16921.1
   },
   {
    "n": 100000,
    "hash_set": 3773619,
    "seen_table": 534346.8,
    "own_place": 658029.8,
    "sign_marks": 380115.7,
    "push": 845596.8,
    "table_reuse": 168763.2
   }
  ],
  "sorted": [
   {
    "n": 10,
    "hash_set": 553.3,
    "seen_table": 136.1,
    "own_place": 146.2,
    "sign_marks": 63.9,
    "push": 134.3,
    "table_reuse": 49.4
   },
   {
    "n": 100,
    "hash_set": 4791,
    "seen_table": 862.4,
    "own_place": 1304,
    "sign_marks": 444.9,
    "push": 1091.6,
    "table_reuse": 208.2
   },
   {
    "n": 1000,
    "hash_set": 49364.9,
    "seen_table": 6216.4,
    "own_place": 11156.2,
    "sign_marks": 3413.8,
    "push": 7770.2,
    "table_reuse": 1729.2
   },
   {
    "n": 10000,
    "hash_set": 454881.9,
    "seen_table": 57511.5,
    "own_place": 108025.2,
    "sign_marks": 29616.3,
    "push": 69167.4,
    "table_reuse": 16970.6
   },
   {
    "n": 100000,
    "hash_set": 5685744.5,
    "seen_table": 688165,
    "own_place": 1167514.5,
    "sign_marks": 278757.9,
    "push": 771394,
    "table_reuse": 170154.1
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
    ]
   ]
  ],
  [
   "Tehnike",
   [
    [
     "Cyclic sort",
     "ciklicna-zamena.html"
    ],
    [
     "Direct addressing",
     "direktno-adresiranje.html"
    ],
    [
     "In-place modification",
     "izmena-u-mestu.html"
    ],
    [
     "Read and write pointers",
     "citanje-i-pisanje.html"
    ],
    [
     "Sign as a marker",
     "oznaka-u-znaku.html"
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
     "truncate",
     "truncate.html"
    ],
    [
     "unsigned_abs",
     "unsigned-abs.html"
    ],
    [
     "zip",
     "zip.html"
    ]
   ]
  ]
 ]
};
