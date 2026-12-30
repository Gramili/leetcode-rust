// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "one_by_one": "pub fn remove_kdigits(num: String, k: i32) -> String {\n    let mut digits = num.into_bytes();\n    for _ in 0..k {\n        // Prvi pad. Kad ga nema, cifre rastu, pa je najbolje obrisati\n        // poslednju: ona je najveća, a stoji na najjeftinijem mestu.\n        let at = digits\n            .windows(2)\n            .position(|pair| pair[0] > pair[1])\n            .unwrap_or(digits.len() - 1);\n        // Sve iza obrisane cifre se pomera za jedno mesto ulevo.\n        digits.remove(at);\n    }\n    // Vodeće nule ne menjaju vrednost, a u odgovoru ne smeju da ostanu.\n    let zeros = digits.iter().take_while(|&&d| d == b'0').count();\n    digits.drain(..zeros);\n    if digits.is_empty() {\n        return \"0\".to_string();\n    }\n    String::from_utf8(digits).expect(\"samo cifre\")\n}\n",
  "smallest_in_window": "pub fn remove_kdigits(num: String, k: i32) -> String {\n    let digits = num.as_bytes();\n    let keep = digits.len() - k as usize; // toliko cifara ostaje\n    let mut answer = String::with_capacity(keep);\n    let mut start = 0; // prva cifra o kojoj još nije odlučeno\n    for place in 0..keep {\n        // Posle izabrane mora da ostane još keep - place - 1 cifara, pa\n        // dalje od mesta place + k ne sme da se ide.\n        let mut at = start;\n        for i in start + 1..=place + k as usize {\n            // Samo strogo manja: od jednakih se uzima prva.\n            if digits[i] < digits[at] {\n                at = i;\n            }\n        }\n        // Nula na početku se ne upisuje, ali mesto je potrošeno.\n        if digits[at] != b'0' || !answer.is_empty() {\n            answer.push(char::from(digits[at]));\n        }\n        start = at + 1;\n    }\n    if answer.is_empty() {\n        answer.push('0');\n    }\n    answer\n}\n",
  "stack": "pub fn remove_kdigits(num: String, k: i32) -> String {\n    let mut digits = num.into_bytes();\n    let keep = digits.len() - k as usize; // toliko cifara ostaje\n    let mut left = k; // koliko još sme da se obriše\n\n    // Stek je početak istog niza, digits[..top]. Uvek je kraći od\n    // pročitanog dela, pa upis ne može da pokvari nepročitanu cifru.\n    let (mut top, mut read) = (0, 0);\n    while read < digits.len() && left > 0 {\n        let d = digits[read];\n        // Skida se samo strogo veća cifra, i samo dok ima brisanja.\n        while left > 0 && top > 0 && digits[top - 1] > d {\n            top -= 1;\n            left -= 1;\n        }\n        digits[top] = d;\n        top += 1;\n        read += 1;\n    }\n    // Sva brisanja su potrošena: nepročitano ide iza steka, kakvo jeste.\n    digits.copy_within(read.., top);\n    // Ako ih je preostalo, cifre na steku rastu, pa je višak na kraju.\n    digits.truncate(keep);\n\n    // Vodeće nule ne menjaju vrednost, a u odgovoru ne smeju da ostanu.\n    let zeros = digits.iter().take_while(|&&d| d == b'0').count();\n    digits.drain(..zeros);\n    if digits.is_empty() {\n        digits.push(b'0');\n    }\n    String::from_utf8(digits).expect(\"samo cifre\")\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 10,
    "one_by_one": 95.1,
    "smallest_in_window": 96.1,
    "stack": 93.6,
    "separate": 111.3
   },
   {
    "n": 100,
    "one_by_one": 854,
    "smallest_in_window": 684,
    "stack": 508.7,
    "separate": 565.3
   },
   {
    "n": 1000,
    "one_by_one": 28015.4,
    "smallest_in_window": 29673,
    "stack": 4621,
    "separate": 5031.6
   },
   {
    "n": 10000,
    "one_by_one": 2156389.7,
    "smallest_in_window": 2550805.8,
    "stack": 46353.3,
    "separate": 49872.2
   },
   {
    "n": 100000,
    "one_by_one": null,
    "smallest_in_window": null,
    "stack": 458774.6,
    "separate": 518301.5
   }
  ],
  "rising": [
   {
    "n": 10,
    "one_by_one": 79.6,
    "smallest_in_window": 92.2,
    "stack": 56.1,
    "separate": 75.9
   },
   {
    "n": 100,
    "one_by_one": 3274.1,
    "smallest_in_window": 4533.9,
    "stack": 240.8,
    "separate": 260.5
   },
   {
    "n": 1000,
    "one_by_one": 245090.3,
    "smallest_in_window": 402150.7,
    "stack": 1989.4,
    "separate": 2024.9
   },
   {
    "n": 10000,
    "one_by_one": 23713840.2,
    "smallest_in_window": 39922648.8,
    "stack": 20453.2,
    "separate": 19585.6
   },
   {
    "n": 100000,
    "one_by_one": null,
    "smallest_in_window": null,
    "stack": 196030.2,
    "separate": 234284.5
   }
  ],
  "falling": [
   {
    "n": 10,
    "one_by_one": 80.8,
    "smallest_in_window": 83.5,
    "stack": 77.6,
    "separate": 92.7
   },
   {
    "n": 100,
    "one_by_one": 648.5,
    "smallest_in_window": 343.5,
    "stack": 262.5,
    "separate": 285.5
   },
   {
    "n": 1000,
    "one_by_one": 34942.7,
    "smallest_in_window": 7004.2,
    "stack": 1711.8,
    "separate": 1786.5
   },
   {
    "n": 10000,
    "one_by_one": 2962157.6,
    "smallest_in_window": 509718.4,
    "stack": 15913.5,
    "separate": 15981.8
   },
   {
    "n": 100000,
    "one_by_one": null,
    "smallest_in_window": null,
    "stack": 157508.8,
    "separate": 178332.7
   }
  ],
  "single": [
   {
    "n": 10,
    "one_by_one": 47.8,
    "smallest_in_window": 77,
    "stack": 56.5,
    "separate": 72.3
   },
   {
    "n": 100,
    "one_by_one": 51.7,
    "smallest_in_window": 289.9,
    "stack": 62.1,
    "separate": 75.2
   },
   {
    "n": 1000,
    "one_by_one": 153.5,
    "smallest_in_window": 2308.4,
    "stack": 164.4,
    "separate": 185.3
   },
   {
    "n": 10000,
    "one_by_one": 958.6,
    "smallest_in_window": 22478.3,
    "stack": 970.4,
    "separate": 1080.4
   },
   {
    "n": 100000,
    "one_by_one": 9173.3,
    "smallest_in_window": 259919,
    "stack": 9166.9,
    "separate": 47913.2
   }
  ]
 },
 "concepts": [
  [
   "Teme",
   [
    [
     "Lexicographic order",
     "leksikografski-poredak.html"
    ],
    [
     "Stack",
     "stek.html"
    ],
    [
     "Strings",
     "tekst.html"
    ],
    [
     "Subsequence and subarray",
     "podniz.html"
    ]
   ]
  ],
  [
   "Tehnike",
   [
    [
     "Greedy",
     "pohlepni-izbor.html"
    ],
    [
     "In-place modification",
     "izmena-u-mestu.html"
    ],
    [
     "Monotonic stack",
     "monotoni-stek.html"
    ],
    [
     "Read and write pointers",
     "citanje-i-pisanje.html"
    ],
    [
     "Repeated passes",
     "ponavljanje-prolaza.html"
    ]
   ]
  ],
  [
   "Strukture podataka",
   [
    [
     "Stack",
     "stek.html"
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
     "char::from",
     "char-from.html"
    ],
    [
     "copy_within",
     "copy-within.html"
    ],
    [
     "position",
     "position.html"
    ],
    [
     "String::from_utf8",
     "from-utf8.html"
    ],
    [
     "take_while",
     "take-while.html"
    ],
    [
     "truncate",
     "truncate.html"
    ],
    [
     "Vec::drain",
     "drain.html"
    ],
    [
     "Vec::remove",
     "vec-remove.html"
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
