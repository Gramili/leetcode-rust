// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "count_each": "/// Delovi su anagrami tačno kad imaju isti broj svakog od 26 slova.\npub fn find_anagrams(s: String, p: String) -> Vec<i32> {\n    fn counts(part: &[u8]) -> [u32; 26] {\n        let mut table = [0; 26];\n        for &byte in part {\n            // slovo je indeks: a je 0, b je 1, sve do z\n            table[usize::from(byte - b'a')] += 1;\n        }\n        table\n    }\n\n    let need = counts(p.as_bytes());\n    let mut found = Vec::new();\n    // kad je p duže od s, nema nijednog dela i petlja se preskače\n    for (start, part) in s.as_bytes().windows(p.len()).enumerate() {\n        // brojevi iz prethodnog dela su bačeni, sve ide od nule\n        if counts(part) == need {\n            found.push(start as i32);\n        }\n    }\n    found\n}\n",
  "fixed_window": "pub fn find_anagrams(s: String, p: String) -> Vec<i32> {\n    let (text, width) = (s.as_bytes(), p.len());\n    // bez ovoga bi isecanje prvog prozora prekinulo program\n    if width > text.len() {\n        return Vec::new();\n    }\n    // koliko primeraka slova fali prozoru; ispod nule je višak\n    let mut lack = [0_i32; 26];\n    for (needed, first) in p.bytes().zip(text) {\n        lack[usize::from(needed - b'a')] += 1;\n        lack[usize::from(first - b'a')] -= 1;\n    }\n    // koliko slova nije tačno na nuli; anagram je kad ih nema\n    let mut wrong = lack.iter().filter(|&&count| count != 0).count();\n    let mut found = Vec::new();\n    if wrong == 0 {\n        found.push(0);\n    }\n    // par: slovo koje izlazi i ono koje ulazi, udaljeni za širinu\n    for (start, (left, right)) in (1..).zip(text.iter().zip(&text[width..])) {\n        let slot = &mut lack[usize::from(left - b'a')];\n        // bilo je na nuli, pa se pokvari, ili tek sada stigne na nulu\n        wrong += usize::from(*slot == 0);\n        *slot += 1;\n        wrong -= usize::from(*slot == 0);\n\n        let slot = &mut lack[usize::from(right - b'a')];\n        wrong += usize::from(*slot == 0);\n        *slot -= 1;\n        wrong -= usize::from(*slot == 0);\n\n        if wrong == 0 {\n            found.push(start);\n        }\n    }\n    found\n}\n",
  "no_surplus": "pub fn find_anagrams(s: String, p: String) -> Vec<i32> {\n    let text = s.as_bytes();\n    // koliko primeraka svakog slova prozor još sme da primi\n    let mut room = [0_i32; 26];\n    for byte in p.bytes() {\n        room[usize::from(byte - b'a')] += 1;\n    }\n    let mut start = 0;\n    let mut found = Vec::new();\n    for (end, &byte) in (1..).zip(text) {\n        let letter = usize::from(byte - b'a');\n        room[letter] -= 1;\n        // višak može da bude samo novo slovo: levi kraj izbacuje redom,\n        // dok ne izbaci jedan raniji primerak, ili baš njega\n        while room[letter] < 0 {\n            room[usize::from(text[start] - b'a')] += 1;\n            start += 1;\n        }\n        // bez viška, a dug kao p: ne može ni da fali nijedno\n        if end - start == p.len() {\n            found.push(start as i32);\n        }\n    }\n    found\n}\n"
 },
 "bench": {
  "letters": [
   {
    "n": 20,
    "count_each": 387.9,
    "fixed_window": 158.2,
    "no_surplus": 218.8,
    "compare_tables": 229.9,
    "letter_sum": 139.5
   },
   {
    "n": 100,
    "count_each": 1981.2,
    "fixed_window": 375.2,
    "no_surplus": 719.7,
    "compare_tables": 692,
    "letter_sum": 246.5
   },
   {
    "n": 1000,
    "count_each": 20028.4,
    "fixed_window": 2973.2,
    "no_surplus": 6290.9,
    "compare_tables": 6006.3,
    "letter_sum": 1624.9
   },
   {
    "n": 10000,
    "count_each": 200022.5,
    "fixed_window": 28944.6,
    "no_surplus": 61854,
    "compare_tables": 59044.4,
    "letter_sum": 15395.1
   },
   {
    "n": 30000,
    "count_each": 598388,
    "fixed_window": 86682.3,
    "no_surplus": 184452.2,
    "compare_tables": 175855.2,
    "letter_sum": 45833.2
   }
  ],
  "few": [
   {
    "n": 20,
    "count_each": 381.8,
    "fixed_window": 183.4,
    "no_surplus": 269.2,
    "compare_tables": 257.7,
    "letter_sum": 162.7
   },
   {
    "n": 100,
    "count_each": 2140,
    "fixed_window": 498.1,
    "no_surplus": 1232.3,
    "compare_tables": 1176.2,
    "letter_sum": 361.4
   },
   {
    "n": 1000,
    "count_each": 21742.3,
    "fixed_window": 3836.5,
    "no_surplus": 11348.9,
    "compare_tables": 11193.8,
    "letter_sum": 2367
   },
   {
    "n": 10000,
    "count_each": 214741,
    "fixed_window": 35231.6,
    "no_surplus": 108160.2,
    "compare_tables": 109543,
    "letter_sum": 20433.6
   },
   {
    "n": 30000,
    "count_each": 641242.2,
    "fixed_window": 103934,
    "no_surplus": 326037.9,
    "compare_tables": 331421.3,
    "letter_sum": 60045.8
   }
  ],
  "half": [
   {
    "n": 20,
    "count_each": 388.4,
    "fixed_window": 159.6,
    "no_surplus": 219.4,
    "compare_tables": 231.9,
    "letter_sum": 139.7
   },
   {
    "n": 100,
    "count_each": 3204.9,
    "fixed_window": 334.6,
    "no_surplus": 654.4,
    "compare_tables": 514.1,
    "letter_sum": 268.7
   },
   {
    "n": 1000,
    "count_each": 254432.5,
    "fixed_window": 2439.9,
    "no_surplus": 4048.7,
    "compare_tables": 3729.2,
    "letter_sum": 1757.5
   },
   {
    "n": 10000,
    "count_each": 24918422,
    "fixed_window": 23200.1,
    "no_surplus": 34643.4,
    "compare_tables": 35480.7,
    "letter_sum": 16381.8
   },
   {
    "n": 30000,
    "count_each": 223767642,
    "fixed_window": 72445.6,
    "no_surplus": 103966.8,
    "compare_tables": 109323.6,
    "letter_sum": 51809.2
   }
  ],
  "same": [
   {
    "n": 20,
    "count_each": 448.6,
    "fixed_window": 250.8,
    "no_surplus": 244.5,
    "compare_tables": 299.6,
    "letter_sum": 224
   },
   {
    "n": 100,
    "count_each": 5424.2,
    "fixed_window": 625.8,
    "no_surplus": 644.2,
    "compare_tables": 854.7,
    "letter_sum": 460.5
   },
   {
    "n": 1000,
    "count_each": 493828.3,
    "fixed_window": 4613.1,
    "no_surplus": 4710.5,
    "compare_tables": 7052.6,
    "letter_sum": 2712.3
   },
   {
    "n": 10000,
    "count_each": 49834818,
    "fixed_window": 40823.8,
    "no_surplus": 41841.6,
    "compare_tables": 66406,
    "letter_sum": 20953.2
   },
   {
    "n": 30000,
    "count_each": 454191529,
    "fixed_window": 129293.2,
    "no_surplus": 133285.5,
    "compare_tables": 208614.4,
    "letter_sum": 69402.9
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
     "as_bytes",
     "as-bytes.html"
    ],
    [
     "enumerate",
     "enumerate.html"
    ],
    [
     "windows",
     "windows.html"
    ],
    [
     "zip",
     "zip.html"
    ]
   ]
  ]
 ]
};
