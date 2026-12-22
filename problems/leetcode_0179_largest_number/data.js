// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "join_as_number": "/// Nijedan tekst se ne pravi dok traje sortiranje.\npub fn largest_number(mut nums: Vec<i32>) -> String {\n    // za koliko se mesta pomera broj ispred x: 10 za jednu cifru x,\n    // 100 za dve; nula ima jednu cifru, a ilog10 za nju ne postoji\n    fn shift(x: u64) -> u64 {\n        10_u64.pow(x.checked_ilog10().unwrap_or(0) + 1)\n    }\n\n    nums.sort_unstable_by(|&a, &b| {\n        // najduži spoj ima 20 cifara i staje u u64, ali ne i u i64\n        let (a, b) = (a as u64, b as u64);\n        let a_first = a * shift(b) + b;\n        let b_first = b * shift(a) + a;\n        b_first.cmp(&a_first)\n    });\n    // najveći je na početku; ako je i on nula, sve su nule\n    if nums[0] == 0 {\n        return \"0\".to_string();\n    }\n    nums.iter().map(i32::to_string).collect()\n}\n",
  "join_as_text": "/// Poredak zadaje par brojeva, a ne svaki broj za sebe.\npub fn largest_number(nums: Vec<i32>) -> String {\n    let mut words: Vec<String> = nums.iter().map(i32::to_string).collect();\n    words.sort_by(|a, b| {\n        let a_first = format!(\"{a}{b}\");\n        let b_first = format!(\"{b}{a}\");\n        // obrnuto poređenje: veći spoj treba da bude ranije u nizu\n        b_first.cmp(&a_first)\n    });\n    // najveći je na početku; ako je i on nula, sve su nule\n    if words[0] == \"0\" {\n        return \"0\".to_string();\n    }\n    words.concat()\n}\n",
  "permutations": "/// Svi zapisi imaju istu dužinu, pa je veći tekst ujedno i veći broj.\npub fn largest_number(nums: Vec<i32>) -> String {\n    // za mesto `at` redom probaj svaki broj koji još nije raspoređen\n    fn arrange(words: &mut Vec<String>, at: usize, best: &mut String) {\n        if at == words.len() {\n            let joined = words.concat();\n            if joined > *best {\n                *best = joined;\n            }\n            return;\n        }\n        for pick in at..words.len() {\n            words.swap(at, pick);\n            arrange(words, at + 1, best);\n            // vrati na staro, da sledeći izbor krene od istog rasporeda\n            words.swap(pick, at);\n        }\n    }\n\n    let mut words: Vec<String> = nums.iter().map(i32::to_string).collect();\n    let mut best = String::new();\n    arrange(&mut words, 0, &mut best);\n    // same nule: broj nula se piše jednom cifrom\n    if best.starts_with('0') {\n        return \"0\".to_string();\n    }\n    best\n}\n",
  "repeating_key": "use std::cmp::Reverse;\n\n/// „ab“ je veće od „ba“ tačno kad je aaa... veće od bbb..., pa svaki\n/// broj dobija svoj ključ, i sortira se po običnim brojevima.\npub fn largest_number(mut nums: Vec<i32>) -> String {\n    // prvih 18 cifara od xxx...; toliko razdvaja svaka dva broja koja\n    // imaju najviše 10 cifara\n    fn key(x: i32) -> u64 {\n        let x = x as u64;\n        let digits = x.checked_ilog10().unwrap_or(0) + 1;\n        let (mut key, mut room) = (0, 18);\n        while room >= digits {\n            // sledeći primerak broja staje desno od prethodnih\n            room -= digits;\n            key += x * 10_u64.pow(room);\n        }\n        // na kraju ostaje mesta samo za početne cifre broja\n        key + x / 10_u64.pow(digits - room)\n    }\n\n    // svaki ključ se izračuna jednom i pamti do kraja sortiranja\n    nums.sort_by_cached_key(|&x| Reverse(key(x)));\n    // najveći je na početku; ako je i on nula, sve su nule\n    if nums[0] == 0 {\n        return \"0\".to_string();\n    }\n    nums.iter().map(i32::to_string).collect()\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 3,
    "permutations": 761.6,
    "join_as_text": 892.2,
    "join_as_number": 325.6,
    "repeating_key": 422.2
   },
   {
    "n": 5,
    "permutations": 11597.9,
    "join_as_text": 2095.1,
    "join_as_number": 655.2,
    "repeating_key": 712.2
   },
   {
    "n": 8,
    "permutations": 3729135.5,
    "join_as_text": 4405,
    "join_as_number": 1162,
    "repeating_key": 1120
   },
   {
    "n": 10,
    "permutations": null,
    "join_as_text": 6424.9,
    "join_as_number": 1563,
    "repeating_key": 1391.4
   },
   {
    "n": 30,
    "permutations": null,
    "join_as_text": 32546.2,
    "join_as_number": 8143.7,
    "repeating_key": 3992.6
   },
   {
    "n": 100,
    "permutations": null,
    "join_as_text": 142746.4,
    "join_as_number": 28837.9,
    "repeating_key": 14058.6
   },
   {
    "n": 300,
    "permutations": null,
    "join_as_text": 518756,
    "join_as_number": 99977.2,
    "repeating_key": 39199.4
   },
   {
    "n": 1000,
    "permutations": null,
    "join_as_text": 2015976.5,
    "join_as_number": 365688.8,
    "repeating_key": 131705.6
   }
  ],
  "prefix": [
   {
    "n": 3,
    "permutations": 801.2,
    "join_as_text": 916.5,
    "join_as_number": 338.1,
    "repeating_key": 442.4
   },
   {
    "n": 5,
    "permutations": 11615.4,
    "join_as_text": 2110.8,
    "join_as_number": 658.3,
    "repeating_key": 726.1
   },
   {
    "n": 8,
    "permutations": 3787485.5,
    "join_as_text": 4414.9,
    "join_as_number": 1159.2,
    "repeating_key": 1133.6
   },
   {
    "n": 10,
    "permutations": null,
    "join_as_text": 6413.6,
    "join_as_number": 1528.7,
    "repeating_key": 1389.3
   },
   {
    "n": 30,
    "permutations": null,
    "join_as_text": 32342.6,
    "join_as_number": 7806.6,
    "repeating_key": 3928.1
   },
   {
    "n": 100,
    "permutations": null,
    "join_as_text": 138188.3,
    "join_as_number": 26908.6,
    "repeating_key": 14131
   },
   {
    "n": 300,
    "permutations": null,
    "join_as_text": 464471.1,
    "join_as_number": 83665.8,
    "repeating_key": 39828.5
   },
   {
    "n": 1000,
    "permutations": null,
    "join_as_text": 1659261.8,
    "join_as_number": 248682.2,
    "repeating_key": 134536.2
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
     "Lexicographic order",
     "leksikografski-poredak.html"
    ],
    [
     "Sorting",
     "sortiranje.html"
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
     "Backtracking",
     "vracanje-unazad.html"
    ],
    [
     "Brute force",
     "gruba-sila.html"
    ],
    [
     "Sorting by concatenation",
     "sortiranje-po-spoju.html"
    ]
   ]
  ],
  [
   "Strukture podataka",
   [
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
     "format!",
     "format.html"
    ],
    [
     "join and concat",
     "join-i-concat.html"
    ],
    [
     "Ordering",
     "ordering.html"
    ],
    [
     "Reverse",
     "reverse.html"
    ],
    [
     "sort_by",
     "sort-by.html"
    ]
   ]
  ]
 ]
};
