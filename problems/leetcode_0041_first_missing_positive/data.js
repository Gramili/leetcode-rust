// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "brute_force": "pub fn first_missing_positive(nums: Vec<i32>) -> i32 {\n    let mut wanted = 1;\n\n    // Svaki krug traži sledeći broj. Najviše n krugova uspe, jer niz\n    // ima samo n mesta.\n    while nums.contains(&wanted) {\n        wanted += 1;\n    }\n    wanted\n}\n",
  "own_place": "pub fn first_missing_positive(mut nums: Vec<i32>) -> i32 {\n    let n = nums.len();\n\n    for i in 0..n {\n        // Na mesto i posle zamene stigne drugi broj, pa i on ide dalje.\n        // Petlja staje kad broju nema mesta u nizu, ili je već zauzeto\n        // istim brojem.\n        while nums[i] >= 1 && nums[i] as usize <= n {\n            let home = nums[i] as usize - 1;\n            if nums[home] == nums[i] {\n                break;\n            }\n            nums.swap(i, home);\n        }\n    }\n\n    // Na mestu i treba da stoji i + 1; prvo drugačije je odgovor.\n    let missing = (0..n).find(|&i| nums[i] != i as i32 + 1);\n    missing.unwrap_or(n) as i32 + 1\n}\n",
  "seen_table": "pub fn first_missing_positive(nums: Vec<i32>) -> i32 {\n    let n = nums.len();\n\n    // Polje 0 se ne koristi, pa je broj ujedno i mesto u tabeli.\n    let mut seen = vec![false; n + 1];\n    for x in nums {\n        // Negativan broj ne može da postane usize, i ovde otpada.\n        let Ok(value) = usize::try_from(x) else {\n            continue;\n        };\n        // Za broj veći od n polje ne postoji, pa ga get_mut preskače.\n        if let Some(mark) = seen.get_mut(value) {\n            *mark = true;\n        }\n    }\n\n    // Ako su viđeni svi od 1 do n, prvi koji nedostaje je n + 1.\n    let missing = (1..=n).find(|&value| !seen[value]);\n    missing.unwrap_or(n + 1) as i32\n}\n",
  "sign_marks": "pub fn first_missing_positive(mut nums: Vec<i32>) -> i32 {\n    let n = nums.len();\n\n    // Minus će biti oznaka, pa u nizu ne sme da ostane nijedan stari.\n    // Nula i negativni postaju n + 1, a to je broj van opsega.\n    for x in &mut nums {\n        if *x <= 0 {\n            *x = n as i32 + 1;\n        }\n    }\n\n    for i in 0..n {\n        // Broj je možda već dobio minus; sama vrednost je i dalje tu.\n        let value = nums[i].unsigned_abs() as usize;\n        if value <= n {\n            // Prvo abs, pa minus: ponovljen broj ne sme da skine oznaku.\n            nums[value - 1] = -nums[value - 1].abs();\n        }\n    }\n\n    // Prvo mesto bez minusa pripada broju koji nije viđen.\n    let missing = nums.iter().position(|&x| x > 0);\n    missing.unwrap_or(n) as i32 + 1\n}\n",
  "sorting": "pub fn first_missing_positive(mut nums: Vec<i32>) -> i32 {\n    nums.sort_unstable();\n\n    let mut wanted = 1;\n    for x in nums {\n        // Manji od traženog su negativni, nula i ponovljeni: preskaču se.\n        if x == wanted {\n            wanted += 1;\n        } else if x > wanted {\n            // Svi dalje su još veći, pa wanted sigurno nedostaje.\n            break;\n        }\n    }\n    wanted\n}\n"
 },
 "bench": {
  "all": [
   {
    "n": 10,
    "brute_force": 122.6,
    "sorting": 92.8,
    "seen_table": 54.2,
    "own_place": 75.1,
    "sign_marks": 54.4
   },
   {
    "n": 30,
    "brute_force": 330,
    "sorting": 210.4,
    "seen_table": 87.2,
    "own_place": 200.3,
    "sign_marks": 130.7
   },
   {
    "n": 100,
    "brute_force": 1213.9,
    "sorting": 935.7,
    "seen_table": 250.1,
    "own_place": 573.6,
    "sign_marks": 341.1
   },
   {
    "n": 300,
    "brute_force": 6009.9,
    "sorting": 3111.5,
    "seen_table": 551.3,
    "own_place": 1603.8,
    "sign_marks": 835.8
   },
   {
    "n": 1000,
    "brute_force": 45830.4,
    "sorting": 11916.6,
    "seen_table": 1573,
    "own_place": 5257.1,
    "sign_marks": 2578.9
   },
   {
    "n": 3000,
    "brute_force": 359159.3,
    "sorting": 39561.6,
    "seen_table": 4366.6,
    "own_place": 15587.6,
    "sign_marks": 7653.7
   },
   {
    "n": 10000,
    "brute_force": 4051498.2,
    "sorting": 146559.4,
    "seen_table": 14010,
    "own_place": 55354.4,
    "sign_marks": 26189.2
   },
   {
    "n": 30000,
    "brute_force": null,
    "sorting": 484612.8,
    "seen_table": 49067.8,
    "own_place": 207664.6,
    "sign_marks": 89828.6
   },
   {
    "n": 100000,
    "brute_force": null,
    "sorting": 1764593.7,
    "seen_table": 229495,
    "own_place": 1051048.5,
    "sign_marks": 357383.8
   }
  ],
  "mixed": [
   {
    "n": 10,
    "brute_force": 27.3,
    "sorting": 98.8,
    "seen_table": 86.5,
    "own_place": 96.2,
    "sign_marks": 90.4
   },
   {
    "n": 30,
    "brute_force": 31,
    "sorting": 205.3,
    "seen_table": 161.6,
    "own_place": 251.7,
    "sign_marks": 235.4
   },
   {
    "n": 100,
    "brute_force": 43.7,
    "sorting": 895.4,
    "seen_table": 465.4,
    "own_place": 786.5,
    "sign_marks": 685.4
   },
   {
    "n": 300,
    "brute_force": 83.1,
    "sorting": 3050.6,
    "seen_table": 1222.3,
    "own_place": 2295.2,
    "sign_marks": 1935.7
   },
   {
    "n": 1000,
    "brute_force": 216.3,
    "sorting": 11573.7,
    "seen_table": 3861,
    "own_place": 7589.6,
    "sign_marks": 6351.8
   },
   {
    "n": 3000,
    "brute_force": 553.8,
    "sorting": 38618.2,
    "seen_table": 11351.4,
    "own_place": 22773.1,
    "sign_marks": 18824.8
   },
   {
    "n": 10000,
    "brute_force": 2161.6,
    "sorting": 143232.9,
    "seen_table": 37792.4,
    "own_place": 77681.9,
    "sign_marks": 63076.6
   },
   {
    "n": 30000,
    "brute_force": 6044.4,
    "sorting": 469085.7,
    "seen_table": 113370.2,
    "own_place": 240936.9,
    "sign_marks": 190534.3
   },
   {
    "n": 100000,
    "brute_force": 32979.9,
    "sorting": 1733097,
    "seen_table": 394042.8,
    "own_place": 917739.7,
    "sign_marks": 660247.3
   }
  ],
  "large": [
   {
    "n": 10,
    "brute_force": 19.6,
    "sorting": 96.7,
    "seen_table": 74.9,
    "own_place": 51.6,
    "sign_marks": 59.9
   },
   {
    "n": 30,
    "brute_force": 23.1,
    "sorting": 208.4,
    "seen_table": 142,
    "own_place": 117.5,
    "sign_marks": 146.3
   },
   {
    "n": 100,
    "brute_force": 34.8,
    "sorting": 913.2,
    "seen_table": 428.7,
    "own_place": 360.3,
    "sign_marks": 403.3
   },
   {
    "n": 300,
    "brute_force": 70.9,
    "sorting": 3090.1,
    "seen_table": 1098.1,
    "own_place": 1024.1,
    "sign_marks": 1124.2
   },
   {
    "n": 1000,
    "brute_force": 188.9,
    "sorting": 11766.5,
    "seen_table": 3447.1,
    "own_place": 3366.9,
    "sign_marks": 3640.9
   },
   {
    "n": 3000,
    "brute_force": 519.8,
    "sorting": 39259.5,
    "seen_table": 10297.7,
    "own_place": 10044.6,
    "sign_marks": 10760.3
   },
   {
    "n": 10000,
    "brute_force": 1658.8,
    "sorting": 145232.5,
    "seen_table": 34170.5,
    "own_place": 33361,
    "sign_marks": 35826.8
   },
   {
    "n": 30000,
    "brute_force": 4928.6,
    "sorting": 479887.2,
    "seen_table": 114053,
    "own_place": 100100.9,
    "sign_marks": 106687.2
   },
   {
    "n": 100000,
    "brute_force": 28440.3,
    "sorting": 1751743.7,
    "seen_table": 353577.5,
    "own_place": 347332.8,
    "sign_marks": 386424.7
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
     "Brute force",
     "gruba-sila.html"
    ],
    [
     "Cyclic sort",
     "ciklicna-zamena.html"
    ],
    [
     "Direct addressing",
     "direktno-adresiranje.html"
    ],
    [
     "Sign as a marker",
     "oznaka-u-znaku.html"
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
     "Vec",
     "vec.html"
    ]
   ]
  ],
  [
   "Iz Rusta",
   [
    [
     "if let",
     "if-let.html"
    ],
    [
     "let else",
     "let-else.html"
    ],
    [
     "try_from",
     "try-from.html"
    ],
    [
     "unsigned_abs",
     "unsigned-abs.html"
    ]
   ]
  ]
 ]
};
