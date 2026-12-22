// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "bidirectional": "use std::collections::HashSet;\nuse std::hash::{BuildHasherDefault, Hasher};\nuse std::mem;\n\npub fn ladder_length(begin_word: String, end_word: String, word_list: Vec<String>) -> i32 {\n    // Reč je ovde broj, pa je dovoljan jednostavan heš: pomnoži\n    // neparnim brojem i spusti gornje bitove dole, u indeks tabele.\n    #[derive(Default)]\n    struct Mix(u64);\n    impl Hasher for Mix {\n        fn finish(&self) -> u64 {\n            self.0\n        }\n        fn write(&mut self, _: &[u8]) {\n            unreachable!(\"ključevi su samo u64\")\n        }\n        fn write_u64(&mut self, x: u64) {\n            let h = x.wrapping_mul(0x9E37_79B9_7F4A_7C15);\n            self.0 = h ^ (h >> 29);\n        }\n    }\n    type Set = HashSet<u64, BuildHasherDefault<Mix>>;\n    // Slovo na mestu i zauzima bitove 5i..5i+5; 10 slova staje u 50.\n    fn code(word: &str) -> u64 {\n        let mut c = 0;\n        for (i, b) in word.bytes().enumerate() {\n            c |= u64::from(b - b'a') << (5 * i);\n        }\n        c\n    }\n\n    let len = begin_word.len();\n    let mut unseen: Set = word_list.iter().map(|w| code(w)).collect();\n    let (begin, end) = (code(&begin_word), code(&end_word));\n    // Cilj odmah prelazi u svoj talas; ako ga nema, nema ni niza.\n    if !unseen.remove(&end) {\n        return 0;\n    }\n    unseen.remove(&begin);\n    // Dva talasa: reči do kojih se stiglo sa jedne i sa druge strane.\n    let mut front = Set::default();\n    front.insert(begin);\n    let mut back = Set::default();\n    back.insert(end);\n    let mut next = Set::default();\n    // Broj reči u nizu koji bi se dobio sledećim spajanjem.\n    let mut steps = 1;\n    while !front.is_empty() && !back.is_empty() {\n        // Širi se manji talas: on ima manje reči da isproba.\n        if front.len() > back.len() {\n            mem::swap(&mut front, &mut back);\n        }\n        steps += 1;\n        next.clear();\n        for &word in &front {\n            for i in 0..len {\n                // Reč bez slova na mestu i; ostaje da se upiše novo.\n                let hole = word & !(31 << (5 * i));\n                for c in 0..26 {\n                    let candidate = hole | c << (5 * i);\n                    // Kandidat iz drugog talasa: talasi su se dodirnuli.\n                    if back.contains(&candidate) {\n                        return steps;\n                    }\n                    // remove je i provera i oznaka „posećeno“.\n                    if unseen.remove(&candidate) {\n                        next.insert(candidate);\n                    }\n                }\n            }\n        }\n        // Novi sloj postaje talas; stari ostaje kao prazan niz za sledeći.\n        mem::swap(&mut front, &mut next);\n    }\n    // Jedan talas je presahnuo pre susreta: puta nema.\n    0\n}\n",
  "letter_swap": "use std::collections::{HashSet, VecDeque};\n\npub fn ladder_length(begin_word: String, end_word: String, word_list: Vec<String>) -> i32 {\n    let end = end_word.as_bytes();\n    // Skup reči do kojih se još nije stiglo. Reči se ne kopiraju:\n    // skup drži samo poglede na bajtove iz word_list.\n    let mut unseen: HashSet<&[u8]> = word_list.iter().map(|w| w.as_bytes()).collect();\n    if !unseen.contains(end) {\n        return 0; // cilj nije u rečniku\n    }\n    // Početna reč može da bude i u rečniku; ne sme da se vrati u red.\n    unseen.remove(begin_word.as_bytes());\n    let mut queue = VecDeque::from([(begin_word.as_bytes(), 1)]);\n    // Jedan radni niz za sve kandidate, da se ne zauzima memorija.\n    let mut buf = Vec::new();\n    while let Some((word, steps)) = queue.pop_front() {\n        buf.clear();\n        buf.extend_from_slice(word);\n        for i in 0..buf.len() {\n            let old = buf[i];\n            for c in b'a'..=b'z' {\n                buf[i] = c;\n                // take vraća reč iz skupa i izbacuje je: to je i\n                // provera i oznaka „posećeno“ u jednom koraku.\n                let Some(next) = unseen.take(&buf[..]) else {\n                    continue;\n                };\n                if next == end {\n                    return steps + 1;\n                }\n                queue.push_back((next, steps + 1));\n            }\n            buf[i] = old; // vrati slovo pre prelaska na sledeće mesto\n        }\n    }\n    0\n}\n",
  "pairwise_scan": "use std::collections::VecDeque;\n\npub fn ladder_length(begin_word: String, end_word: String, word_list: Vec<String>) -> i32 {\n    // Da li se dve reči iste dužine razlikuju u tačno jednom slovu.\n    // Staje čim nađe drugu razliku.\n    fn one_apart(a: &[u8], b: &[u8]) -> bool {\n        let mut diff = 0;\n        for (x, y) in a.iter().zip(b) {\n            if x != y {\n                diff += 1;\n                if diff > 1 {\n                    return false;\n                }\n            }\n        }\n        diff == 1\n    }\n\n    let (begin, end) = (begin_word.as_bytes(), end_word.as_bytes());\n    // Reči do kojih se još nije stiglo. Posećena reč se iz spiska\n    // izbacuje, pa se svaka obradi najviše jednom. Početna je već\n    // posećena, i ne sme da se vrati u red kao nečiji sused.\n    let mut left: Vec<&[u8]> = word_list\n        .iter()\n        .map(|w| w.as_bytes())\n        .filter(|&w| w != begin)\n        .collect();\n    if !left.contains(&end) {\n        return 0; // cilj nije u rečniku, pa do njega nema koraka\n    }\n    // U redu su parovi (reč, broj reči u nizu do nje).\n    let mut queue = VecDeque::from([(begin, 1)]);\n    while let Some((word, steps)) = queue.pop_front() {\n        let mut i = 0;\n        // Svaka neposećena reč se poredi sa tekućom.\n        while i < left.len() {\n            if !one_apart(word, left[i]) {\n                i += 1;\n                continue;\n            }\n            // Sused: izlazi iz spiska; na mesto i dolazi poslednja reč,\n            // pa se i ne povećava.\n            let next = left.swap_remove(i);\n            if next == end {\n                return steps + 1;\n            }\n            queue.push_back((next, steps + 1));\n        }\n    }\n    0 // red je prazan, a cilj nije dostignut\n}\n",
  "wildcard_buckets": "use std::collections::{HashMap, HashSet, VecDeque};\n\npub fn ladder_length(begin_word: String, end_word: String, word_list: Vec<String>) -> i32 {\n    // Obrazac reči sa zvezdicom na mestu i: „hot“, i = 1 daje „h*t“.\n    fn pattern(word: &[u8], i: usize) -> Vec<u8> {\n        let mut key = word.to_vec();\n        key[i] = b'*';\n        key\n    }\n\n    let end = end_word.as_bytes();\n    let words: Vec<&[u8]> = word_list.iter().map(|w| w.as_bytes()).collect();\n    if !words.contains(&end) {\n        return 0;\n    }\n    // Svaka reč ulazi u onoliko kanti koliko ima slova. Dve reči su\n    // susedi tačno kad dele bar jednu kantu.\n    let mut buckets: HashMap<Vec<u8>, Vec<&[u8]>> = HashMap::new();\n    for &w in &words {\n        for i in 0..w.len() {\n            buckets.entry(pattern(w, i)).or_default().push(w);\n        }\n    }\n    // Reči koje su već bile u redu, uključujući i početnu.\n    let mut seen = HashSet::from([begin_word.as_bytes()]);\n    let mut queue = VecDeque::from([(begin_word.as_bytes(), 1)]);\n    while let Some((word, steps)) = queue.pop_front() {\n        for i in 0..word.len() {\n            // Kanta se isprazni pri prvom čitanju: svi njeni članovi\n            // su sada u redu ili posećeni, pa drugi put ne bi dala ništa.\n            let Some(group) = buckets.remove(&pattern(word, i)) else {\n                continue;\n            };\n            for next in group {\n                // insert vraća false ako je reč već bila tu.\n                if !seen.insert(next) {\n                    continue;\n                }\n                if next == end {\n                    return steps + 1;\n                }\n                queue.push_back((next, steps + 1));\n            }\n        }\n    }\n    0\n}\n"
 },
 "bench": {
  "dense": [
   {
    "n": 10,
    "pairwise_scan": 754.3,
    "letter_swap": 16772,
    "wildcard_buckets": 12600.1,
    "bidirectional": 5314.6
   },
   {
    "n": 30,
    "pairwise_scan": 2054.2,
    "letter_swap": 15676.2,
    "wildcard_buckets": 34788,
    "bidirectional": 5142.9
   },
   {
    "n": 100,
    "pairwise_scan": 5695.2,
    "letter_swap": 24897.2,
    "wildcard_buckets": 111462.7,
    "bidirectional": 10236.6
   },
   {
    "n": 300,
    "pairwise_scan": 28359.8,
    "letter_swap": 49225,
    "wildcard_buckets": 304901.7,
    "bidirectional": 17704.9
   },
   {
    "n": 1000,
    "pairwise_scan": 269645.8,
    "letter_swap": 223837.6,
    "wildcard_buckets": 1103879.4,
    "bidirectional": 52060.3
   },
   {
    "n": 3000,
    "pairwise_scan": 4885072.4,
    "letter_swap": 1287836.6,
    "wildcard_buckets": 2561243.1,
    "bidirectional": 167241
   },
   {
    "n": 5000,
    "pairwise_scan": 26268645,
    "letter_swap": 5749228.8,
    "wildcard_buckets": 4930362.2,
    "bidirectional": 283885.8
   }
  ],
  "sparse": [
   {
    "n": 10,
    "pairwise_scan": 1152.6,
    "letter_swap": 81974.4,
    "wildcard_buckets": 31459.6,
    "bidirectional": 21935.4
   },
   {
    "n": 30,
    "pairwise_scan": 3084.1,
    "letter_swap": 86312.6,
    "wildcard_buckets": 76674.3,
    "bidirectional": 24012.4
   },
   {
    "n": 100,
    "pairwise_scan": 7894.9,
    "letter_swap": 87096,
    "wildcard_buckets": 236418.7,
    "bidirectional": 30843.4
   },
   {
    "n": 300,
    "pairwise_scan": 21902,
    "letter_swap": 100294.6,
    "wildcard_buckets": 656301.5,
    "bidirectional": 35840.8
   },
   {
    "n": 1000,
    "pairwise_scan": 60274.2,
    "letter_swap": 140273.3,
    "wildcard_buckets": 2488306.1,
    "bidirectional": 64484.4
   },
   {
    "n": 3000,
    "pairwise_scan": 205283.5,
    "letter_swap": 278139.8,
    "wildcard_buckets": 11081848.5,
    "bidirectional": 164171.4
   },
   {
    "n": 5000,
    "pairwise_scan": 359966.2,
    "letter_swap": 413643.2,
    "wildcard_buckets": 16207730.5,
    "bidirectional": 255556
   }
  ],
  "none": [
   {
    "n": 10,
    "pairwise_scan": 644.6,
    "letter_swap": 4923.3,
    "wildcard_buckets": 10469.6,
    "bidirectional": 1836
   },
   {
    "n": 30,
    "pairwise_scan": 1105.2,
    "letter_swap": 6309.4,
    "wildcard_buckets": 33652.7,
    "bidirectional": 2543.5
   },
   {
    "n": 100,
    "pairwise_scan": 3375.2,
    "letter_swap": 12400.6,
    "wildcard_buckets": 109432.3,
    "bidirectional": 6180.5
   },
   {
    "n": 300,
    "pairwise_scan": 15018.8,
    "letter_swap": 28706.9,
    "wildcard_buckets": 295328.7,
    "bidirectional": 13993.9
   },
   {
    "n": 1000,
    "pairwise_scan": 2525390,
    "letter_swap": 3418983.1,
    "wildcard_buckets": 1611936.9,
    "bidirectional": 41954.2
   },
   {
    "n": 3000,
    "pairwise_scan": 14797110,
    "letter_swap": 13072516,
    "wildcard_buckets": 4239246.5,
    "bidirectional": 126229.4
   },
   {
    "n": 5000,
    "pairwise_scan": 36896617.1,
    "letter_swap": 20570607.5,
    "wildcard_buckets": 6840349.5,
    "bidirectional": 212519.6
   }
  ]
 },
 "concepts": [
  [
   "Teme",
   [
    [
     "Graph",
     "graf.html"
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
     "Bidirectional BFS",
     "dvosmerna-pretraga-u-sirinu.html"
    ],
    [
     "Breadth-first search",
     "pretraga-u-sirinu.html"
    ],
    [
     "Canonical form",
     "kanonski-oblik.html"
    ],
    [
     "Pattern buckets",
     "kante-po-obrascu.html"
    ]
   ]
  ],
  [
   "Strukture podataka",
   [
    [
     "Graph",
     "graf.html"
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
     "VecDeque",
     "vecdeque.html"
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
     "entry",
     "entry.html"
    ],
    [
     "Hasher and BuildHasherDefault",
     "hasher-i-buildhasherdefault.html"
    ],
    [
     "let else",
     "let-else.html"
    ],
    [
     "mem::swap",
     "mem-swap.html"
    ],
    [
     "or_default",
     "or-default.html"
    ],
    [
     "swap_remove",
     "swap-remove.html"
    ],
    [
     "zip",
     "zip.html"
    ]
   ]
  ]
 ]
};
