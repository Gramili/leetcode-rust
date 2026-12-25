// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "folding": "pub fn is_valid_serialization(preorder: String) -> bool {\n    // Taraba na steku znači: ovde je jedno celo podstablo, prazno ili ne.\n    let mut stack: Vec<&str> = Vec::new();\n    for part in preorder.split(',') {\n        // Celo stablo je već sažeto, a zapis se nastavlja.\n        if stack == [\"#\"] {\n            return false;\n        }\n        // Na vrhu je gotovo levo podstablo, a stiglo je gotovo desno.\n        while part == \"#\" && stack.last() == Some(&\"#\") {\n            // Skida se levo, pa broj ispod njega. Sve troje je sada jedno\n            // gotovo podstablo, a to je opet taraba u promenljivoj part.\n            stack.pop();\n            stack.pop();\n        }\n        stack.push(part);\n    }\n    // Ispravan zapis se ceo sažme u jednu tarabu.\n    stack == [\"#\"]\n}\n",
  "free_spots": "pub fn is_valid_serialization(preorder: String) -> bool {\n    // Pre prvog dela postoji jedno mesto, ono za koren.\n    let mut free = 1;\n    // Dovoljan je prvi znak svakog dela, pa se tekst ne seče.\n    let mut starts = true;\n    for &byte in preorder.as_bytes() {\n        if starts {\n            // Stablo je već celo, a ovaj deo nema gde da stane.\n            if free == 0 {\n                return false;\n            }\n            if byte == b'#' {\n                // Prazno zauzme mesto i ne donosi nova.\n                free -= 1;\n            } else {\n                // Čvor zauzme jedno, a donese dva za svoju decu.\n                free += 1;\n            }\n        }\n        // Nov deo počinje samo odmah iza zareza.\n        starts = byte == b',';\n    }\n    // Nijedno obećano mesto nije ostalo nepopunjeno.\n    free == 0\n}\n",
  "recursion": "pub fn is_valid_serialization(preorder: String) -> bool {\n    /// Potroši tačno jedno podstablo; false ako se delovi pre toga istroše.\n    fn subtree<'a>(parts: &mut impl Iterator<Item = &'a str>) -> bool {\n        match parts.next() {\n            // Podstablo je obećano, a u zapisu više nema ničega.\n            None => false,\n            // Prazno mesto je ceo zapis praznog podstabla.\n            Some(\"#\") => true,\n            // Iza broja slede dva podstabla, levo pa desno. Kad levo ne\n            // uspe, delova više nema, pa desno ne mora ni da se proba.\n            Some(_) => subtree(parts) && subtree(parts),\n        }\n    }\n\n    // Svi pozivi troše isti iterator, svaki od mesta gde je prethodni stao.\n    let mut parts = preorder.split(',');\n    // Jedno celo stablo, i posle njega ništa.\n    subtree(&mut parts) && parts.next().is_none()\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 10,
    "recursion": 392.3,
    "folding": 653.8,
    "free_spots": 141.7,
    "split": 242.3
   },
   {
    "n": 100,
    "recursion": 3881,
    "folding": 5179,
    "free_spots": 1333,
    "split": 2294.8
   },
   {
    "n": 1000,
    "recursion": 38416.3,
    "folding": 47815.4,
    "free_spots": 13429.8,
    "split": 22856
   },
   {
    "n": 2000,
    "recursion": 76777.8,
    "folding": 95461.5,
    "free_spots": 25387.2,
    "split": 45411.7
   }
  ],
  "chain": [
   {
    "n": 10,
    "recursion": 327.5,
    "folding": 556.6,
    "free_spots": 81.2,
    "split": 181.5
   },
   {
    "n": 100,
    "recursion": 3810.8,
    "folding": 4238.2,
    "free_spots": 666.5,
    "split": 1774.9
   },
   {
    "n": 1000,
    "recursion": 38410.8,
    "folding": 37195.9,
    "free_spots": 6348.6,
    "split": 17317.7
   },
   {
    "n": 2000,
    "recursion": 77444.7,
    "folding": 73965.1,
    "free_spots": 12585.3,
    "split": 34921
   }
  ],
  "short": [
   {
    "n": 10,
    "recursion": 80.2,
    "folding": 115.9,
    "free_spots": 25,
    "split": 51.1
   },
   {
    "n": 100,
    "recursion": 461.6,
    "folding": 743.7,
    "free_spots": 180.1,
    "split": 293.4
   },
   {
    "n": 1000,
    "recursion": 4403.4,
    "folding": 5711.7,
    "free_spots": 1725.2,
    "split": 2757.2
   },
   {
    "n": 2000,
    "recursion": 8443.3,
    "folding": 10524.7,
    "free_spots": 3055.6,
    "split": 5179.1
   }
  ]
 },
 "concepts": [
  [
   "Teme",
   [
    [
     "Binary tree",
     "binarno-stablo.html"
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
     "Bottom-up tree recursion",
     "od-dece-ka-roditelju.html"
    ],
    [
     "Counting",
     "prebrojavanje.html"
    ],
    [
     "Recursion",
     "rekurzija.html"
    ],
    [
     "Recursive descent parsing",
     "rastavljanje-po-gramatici.html"
    ],
    [
     "Serialization",
     "serijalizacija.html"
    ]
   ]
  ],
  [
   "Strukture podataka",
   [
    [
     "Binary tree",
     "binarno-stablo.html"
    ],
    [
     "Stack",
     "stek.html"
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
     "impl Iterator",
     "impl-iterator.html"
    ],
    [
     "Lifetimes",
     "zivotni-vek.html"
    ],
    [
     "match",
     "match.html"
    ],
    [
     "push and pop",
     "push-i-pop.html"
    ],
    [
     "split",
     "split.html"
    ]
   ]
  ]
 ]
};
