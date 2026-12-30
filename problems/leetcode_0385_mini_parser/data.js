// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "open_stack": "use leetcode_types::NestedInteger;\n\npub fn deserialize(s: String) -> NestedInteger {\n    let bytes = s.as_bytes();\n    // Spiskovi oko tekućeg, započeti a nezavršeni; najbliži je na vrhu.\n    let mut outer: Vec<Vec<NestedInteger>> = Vec::new();\n    // Stavke spiska koji se upravo čita. Na početku je to pomoćni spisak\n    // oko celog teksta, i u njemu će na kraju biti tačno jedna stavka.\n    let mut current = Vec::new();\n    let mut at = 0;\n    while at < bytes.len() {\n        match bytes[at] {\n            b'[' => {\n                // Započeti ide na stek, a tekući je opet prazan.\n                outer.push(std::mem::take(&mut current));\n                at += 1;\n            }\n            b']' => {\n                // Vrati se u spoljni, i u njega dodaj upravo završeni.\n                let around = outer.pop().unwrap();\n                let done = std::mem::replace(&mut current, around);\n                current.push(NestedInteger::List(done));\n                at += 1;\n            }\n            b',' => at += 1,\n            _ => {\n                // Broj ide do zareza, do zagrade ili do kraja teksta.\n                let start = at;\n                while at < bytes.len() && !matches!(bytes[at], b',' | b']') {\n                    at += 1;\n                }\n                let number = s[start..at].parse().unwrap();\n                current.push(NestedInteger::Int(number));\n            }\n        }\n    }\n    current.pop().unwrap()\n}\n",
  "recursion": "use leetcode_types::NestedInteger;\n\npub fn deserialize(s: String) -> NestedInteger {\n    /// Pročita stavku koja počinje na mestu `at`.\n    fn item(text: &str, at: &mut usize) -> NestedInteger {\n        let bytes = text.as_bytes();\n        if bytes[*at] != b'[' {\n            // Broj ide do zareza, do zagrade ili do kraja teksta.\n            let start = *at;\n            while *at < bytes.len() && !matches!(bytes[*at], b',' | b']') {\n                *at += 1;\n            }\n            return NestedInteger::Int(text[start..*at].parse().unwrap());\n        }\n        // Preskoči otvorenu zagradu.\n        *at += 1;\n        let mut items = Vec::new();\n        while bytes[*at] != b']' {\n            if bytes[*at] == b',' {\n                *at += 1;\n            }\n            // Poziv sam pomeri mesto preko cele stavke.\n            items.push(item(text, at));\n        }\n        // Preskoči i zatvorenu, da pozivalac nastavi iza ovog spiska.\n        *at += 1;\n        NestedInteger::List(items)\n    }\n\n    item(&s, &mut 0)\n}\n",
  "slices": "use leetcode_types::NestedInteger;\n\npub fn deserialize(s: String) -> NestedInteger {\n    /// Tekst je uvek tačno jedna cela stavka.\n    fn build(text: &str) -> NestedInteger {\n        // Nema zagrade na početku: ceo komad je jedan broj, možda sa minusom.\n        let Some(rest) = text.strip_prefix('[') else {\n            return NestedInteger::Int(text.parse().unwrap());\n        };\n        // Poslednji znak je zagrada koja zatvara baš ovu prvu.\n        let inside = &rest[..rest.len() - 1];\n        let mut items = Vec::new();\n        // Bez ove provere bi prazan tekst otišao u čitanje broja.\n        if inside.is_empty() {\n            return NestedInteger::List(items);\n        }\n        let mut depth = 0;\n        let mut start = 0;\n        for (i, byte) in inside.bytes().enumerate() {\n            match byte {\n                b'[' => depth += 1,\n                b']' => depth -= 1,\n                // Samo zarez van svih unutrašnjih zagrada razdvaja stavke.\n                b',' if depth == 0 => {\n                    items.push(build(&inside[start..i]));\n                    start = i + 1;\n                }\n                _ => {}\n            }\n        }\n        // Iza poslednje stavke nema zareza, pa ona ostaje za kraj.\n        items.push(build(&inside[start..]));\n        NestedInteger::List(items)\n    }\n\n    build(&s)\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 10,
    "slices": 109.5,
    "recursion": 109.3,
    "open_stack": 158.9,
    "digits": 156.5
   },
   {
    "n": 100,
    "slices": 1672,
    "recursion": 1140.7,
    "open_stack": 1305.7,
    "digits": 1118
   },
   {
    "n": 1000,
    "slices": 24205.3,
    "recursion": 10855.5,
    "open_stack": 11397.6,
    "digits": 9574.1
   },
   {
    "n": 10000,
    "slices": 614607.9,
    "recursion": 108008.6,
    "open_stack": 109035.8,
    "digits": 90480.8
   },
   {
    "n": 50000,
    "slices": 7655798.5,
    "recursion": 542472.5,
    "open_stack": 532066.5,
    "digits": 439821.3
   }
  ],
  "flat": [
   {
    "n": 10,
    "slices": 94.8,
    "recursion": 99.3,
    "open_stack": 137.7,
    "digits": 138.8
   },
   {
    "n": 100,
    "slices": 913.9,
    "recursion": 896.9,
    "open_stack": 906.1,
    "digits": 762
   },
   {
    "n": 1000,
    "slices": 6339.8,
    "recursion": 6044.3,
    "open_stack": 5941.6,
    "digits": 4544.4
   },
   {
    "n": 10000,
    "slices": 60962.6,
    "recursion": 58229.2,
    "open_stack": 54992.2,
    "digits": 41566.3
   },
   {
    "n": 50000,
    "slices": 293039.4,
    "recursion": 281318.4,
    "open_stack": 241077,
    "digits": 175174.2
   }
  ],
  "deep": [
   {
    "n": 10,
    "slices": 263.2,
    "recursion": 245.2,
    "open_stack": 418.4,
    "digits": 421.3
   },
   {
    "n": 100,
    "slices": 6534.6,
    "recursion": 3617.9,
    "open_stack": 2288.4,
    "digits": 2291.3
   },
   {
    "n": 1000,
    "slices": 306422.4,
    "recursion": 42897.3,
    "open_stack": 21295.9,
    "digits": 21320.8
   },
   {
    "n": 10000,
    "slices": 26768355.3,
    "recursion": 388884.2,
    "open_stack": 221610,
    "digits": 210404
   },
   {
    "n": 50000,
    "slices": 663301091,
    "recursion": 1718168,
    "open_stack": 1047614.2,
    "digits": 1048370.8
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
     "Stack",
     "stek.html"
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
     "Divide and conquer",
     "podeli-pa-vladaj.html"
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
     "enum",
     "enum.html"
    ],
    [
     "let else",
     "let-else.html"
    ],
    [
     "match",
     "match.html"
    ],
    [
     "matches!",
     "matches.html"
    ],
    [
     "match guards",
     "match-sa-uslovom.html"
    ],
    [
     "mem::replace",
     "mem-replace.html"
    ],
    [
     "mem::take",
     "mem-take.html"
    ],
    [
     "parse",
     "parse.html"
    ],
    [
     "push and pop",
     "push-i-pop.html"
    ],
    [
     "strip_prefix",
     "strip-prefix.html"
    ]
   ]
  ]
 ]
};
