// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "binary_search": "pub fn longest_common_prefix(strs: Vec<String>) -> String {\n    let first = strs[0].as_bytes();\n\n    // Prvih low slova je sigurno zajedničko, a više od high sigurno nije.\n    let mut low = 0;\n    let mut high = first.len();\n\n    while low < high {\n        // Zaokruženo naviše: inače bi za high = low + 1 sredina bila low,\n        // i petlja se nikad ne bi završila.\n        let middle = (low + high).div_ceil(2);\n\n        // Da li sve reči počinju sa prvih middle slova prve reči?\n        let shared = strs[1..]\n            .iter()\n            .all(|word| word.as_bytes().starts_with(&first[..middle]));\n\n        if shared {\n            low = middle; // može toliko, a možda i više\n        } else {\n            high = middle - 1; // ne može ni toliko ni više\n        }\n    }\n\n    strs[0][..low].to_string()\n}\n",
  "column_scan": "pub fn longest_common_prefix(strs: Vec<String>) -> String {\n    let first = strs[0].as_bytes();\n\n    // Slova prve reči su merilo: prefiks ne može da bude duži od nje.\n    for (i, letter) in first.iter().enumerate() {\n        // get vraća None kad je reč prekratka, a to nije jednako slovu.\n        // Zato kraj reči i različito slovo čine jedan isti slučaj.\n        let differs = strs[1..]\n            .iter()\n            .any(|word| word.as_bytes().get(i) != Some(letter));\n\n        if differs {\n            // Prvih i kolona je provereno, a kolona i ne valja.\n            return strs[0][..i].to_string();\n        }\n    }\n\n    // Nijedna kolona nije odbijena: cela prva reč je prefiks.\n    strs[0].clone()\n}\n",
  "min_max": "pub fn longest_common_prefix(strs: Vec<String>) -> String {\n    // Reči se porede po abecedi. Zadatak garantuje bar jednu reč, pa min\n    // i max sigurno postoje.\n    let low = strs.iter().min().expect(\"bar jedna reč\");\n    let high = strs.iter().max().expect(\"bar jedna reč\");\n\n    // Sve reči su po abecedi između ove dve. Ono što je njima zajedničko\n    // na početku zajedničko je i svima između.\n    let common = low\n        .bytes()\n        .zip(high.bytes())\n        .take_while(|(a, b)| a == b)\n        .count();\n\n    low[..common].to_string()\n}\n",
  "shrink_prefix": "pub fn longest_common_prefix(strs: Vec<String>) -> String {\n    // Pogled na prvu reč. Skraćuje se, ali se slova nikad ne kopiraju.\n    let mut prefix = strs[0].as_str();\n\n    for word in &strs[1..] {\n        // Koliko se parova slova poklapa od početka, do prve razlike.\n        // zip staje i kad se kraća reč potroši.\n        let common = prefix\n            .bytes()\n            .zip(word.bytes())\n            .take_while(|(a, b)| a == b)\n            .count();\n\n        // Prefiks može samo da se skrati, nikad da poraste.\n        prefix = &prefix[..common];\n\n        // Od praznog prefiksa nema kraćeg, pa ostale reči nisu važne.\n        if prefix.is_empty() {\n            break;\n        }\n    }\n\n    prefix.to_string()\n}\n",
  "trie": "pub fn longest_common_prefix(strs: Vec<String>) -> String {\n    /// Čvor stabla. Put od korena do njega je jedan početak reči.\n    #[derive(Default)]\n    struct Node {\n        /// Za svako slovo a do z: mesto deteta u nizu nodes. Nula znači da\n        /// deteta nema, jer je na mestu 0 koren, a on nije ničije dete.\n        children: [usize; 26],\n        /// Koliko reči prolazi kroz ovaj čvor ili se u njemu završava.\n        passed: usize,\n    }\n\n    // Svi čvorovi su u jednom nizu, pa su veze obični indeksi.\n    let mut nodes = vec![Node::default()];\n\n    for word in &strs {\n        let mut at = 0;\n        for letter in word.bytes() {\n            let slot = usize::from(letter - b'a');\n            if nodes[at].children[slot] == 0 {\n                // Ovakav početak se još nije pojavio: dodaj nov čvor.\n                let new = nodes.len();\n                nodes.push(Node::default());\n                nodes[at].children[slot] = new;\n            }\n            at = nodes[at].children[slot];\n            nodes[at].passed += 1;\n        }\n    }\n\n    // Idi putem prve reči dok god kroz čvor prolaze sve reči.\n    let mut at = 0;\n    let mut length = 0;\n    for letter in strs[0].bytes() {\n        at = nodes[at].children[usize::from(letter - b'a')];\n        if nodes[at].passed < strs.len() {\n            break;\n        }\n        length += 1;\n    }\n\n    strs[0][..length].to_string()\n}\n"
 },
 "bench": {
  "same": [
   {
    "n": 2,
    "shrink_prefix": 210.3,
    "column_scan": 424.4,
    "binary_search": 159.9,
    "trie": 4590,
    "min_max": 238.3
   },
   {
    "n": 10,
    "shrink_prefix": 1533.2,
    "column_scan": 2202.6,
    "binary_search": 934.1,
    "trie": 11844.5,
    "min_max": 613.2
   },
   {
    "n": 30,
    "shrink_prefix": 4813.4,
    "column_scan": 6417.4,
    "binary_search": 2958.8,
    "trie": 29293.1,
    "min_max": 1517.5
   },
   {
    "n": 100,
    "shrink_prefix": 16489.2,
    "column_scan": 22758.1,
    "binary_search": 9652.1,
    "trie": 82853.1,
    "min_max": 4638.1
   },
   {
    "n": 200,
    "shrink_prefix": 32861.2,
    "column_scan": 44089.4,
    "binary_search": 19794.6,
    "trie": 161957.5,
    "min_max": 9124
   },
   {
    "n": 1000,
    "shrink_prefix": 165136.6,
    "column_scan": 309678.7,
    "binary_search": 103197.6,
    "trie": 789857.6,
    "min_max": 45712.9
   }
  ],
  "late": [
   {
    "n": 2,
    "shrink_prefix": 62.6,
    "column_scan": 63.7,
    "binary_search": 95,
    "trie": 11435.7,
    "min_max": 73.2
   },
   {
    "n": 10,
    "shrink_prefix": 1390.3,
    "column_scan": 256.4,
    "binary_search": 565.1,
    "trie": 17440.4,
    "min_max": 458
   },
   {
    "n": 30,
    "shrink_prefix": 4754.4,
    "column_scan": 766.2,
    "binary_search": 1649.1,
    "trie": 35290.7,
    "min_max": 1373.9
   },
   {
    "n": 100,
    "shrink_prefix": 16044.8,
    "column_scan": 2372,
    "binary_search": 5066.3,
    "trie": 96003.5,
    "min_max": 4472.6
   },
   {
    "n": 200,
    "shrink_prefix": 32933.6,
    "column_scan": 4904.8,
    "binary_search": 10207.9,
    "trie": 184630.4,
    "min_max": 9122.3
   },
   {
    "n": 1000,
    "shrink_prefix": 170567.4,
    "column_scan": 28954.8,
    "binary_search": 58461.1,
    "trie": 1212508,
    "min_max": 48939.7
   }
  ],
  "random": [
   {
    "n": 2,
    "shrink_prefix": 117.3,
    "column_scan": 122.4,
    "binary_search": 164,
    "trie": 11473.1,
    "min_max": 128.7
   },
   {
    "n": 10,
    "shrink_prefix": 357.5,
    "column_scan": 345.4,
    "binary_search": 395,
    "trie": 62676.8,
    "min_max": 399.4
   },
   {
    "n": 30,
    "shrink_prefix": 885.3,
    "column_scan": 857.3,
    "binary_search": 898.3,
    "trie": 134238.4,
    "min_max": 1034.4
   },
   {
    "n": 100,
    "shrink_prefix": 2779.6,
    "column_scan": 2610.4,
    "binary_search": 2656,
    "trie": 417920.4,
    "min_max": 3193.1
   },
   {
    "n": 200,
    "shrink_prefix": 5410.6,
    "column_scan": 5242.7,
    "binary_search": 5248.9,
    "trie": 929461.9,
    "min_max": 6144.5
   },
   {
    "n": 1000,
    "shrink_prefix": 27654.8,
    "column_scan": 28257.2,
    "binary_search": 25831.9,
    "trie": 15730407.5,
    "min_max": 31269.9
   }
  ]
 },
 "concepts": [
  [
   "Teme",
   [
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
     "Trie",
     "trie.html"
    ]
   ]
  ],
  [
   "Iz Rusta",
   [
    [
     "any and all",
     "any-i-all.html"
    ],
    [
     "as_bytes",
     "as-bytes.html"
    ],
    [
     "enumerate",
     "enumerate.html"
    ],
    [
     "take_while",
     "take-while.html"
    ],
    [
     "zip",
     "zip.html"
    ]
   ]
  ]
 ]
};
