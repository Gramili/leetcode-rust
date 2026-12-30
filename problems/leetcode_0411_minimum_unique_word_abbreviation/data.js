// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "all_masks": "pub fn min_abbreviation(target: String, dictionary: Vec<String>) -> String {\n    let word = target.as_bytes();\n    let n = word.len();\n\n    // Bit i je upaljen gde se reč razlikuje od target na mestu i.\n    let difference = |other: &String| {\n        let pairs = other.bytes().zip(word).enumerate();\n        pairs.fold(0_u32, |d, (i, (a, &b))| d | u32::from(a != b) << i)\n    };\n    // Skraćenica određuje dužinu reči, pa ostale dužine nikad ne smetaju.\n    let same_length = dictionary.iter().filter(|w| w.len() == n);\n    let diffs: Vec<u32> = same_length.map(difference).collect();\n\n    let all = (1_u32 << n) - 1;\n    let length = |kept: u32| {\n        let hidden = all & !kept;\n        // početak grupe: slovo je sakriveno, a ono pre njega nije\n        let groups = hidden & !(hidden << 1);\n        kept.count_ones() + groups.count_ones()\n    };\n\n    // Cela reč uvek vredi, jer je zadatak ne stavlja u rečnik.\n    let (mut best, mut shortest) = (all, n as u32);\n    for kept in 0..all {\n        let now = length(kept);\n        // Dužina je dva brojanja bitova, a rečnik može da ima hiljadu\n        // reči, pa se ona proverava prva.\n        if now < shortest && diffs.iter().all(|d| d & kept != 0) {\n            (best, shortest) = (kept, now);\n        }\n    }\n\n    // Tekst se pravi samo jednom, za pobednika.\n    let (mut text, mut run) = (String::new(), 0);\n    for (i, letter) in target.chars().enumerate() {\n        if best >> i & 1 == 0 {\n            run += 1;\n            continue;\n        }\n        if run > 0 {\n            text += &run.to_string();\n            run = 0;\n        }\n        text.push(letter);\n    }\n    if run > 0 {\n        text += &run.to_string();\n    }\n    text\n}\n",
  "by_length": "pub fn min_abbreviation(target: String, dictionary: Vec<String>) -> String {\n    /// Dužina skraćenice: računa se svako zadržano slovo, i od svake grupe\n    /// sakrivenih samo prvo. Ceo broj je zato jedan znak.\n    fn length(n: usize, kept: u32) -> usize {\n        let stays = |i: usize| kept >> i & 1 == 1;\n        (0..n)\n            .filter(|&i| stays(i) || i == 0 || stays(i - 1))\n            .count()\n    }\n\n    /// Skraćenica za izbor slova koja ostaju.\n    fn shorten(word: &str, kept: u32) -> String {\n        let (mut text, mut run) = (String::new(), 0);\n        for (i, letter) in word.chars().enumerate() {\n            if kept >> i & 1 == 0 {\n                run += 1;\n                continue;\n            }\n            if run > 0 {\n                text += &run.to_string();\n                run = 0;\n            }\n            text.push(letter);\n        }\n        // grupa na samom kraju nema slovo iza sebe\n        if run > 0 {\n            text += &run.to_string();\n        }\n        text\n    }\n\n    /// Da li skraćenica odgovara reči: zadatak 408, dva pokazivača.\n    fn fits(word: &[u8], abbr: &str) -> bool {\n        let (mut at, mut skip) = (0, 0);\n        for c in abbr.bytes() {\n            if c.is_ascii_digit() {\n                skip = skip * 10 + usize::from(c - b'0');\n                continue;\n            }\n            at += skip;\n            skip = 0;\n            if word.get(at) != Some(&c) {\n                return false;\n            }\n            at += 1;\n        }\n        // ovde otpadaju i reči druge dužine\n        at + skip == word.len()\n    }\n\n    // Čuva se samo izbor: dva miliona gotovih tekstova bi zauzelo mnogo\n    // više od dva miliona parova brojeva.\n    let n = target.len();\n    let mut order: Vec<(usize, u32)> = (0..1 << n).map(|kept| (length(n, kept), kept)).collect();\n    order.sort_unstable();\n\n    for (_, kept) in order {\n        let abbr = shorten(&target, kept);\n        // jedna reč kojoj odgovara je dovoljna da otpadne\n        if !dictionary.iter().any(|w| fits(w.as_bytes(), &abbr)) {\n            return abbr;\n        }\n    }\n    // Samo ako je i cela reč u rečniku, a zadatak to isključuje.\n    target\n}\n",
  "pruned_search": "pub fn min_abbreviation(target: String, dictionary: Vec<String>) -> String {\n    struct Search {\n        /// Maske razlika, po jedna za svaku reč iste dužine.\n        diffs: Vec<u32>,\n        /// Jedinica za svako slovo reči.\n        all: u32,\n        /// Najbolji izbor do sada, i njegova dužina.\n        best: u32,\n        shortest: u32,\n    }\n\n    impl Search {\n        /// `kept` su zadržana slova, a `banned` ona koja su već probana u\n        /// ranijoj grani, pa se ovde ne smeju ponovo uzeti.\n        fn extend(&mut self, kept: u32, mut banned: u32) {\n            let hidden = self.all & !kept;\n            let groups = hidden & !(hidden << 1);\n            let length = kept.count_ones() + groups.count_ones();\n            // Novo zadržano slovo nikad ne skraćuje skraćenicu.\n            if length >= self.shortest {\n                return;\n            }\n            // Prva reč koju zadržana slova ne razdvajaju.\n            let open = self.diffs.iter().find(|d| *d & kept == 0);\n            let Some(&open) = open else {\n                (self.best, self.shortest) = (kept, length);\n                return;\n            };\n            // Bar jedno od ovih slova mora da ostane.\n            let mut choices = open & !banned;\n            while choices != 0 {\n                let bit = choices & choices.wrapping_neg();\n                self.extend(kept | bit, banned);\n                banned |= bit;\n                choices ^= bit;\n            }\n        }\n    }\n\n    let word = target.as_bytes();\n    let n = word.len();\n    // Bit i je upaljen gde se reč razlikuje od target na mestu i.\n    let difference = |other: &String| {\n        let pairs = other.bytes().zip(word).enumerate();\n        pairs.fold(0_u32, |d, (i, (a, &b))| d | u32::from(a != b) << i)\n    };\n    // Skraćenica određuje dužinu reči, pa ostale dužine nikad ne smetaju.\n    let same_length = dictionary.iter().filter(|w| w.len() == n);\n    let diffs: Vec<u32> = same_length.map(difference).collect();\n    let all = (1_u32 << n) - 1;\n    // Cela reč uvek vredi, jer je zadatak ne stavlja u rečnik.\n    let shortest = n as u32;\n    let best = all;\n    let mut search = Search {\n        diffs,\n        all,\n        best,\n        shortest,\n    };\n    search.extend(0, 0);\n\n    // Tekst se pravi samo jednom, za pobednika.\n    let (mut text, mut run) = (String::new(), 0);\n    for (i, letter) in target.chars().enumerate() {\n        if search.best >> i & 1 == 0 {\n            run += 1;\n            continue;\n        }\n        if run > 0 {\n            text += &run.to_string();\n            run = 0;\n        }\n        text.push(letter);\n    }\n    if run > 0 {\n        text += &run.to_string();\n    }\n    text\n}\n"
 },
 "bench": {
  "one": [
   {
    "n": 5,
    "by_length": 668.2,
    "all_masks": 320.4,
    "pruned_search": 193.8,
    "nodes": 5
   },
   {
    "n": 8,
    "by_length": 8375,
    "all_masks": 2362.2,
    "pruned_search": 226.2,
    "nodes": 8
   },
   {
    "n": 11,
    "by_length": 79204.9,
    "all_masks": 11604.7,
    "pruned_search": 263.6,
    "nodes": 11
   },
   {
    "n": 14,
    "by_length": 774706.9,
    "all_masks": 91536.7,
    "pruned_search": 322.9,
    "nodes": 14
   },
   {
    "n": 17,
    "by_length": 8074333.4,
    "all_masks": 730944.8,
    "pruned_search": 384.9,
    "nodes": 17
   },
   {
    "n": 21,
    "by_length": 164768209.2,
    "all_masks": 11712680.2,
    "pruned_search": 645.6,
    "nodes": 21
   }
  ],
  "random": [
   {
    "n": 5,
    "by_length": 31710.3,
    "all_masks": 22715.6,
    "pruned_search": 22643.2,
    "nodes": 12
   },
   {
    "n": 8,
    "by_length": 170023,
    "all_masks": 37681.1,
    "pruned_search": 26308.4,
    "nodes": 83
   },
   {
    "n": 11,
    "by_length": 1324999.1,
    "all_masks": 106979,
    "pruned_search": 59739.7,
    "nodes": 531
   },
   {
    "n": 14,
    "by_length": 1067013.2,
    "all_masks": 125019.6,
    "pruned_search": 17037.7,
    "nodes": 579
   },
   {
    "n": 17,
    "by_length": 8053163.8,
    "all_masks": 733502.5,
    "pruned_search": 2667.8,
    "nodes": 144
   },
   {
    "n": 21,
    "by_length": 160647880.2,
    "all_masks": 11697996.8,
    "pruned_search": 588,
    "nodes": 11
   }
  ],
  "close": [
   {
    "n": 5,
    "by_length": 31023.3,
    "all_masks": 22628.6,
    "pruned_search": 22372.3,
    "nodes": 6
   },
   {
    "n": 8,
    "by_length": 102412.3,
    "all_masks": 25592.8,
    "pruned_search": 23363.8,
    "nodes": 16
   },
   {
    "n": 11,
    "by_length": 750049.2,
    "all_masks": 42162.4,
    "pruned_search": 25678.8,
    "nodes": 30
   },
   {
    "n": 14,
    "by_length": 6192087.7,
    "all_masks": 128519.1,
    "pruned_search": 5629,
    "nodes": 61
   },
   {
    "n": 17,
    "by_length": 23682695.2,
    "all_masks": 849446.5,
    "pruned_search": 2167.2,
    "nodes": 51
   },
   {
    "n": 21,
    "by_length": 158451269.5,
    "all_masks": 11683662.2,
    "pruned_search": 540.3,
    "nodes": 2
   }
  ]
 },
 "concepts": [
  [
   "Teme",
   [
    [
     "Bit manipulation",
     "operacije-nad-bitovima.html"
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
     "Brute force",
     "gruba-sila.html"
    ],
    [
     "Pruning",
     "odsecanje.html"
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
     "Bitmask",
     "bitmaska.html"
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
     "Bit shifts",
     "pomeranje-bitova.html"
    ],
    [
     "fold",
     "fold.html"
    ],
    [
     "get",
     "get.html"
    ],
    [
     "let else",
     "let-else.html"
    ],
    [
     "trailing_zeros and count_ones",
     "trailing-zeros-i-count-ones.html"
    ],
    [
     "wrapping_neg",
     "wrapping-neg.html"
    ],
    [
     "zip",
     "zip.html"
    ]
   ]
  ]
 ]
};
