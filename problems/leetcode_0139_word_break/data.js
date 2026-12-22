// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "brute_force": "pub fn word_break(s: String, word_dict: Vec<String>) -> bool {\n    /// Može li ovaj ostatak teksta da se rastavi na reči iz rečnika?\n    fn fits(rest: &str, words: &[String]) -> bool {\n        // Ništa nije ostalo: sve do sada je rastavljeno.\n        if rest.is_empty() {\n            return true;\n        }\n        // Prva reč ostatka je neka od reči iz rečnika. Za svaku koja\n        // odgovara, pitanje se ponavlja za tekst iza nje.\n        words.iter().any(|word| {\n            let tail = rest.strip_prefix(word.as_str());\n            tail.is_some_and(|tail| fits(tail, words))\n        })\n    }\n\n    fits(&s, &word_dict)\n}\n",
  "memo": "pub fn word_break(s: String, word_dict: Vec<String>) -> bool {\n    /// Za svako mesto: None dok se ne izračuna, a posle odgovor.\n    type Memo = [Option<bool>];\n\n    /// Može li tekst od mesta `at` do kraja da se rastavi na reči?\n    fn fits(s: &str, at: usize, dict: &[String], known: &mut Memo) -> bool {\n        // Prazan ostatak je uvek rastavljen.\n        if at == s.len() {\n            return true;\n        }\n        // Ostatak zavisi samo od mesta, pa se jednom nađen odgovor čita.\n        if let Some(answer) = known[at] {\n            return answer;\n        }\n        let rest = &s[at..];\n        let answer = dict.iter().any(|word| {\n            let after = at + word.len();\n            rest.starts_with(word.as_str()) && fits(s, after, dict, known)\n        });\n        // I „ne može“ se zapisuje: baš to štedi ponovljen posao.\n        known[at] = Some(answer);\n        answer\n    }\n\n    let mut known = vec![None; s.len()];\n    fits(&s, 0, &word_dict, &mut known)\n}\n",
  "prefix_dp": "use std::collections::HashSet;\n\npub fn word_break(s: String, word_dict: Vec<String>) -> bool {\n    let s = s.as_bytes();\n    // Duže reči od najduže u rečniku nema smisla ni tražiti.\n    let longest = word_dict.iter().map(String::len).max().unwrap_or(0);\n    let mut words = HashSet::new();\n    words.extend(word_dict.iter().map(String::as_bytes));\n    // ok[0]: prazan početak je rastavljen bez ijedne reči.\n    let mut ok = vec![false; s.len() + 1];\n    ok[0] = true;\n    for end in 1..=s.len() {\n        let first = end.saturating_sub(longest);\n        // Poslednja reč prefiksa počinje na mestu from. Pre nje mora da\n        // stoji prefiks za koji se već zna da se rastavlja.\n        let fits = |from: usize| ok[from] && words.contains(&s[from..end]);\n        ok[end] = (first..end).any(fits);\n    }\n    ok[s.len()]\n}\n",
  "trie": "pub fn word_break(s: String, word_dict: Vec<String>) -> bool {\n    /// Čvor stabla: prvo dete, sledeći brat, slovo i kraj reči.\n    #[derive(Clone, Copy)]\n    struct Node {\n        child: u32,\n        sibling: u32,\n        letter: u8,\n        end: bool,\n    }\n    /// Dete čvora `node` za slovo `letter`, ako postoji. Braće je\n    /// najviše 26, pa je ovo i dalje O(1) po slovu.\n    fn find(nodes: &[Node], node: usize, letter: u8) -> Option<usize> {\n        let mut at = nodes[node].child;\n        while at != 0 {\n            if nodes[at as usize].letter == letter {\n                return Some(at as usize);\n            }\n            at = nodes[at as usize].sibling;\n        }\n        None\n    }\n\n    // Veza 0 znači „nema“: koren (čvor 0) nikad nije nečije dete.\n    let empty = Node {\n        child: 0,\n        sibling: 0,\n        letter: 0,\n        end: false,\n    };\n    let letters: usize = word_dict.iter().map(String::len).sum();\n    let mut nodes = Vec::with_capacity(letters + 1);\n    nodes.push(empty);\n    for word in &word_dict {\n        let mut node = 0;\n        for &letter in word.as_bytes() {\n            node = match find(&nodes, node, letter) {\n                Some(next) => next,\n                None => {\n                    // Novo dete ide na početak spiska braće.\n                    let next = nodes.len();\n                    let sibling = nodes[node].child;\n                    nodes.push(Node {\n                        sibling,\n                        letter,\n                        ..empty\n                    });\n                    nodes[node].child = next as u32;\n                    next\n                }\n            };\n        }\n        nodes[node].end = true;\n    }\n\n    let s = s.as_bytes();\n    // reach[i]: do mesta i se stiže rečima iz rečnika.\n    let mut reach = vec![false; s.len() + 1];\n    reach[0] = true;\n    for start in 0..s.len() {\n        if !reach[start] {\n            continue;\n        }\n        // Jedan hod kroz stablo nađe sve reči koje počinju ovde.\n        let mut node = 0;\n        for (end, &letter) in s.iter().enumerate().skip(start) {\n            match find(&nodes, node, letter) {\n                Some(next) => node = next,\n                // Nijedna reč ne počinje ovim slovima.\n                None => break,\n            }\n            if nodes[node].end {\n                reach[end + 1] = true;\n            }\n        }\n    }\n    reach[s.len()]\n}\n"
 },
 "bench": {
  "sentence": [
   {
    "n": 10,
    "brute_force": 2281.7,
    "memo": 2263,
    "prefix_dp": 10607.4,
    "trie": 16658.6
   },
   {
    "n": 20,
    "brute_force": 3791.3,
    "memo": 3658.2,
    "prefix_dp": 10666.2,
    "trie": 16669.4
   },
   {
    "n": 30,
    "brute_force": 4847.1,
    "memo": 4868.1,
    "prefix_dp": 11464.9,
    "trie": 16927.5
   },
   {
    "n": 50,
    "brute_force": 8011.2,
    "memo": 8012.3,
    "prefix_dp": 12848.2,
    "trie": 17271.8
   },
   {
    "n": 100,
    "brute_force": 15974.7,
    "memo": 15817.7,
    "prefix_dp": 15907.2,
    "trie": 18351
   },
   {
    "n": 200,
    "brute_force": 29915.3,
    "memo": 30085,
    "prefix_dp": 22550.3,
    "trie": 20363.8
   },
   {
    "n": 300,
    "brute_force": 44633.6,
    "memo": 44759.2,
    "prefix_dp": 28275.6,
    "trie": 22155.9
   }
  ],
  "dict1000": [
   {
    "n": 10,
    "brute_force": 8725.2,
    "memo": 9118.1,
    "prefix_dp": 54826.9,
    "trie": 162642.8
   },
   {
    "n": 20,
    "brute_force": 14762.8,
    "memo": 14880.7,
    "prefix_dp": 55358.6,
    "trie": 177309.5
   },
   {
    "n": 30,
    "brute_force": 19084.9,
    "memo": 19476,
    "prefix_dp": 56461.5,
    "trie": 179255.2
   },
   {
    "n": 50,
    "brute_force": 29125.9,
    "memo": 29304.8,
    "prefix_dp": 61966.3,
    "trie": 177116.1
   },
   {
    "n": 100,
    "brute_force": 47111.6,
    "memo": 47902.6,
    "prefix_dp": 62081,
    "trie": 177763.5
   },
   {
    "n": 200,
    "brute_force": 84548.9,
    "memo": 85580.5,
    "prefix_dp": 72573.5,
    "trie": 182975.2
   },
   {
    "n": 300,
    "brute_force": 101008.8,
    "memo": 101864.1,
    "prefix_dp": 79906.2,
    "trie": 183392.7
   }
  ],
  "trap": [
   {
    "n": 10,
    "brute_force": 9088.3,
    "memo": 655.7,
    "prefix_dp": 1264.2,
    "trie": 670.5
   },
   {
    "n": 20,
    "brute_force": 9067913.4,
    "memo": 1470.9,
    "prefix_dp": 3481.3,
    "trie": 1025.8
   },
   {
    "n": 30,
    "brute_force": null,
    "memo": 2294.1,
    "prefix_dp": 7157.6,
    "trie": 1378.7
   },
   {
    "n": 50,
    "brute_force": null,
    "memo": 3926,
    "prefix_dp": 14467.7,
    "trie": 2075.3
   },
   {
    "n": 100,
    "brute_force": null,
    "memo": 8255,
    "prefix_dp": 32732,
    "trie": 3813
   },
   {
    "n": 200,
    "brute_force": null,
    "memo": 16790.3,
    "prefix_dp": 68436.4,
    "trie": 7296.3
   },
   {
    "n": 300,
    "brute_force": null,
    "memo": 25165.4,
    "prefix_dp": 105059.7,
    "trie": 10801.2
   }
  ]
 },
 "concepts": [
  [
   "Teme",
   [
    [
     "Recursion",
     "rekurzija.html"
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
     "DP over prefixes",
     "dp-nad-prefiksima.html"
    ],
    [
     "Dynamic programming",
     "dinamicko-programiranje.html"
    ],
    [
     "Memoization",
     "memoizacija.html"
    ],
    [
     "Recursion",
     "rekurzija.html"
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
     "if let",
     "if-let.html"
    ],
    [
     "is_some_and and is_none_or",
     "is-some-and-i-is-none-or.html"
    ],
    [
     "Slice",
     "isecak.html"
    ],
    [
     "strip_prefix",
     "strip-prefix.html"
    ],
    [
     "with_capacity",
     "with-capacity.html"
    ]
   ]
  ]
 ]
};
