// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "count_key": "use std::collections::HashMap;\n\npub fn group_anagrams(strs: Vec<String>) -> Vec<Vec<String>> {\n    // Ključ je niz stalne veličine, pa se za njega ne zauzima memorija.\n    // Reč ima najviše 100 slova, i svaki brojač staje u jedan bajt.\n    let mut groups: HashMap<[u8; 26], Vec<String>> = HashMap::new();\n\n    for word in strs {\n        // Ista slova, isti broj puta: to je tačno ono što čini anagram.\n        let mut count = [0_u8; 26];\n        for letter in word.bytes() {\n            count[usize::from(letter - b'a')] += 1;\n        }\n\n        // Novi ključ dobije prazan spisak, pa se reč dodaje u oba slučaja.\n        groups.entry(count).or_default().push(word);\n    }\n\n    // Ključevi su poslužili. Rezultat su samo spiskovi.\n    groups.into_values().collect()\n}\n",
  "pairwise": "pub fn group_anagrams(strs: Vec<String>) -> Vec<Vec<String>> {\n    /// Da li dve reči imaju ista slova, svako isti broj puta?\n    fn same_letters(a: &str, b: &str) -> bool {\n        if a.len() != b.len() {\n            return false;\n        }\n        // Prva reč dodaje, druga oduzima; na kraju sve mora biti nula.\n        let mut balance = [0_i32; 26];\n        for (x, y) in a.bytes().zip(b.bytes()) {\n            balance[usize::from(x - b'a')] += 1;\n            balance[usize::from(y - b'a')] -= 1;\n        }\n        balance.iter().all(|&left| left == 0)\n    }\n\n    let mut groups: Vec<Vec<String>> = Vec::new();\n    for word in strs {\n        // Dovoljno je pitati prvu reč: sve ostale imaju ista slova.\n        match groups.iter_mut().find(|g| same_letters(&g[0], &word)) {\n            Some(group) => group.push(word),\n            // Nijedna grupa nije njena, pa počinje nova.\n            None => groups.push(vec![word]),\n        }\n    }\n    groups\n}\n",
  "sort_list": "pub fn group_anagrams(strs: Vec<String>) -> Vec<Vec<String>> {\n    // Uz svaku reč stoji ključ: njena slova po abecedi.\n    let mut keyed: Vec<(Vec<u8>, String)> = strs\n        .into_iter()\n        .map(|word| {\n            let mut key = word.as_bytes().to_vec();\n            key.sort_unstable();\n            (key, word)\n        })\n        .collect();\n\n    // Isti ključevi dolaze jedan pored drugog.\n    keyed.sort_unstable();\n\n    let mut groups: Vec<Vec<String>> = Vec::new();\n    let mut current: Option<Vec<u8>> = None;\n    for (key, word) in keyed {\n        // Nov ključ znači da je prethodna grupa gotova.\n        if current.as_ref() != Some(&key) {\n            groups.push(Vec::new());\n            current = Some(key);\n        }\n        if let Some(group) = groups.last_mut() {\n            group.push(word);\n        }\n    }\n    groups\n}\n",
  "sorted_key": "use std::collections::HashMap;\n\npub fn group_anagrams(strs: Vec<String>) -> Vec<Vec<String>> {\n    let mut groups: HashMap<Vec<u8>, Vec<String>> = HashMap::new();\n\n    for word in strs {\n        // Anagrami se razlikuju samo po redosledu slova. Kad se slova\n        // poređaju po abecedi, ostane isti niz.\n        let mut key = word.as_bytes().to_vec();\n        key.sort_unstable();\n\n        // Novi ključ dobije prazan spisak, pa se reč dodaje u oba slučaja.\n        groups.entry(key).or_default().push(word);\n    }\n\n    // Ključevi su poslužili. Rezultat su samo spiskovi.\n    groups.into_values().collect()\n}\n"
 },
 "bench": {
  "short": [
   {
    "n": 10,
    "pairwise": 513.3,
    "sort_list": 1261.5,
    "sorted_key": 1208.5,
    "count_key": 874.9
   },
   {
    "n": 30,
    "pairwise": 2109.8,
    "sort_list": 5603.9,
    "sorted_key": 3926.2,
    "count_key": 2586.4
   },
   {
    "n": 100,
    "pairwise": 10644.6,
    "sort_list": 19975.3,
    "sorted_key": 13087.2,
    "count_key": 8602.7
   },
   {
    "n": 300,
    "pairwise": 59553.7,
    "sort_list": 62693.7,
    "sorted_key": 40801.2,
    "count_key": 25549.8
   },
   {
    "n": 1000,
    "pairwise": 490230.5,
    "sort_list": 222971.4,
    "sorted_key": 140796.6,
    "count_key": 88611.5
   },
   {
    "n": 3000,
    "pairwise": 4708061.3,
    "sort_list": 720457.7,
    "sorted_key": 475860.4,
    "count_key": 250511.8
   },
   {
    "n": 10000,
    "pairwise": 60743912,
    "sort_list": 2533823.5,
    "sorted_key": 1458354.5,
    "count_key": 1027454.8
   }
  ],
  "long": [
   {
    "n": 10,
    "pairwise": 1351.6,
    "sort_list": 9002.5,
    "sorted_key": 9228,
    "count_key": 1425.8
   },
   {
    "n": 30,
    "pairwise": 4343.6,
    "sort_list": 26318.7,
    "sorted_key": 27700.5,
    "count_key": 4557.6
   },
   {
    "n": 100,
    "pairwise": 18054.5,
    "sort_list": 88638.5,
    "sorted_key": 87903,
    "count_key": 13958.4
   },
   {
    "n": 300,
    "pairwise": 84273.6,
    "sort_list": 266658.5,
    "sorted_key": 267169.2,
    "count_key": 44582.2
   },
   {
    "n": 1000,
    "pairwise": 606912.2,
    "sort_list": 912498.3,
    "sorted_key": 916653.7,
    "count_key": 149287.2
   },
   {
    "n": 3000,
    "pairwise": 4952893,
    "sort_list": 2824822.7,
    "sorted_key": 2672845.7,
    "count_key": 430490.7
   },
   {
    "n": 10000,
    "pairwise": 55365312,
    "sort_list": 9526551,
    "sorted_key": 9043063.5,
    "count_key": 1558240.2
   }
  ],
  "distinct": [
   {
    "n": 10,
    "pairwise": 647.6,
    "sort_list": 1412.9,
    "sorted_key": 1791.8,
    "count_key": 1428.5
   },
   {
    "n": 30,
    "pairwise": 3307.7,
    "sort_list": 5901.8,
    "sorted_key": 7084.8,
    "count_key": 5775.7
   },
   {
    "n": 100,
    "pairwise": 24730.2,
    "sort_list": 19741.5,
    "sorted_key": 20303.5,
    "count_key": 13541.4
   },
   {
    "n": 300,
    "pairwise": 183225.2,
    "sort_list": 61960.4,
    "sorted_key": 66676.6,
    "count_key": 54499.7
   },
   {
    "n": 1000,
    "pairwise": 2126804.6,
    "sort_list": 214702.6,
    "sorted_key": 258690,
    "count_key": 202439
   },
   {
    "n": 3000,
    "pairwise": 20385399.9,
    "sort_list": 708295.9,
    "sorted_key": 734974,
    "count_key": 403109.3
   },
   {
    "n": 10000,
    "pairwise": 244424853,
    "sort_list": 2663896.5,
    "sorted_key": 2579008,
    "count_key": 1725397.5
   }
  ],
  "one_group": [
   {
    "n": 10,
    "pairwise": 436.8,
    "sort_list": 1343,
    "sorted_key": 1247.3,
    "count_key": 737.9
   },
   {
    "n": 30,
    "pairwise": 979.5,
    "sort_list": 5846.5,
    "sorted_key": 3751.5,
    "count_key": 1822.3
   },
   {
    "n": 100,
    "pairwise": 2750.7,
    "sort_list": 19928.4,
    "sorted_key": 11543.3,
    "count_key": 5461.5
   },
   {
    "n": 300,
    "pairwise": 10145.7,
    "sort_list": 63112.7,
    "sorted_key": 36344.6,
    "count_key": 18385.9
   },
   {
    "n": 1000,
    "pairwise": 28930.8,
    "sort_list": 218194.5,
    "sorted_key": 115192.4,
    "count_key": 55141.4
   },
   {
    "n": 3000,
    "pairwise": 89986.8,
    "sort_list": 695625.1,
    "sorted_key": 339551.8,
    "count_key": 169718.5
   },
   {
    "n": 10000,
    "pairwise": 296731.3,
    "sort_list": 2557498.5,
    "sorted_key": 1140470,
    "count_key": 556887.2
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
     "Canonical form",
     "kanonski-oblik.html"
    ],
    [
     "Counting",
     "prebrojavanje.html"
    ],
    [
     "Grouping consecutive runs",
     "grupisanje-uzastopnih.html"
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
     "HashMap",
     "hashmap.html"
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
     "any and all",
     "any-i-all.html"
    ],
    [
     "as_bytes",
     "as-bytes.html"
    ],
    [
     "as_mut and as_ref",
     "as-mut-i-as-ref.html"
    ],
    [
     "entry",
     "entry.html"
    ],
    [
     "into_values",
     "into-values.html"
    ],
    [
     "match",
     "match.html"
    ],
    [
     "or_default",
     "or-default.html"
    ],
    [
     "zip",
     "zip.html"
    ]
   ]
  ]
 ]
};
