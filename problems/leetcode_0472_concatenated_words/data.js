// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "set_dp": "use std::collections::HashSet;\n\npub fn find_all_concatenated_words_in_a_dict(words: Vec<String>) -> Vec<String> {\n    /// Da li je reč sastavljena od bar dve reči iz skupa?\n    fn joined(word: &str, set: &HashSet<&str>) -> bool {\n        let n = word.len();\n        // ok[k]: prvih k slova se rastavlja na reči.\n        let mut ok = vec![false; n + 1];\n        ok[0] = true;\n        for end in 1..=n {\n            ok[end] = (0..end).any(|from| {\n                // Cela reč je i sama u skupu, ali ona se ne računa.\n                let whole = end - from == n;\n                ok[from] && !whole && set.contains(&word[from..end])\n            });\n        }\n        // Prazna reč bi inače prošla, jer je ok[0] istina.\n        n > 0 && ok[n]\n    }\n\n    let set: HashSet<&str> = words.iter().map(String::as_str).collect();\n    let found = words.iter().filter(|word| joined(word, &set));\n    found.cloned().collect()\n}\n",
  "sorted_memo": "use std::collections::HashSet;\n\npub fn find_all_concatenated_words_in_a_dict(mut words: Vec<String>) -> Vec<String> {\n    /// Da li se ostatak rastavlja na reči iz skupa? `dead[k]` pamti da\n    /// poslednjih k slova reči ne može.\n    fn splits(rest: &str, set: &HashSet<String>, dead: &mut [bool]) -> bool {\n        if rest.is_empty() {\n            return true;\n        }\n        if dead[rest.len()] {\n            return false;\n        }\n        for cut in 1..=rest.len() {\n            let (head, tail) = rest.split_at(cut);\n            if set.contains(head) && splits(tail, set, dead) {\n                return true;\n            }\n        }\n        dead[rest.len()] = true;\n        false\n    }\n\n    // Delovi su uvek kraći od cele reči, pa su do njenog reda u skupu.\n    words.sort_by_key(String::len);\n    let mut set = HashSet::new();\n    let mut answer = Vec::new();\n    for word in words {\n        let mut dead = vec![false; word.len() + 1];\n        if !word.is_empty() && splits(&word, &set, &mut dead) {\n            // Spojena reč ne ide u skup: umesto nje služe njeni delovi.\n            answer.push(word);\n        } else {\n            set.insert(word);\n        }\n    }\n    answer\n}\n",
  "trie": "pub fn find_all_concatenated_words_in_a_dict(mut words: Vec<String>) -> Vec<String> {\n    /// Čvor stabla: prvo dete, sledeći brat, slovo i kraj reči.\n    #[derive(Clone, Copy)]\n    struct Node {\n        child: u32,\n        sibling: u32,\n        letter: u8,\n        end: bool,\n    }\n    /// Dete čvora `node` za slovo `letter`. Braće je najviše 26.\n    fn find(nodes: &[Node], node: usize, letter: u8) -> Option<usize> {\n        let mut at = nodes[node].child;\n        while at != 0 {\n            if nodes[at as usize].letter == letter {\n                return Some(at as usize);\n            }\n            at = nodes[at as usize].sibling;\n        }\n        None\n    }\n    /// Da li se reč rastavlja na reči koje su već u stablu?\n    fn joined(word: &[u8], nodes: &[Node], reach: &mut Vec<bool>) -> bool {\n        // reach[k]: do mesta k se stiže rečima iz stabla.\n        reach.clear();\n        reach.resize(word.len() + 1, false);\n        reach[0] = true;\n        for start in 0..word.len() {\n            if !reach[start] {\n                continue;\n            }\n            // Jedan hod nađe sve reči koje počinju na mestu start.\n            let mut node = 0;\n            for (at, &letter) in word.iter().enumerate().skip(start) {\n                match find(nodes, node, letter) {\n                    Some(next) => node = next,\n                    None => break,\n                }\n                if nodes[node].end {\n                    reach[at + 1] = true;\n                }\n            }\n            if reach[word.len()] {\n                return true;\n            }\n        }\n        false\n    }\n\n    // Delovi su uvek kraći od cele reči, pa su do njenog reda u stablu.\n    words.sort_by_key(String::len);\n    // Veza 0 znači „nema“: koren, čvor 0, nikad nije nečije dete.\n    let empty = Node {\n        child: 0,\n        sibling: 0,\n        letter: 0,\n        end: false,\n    };\n    let mut nodes = vec![empty];\n    let (mut reach, mut answer) = (Vec::new(), Vec::new());\n    for word in words {\n        if joined(word.as_bytes(), &nodes, &mut reach) {\n            // Spojena reč ne ide u stablo: umesto nje služe njeni delovi.\n            answer.push(word);\n            continue;\n        }\n        let mut node = 0;\n        for &letter in word.as_bytes() {\n            node = match find(&nodes, node, letter) {\n                Some(next) => next,\n                None => {\n                    // Novo dete ide na početak spiska braće.\n                    let (next, sibling) = (nodes.len(), nodes[node].child);\n                    nodes.push(Node {\n                        sibling,\n                        letter,\n                        ..empty\n                    });\n                    nodes[node].child = next as u32;\n                    next\n                }\n            };\n        }\n        // Prazna reč završava u korenu, a hod koren nikad ne pita za kraj.\n        nodes[node].end = true;\n    }\n    answer\n}\n"
 },
 "bench": {
  "mixed": [
   {
    "n": 2,
    "set_dp": 1085,
    "sorted_memo": 572,
    "trie": 322,
    "whole_trie": 470
   },
   {
    "n": 10,
    "set_dp": 4836,
    "sorted_memo": 2897,
    "trie": 1304,
    "whole_trie": 1924
   },
   {
    "n": 100,
    "set_dp": 53580,
    "sorted_memo": 32394,
    "trie": 19058,
    "whole_trie": 24949
   },
   {
    "n": 1000,
    "set_dp": 474030,
    "sorted_memo": 319382,
    "trie": 227852,
    "whole_trie": 336505
   },
   {
    "n": 10000,
    "set_dp": 5487404,
    "sorted_memo": 3636072,
    "trie": 3418004,
    "whole_trie": 5415436
   }
  ],
  "short": [
   {
    "n": 2,
    "set_dp": 400,
    "sorted_memo": 330,
    "trie": 329,
    "whole_trie": 335
   },
   {
    "n": 10,
    "set_dp": 1619,
    "sorted_memo": 1909,
    "trie": 816,
    "whole_trie": 981
   },
   {
    "n": 100,
    "set_dp": 18039,
    "sorted_memo": 21156,
    "trie": 13397,
    "whole_trie": 15686
   },
   {
    "n": 1000,
    "set_dp": 167867,
    "sorted_memo": 234179,
    "trie": 186567,
    "whole_trie": 209266
   },
   {
    "n": 10000,
    "set_dp": 2014054,
    "sorted_memo": 2566331,
    "trie": 2773575,
    "whole_trie": 3457218
   }
  ],
  "random": [
   {
    "n": 2,
    "set_dp": 771,
    "sorted_memo": 477,
    "trie": 437,
    "whole_trie": 468
   },
   {
    "n": 10,
    "set_dp": 3545,
    "sorted_memo": 3293,
    "trie": 1530,
    "whole_trie": 1798
   },
   {
    "n": 100,
    "set_dp": 39445,
    "sorted_memo": 36714,
    "trie": 16015,
    "whole_trie": 19750
   },
   {
    "n": 1000,
    "set_dp": 363705,
    "sorted_memo": 400106,
    "trie": 219617,
    "whole_trie": 268024
   },
   {
    "n": 10000,
    "set_dp": 3988858,
    "sorted_memo": 4148193,
    "trie": 3680070,
    "whole_trie": 4752220
   }
  ],
  "steps": [
   {
    "n": 30,
    "set_dp": 75766,
    "sorted_memo": 174008,
    "trie": 18107,
    "whole_trie": 18985
   },
   {
    "n": 100,
    "set_dp": 331667,
    "sorted_memo": 704772,
    "trie": 72251,
    "whole_trie": 75336
   },
   {
    "n": 1000,
    "set_dp": 3213553,
    "sorted_memo": 7649129,
    "trie": 843490,
    "whole_trie": 869050
   },
   {
    "n": 3000,
    "set_dp": 10661340,
    "sorted_memo": 26987018,
    "trie": 3133973,
    "whole_trie": 3250532
   }
  ],
  "all_a": [
   {
    "n": 30,
    "set_dp": 30475,
    "sorted_memo": 48374,
    "trie": 6279,
    "whole_trie": 8001
   },
   {
    "n": 100,
    "set_dp": 276809,
    "sorted_memo": 894291,
    "trie": 93228,
    "whole_trie": 104736
   },
   {
    "n": 1000,
    "set_dp": 3142947,
    "sorted_memo": 12125420,
    "trie": 1279290,
    "whole_trie": 1406307
   },
   {
    "n": 3000,
    "set_dp": 10361491,
    "sorted_memo": 36320670,
    "trie": 3947619,
    "whole_trie": 4472590
   }
  ]
 },
 "concepts": [
  [
   "Teme",
   [
    [
     "Dynamic programming",
     "dinamicko-programiranje.html"
    ],
    [
     "Strings",
     "tekst.html"
    ],
    [
     "Trie",
     "trie.html"
    ]
   ]
  ],
  [
   "Tehnike",
   [
    [
     "Depth-first search",
     "pretraga-u-dubinu.html"
    ],
    [
     "DP over prefixes",
     "dp-nad-prefiksima.html"
    ],
    [
     "Memoization",
     "memoizacija.html"
    ],
    [
     "Recursion",
     "rekurzija.html"
    ],
    [
     "Sorting",
     "sortiranje.html"
    ],
    [
     "Trie",
     "trie.html"
    ]
   ]
  ],
  [
   "Strukture podataka",
   [
    [
     "HashSet",
     "hashset.html"
    ],
    [
     "String",
     "string.html"
    ],
    [
     "Trie",
     "trie.html"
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
     "match",
     "match.html"
    ],
    [
     "resize",
     "resize.html"
    ],
    [
     "split_at",
     "split-at.html"
    ]
   ]
  ]
 ]
};
