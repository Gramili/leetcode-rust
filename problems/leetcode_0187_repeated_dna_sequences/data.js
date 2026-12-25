// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "earlier_windows": "/// Prozor ide u odgovor tačno kad pre njega postoji **jedan** jednak.\n/// Nijedan: prvi put je viđen. Dva i više: već je upisan.\npub fn find_repeated_dna_sequences(s: String) -> Vec<String> {\n    let mut repeated = Vec::new();\n    // `end` je mesto iza prozora; za tekst kraći od 10 petlja je prazna\n    for end in 10..=s.len() {\n        let window = &s[end - 10..end];\n        let earlier = (10..end)\n            .filter(|&other| &s[other - 10..other] == window)\n            // posle drugog jednakog odluka se više ne menja\n            .take(2)\n            .count();\n        if earlier == 1 {\n            repeated.push(window.to_string());\n        }\n    }\n    repeated\n}\n",
  "sorted_codes": "/// Dva bita po slovu. Prozor koji sklizne za jedno slovo dobije broj iz\n/// prethodnog: pomeri, dopiši novo slovo, odseci ono koje je ispalo.\npub fn find_repeated_dna_sequences(s: String) -> Vec<String> {\n    const LETTERS: [char; 4] = ['A', 'C', 'T', 'G'];\n    const MASK: u32 = (1 << 20) - 1;\n\n    let mut codes = Vec::with_capacity(s.len());\n    let mut code = 0;\n    for (at, letter) in s.bytes().enumerate() {\n        // A 0, C 1, T 2, G 3: toliko vrede bitovi 1 i 2 u ASCII kodu\n        let pair = u32::from(letter >> 1) & 3;\n        code = ((code << 2) | pair) & MASK;\n        // prvih devet slova još ne čine ceo prozor\n        if at >= 9 {\n            codes.push(code);\n        }\n    }\n\n    codes.sort_unstable();\n    let decode = |code: u32| {\n        // prvo slovo prozora je u najvišem paru bitova\n        let pairs = (0..10).rev().map(|at| code >> (2 * at) & 3);\n        pairs.map(|pair| LETTERS[pair as usize]).collect()\n    };\n    codes\n        .chunk_by(|a, b| a == b)\n        // grupa od tri i više jednakih i dalje daje samo jedan tekst\n        .filter(|group| group.len() > 1)\n        .map(|group| decode(group[0]))\n        .collect()\n}\n",
  "text_counts": "use std::collections::HashMap;\n\n/// Svaki prozor se uveća u tabeli, a upiše u trenutku kad stigne do 2.\npub fn find_repeated_dna_sequences(s: String) -> Vec<String> {\n    // ključevi su pogledi na `s`, pa se slova ne prepisuju\n    let mut counts: HashMap<&str, u32> = HashMap::new();\n    let mut repeated = Vec::new();\n    // `end` je mesto iza prozora; za tekst kraći od 10 petlja je prazna\n    for end in 10..=s.len() {\n        let window = &s[end - 10..end];\n        let count = counts.entry(window).or_default();\n        *count += 1;\n        // tačno 2, a ne „bar 2“: treće pojavljivanje ne sme opet u odgovor\n        if *count == 2 {\n            repeated.push(window.to_string());\n        }\n    }\n    repeated\n}\n",
  "two_bit_table": "/// Isti klizni broj kao kod sortiranja, ali se ne čuva: odmah se pogleda\n/// njegovo mesto u tabeli i odluči da li prozor ide u odgovor.\npub fn find_repeated_dna_sequences(s: String) -> Vec<String> {\n    const MASK: usize = (1 << 20) - 1;\n\n    // 2^20 prozora po dva bita, po 32 u svakom u64: 2^15 brojeva, 256 KB\n    let mut table = vec![0_u64; 1 << 15];\n    let mut repeated = Vec::new();\n    let mut code = 0;\n    for (at, letter) in s.bytes().enumerate() {\n        // A 0, C 1, T 2, G 3: toliko vrede bitovi 1 i 2 u ASCII kodu\n        let pair = usize::from(letter >> 1) & 3;\n        code = ((code << 2) | pair) & MASK;\n        // prvih devet slova još ne čine ceo prozor\n        if at < 9 {\n            continue;\n        }\n        // gornjih 15 bitova bira u64, a donjih 5 mesto u njemu\n        let word = &mut table[code >> 5];\n        let shift = 2 * (code & 31);\n        match *word >> shift & 3 {\n            0b00 => *word |= 0b01 << shift, // prvi put\n            0b01 => {\n                // drugi put: upiši, i zapamti da je upisan\n                *word |= 0b10 << shift;\n                repeated.push(s[at - 9..=at].to_string());\n            }\n            _ => {} // treći put i dalje: već je u odgovoru\n        }\n    }\n    repeated\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 10,
    "earlier_windows": 77,
    "text_counts": 148.2,
    "sorted_codes": 112.8,
    "two_bit_table": 9581.5,
    "code_counts": 151.2,
    "sized_table": 202.7
   },
   {
    "n": 30,
    "earlier_windows": 657.4,
    "text_counts": 1945.3,
    "sorted_codes": 331.9,
    "two_bit_table": 9514.2,
    "code_counts": 1127.5,
    "sized_table": 321.3
   },
   {
    "n": 100,
    "earlier_windows": 9033.4,
    "text_counts": 7599.3,
    "sorted_codes": 1305.9,
    "two_bit_table": 9794.9,
    "code_counts": 4532.2,
    "sized_table": 724.7
   },
   {
    "n": 300,
    "earlier_windows": 86366.2,
    "text_counts": 27136.1,
    "sorted_codes": 4702.6,
    "two_bit_table": 10514.7,
    "code_counts": 16725.9,
    "sized_table": 1740.2
   },
   {
    "n": 1000,
    "earlier_windows": 955160.8,
    "text_counts": 99023.4,
    "sorted_codes": 16926.7,
    "two_bit_table": 13571.6,
    "code_counts": 57839.3,
    "sized_table": 7990.6
   },
   {
    "n": 3000,
    "earlier_windows": 8700681,
    "text_counts": 235772.6,
    "sorted_codes": 54792.4,
    "two_bit_table": 21651.9,
    "code_counts": 140878.4,
    "sized_table": 19421.7
   },
   {
    "n": 10000,
    "earlier_windows": 99387109,
    "text_counts": 872752,
    "sorted_codes": 199029.9,
    "two_bit_table": 49579.3,
    "code_counts": 510996.6,
    "sized_table": 60383.6
   },
   {
    "n": 100000,
    "earlier_windows": null,
    "text_counts": 10371064,
    "sorted_codes": 2549955,
    "two_bit_table": 580771.6,
    "code_counts": 5142372,
    "sized_table": 971840.7
   }
  ],
  "copies": [
   {
    "n": 10,
    "earlier_windows": 78.6,
    "text_counts": 154.8,
    "sorted_codes": 115.1,
    "two_bit_table": 9689.9,
    "code_counts": 157.4,
    "sized_table": 173
   },
   {
    "n": 30,
    "earlier_windows": 666.2,
    "text_counts": 1919.1,
    "sorted_codes": 341.8,
    "two_bit_table": 9756.9,
    "code_counts": 1163.9,
    "sized_table": 297.6
   },
   {
    "n": 100,
    "earlier_windows": 10043,
    "text_counts": 7747.9,
    "sorted_codes": 2241.7,
    "two_bit_table": 10756,
    "code_counts": 4916.8,
    "sized_table": 1197.5
   },
   {
    "n": 300,
    "earlier_windows": 89649.8,
    "text_counts": 23082.4,
    "sorted_codes": 12453.7,
    "two_bit_table": 15181.3,
    "code_counts": 14563.4,
    "sized_table": 5007.8
   },
   {
    "n": 1000,
    "earlier_windows": 667501.8,
    "text_counts": 61973.5,
    "sorted_codes": 34484.1,
    "two_bit_table": 21945.3,
    "code_counts": 38287.6,
    "sized_table": 12638.7
   },
   {
    "n": 3000,
    "earlier_windows": 2751577,
    "text_counts": 129885.8,
    "sorted_codes": 72714.4,
    "two_bit_table": 32308.4,
    "code_counts": 85060.2,
    "sized_table": 36711.3
   },
   {
    "n": 10000,
    "earlier_windows": 11456972,
    "text_counts": 373917,
    "sorted_codes": 154705.7,
    "two_bit_table": 49059.7,
    "code_counts": 220035,
    "sized_table": 45721.6
   },
   {
    "n": 100000,
    "earlier_windows": null,
    "text_counts": 3555795,
    "sorted_codes": 1084889.2,
    "two_bit_table": 283041.2,
    "code_counts": 1963887.3,
    "sized_table": 356219.8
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
     "Hash table",
     "hes-tabela.html"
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
     "Bit packing",
     "pakovanje-u-bite.html"
    ],
    [
     "Brute force",
     "gruba-sila.html"
    ],
    [
     "Direct addressing",
     "direktno-adresiranje.html"
    ],
    [
     "Hash table",
     "hes-tabela.html"
    ],
    [
     "Sliding window",
     "klizni-prozor.html"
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
     "Bit shifts",
     "pomeranje-bitova.html"
    ],
    [
     "chunk_by",
     "chunk-by.html"
    ],
    [
     "entry",
     "entry.html"
    ],
    [
     "or_default",
     "or-default.html"
    ]
   ]
  ]
 ]
};
