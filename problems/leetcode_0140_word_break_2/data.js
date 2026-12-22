// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "backtracking": "use std::collections::HashSet;\n\npub fn word_break(s: String, word_dict: Vec<String>) -> Vec<String> {\n    /// Ide od mesta `at` do kraja; `path` su reči izabrane do sada.\n    fn walk<'a>(\n        s: &'a str,\n        at: usize,\n        words: &HashSet<&str>,\n        longest: usize,\n        path: &mut Vec<&'a str>,\n        out: &mut Vec<String>,\n    ) {\n        // Stiglo se do kraja: izabrane reči su jedna rečenica.\n        if at == s.len() {\n            out.push(path.join(\" \"));\n            return;\n        }\n        // Reč duža od najduže u rečniku sigurno nije u njemu.\n        for end in at + 1..=s.len().min(at + longest) {\n            let word = &s[at..end];\n            if words.contains(word) {\n                path.push(word);\n                walk(s, end, words, longest, path, out);\n                // Vrati se i probaj dužu reč sa istog mesta.\n                path.pop();\n            }\n        }\n    }\n\n    let longest = word_dict.iter().map(String::len).max().unwrap_or(0);\n    let words: HashSet<_> = word_dict.iter().map(String::as_str).collect();\n    let mut out = Vec::new();\n    walk(&s, 0, &words, longest, &mut Vec::new(), &mut out);\n    out\n}\n",
  "memo": "use std::collections::HashSet;\n\npub fn word_break(s: String, word_dict: Vec<String>) -> Vec<String> {\n    /// Sve rečenice za tekst od mesta `at` do kraja.\n    fn tails<'m>(\n        s: &str,\n        at: usize,\n        words: &HashSet<&str>,\n        longest: usize,\n        known: &'m mut Vec<Option<Vec<String>>>,\n    ) -> &'m [String] {\n        if known[at].is_none() {\n            let mut found = Vec::new();\n            for end in at + 1..=s.len().min(at + longest) {\n                let word = &s[at..end];\n                if !words.contains(word) {\n                    continue;\n                }\n                if end == s.len() {\n                    // Reč do samog kraja je rečenica sama za sebe.\n                    found.push(word.to_string());\n                } else {\n                    // Ostatak se rešava jednom; ovde se samo produžava.\n                    for tail in tails(s, end, words, longest, known) {\n                        found.push(format!(\"{word} {tail}\"));\n                    }\n                }\n            }\n            known[at] = Some(found);\n        }\n        known[at].as_deref().unwrap_or_default()\n    }\n\n    let longest = word_dict.iter().map(String::len).max().unwrap_or(0);\n    let words: HashSet<_> = word_dict.iter().map(String::as_str).collect();\n    // None: za to mesto se još nije pitalo. Prazan spisak je odgovor.\n    let mut known = vec![None; s.len()];\n    tails(&s, 0, &words, longest, &mut known).to_vec()\n}\n",
  "prefix_links": "use std::collections::HashSet;\n\npub fn word_break(s: String, word_dict: Vec<String>) -> Vec<String> {\n    /// Ide od kraja `end` ka početku; `path` su reči, poslednja prva.\n    fn read<'a>(\n        s: &'a str,\n        end: usize,\n        starts: &[Vec<usize>],\n        path: &mut Vec<&'a str>,\n        out: &mut Vec<String>,\n    ) {\n        if end == 0 {\n            // Reči su skupljene od poslednje ka prvoj.\n            let words: Vec<&str> = path.iter().rev().copied().collect();\n            out.push(words.join(\" \"));\n            return;\n        }\n        for &start in &starts[end] {\n            path.push(&s[start..end]);\n            read(s, start, starts, path, out);\n            path.pop();\n        }\n    }\n\n    let longest = word_dict.iter().map(String::len).max().unwrap_or(0);\n    let words: HashSet<_> = word_dict.iter().map(String::as_str).collect();\n    let n = s.len();\n    // starts[end]: odakle počinje poslednja reč prefiksa dužine end.\n    // Upisuju se samo početci do kojih se stiže, pa nijedna veza nije\n    // slepa ulica.\n    let mut starts: Vec<Vec<usize>> = vec![Vec::new(); n + 1];\n    for end in 1..=n {\n        // Reč duža od najduže u rečniku sigurno nije u njemu.\n        for start in end.saturating_sub(longest)..end {\n            let reached = start == 0 || !starts[start].is_empty();\n            if reached && words.contains(&s[start..end]) {\n                starts[end].push(start);\n            }\n        }\n    }\n    let mut out = Vec::new();\n    if !starts[n].is_empty() {\n        read(&s, n, &starts, &mut Vec::new(), &mut out);\n    }\n    out\n}\n",
  "pruned": "use std::collections::HashSet;\n\npub fn word_break(s: String, word_dict: Vec<String>) -> Vec<String> {\n    /// Ide od mesta `at`; `line` je rečenica do sada, sa razmakom.\n    fn walk(\n        at: usize,\n        longest: usize,\n        s: &str,\n        words: &HashSet<&str>,\n        finish: &[bool],\n        line: &mut String,\n        out: &mut Vec<String>,\n    ) {\n        // Reč duža od najduže u rečniku sigurno nije u njemu.\n        for end in at + 1..=s.len().min(at + longest) {\n            // Od mesta end se ne stiže do kraja: tu se ne ulazi.\n            if !finish[end] || !words.contains(&s[at..end]) {\n                continue;\n            }\n            let mark = line.len();\n            line.push_str(&s[at..end]);\n            if end == s.len() {\n                out.push(line.clone());\n            } else {\n                line.push(' ');\n                walk(end, longest, s, words, finish, line, out);\n            }\n            // Vrati rečenicu na stanje pre ove reči.\n            line.truncate(mark);\n        }\n    }\n\n    let longest = word_dict.iter().map(String::len).max().unwrap_or(0);\n    let words: HashSet<_> = word_dict.iter().map(String::as_str).collect();\n    let n = s.len();\n    // finish[i]: tekst od mesta i do kraja može da se rastavi na reči.\n    let mut finish = vec![false; n + 1];\n    finish[n] = true;\n    for at in (0..n).rev() {\n        let last = n.min(at + longest);\n        let fits = |end: usize| finish[end] && words.contains(&s[at..end]);\n        finish[at] = (at + 1..=last).any(fits);\n    }\n    let mut out = Vec::new();\n    if finish[0] {\n        let mut line = String::with_capacity(2 * n);\n        walk(0, longest, &s, &words, &finish, &mut line, &mut out);\n    }\n    out\n}\n"
 },
 "bench": {
  "sentence": [
   {
    "n": 4,
    "backtracking": 1458.9,
    "memo": 1543.2,
    "pruned": 1500.1,
    "prefix_links": 1484.5
   },
   {
    "n": 8,
    "backtracking": 1725.6,
    "memo": 1820.5,
    "pruned": 1623,
    "prefix_links": 1833.4
   },
   {
    "n": 12,
    "backtracking": 2371.6,
    "memo": 2384.2,
    "pruned": 1703.9,
    "prefix_links": 2432.9
   },
   {
    "n": 16,
    "backtracking": 2496.6,
    "memo": 2465.4,
    "pruned": 1589.5,
    "prefix_links": 2786.7
   },
   {
    "n": 20,
    "backtracking": 3265.1,
    "memo": 3405.3,
    "pruned": 2470.7,
    "prefix_links": 3130.8
   }
  ],
  "many": [
   {
    "n": 4,
    "backtracking": 2042.3,
    "memo": 2520,
    "pruned": 2017.8,
    "prefix_links": 2010.7
   },
   {
    "n": 8,
    "backtracking": 9532.1,
    "memo": 18805.1,
    "pruned": 8976.7,
    "prefix_links": 9168.8
   },
   {
    "n": 12,
    "backtracking": 61777.4,
    "memo": 111783.3,
    "pruned": 49684,
    "prefix_links": 49731.9
   },
   {
    "n": 16,
    "backtracking": 436571.2,
    "memo": 784996.4,
    "pruned": 324927.7,
    "prefix_links": 335539
   },
   {
    "n": 20,
    "backtracking": 3302492.7,
    "memo": 5482900.5,
    "pruned": 2275300,
    "prefix_links": 2323069
   }
  ],
  "trap": [
   {
    "n": 4,
    "backtracking": 2014.6,
    "memo": 1922.8,
    "pruned": 1671.1,
    "prefix_links": 1919.3
   },
   {
    "n": 8,
    "backtracking": 9949.3,
    "memo": 2862.8,
    "pruned": 1822,
    "prefix_links": 3066
   },
   {
    "n": 12,
    "backtracking": 134683.2,
    "memo": 4295,
    "pruned": 1936,
    "prefix_links": 4995.6
   },
   {
    "n": 16,
    "backtracking": 2123103,
    "memo": 5786.1,
    "pruned": 2013.3,
    "prefix_links": 6925.4
   },
   {
    "n": 20,
    "backtracking": 33960972.2,
    "memo": 7303.8,
    "pruned": 2072.2,
    "prefix_links": 8784.6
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
     "Backtracking",
     "vracanje-unazad.html"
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
     "Pruning",
     "odsecanje.html"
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
     "Vec",
     "vec.html"
    ]
   ]
  ],
  [
   "Iz Rusta",
   [
    [
     "join and concat",
     "join-i-concat.html"
    ],
    [
     "Lifetimes",
     "zivotni-vek.html"
    ],
    [
     "push and pop",
     "push-i-pop.html"
    ],
    [
     "Slice",
     "isecak.html"
    ],
    [
     "with_capacity",
     "with-capacity.html"
    ]
   ]
  ]
 ]
};
