// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "brute_force": "/// Mesta `i` i `j` moraju da budu različita i kad su reči iste.\npub fn shortest_word_distance(words_dict: Vec<String>, word1: String, word2: String) -> i32 {\n    let mut best = usize::MAX;\n    for (i, first) in words_dict.iter().enumerate() {\n        if *first != word1 {\n            continue;\n        }\n        for (j, second) in words_dict.iter().enumerate() {\n            // bez i != j bi svaka reč bila na rastojanju 0 od sebe\n            if i != j && *second == word2 {\n                best = best.min(i.abs_diff(j));\n            }\n        }\n    }\n    best as i32\n}\n",
  "last_hit": "/// Najbliži par su uvek dva susedna pogotka, pa raniji nisu potrebni.\npub fn shortest_word_distance(words_dict: Vec<String>, word1: String, word2: String) -> i32 {\n    let same = word1 == word2;\n    let mut best = usize::MAX;\n    // mesto poslednjeg pogotka i da li je to bila prva reč\n    let mut last: Option<(usize, bool)> = None;\n    for (i, word) in words_dict.iter().enumerate() {\n        let is_first = *word == word1;\n        // kad su reči iste, drugo poređenje ne bi reklo ništa novo\n        if !is_first && (same || *word != word2) {\n            continue;\n        }\n        if let Some((place, was_first)) = last {\n            // par čine različite reči, ili dve pojave iste kad se to traži\n            if same || is_first != was_first {\n                best = best.min(i - place);\n            }\n        }\n        last = Some((i, is_first));\n    }\n    best as i32\n}\n",
  "two_cases": "/// Različite reči idu kao u zadatku 243, a iste gledaju prethodnu pojavu.\npub fn shortest_word_distance(words_dict: Vec<String>, word1: String, word2: String) -> i32 {\n    let mut best = usize::MAX;\n    if word1 == word2 {\n        // jedna reč: rastojanje do njene prethodne pojave\n        let mut previous = None;\n        for (i, word) in words_dict.iter().enumerate() {\n            if *word == word1 {\n                if let Some(p) = previous {\n                    best = best.min(i - p);\n                }\n                previous = Some(i);\n            }\n        }\n        return best as i32;\n    }\n    // dve reči: poslednje mesto svake\n    let (mut last1, mut last2) = (None, None);\n    for (i, word) in words_dict.iter().enumerate() {\n        if *word == word1 {\n            last1 = Some(i);\n        } else if *word == word2 {\n            last2 = Some(i);\n        } else {\n            continue;\n        }\n        if let (Some(a), Some(b)) = (last1, last2) {\n            best = best.min(a.abs_diff(b));\n        }\n    }\n    best as i32\n}\n"
 },
 "bench": {
  "different": [
   {
    "n": 10,
    "brute_force": 173.7,
    "two_cases": 133.9,
    "last_hit": 133,
    "hits_list": 177.3
   },
   {
    "n": 100,
    "brute_force": 2258.5,
    "two_cases": 879.6,
    "last_hit": 920.1,
    "hits_list": 1077.2
   },
   {
    "n": 1000,
    "brute_force": 88287.6,
    "two_cases": 8789.8,
    "last_hit": 9153.6,
    "hits_list": 9919.4
   },
   {
    "n": 10000,
    "brute_force": 13936633,
    "two_cases": 88957.7,
    "last_hit": 94890.4,
    "hits_list": 106658.7
   },
   {
    "n": 100000,
    "brute_force": null,
    "two_cases": 912920.2,
    "last_hit": 952833,
    "hits_list": 999152.8
   }
  ],
  "same": [
   {
    "n": 10,
    "brute_force": 281.5,
    "two_cases": 113,
    "last_hit": 106.2,
    "hits_list": 150.6
   },
   {
    "n": 100,
    "brute_force": 4099.6,
    "two_cases": 768.2,
    "last_hit": 734.9,
    "hits_list": 939.8
   },
   {
    "n": 1000,
    "brute_force": 180827,
    "two_cases": 7933.9,
    "last_hit": 7533.4,
    "hits_list": 9183.2
   },
   {
    "n": 10000,
    "brute_force": 35372825.3,
    "two_cases": 79557.6,
    "last_hit": 77303.5,
    "hits_list": 91112.2
   },
   {
    "n": 100000,
    "brute_force": null,
    "two_cases": 810869.5,
    "last_hit": 806190.5,
    "hits_list": 913444.2
   }
  ],
  "rare": [
   {
    "n": 10,
    "brute_force": 196.2,
    "two_cases": 100.3,
    "last_hit": 99.5,
    "hits_list": 150.7
   },
   {
    "n": 100,
    "brute_force": 1094.8,
    "two_cases": 637.6,
    "last_hit": 605.5,
    "hits_list": 678
   },
   {
    "n": 1000,
    "brute_force": 10016.6,
    "two_cases": 6063.2,
    "last_hit": 5809.7,
    "hits_list": 6785.3
   },
   {
    "n": 10000,
    "brute_force": 108828.3,
    "two_cases": 63340.1,
    "last_hit": 61454.5,
    "hits_list": 68267.9
   },
   {
    "n": 100000,
    "brute_force": 1099154.3,
    "two_cases": 649995,
    "last_hit": 611458.2,
    "hits_list": 697401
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
     "Brute force",
     "gruba-sila.html"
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
     "Vec",
     "vec.html"
    ]
   ]
  ],
  [
   "Iz Rusta",
   [
    [
     "abs_diff",
     "abs-diff.html"
    ],
    [
     "enumerate",
     "enumerate.html"
    ],
    [
     "if let",
     "if-let.html"
    ]
   ]
  ]
 ]
};
