// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "prepend_words": "pub fn reverse_words(s: String) -> String {\n    let mut result = String::with_capacity(s.len());\n    for word in s.split_whitespace() {\n        // Razmak ide ispred svega što je već upisano, osim pre prve reči.\n        if !result.is_empty() {\n            result.insert(0, ' ');\n        }\n        // Sve upisano se pomera udesno za dužinu reči, da napravi mesto.\n        result.insert_str(0, word);\n    }\n    result\n}\n",
  "reverse_in_place": "pub fn reverse_words(s: String) -> String {\n    let mut bytes = s.into_bytes();\n    // Reči su sada obrnutim redom, ali je i svaka napisana naopako.\n    bytes.reverse();\n    let n = bytes.len();\n    // Čita se sa `read`, a piše na `write`; pisanje nikad ne prestigne\n    // čitanje, pa se ne prepiše ništa što još nije pročitano.\n    let (mut read, mut write) = (0, 0);\n    while read < n {\n        if bytes[read] == b' ' {\n            read += 1;\n            continue;\n        }\n        // Tačno jedan razmak ispred svake reči osim prve.\n        if write > 0 {\n            bytes[write] = b' ';\n            write += 1;\n        }\n        let start = write;\n        // Reč se prepiše ulevo, preko viška razmaka.\n        while read < n && bytes[read] != b' ' {\n            bytes[write] = bytes[read];\n            write += 1;\n            read += 1;\n        }\n        // Slova ove reči se vraćaju u pravi redosled.\n        bytes[start..write].reverse();\n    }\n    // Iza poslednje reči je ostalo smeće; odseca se.\n    bytes.truncate(write);\n    // Obrnuta su samo cela slova reči, pa je UTF-8 i dalje ispravan.\n    String::from_utf8(bytes).expect(\"reči su obrnute dvaput\")\n}\n",
  "scan_from_end": "pub fn reverse_words(s: String) -> String {\n    let bytes = s.as_bytes();\n    let mut result = String::with_capacity(bytes.len());\n    let mut end = bytes.len();\n    while end > 0 {\n        // Razmak desno od reči se samo preskoči.\n        if bytes[end - 1] == b' ' {\n            end -= 1;\n            continue;\n        }\n        // Reč se širi ulevo do razmaka ili do početka teksta.\n        let mut start = end - 1;\n        while start > 0 && bytes[start - 1] != b' ' {\n            start -= 1;\n        }\n        // Jedan razmak između reči, ali ne ispred prve.\n        if !result.is_empty() {\n            result.push(' ');\n        }\n        result.push_str(&s[start..end]);\n        // Sledeća reč je levo od ove.\n        end = start;\n    }\n    result\n}\n",
  "split_rev_join": "pub fn reverse_words(s: String) -> String {\n    // Pogledi u reči, bez razmaka. Uzastopni razmaci i razmaci na\n    // krajevima ne daju prazne reči.\n    let words: Vec<&str> = s.split_whitespace().rev().collect();\n    // Između svake dve reči ide tačno jedan razmak.\n    words.join(\" \")\n}\n"
 },
 "bench": {
  "text": [
   {
    "n": 10,
    "split_rev_join": 124.9,
    "prepend_words": 82.6,
    "scan_from_end": 61.1,
    "reverse_in_place": 54.7
   },
   {
    "n": 30,
    "split_rev_join": 264.5,
    "prepend_words": 172.2,
    "scan_from_end": 119.1,
    "reverse_in_place": 124.2
   },
   {
    "n": 100,
    "split_rev_join": 657.8,
    "prepend_words": 512.9,
    "scan_from_end": 302.5,
    "reverse_in_place": 324.6
   },
   {
    "n": 300,
    "split_rev_join": 1837.8,
    "prepend_words": 1732.3,
    "scan_from_end": 816.4,
    "reverse_in_place": 933.9
   },
   {
    "n": 1000,
    "split_rev_join": 4835.9,
    "prepend_words": 8738.2,
    "scan_from_end": 2614.9,
    "reverse_in_place": 3042
   },
   {
    "n": 3000,
    "split_rev_join": 16065.9,
    "prepend_words": 51430.4,
    "scan_from_end": 7985.4,
    "reverse_in_place": 9016.1
   },
   {
    "n": 10000,
    "split_rev_join": 58716.2,
    "prepend_words": 458730.2,
    "scan_from_end": 25622.7,
    "reverse_in_place": 29358.1
   }
  ],
  "spaces": [
   {
    "n": 10,
    "split_rev_join": 141.2,
    "prepend_words": 82.8,
    "scan_from_end": 66.9,
    "reverse_in_place": 56.5
   },
   {
    "n": 30,
    "split_rev_join": 272.9,
    "prepend_words": 177.1,
    "scan_from_end": 131,
    "reverse_in_place": 123.2
   },
   {
    "n": 100,
    "split_rev_join": 734.2,
    "prepend_words": 490.7,
    "scan_from_end": 318.4,
    "reverse_in_place": 323.6
   },
   {
    "n": 300,
    "split_rev_join": 1951.5,
    "prepend_words": 1512.8,
    "scan_from_end": 872.6,
    "reverse_in_place": 908.2
   },
   {
    "n": 1000,
    "split_rev_join": 5867.4,
    "prepend_words": 6513.5,
    "scan_from_end": 2815.6,
    "reverse_in_place": 2909.3
   },
   {
    "n": 3000,
    "split_rev_join": 16810,
    "prepend_words": 32324,
    "scan_from_end": 8314.9,
    "reverse_in_place": 8573.8
   },
   {
    "n": 10000,
    "split_rev_join": 64174.4,
    "prepend_words": 249152.4,
    "scan_from_end": 27481.2,
    "reverse_in_place": 28356.1
   }
  ],
  "long": [
   {
    "n": 10,
    "split_rev_join": 91.1,
    "prepend_words": 58.3,
    "scan_from_end": 41.9,
    "reverse_in_place": 40.7
   },
   {
    "n": 30,
    "split_rev_join": 121.2,
    "prepend_words": 88.8,
    "scan_from_end": 53.6,
    "reverse_in_place": 72.9
   },
   {
    "n": 100,
    "split_rev_join": 218.8,
    "prepend_words": 183,
    "scan_from_end": 109,
    "reverse_in_place": 157
   },
   {
    "n": 300,
    "split_rev_join": 518.9,
    "prepend_words": 490.2,
    "scan_from_end": 269,
    "reverse_in_place": 443.4
   },
   {
    "n": 1000,
    "split_rev_join": 1576.8,
    "prepend_words": 1637,
    "scan_from_end": 825.9,
    "reverse_in_place": 1432
   },
   {
    "n": 3000,
    "split_rev_join": 4562.3,
    "prepend_words": 5417.3,
    "scan_from_end": 2361.3,
    "reverse_in_place": 4214.4
   },
   {
    "n": 10000,
    "split_rev_join": 14765.1,
    "prepend_words": 24623.7,
    "scan_from_end": 7619.7,
    "reverse_in_place": 13812.8
   }
  ]
 },
 "concepts": [
  [
   "Teme",
   [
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
     "In-place modification",
     "izmena-u-mestu.html"
    ],
    [
     "Two pointers",
     "dva-pokazivaca.html"
    ]
   ]
  ],
  [
   "Strukture podataka",
   [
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
     "join and concat",
     "join-i-concat.html"
    ],
    [
     "rev",
     "rev.html"
    ],
    [
     "split_whitespace",
     "split-whitespace.html"
    ],
    [
     "String::from_utf8",
     "from-utf8.html"
    ],
    [
     "swap and reverse",
     "swap-i-reverse.html"
    ],
    [
     "with_capacity",
     "with-capacity.html"
    ]
   ]
  ]
 ]
};
