// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "letter_by_letter": "/// Sledeće slovo mora da stoji pre poslednje prilike svakog preostalog.\npub fn remove_duplicate_letters(s: String) -> String {\n    /// Slova nema u tekstu, ili je već u odgovoru.\n    const DONE: usize = usize::MAX;\n    let s = s.as_bytes();\n    let slot = |i: usize| usize::from(s[i] - b'a');\n\n    let mut last = [DONE; 26];\n    for i in 0..s.len() {\n        last[slot(i)] = i;\n    }\n\n    let mut answer = String::with_capacity(26);\n    let mut start = 0;\n    loop {\n        // iza ovog mesta bi neko preostalo slovo zauvek nestalo\n        let limit = last.into_iter().min().unwrap_or(DONE);\n        if limit == DONE {\n            return answer;\n        }\n        // među jednakima min_by_key uzima prvo, pa ostaje najduži rep\n        let at = (start..=limit)\n            .filter(|&i| last[slot(i)] != DONE)\n            .min_by_key(|&i| s[i])\n            .expect(\"na mestu limit stoji preostalo slovo\");\n        answer.push(char::from(s[at]));\n        last[slot(at)] = DONE;\n        start = at + 1;\n    }\n}\n",
  "one_of_each": "/// Za svako slovo teksta grana se na „zadrži“ i „preskoči“.\npub fn remove_duplicate_letters(s: String) -> String {\n    type Word = Vec<u8>;\n\n    /// `taken` je skup uzetih slova, a `path` ista ta slova redom uzimanja.\n    fn choose(rest: &[u8], taken: u32, path: &mut Word, best: &mut Word) {\n        let Some((&letter, after)) = rest.split_first() else {\n            // kraj teksta: svako slovo je uzeto tačno jednom\n            if best.is_empty() || *path < *best {\n                best.clone_from(path);\n            }\n            return;\n        };\n        let bit = 1 << (letter - b'a');\n        if taken & bit != 0 {\n            // već ga ima, pa ovo pojavljivanje otpada\n            return choose(after, taken, path, best);\n        }\n        path.push(letter);\n        choose(after, taken | bit, path, best);\n        path.pop();\n        // preskočiti sme samo ako se isto slovo javlja još negde kasnije\n        if after.contains(&letter) {\n            choose(after, taken, path, best);\n        }\n    }\n\n    let mut best = Vec::new();\n    choose(s.as_bytes(), 0, &mut Vec::new(), &mut best);\n    String::from_utf8(best).expect(\"samo mala slova\")\n}\n",
  "stack": "/// Stek je najbolji odgovor za pročitani deo koji sme da se dopuni.\npub fn remove_duplicate_letters(s: String) -> String {\n    const NONE: usize = usize::MAX; // tog slova nema u tekstu\n    let slot = |b: u8| usize::from(b - b'a');\n\n    let mut last = [NONE; 26]; // poslednje mesto svakog slova\n    for (i, b) in s.bytes().enumerate() {\n        last[slot(b)] = i;\n    }\n    let distinct = last.iter().filter(|&&i| i != NONE).count();\n\n    let mut stack = Vec::with_capacity(distinct);\n    let mut used = 0_u32; // skup slova koja su trenutno na steku\n    for (i, b) in s.bytes().enumerate() {\n        if used & (1 << slot(b)) != 0 {\n            continue; // ono na steku već stoji na boljem mestu\n        }\n        while let Some(&top) = stack.last() {\n            // manje slovo ostaje, a ostaje i ono kog više neće biti\n            if top < b || last[slot(top)] < i {\n                break;\n            }\n            stack.pop();\n            used &= !(1 << slot(top));\n        }\n        stack.push(b);\n        used |= 1 << slot(b);\n        // sva slova su tu: svako sledeće bi samo bilo preskočeno\n        if stack.len() == distinct {\n            break;\n        }\n    }\n    String::from_utf8(stack).expect(\"samo mala slova\")\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 10,
    "one_of_each": 325.4,
    "letter_by_letter": 315.9,
    "stack": 139.9,
    "early_exit": 286.7
   },
   {
    "n": 100,
    "one_of_each": null,
    "letter_by_letter": 1405.6,
    "stack": 927.1,
    "early_exit": 1501.5
   },
   {
    "n": 1000,
    "one_of_each": null,
    "letter_by_letter": 55680.3,
    "stack": 4914.3,
    "early_exit": 4043.2
   },
   {
    "n": 10000,
    "one_of_each": null,
    "letter_by_letter": 888260.9,
    "stack": 11039.4,
    "early_exit": 10141.1
   }
  ],
  "late": [
   {
    "n": 10,
    "one_of_each": 180.9,
    "letter_by_letter": 304.7,
    "stack": 94.7,
    "early_exit": 241.8
   },
   {
    "n": 100,
    "one_of_each": null,
    "letter_by_letter": 2349.3,
    "stack": 302.9,
    "early_exit": 2155.4
   },
   {
    "n": 1000,
    "one_of_each": null,
    "letter_by_letter": 82248.1,
    "stack": 1852.1,
    "early_exit": 63245.2
   },
   {
    "n": 10000,
    "one_of_each": null,
    "letter_by_letter": 900489.5,
    "stack": 17181.7,
    "early_exit": 679592.3
   }
  ],
  "few": [
   {
    "n": 10,
    "one_of_each": 909.3,
    "letter_by_letter": 174.6,
    "stack": 96.3,
    "early_exit": 145.7
   },
   {
    "n": 100,
    "one_of_each": 1637418.5,
    "letter_by_letter": 1262.6,
    "stack": 176.7,
    "early_exit": 216
   },
   {
    "n": 1000,
    "one_of_each": null,
    "letter_by_letter": 11853.3,
    "stack": 711.5,
    "early_exit": 764.2
   },
   {
    "n": 10000,
    "one_of_each": null,
    "letter_by_letter": 114110.4,
    "stack": 6065.3,
    "early_exit": 6137.3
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
     "Backtracking",
     "vracanje-unazad.html"
    ],
    [
     "Bitmask",
     "bitmaska.html"
    ],
    [
     "Brute force",
     "gruba-sila.html"
    ],
    [
     "Greedy",
     "pohlepni-izbor.html"
    ],
    [
     "Monotonic stack",
     "monotoni-stek.html"
    ]
   ]
  ],
  [
   "Strukture podataka",
   [
    [
     "Bitmask",
     "bitmaska.html"
    ],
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
     "const",
     "const.html"
    ],
    [
     "enumerate",
     "enumerate.html"
    ],
    [
     "let else",
     "let-else.html"
    ],
    [
     "push and pop",
     "push-i-pop.html"
    ],
    [
     "split_first and split_last",
     "split-first.html"
    ],
    [
     "String::from_utf8",
     "from-utf8.html"
    ],
    [
     "while let",
     "while-let.html"
    ],
    [
     "with_capacity",
     "with-capacity.html"
    ]
   ]
  ]
 ]
};
