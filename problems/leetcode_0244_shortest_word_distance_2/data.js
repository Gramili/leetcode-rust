// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "binary_search": "use std::collections::HashMap;\n\npub struct WordDistance {\n    places: HashMap<String, Vec<i32>>,\n}\n\nimpl WordDistance {\n    pub fn new(words_dict: Vec<String>) -> Self {\n        let mut places: HashMap<String, Vec<i32>> = HashMap::new();\n        for (i, word) in words_dict.into_iter().enumerate() {\n            // čita se redom, pa je svaki spisak mesta odmah uređen\n            places.entry(word).or_default().push(i as i32);\n        }\n        WordDistance { places }\n    }\n\n    pub fn shortest(&self, word1: String, word2: String) -> i32 {\n        let (a, b) = (&self.places[&word1], &self.places[&word2]);\n        // polovi se duži: tamo je ušteda\n        let (short, long) = if a.len() <= b.len() { (a, b) } else { (b, a) };\n        let mut best = i32::MAX;\n        for &place in short {\n            // koliko mesta češće reči je levo od ovog\n            let at = long.partition_point(|&p| p < place);\n            // najbliže je ili poslednje levo, ili prvo desno\n            if at > 0 {\n                best = best.min(place - long[at - 1]);\n            }\n            if at < long.len() {\n                best = best.min(long[at] - place);\n            }\n        }\n        best\n    }\n}\n",
  "galloping": "use std::collections::HashMap;\n\npub struct WordDistance {\n    places: HashMap<String, Vec<i32>>,\n}\n\nimpl WordDistance {\n    pub fn new(words_dict: Vec<String>) -> Self {\n        let mut places: HashMap<String, Vec<i32>> = HashMap::new();\n        for (i, word) in words_dict.into_iter().enumerate() {\n            // čita se redom, pa je svaki spisak mesta odmah uređen\n            places.entry(word).or_default().push(i as i32);\n        }\n        WordDistance { places }\n    }\n\n    pub fn shortest(&self, word1: String, word2: String) -> i32 {\n        let (a, b) = (&self.places[&word1], &self.places[&word2]);\n        let (short, long) = if a.len() <= b.len() { (a, b) } else { (b, a) };\n        let mut best = i32::MAX;\n        // sve pre `at` je levo od trenutnog mesta; nikad se ne vraća\n        let mut at = 0;\n        for &place in short {\n            // skokovi: rest[0], rest[1], rest[3], rest[7]...\n            let rest = &long[at..];\n            let mut jump = 1;\n            while jump <= rest.len() && rest[jump - 1] < place {\n                jump *= 2;\n            }\n            // granica je između poslednja dva skoka, i tu se polovi\n            let (low, high) = (jump / 2, (jump - 1).min(rest.len()));\n            at += low + rest[low..high].partition_point(|&p| p < place);\n\n            if at > 0 {\n                best = best.min(place - long[at - 1]);\n            }\n            if at == long.len() {\n                // desno nema više ničega, a dalja mesta su samo dalje\n                break;\n            }\n            best = best.min(long[at] - place);\n        }\n        best\n    }\n}\n",
  "scan": "pub struct WordDistance {\n    words: Vec<String>,\n}\n\nimpl WordDistance {\n    pub fn new(words_dict: Vec<String>) -> Self {\n        // nikakva priprema: sav posao ostaje za upite\n        WordDistance { words: words_dict }\n    }\n\n    pub fn shortest(&self, word1: String, word2: String) -> i32 {\n        // isto kao u zadatku 243: poslednje mesto svake reči\n        let (mut last1, mut last2) = (None, None);\n        let mut best = usize::MAX;\n        for (i, word) in self.words.iter().enumerate() {\n            if *word == word1 {\n                last1 = Some(i);\n            } else if *word == word2 {\n                last2 = Some(i);\n            } else {\n                continue;\n            }\n            if let (Some(a), Some(b)) = (last1, last2) {\n                best = best.min(a.abs_diff(b));\n            }\n        }\n        best as i32\n    }\n}\n",
  "two_pointers": "use std::collections::HashMap;\n\npub struct WordDistance {\n    places: HashMap<String, Vec<i32>>,\n}\n\nimpl WordDistance {\n    pub fn new(words_dict: Vec<String>) -> Self {\n        let mut places: HashMap<String, Vec<i32>> = HashMap::new();\n        for (i, word) in words_dict.into_iter().enumerate() {\n            // čita se redom, pa je svaki spisak mesta odmah uređen\n            places.entry(word).or_default().push(i as i32);\n        }\n        WordDistance { places }\n    }\n\n    pub fn shortest(&self, word1: String, word2: String) -> i32 {\n        let (a, b) = (&self.places[&word1], &self.places[&word2]);\n        let (mut i, mut j) = (0, 0);\n        let mut best = i32::MAX;\n        while i < a.len() && j < b.len() {\n            best = best.min((a[i] - b[j]).abs());\n            // manje mesto je sa ovim već dalo svoje najbolje rastojanje\n            if a[i] < b[j] {\n                i += 1;\n            } else {\n                j += 1;\n            }\n        }\n        best\n    }\n}\n"
 },
 "bench": {
  "balanced": [
   {
    "n": 10,
    "scan": 93.1,
    "two_pointers": 124.3,
    "binary_search": 126.9,
    "galloping": 120.4,
    "by_ratio": 120
   },
   {
    "n": 100,
    "scan": 851.5,
    "two_pointers": 335.1,
    "binary_search": 472.9,
    "galloping": 446.5,
    "by_ratio": 364.5
   },
   {
    "n": 1000,
    "scan": 8346.2,
    "two_pointers": 2133.7,
    "binary_search": 5309.9,
    "galloping": 3420,
    "by_ratio": 2401.3
   },
   {
    "n": 3000,
    "scan": 25035.9,
    "two_pointers": 6123.1,
    "binary_search": 18493.5,
    "galloping": 9970,
    "by_ratio": 6804.8
   },
   {
    "n": 10000,
    "scan": 82446.9,
    "two_pointers": 20068.6,
    "binary_search": 70031.4,
    "galloping": 32478.3,
    "by_ratio": 22389.6
   },
   {
    "n": 30000,
    "scan": 248923.9,
    "two_pointers": 60255.3,
    "binary_search": 244349.6,
    "galloping": 98054.6,
    "by_ratio": 68196.6
   }
  ],
  "skewed": [
   {
    "n": 10,
    "scan": 90.8,
    "two_pointers": 121.8,
    "binary_search": 122,
    "galloping": 124.1,
    "by_ratio": 120.2
   },
   {
    "n": 100,
    "scan": 764.7,
    "two_pointers": 260.1,
    "binary_search": 162,
    "galloping": 168.2,
    "by_ratio": 173.1
   },
   {
    "n": 1000,
    "scan": 6968.9,
    "two_pointers": 1382.4,
    "binary_search": 202.8,
    "galloping": 225.4,
    "by_ratio": 226
   },
   {
    "n": 3000,
    "scan": 20756.3,
    "two_pointers": 3941.4,
    "binary_search": 239.6,
    "galloping": 268.8,
    "by_ratio": 268.2
   },
   {
    "n": 10000,
    "scan": 68423.6,
    "two_pointers": 12565.3,
    "binary_search": 350,
    "galloping": 380.2,
    "by_ratio": 379
   },
   {
    "n": 30000,
    "scan": 206384,
    "two_pointers": 37901.8,
    "binary_search": 441.2,
    "galloping": 496,
    "by_ratio": 482.8
   }
  ],
  "rare": [
   {
    "n": 10,
    "scan": 82.6,
    "two_pointers": 117.1,
    "binary_search": 120.9,
    "galloping": 118.2,
    "by_ratio": 117
   },
   {
    "n": 100,
    "scan": 445.4,
    "two_pointers": 125.3,
    "binary_search": 133.1,
    "galloping": 129.3,
    "by_ratio": 132.1
   },
   {
    "n": 1000,
    "scan": 3718.9,
    "two_pointers": 134,
    "binary_search": 141.3,
    "galloping": 136.4,
    "by_ratio": 136.9
   },
   {
    "n": 3000,
    "scan": 10894.5,
    "two_pointers": 152.8,
    "binary_search": 159.1,
    "galloping": 156.6,
    "by_ratio": 153.8
   },
   {
    "n": 10000,
    "scan": 35137.7,
    "two_pointers": 266,
    "binary_search": 272.5,
    "galloping": 269.5,
    "by_ratio": 263.3
   },
   {
    "n": 30000,
    "scan": 108153.9,
    "two_pointers": 356.3,
    "binary_search": 356.7,
    "galloping": 355.3,
    "by_ratio": 352.6
   }
  ],
  "build": [
   {
    "n": 10,
    "scan": 130.2,
    "two_pointers": 677.4,
    "binary_search": 683,
    "galloping": 677.8,
    "by_ratio": 648.4
   },
   {
    "n": 100,
    "scan": 1076.5,
    "two_pointers": 9091.1,
    "binary_search": 9052.7,
    "galloping": 9329.3,
    "by_ratio": 9386.2
   },
   {
    "n": 1000,
    "scan": 16690.1,
    "two_pointers": 90215.4,
    "binary_search": 90566.9,
    "galloping": 91553.9,
    "by_ratio": 96126
   },
   {
    "n": 3000,
    "scan": 51142.2,
    "two_pointers": 284041,
    "binary_search": 282581.5,
    "galloping": 281823.7,
    "by_ratio": 269982.7
   },
   {
    "n": 10000,
    "scan": 174978.7,
    "two_pointers": 1030539,
    "binary_search": 1054784.5,
    "galloping": 1030283,
    "by_ratio": 988066
   },
   {
    "n": 30000,
    "scan": 519558.8,
    "two_pointers": 3206570.2,
    "binary_search": 3229843.8,
    "galloping": 3199621.2,
    "by_ratio": 3071853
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
     "Binary search",
     "binarna-pretraga.html"
    ],
    [
     "Brute force",
     "gruba-sila.html"
    ],
    [
     "Exponential search",
     "eksponencijalna-pretraga.html"
    ],
    [
     "Inverted index",
     "invertovani-indeks.html"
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
     "HashMap",
     "hashmap.html"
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
     "impl and methods",
     "impl-i-metode.html"
    ],
    [
     "or_default",
     "or-default.html"
    ],
    [
     "partition_point",
     "partition-point.html"
    ]
   ]
  ]
 ]
};
