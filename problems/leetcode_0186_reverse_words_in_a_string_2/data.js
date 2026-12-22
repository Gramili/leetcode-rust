// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "second_array": "/// Vreme O(n), dodatna memorija O(n).\npub fn reverse_words(s: &mut Vec<char>) {\n    // dužina rezultata je poznata, pa se memorija zauzme jednom\n    let mut result = Vec::with_capacity(s.len());\n    for word in s.rsplit(|&c| c == ' ') {\n        // razmak ide između reči, dakle ispred svake osim prve\n        if !result.is_empty() {\n            result.push(' ');\n        }\n        result.extend_from_slice(word);\n    }\n    // ulaz dobija sadržaj iz drugog niza\n    s.copy_from_slice(&result);\n}\n",
  "two_reversals": "/// Vreme O(n), dodatna memorija O(1).\npub fn reverse_words(s: &mut Vec<char>) {\n    // svaka reč dođe tačno na svoja mesta, ali je napisana naopako\n    s.reverse();\n    // delovi između razmaka su reči; i poslednja, iza koje razmaka nema\n    for word in s.split_mut(|&c| c == ' ') {\n        word.reverse();\n    }\n}\n",
  "word_to_front": "/// Vreme O(n · w) za w reči, dodatna memorija O(1).\npub fn reverse_words(s: &mut Vec<char>) {\n    // s[..done] su složene reči; prva reč je složena sama po sebi\n    let mut done = s.iter().position(|&c| c == ' ').unwrap_or(s.len());\n    while done < s.len() {\n        // na mestu done je razmak, a iza njega sledeća reč\n        let word = &s[done + 1..];\n        let len = word.iter().position(|&c| c == ' ').unwrap_or(word.len());\n        let end = done + 1 + len;\n        // „složeno_reč“ → „rečsloženo_“: reč na početak\n        s[..end].rotate_right(len);\n        // „rečsloženo_“ → „reč_složeno“: razmak odmah iza nje\n        s[len..end].rotate_right(1);\n        done = end;\n    }\n}\n"
 },
 "bench": {
  "words": [
   {
    "n": 10,
    "second_array": 65.1,
    "word_to_front": 52.5,
    "two_reversals": 35.8
   },
   {
    "n": 30,
    "second_array": 133.6,
    "word_to_front": 189.9,
    "two_reversals": 98.2
   },
   {
    "n": 100,
    "second_array": 347.7,
    "word_to_front": 747.5,
    "two_reversals": 272.8
   },
   {
    "n": 300,
    "second_array": 912.7,
    "word_to_front": 3451.9,
    "two_reversals": 799.4
   },
   {
    "n": 1000,
    "second_array": 3060.4,
    "word_to_front": 23829.5,
    "two_reversals": 2705.1
   },
   {
    "n": 3000,
    "second_array": 8792.9,
    "word_to_front": 176596.7,
    "two_reversals": 7787.5
   },
   {
    "n": 10000,
    "second_array": 40106.5,
    "word_to_front": 1941056.2,
    "two_reversals": 26021.7
   },
   {
    "n": 30000,
    "second_array": 131568,
    "word_to_front": null,
    "two_reversals": 80911.2
   },
   {
    "n": 100000,
    "second_array": 446194.2,
    "word_to_front": null,
    "two_reversals": 265113.2
   }
  ],
  "letters": [
   {
    "n": 10,
    "second_array": 70.3,
    "word_to_front": 108.6,
    "two_reversals": 26.3
   },
   {
    "n": 30,
    "second_array": 135.5,
    "word_to_front": 398.8,
    "two_reversals": 64.9
   },
   {
    "n": 100,
    "second_array": 371,
    "word_to_front": 1697.6,
    "two_reversals": 149.2
   },
   {
    "n": 300,
    "second_array": 1038,
    "word_to_front": 8463.4,
    "two_reversals": 406
   },
   {
    "n": 1000,
    "second_array": 3798.4,
    "word_to_front": 74402.9,
    "two_reversals": 1305.8
   },
   {
    "n": 3000,
    "second_array": 10202.5,
    "word_to_front": 573403.8,
    "two_reversals": 3893.6
   },
   {
    "n": 10000,
    "second_array": 34207.2,
    "word_to_front": 6495428.2,
    "two_reversals": 12774.8
   },
   {
    "n": 30000,
    "second_array": 144232.7,
    "word_to_front": null,
    "two_reversals": 39674
   },
   {
    "n": 100000,
    "second_array": 497210.7,
    "word_to_front": null,
    "two_reversals": 131537.5
   }
  ],
  "long": [
   {
    "n": 10,
    "second_array": 49.4,
    "word_to_front": 13.4,
    "two_reversals": 26.8
   },
   {
    "n": 30,
    "second_array": 72.8,
    "word_to_front": 26.3,
    "two_reversals": 53.8
   },
   {
    "n": 100,
    "second_array": 164.1,
    "word_to_front": 81.4,
    "two_reversals": 114.5
   },
   {
    "n": 300,
    "second_array": 447.9,
    "word_to_front": 403.7,
    "two_reversals": 343.5
   },
   {
    "n": 1000,
    "second_array": 1315,
    "word_to_front": 2429.6,
    "two_reversals": 1079.4
   },
   {
    "n": 3000,
    "second_array": 3850.5,
    "word_to_front": 13837.3,
    "two_reversals": 3227.1
   },
   {
    "n": 10000,
    "second_array": 13608.2,
    "word_to_front": 114815.4,
    "two_reversals": 10755.4
   },
   {
    "n": 30000,
    "second_array": 81707.6,
    "word_to_front": null,
    "two_reversals": 33228.8
   },
   {
    "n": 100000,
    "second_array": 273611.6,
    "word_to_front": null,
    "two_reversals": 110836.2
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
     "Strings",
     "tekst.html"
    ]
   ]
  ],
  [
   "Tehnike",
   [
    [
     "Auxiliary array",
     "pomocni-niz.html"
    ],
    [
     "Brute force",
     "gruba-sila.html"
    ],
    [
     "In-place modification",
     "izmena-u-mestu.html"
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
     "copy_from_slice",
     "copy-from-slice.html"
    ],
    [
     "position",
     "position.html"
    ],
    [
     "rotate_left and rotate_right",
     "rotate-left-i-rotate-right.html"
    ],
    [
     "Slice",
     "isecak.html"
    ],
    [
     "split",
     "split.html"
    ],
    [
     "swap and reverse",
     "swap-i-reverse.html"
    ],
    [
     "with_capacity",
     "with-capacity.html"
    ]
   ]
  ]
 ]
};
