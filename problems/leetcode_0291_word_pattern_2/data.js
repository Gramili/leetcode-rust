// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "all_splits": "pub fn word_pattern_match(pattern: String, s: String) -> bool {\n    /// Zadatak 290: da li ovi delovi prate obrazac.\n    fn follows(pattern: &[u8], words: &[&str]) -> bool {\n        let mut meaning = [None; 26];\n        pattern.iter().zip(words).all(|(&letter, &word)| {\n            let place = usize::from(letter - b'a');\n            if meaning[place].is_none() && !meaning.contains(&Some(word)) {\n                meaning[place] = Some(word);\n            }\n            // Zauzeta reč ostavi slovo bez značenja, pa i to daje ne.\n            meaning[place] == Some(word)\n        })\n    }\n\n    fn cut<'a>(pattern: &[u8], s: &'a str, cuts: &mut Vec<&'a str>) -> bool {\n        let missing = pattern.len() - cuts.len();\n        if missing == 0 {\n            // Delova ima dovoljno; tekst mora ceo da bude potrošen.\n            return s.is_empty() && follows(pattern, cuts);\n        }\n        for end in 1..=s.len() {\n            cuts.push(&s[..end]);\n            if cut(pattern, &s[end..], cuts) {\n                return true;\n            }\n            cuts.pop();\n        }\n        false\n    }\n\n    cut(pattern.as_bytes(), &s, &mut Vec::new())\n}\n",
  "budget": "pub fn word_pattern_match(pattern: String, s: String) -> bool {\n    /// Za svako slovo azbuke: reč koju znači, ako je već izabrana.\n    type Table<'a> = [Option<&'a str>; 26];\n\n    fn fits<'a>(pattern: &[u8], s: &'a str, meaning: &mut Table<'a>) -> bool {\n        let Some((&letter, rest)) = pattern.split_first() else {\n            return s.is_empty();\n        };\n        let place = usize::from(letter - b'a');\n        // Poznato slovo nema izbora: tekst mora da počne njegovom rečju.\n        if let Some(word) = meaning[place] {\n            return s\n                .strip_prefix(word)\n                .is_some_and(|tail| fits(rest, tail, meaning));\n        }\n\n        // Najmanje znakova za ostatak: poznata reč cela, nepoznata bar 1.\n        let (mut least, mut copies, mut others) = (0, 0, 0);\n        for &next in pattern {\n            match meaning[usize::from(next - b'a')] {\n                Some(word) => least += word.len(),\n                None if next == letter => copies += 1,\n                None => others += 1,\n            }\n        }\n        let Some(spare) = s.len().checked_sub(least + copies + others) else {\n            return false;\n        };\n        // Svaki dodatni znak se plaća na svakom mestu ovog slova.\n        let longest = 1 + spare / copies;\n        let mut shortest = 1;\n        if others == 0 {\n            // Jedino nepoznato slovo: mora da potroši tačno sav višak.\n            if spare % copies != 0 {\n                return false;\n            }\n            shortest = longest;\n        }\n        for end in shortest..=longest {\n            let word = &s[..end];\n            // Nijedno drugo slovo ne sme već da znači ovu reč.\n            if !meaning.contains(&Some(word)) {\n                meaning[place] = Some(word);\n                if fits(rest, &s[end..], meaning) {\n                    return true;\n                }\n            }\n        }\n        // Slovo se vraća bez značenja onome ko je pozvao.\n        meaning[place] = None;\n        false\n    }\n\n    fits(pattern.as_bytes(), &s, &mut [None; 26])\n}\n",
  "lengths": "pub fn word_pattern_match(pattern: String, s: String) -> bool {\n    /// Kad su dužine poznate, rez je samo jedan. Da li prati obrazac?\n    fn follows(pattern: &[u8], mut s: &str, length: &[usize; 26]) -> bool {\n        let mut meaning = [None; 26];\n        pattern.iter().all(|&letter| {\n            let place = usize::from(letter - b'a');\n            let (word, tail) = s.split_at(length[place]);\n            s = tail;\n            if meaning[place].is_none() && !meaning.contains(&Some(word)) {\n                meaning[place] = Some(word);\n            }\n            meaning[place] == Some(word)\n        })\n    }\n\n    /// `todo` su slova bez dužine i koliko puta se koje javlja, a `spare`\n    /// koliko znakova ostaje kad svako od njih dobije samo jedan.\n    fn choose(\n        todo: &[(usize, usize)],\n        spare: usize,\n        length: &mut [usize; 26],\n        check: &impl Fn(&[usize; 26]) -> bool,\n    ) -> bool {\n        let Some((&(place, copies), rest)) = todo.split_first() else {\n            // Zbir dužina mora da pogodi tačno dužinu teksta.\n            return spare == 0 && check(length);\n        };\n        // Duža reč za jedan znak troši po znak na svakom mestu slova.\n        (0..=spare / copies).any(|extra| {\n            length[place] = 1 + extra;\n            choose(rest, spare - extra * copies, length, check)\n        })\n    }\n\n    let letters = pattern.as_bytes();\n    let Some(spare) = s.len().checked_sub(letters.len()) else {\n        return false; // neko slovo bi ostalo bez ijednog znaka\n    };\n    let mut counts = [0; 26];\n    for &letter in letters {\n        counts[usize::from(letter - b'a')] += 1;\n    }\n    let todo: Vec<_> = (0..26)\n        .map(|place| (place, counts[place]))\n        .filter(|&(_, copies)| copies > 0)\n        .collect();\n    choose(&todo, spare, &mut [0; 26], &|length| {\n        follows(letters, &s, length)\n    })\n}\n",
  "maps": "use std::collections::{HashMap, HashSet};\n\npub fn word_pattern_match(pattern: String, s: String) -> bool {\n    fn fits<'a>(\n        pattern: &[u8],\n        s: &'a str,\n        word_of: &mut HashMap<u8, &'a str>,\n        taken: &mut HashSet<&'a str>,\n    ) -> bool {\n        let Some((&letter, rest)) = pattern.split_first() else {\n            // Slova su potrošena; i tekst mora da bude.\n            return s.is_empty();\n        };\n        // Poznato slovo nema izbora: tekst mora da počne njegovom rečju.\n        if let Some(&word) = word_of.get(&letter) {\n            return match s.strip_prefix(word) {\n                Some(tail) => fits(rest, tail, word_of, taken),\n                None => false,\n            };\n        }\n        // Novo slovo: svaki početak ostatka je mogući kandidat.\n        for end in 1..=s.len() {\n            let word = &s[..end];\n            // `insert` vrati false kad reč već pripada drugom slovu.\n            if !taken.insert(word) {\n                continue;\n            }\n            word_of.insert(letter, word);\n            if fits(rest, &s[end..], word_of, taken) {\n                return true;\n            }\n            // Nije uspelo: oba zapisa se brišu pre sledećeg pokušaja.\n            word_of.remove(&letter);\n            taken.remove(word);\n        }\n        false\n    }\n\n    fits(\n        pattern.as_bytes(),\n        &s,\n        &mut HashMap::new(),\n        &mut HashSet::new(),\n    )\n}\n"
 },
 "bench": {
  "built": [
   {
    "n": 8,
    "all_splits": 234.1,
    "maps": 753.1,
    "lengths": 193.4,
    "budget": 91.4
   },
   {
    "n": 12,
    "all_splits": 1791.2,
    "maps": 2264.5,
    "lengths": 291.4,
    "budget": 185.1
   },
   {
    "n": 16,
    "all_splits": 14710.4,
    "maps": 5353.1,
    "lengths": 532.5,
    "budget": 356.1
   },
   {
    "n": 20,
    "all_splits": 145713.5,
    "maps": 13601.5,
    "lengths": 1014.7,
    "budget": 615.1
   }
  ],
  "noise": [
   {
    "n": 8,
    "all_splits": 274.1,
    "maps": 946.2,
    "lengths": 181.1,
    "budget": 110.7
   },
   {
    "n": 12,
    "all_splits": 2556.7,
    "maps": 3806.1,
    "lengths": 372.3,
    "budget": 244.9
   },
   {
    "n": 16,
    "all_splits": 24848.4,
    "maps": 11484.6,
    "lengths": 894.7,
    "budget": 553.3
   },
   {
    "n": 20,
    "all_splits": 272231,
    "maps": 39270.2,
    "lengths": 2227.9,
    "budget": 1226.6
   }
  ],
  "same": [
   {
    "n": 8,
    "all_splits": 4490.5,
    "maps": 9645.2,
    "lengths": 4102.6,
    "budget": 1864.1
   },
   {
    "n": 12,
    "all_splits": 54573.3,
    "maps": 49386.3,
    "lengths": 48328.9,
    "budget": 6161.3
   },
   {
    "n": 16,
    "all_splits": 735270.8,
    "maps": 237152.1,
    "lengths": 640657.8,
    "budget": 16459.3
   },
   {
    "n": 20,
    "all_splits": 10679381,
    "maps": 1002173.5,
    "lengths": 9043533.8,
    "budget": 44604.9
   }
  ],
  "easy": [
   {
    "n": 8,
    "all_splits": 301.6,
    "maps": 1018.7,
    "lengths": 353.6,
    "budget": 223.2
   },
   {
    "n": 12,
    "all_splits": 1078.5,
    "maps": 1382.5,
    "lengths": 1151.2,
    "budget": 391.9
   },
   {
    "n": 16,
    "all_splits": 12858.1,
    "maps": 2187,
    "lengths": 5971.1,
    "budget": 616.6
   },
   {
    "n": 20,
    "all_splits": 165507.3,
    "maps": 2561.6,
    "lengths": 36533.9,
    "budget": 890.7
   }
  ]
 },
 "concepts": [
  [
   "Teme",
   [
    [
     "Bijection",
     "bijekcija.html"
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
     "Backtracking",
     "vracanje-unazad.html"
    ],
    [
     "Brute force",
     "gruba-sila.html"
    ],
    [
     "Hash table",
     "hes-tabela.html"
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
     "Array",
     "niz.html"
    ],
    [
     "HashMap",
     "hashmap.html"
    ],
    [
     "HashSet",
     "hashset.html"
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
     "any and all",
     "any-i-all.html"
    ],
    [
     "is_some_and and is_none_or",
     "is-some-and-i-is-none-or.html"
    ],
    [
     "let else",
     "let-else.html"
    ],
    [
     "Lifetimes",
     "zivotni-vek.html"
    ],
    [
     "split_at",
     "split-at.html"
    ],
    [
     "split_first and split_last",
     "split-first.html"
    ],
    [
     "strip_prefix",
     "strip-prefix.html"
    ]
   ]
  ]
 ]
};
