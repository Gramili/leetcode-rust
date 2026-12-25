// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "first_excess": "pub fn remove_invalid_parentheses(s: String) -> Vec<String> {\n    /// Sve pre `scan` je već u redu, a pre `last` se više ne briše.\n    /// U drugom čitanju je tekst obrnut, pa `open` i `close` menjaju uloge.\n    fn fix(\n        text: &[u8],\n        scan: usize,\n        last: usize,\n        (open, close): (u8, u8),\n        found: &mut Vec<String>,\n    ) {\n        let mut balance = 0;\n        for i in scan..text.len() {\n            if text[i] == open {\n                balance += 1;\n            } else if text[i] == close {\n                balance -= 1;\n            }\n            if balance >= 0 {\n                continue;\n            }\n            // Višak do mesta i: jedna od zatvorenih do tu mora da ode.\n            for j in last..=i {\n                // Iz niza istih briše se prva; ostale daju isti tekst.\n                if text[j] == close && (j == last || text[j - 1] != close) {\n                    let shorter = [&text[..j], &text[j + 1..]].concat();\n                    // Znak iza mesta i se pomerio za jedno ulevo.\n                    fix(&shorter, i, j, (open, close), found);\n                }\n            }\n            return;\n        }\n        // Do kraja nema viška u ovom smeru.\n        let turned: Vec<u8> = text.iter().rev().copied().collect();\n        if open == b'(' {\n            fix(&turned, 0, 0, (close, open), found);\n        } else {\n            // Obrnut dvaput: opet je u početnom redosledu.\n            found.push(turned.into_iter().map(char::from).collect());\n        }\n    }\n\n    let mut found = Vec::new();\n    fix(s.as_bytes(), 0, 0, (b'(', b')'), &mut found);\n    found\n}\n",
  "keep_or_skip": "pub fn remove_invalid_parentheses(s: String) -> Vec<String> {\n    struct Search<'a> {\n        s: &'a [u8],\n        /// Tekst koji se upravo gradi; jedan za celu pretragu.\n        kept: String,\n        found: Vec<String>,\n    }\n\n    impl Search<'_> {\n        /// Odlučuje o znaku na mestu `at`, pa rekurzijom o ostalima.\n        fn choose(\n            &mut self,\n            at: usize,\n            // koliko je zagrada do sada otvoreno, a nije zatvoreno\n            open: usize,\n            // koliko još `(` i koliko još `)` mora da se obriše\n            left: usize,\n            right: usize,\n            // da li je prethodni znak obrisan\n            skipped: bool,\n        ) {\n            let Some(&c) = self.s.get(at) else {\n                // Višak je obrisan i nijedna zagrada nije ostala otvorena.\n                if open + left + right == 0 {\n                    self.found.push(self.kept.clone());\n                }\n                return;\n            };\n            // Od istih susednih zagrada brišu se samo prve. Zato znak\n            // iza istog takvog, koji je ostao, više ne sme da se briše.\n            let same = at > 0 && self.s[at - 1] == c;\n            if skipped || !same {\n                if c == b'(' && left > 0 {\n                    self.choose(at + 1, open, left - 1, right, true);\n                }\n                if c == b')' && right > 0 {\n                    self.choose(at + 1, open, left, right - 1, true);\n                }\n            }\n            let open = match c {\n                b'(' => open + 1,\n                // Nema šta da zatvori, pa ne može da ostane.\n                b')' if open == 0 => return,\n                b')' => open - 1,\n                _ => open,\n            };\n            self.kept.push(char::from(c));\n            self.choose(at + 1, open, left, right, false);\n            self.kept.pop();\n        }\n    }\n\n    // Koliko je zagrada viška: `)` bez para i `(` bez para.\n    let (mut left, mut right) = (0, 0);\n    for c in s.bytes() {\n        match c {\n            b'(' => left += 1,\n            b')' if left == 0 => right += 1,\n            b')' => left -= 1,\n            _ => {}\n        }\n    }\n    let mut search = Search {\n        s: s.as_bytes(),\n        kept: String::with_capacity(s.len()),\n        found: Vec::new(),\n    };\n    search.choose(0, 0, left, right, false);\n    search.found\n}\n",
  "levels": "use std::collections::HashSet;\n\npub fn remove_invalid_parentheses(s: String) -> Vec<String> {\n    /// Brojač otvorenih: nikad ispod nule, a na kraju tačno nula.\n    fn valid(text: &str) -> bool {\n        let mut open = 0;\n        for c in text.bytes() {\n            match c {\n                b'(' => open += 1,\n                b')' if open == 0 => return false,\n                b')' => open -= 1,\n                _ => {} // slova ne utiču na zagrade\n            }\n        }\n        open == 0\n    }\n\n    // Svi različiti tekstovi iz kojih je obrisan isti broj zagrada.\n    let mut level = HashSet::from([s]);\n    loop {\n        let good = level.iter().filter(|text| valid(text)).cloned();\n        let good: Vec<String> = good.collect();\n        // Prvi nivo koji ima ispravan tekst je i najmanji broj brisanja.\n        // Bez zagrada je svaki tekst ispravan, pa se petlja završava.\n        if !good.is_empty() {\n            return good;\n        }\n        let mut next = HashSet::new();\n        for text in &level {\n            for (i, c) in text.char_indices() {\n                if c == '(' || c == ')' {\n                    // Skup sam odbaci tekst do kog se stiglo i drugim\n                    // redosledom brisanja.\n                    next.insert([&text[..i], &text[i + 1..]].concat());\n                }\n            }\n        }\n        level = next;\n    }\n}\n",
  "two_sides": "pub fn remove_invalid_parentheses(s: String) -> Vec<String> {\n    /// Svi najmanji skupovi mesta čijim brisanjem nestaje višak zagrada\n    /// `close`. Skup mesta je jedan broj: bit i je mesto i.\n    fn removals(open: u32, close: u32) -> Vec<u32> {\n        // Prva u svakom nizu istih: neposredno pre nje nije ista takva.\n        let starts = close & !(close << 1);\n        let (mut ways, mut longer) = (vec![0], Vec::new());\n        let mut balance = 0;\n        let mut rest = open | close;\n        while rest != 0 {\n            // Sledeća zagrada sleva je najniži preostali bit.\n            let bit = rest & rest.wrapping_neg();\n            rest ^= bit;\n            if open & bit != 0 {\n                balance += 1;\n                continue;\n            }\n            if balance > 0 {\n                balance -= 1;\n                continue;\n            }\n            // Višak: svaki skup dobija još jedno mesto, najdalje ovo.\n            // Posle brisanja je opet sve u redu, balance ostaje nula.\n            let until = close & (bit | (bit - 1));\n            for &removed in &ways {\n                // Desno od poslednjeg obrisanog: početak nekog niza istih,\n                // ili nastavak niza iz kog je upravo obrisano.\n                let gap = u32::leading_zeros(removed);\n                let behind = u32::MAX.checked_shr(gap).unwrap_or(0);\n                let mut free = until & !behind & (starts | removed << 1);\n                while free != 0 {\n                    longer.push(removed | (free & free.wrapping_neg()));\n                    free &= free - 1;\n                }\n            }\n            std::mem::swap(&mut ways, &mut longer);\n            longer.clear();\n        }\n        ways\n    }\n\n    let places = |wanted: u8| {\n        let bit = |(i, c)| u32::from(c == wanted) << i;\n        s.bytes().enumerate().map(bit).sum::<u32>()\n    };\n    let (open, close) = (places(b'('), places(b')'));\n    let closing = removals(open, close);\n    // Višak otvorenih je isto to, samo se čita zdesna: okrenu se bitovi.\n    let opening = removals(close.reverse_bits(), open.reverse_bits());\n\n    let mut found = Vec::with_capacity(closing.len() * opening.len());\n    for &right in &closing {\n        for &left in &opening {\n            let mut removed = right | left.reverse_bits();\n            // Prepiši delove između obrisanih mesta.\n            let (mut text, mut from) = (String::with_capacity(s.len()), 0);\n            while removed != 0 {\n                let at = removed.trailing_zeros() as usize;\n                text.push_str(&s[from..at]);\n                from = at + 1;\n                removed &= removed - 1;\n            }\n            text.push_str(&s[from..]);\n            found.push(text);\n        }\n    }\n    found\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 5,
    "levels": 1884.3,
    "keep_or_skip": 145.5,
    "first_excess": 226.9,
    "two_sides": 221.2
   },
   {
    "n": 10,
    "levels": 22869.1,
    "keep_or_skip": 391.3,
    "first_excess": 496.4,
    "two_sides": 379.7
   },
   {
    "n": 15,
    "levels": 194508.9,
    "keep_or_skip": 1089,
    "first_excess": 1200.3,
    "two_sides": 740.2
   },
   {
    "n": 20,
    "levels": 1703100.7,
    "keep_or_skip": 3209.3,
    "first_excess": 3174.5,
    "two_sides": 1675.7
   },
   {
    "n": 25,
    "levels": 7184989.7,
    "keep_or_skip": 6483.5,
    "first_excess": 6257.5,
    "two_sides": 3098
   }
  ],
  "few": [
   {
    "n": 5,
    "levels": 964,
    "keep_or_skip": 166.1,
    "first_excess": 214.1,
    "two_sides": 205
   },
   {
    "n": 10,
    "levels": 4177.9,
    "keep_or_skip": 347.2,
    "first_excess": 424.2,
    "two_sides": 308.2
   },
   {
    "n": 15,
    "levels": 9018.5,
    "keep_or_skip": 682.3,
    "first_excess": 699.7,
    "two_sides": 434.6
   },
   {
    "n": 20,
    "levels": 16965,
    "keep_or_skip": 1256.8,
    "first_excess": 1276.5,
    "two_sides": 643.5
   },
   {
    "n": 25,
    "levels": 24186.9,
    "keep_or_skip": 2073.7,
    "first_excess": 2001.5,
    "two_sides": 842.2
   }
  ],
  "most": [
   {
    "n": 5,
    "levels": 875.8,
    "keep_or_skip": 400.8,
    "first_excess": 478.5,
    "two_sides": 433.8
   },
   {
    "n": 10,
    "levels": 7979.7,
    "keep_or_skip": 825,
    "first_excess": 1130.2,
    "two_sides": 695.3
   },
   {
    "n": 15,
    "levels": 342310.3,
    "keep_or_skip": 3800.4,
    "first_excess": 4761.5,
    "two_sides": 2193.5
   },
   {
    "n": 20,
    "levels": 3484769.5,
    "keep_or_skip": 21237,
    "first_excess": 29472.9,
    "two_sides": 16018.5
   },
   {
    "n": 25,
    "levels": 5912508,
    "keep_or_skip": 25830.1,
    "first_excess": 37611.2,
    "two_sides": 21207.9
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
     "Bitmask",
     "bitmaska.html"
    ],
    [
     "Breadth-first search",
     "pretraga-u-sirinu.html"
    ],
    [
     "Counting",
     "prebrojavanje.html"
    ],
    [
     "Skipping duplicates",
     "preskakanje-duplikata.html"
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
     "Bit shifts",
     "pomeranje-bitova.html"
    ],
    [
     "join and concat",
     "join-i-concat.html"
    ],
    [
     "let else",
     "let-else.html"
    ],
    [
     "match guards",
     "match-sa-uslovom.html"
    ],
    [
     "mem::swap",
     "mem-swap.html"
    ],
    [
     "push and pop",
     "push-i-pop.html"
    ],
    [
     "trailing_zeros and count_ones",
     "trailing-zeros-i-count-ones.html"
    ],
    [
     "with_capacity",
     "with-capacity.html"
    ],
    [
     "wrapping_neg",
     "wrapping-neg.html"
    ]
   ]
  ]
 ]
};
