// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "digit_scan": "/// Iz svakog teksta se pročita jedan broj do tačke, brojevi se uporede, i\n/// tako redom. Ni podele, ni pretvaranja teksta u broj iz biblioteke.\npub fn compare_version(version1: String, version2: String) -> i32 {\n    /// Broj od mesta `at` do tačke ili kraja; `at` ostaje iza tačke.\n    /// Kad je tekst već pročitan, vraća 0, kao za reviziju koje nema.\n    fn revision(version: &[u8], at: &mut usize) -> u32 {\n        let mut value = 0;\n        while *at < version.len() && version[*at] != b'.' {\n            // vodeće nule ne menjaju vrednost: 0 * 10 + 0 je opet 0\n            value = value * 10 + u32::from(version[*at] - b'0');\n            *at += 1;\n        }\n        // preskoči tačku; posle kraja nema šta da se preskoči\n        *at += 1;\n        value\n    }\n    let (a, b) = (version1.as_bytes(), version2.as_bytes());\n    let (mut i, mut j) = (0, 0);\n    // dok bar jedan tekst ima još revizija\n    while i < a.len() || j < b.len() {\n        let (x, y) = (revision(a, &mut i), revision(b, &mut j));\n        if x != y {\n            return if x < y { -1 } else { 1 };\n        }\n    }\n    0\n}\n",
  "split_collect": "use std::cmp::Ordering;\n\n/// Svaka verzija postaje spisak brojeva. Kad se sa kraja skinu nule,\n/// vektori se porede kao reči u rečniku.\npub fn compare_version(version1: String, version2: String) -> i32 {\n    // parse pretvara \"001\" u 1, pa vodeće nule nestaju same\n    let revisions = |version: &str| {\n        let numbers = version.split('.').map(|part| part.parse().unwrap());\n        let mut parts: Vec<u32> = numbers.collect();\n        // 1.0.0 je isto što i 1, pa nule na kraju ne smeju da utiču\n        while parts.last() == Some(&0) {\n            parts.pop();\n        }\n        parts\n    };\n    match revisions(&version1).cmp(&revisions(&version2)) {\n        Ordering::Less => -1,\n        Ordering::Equal => 0,\n        Ordering::Greater => 1,\n    }\n}\n",
  "split_lazy": "use std::cmp::Ordering;\n\n/// Oba teksta se čitaju istovremeno, deo po deo. Verzija koja se ranije\n/// završi dobija nule, dok i druga ne stigne do kraja.\npub fn compare_version(version1: String, version2: String) -> i32 {\n    let (mut left, mut right) = (version1.split('.'), version2.split('.'));\n    /// Vrednost revizije; revizija koje nema vredi kao nula.\n    fn number(part: Option<&str>) -> u32 {\n        part.map_or(0, |digits| digits.parse().unwrap())\n    }\n    loop {\n        let (a, b) = (left.next(), right.next());\n        if a.is_none() && b.is_none() {\n            return 0;\n        }\n        match number(a).cmp(&number(b)) {\n            Ordering::Less => return -1,\n            Ordering::Greater => return 1,\n            // jednake: odluku donosi neka od sledećih revizija\n            Ordering::Equal => {}\n        }\n    }\n}\n",
  "text_compare": "use std::cmp::Ordering;\n\n/// Broj bez vodećih nula sa više cifara je veći. Kad su iste dužine,\n/// veći je onaj koji je veći kao tekst. Zato broj nikad ne mora da se\n/// izračuna, i nijedna revizija nije prevelika.\npub fn compare_version(version1: String, version2: String) -> i32 {\n    /// Cifre bez vodećih nula. Revizija koje nema je prazan tekst, dakle\n    /// isto što i nula.\n    fn digits(part: Option<&str>) -> &str {\n        part.unwrap_or(\"\").trim_start_matches('0')\n    }\n    let (mut left, mut right) = (version1.split('.'), version2.split('.'));\n    loop {\n        let (a, b) = (left.next(), right.next());\n        if a.is_none() && b.is_none() {\n            return 0;\n        }\n        let (a, b) = (digits(a), digits(b));\n        // \"12\" < \"9\" kao tekst, ali dužina to ispravlja pre poređenja\n        match a.len().cmp(&b.len()).then_with(|| a.cmp(b)) {\n            Ordering::Less => return -1,\n            Ordering::Greater => return 1,\n            Ordering::Equal => {}\n        }\n    }\n}\n"
 },
 "bench": {
  "equal": [
   {
    "n": 10,
    "split_collect": 128.1,
    "split_lazy": 68,
    "text_compare": 67.4,
    "digit_scan": 29.1
   },
   {
    "n": 30,
    "split_collect": 381.3,
    "split_lazy": 235.1,
    "text_compare": 249.5,
    "digit_scan": 80.9
   },
   {
    "n": 100,
    "split_collect": 1254.6,
    "split_lazy": 907,
    "text_compare": 965.9,
    "digit_scan": 258.7
   },
   {
    "n": 200,
    "split_collect": 2284.6,
    "split_lazy": 1838.8,
    "text_compare": 1957,
    "digit_scan": 504.1
   },
   {
    "n": 300,
    "split_collect": 3391.7,
    "split_lazy": 2788.7,
    "text_compare": 2921,
    "digit_scan": 767.8
   },
   {
    "n": 500,
    "split_collect": 5067.3,
    "split_lazy": 4591.4,
    "text_compare": 4846.8,
    "digit_scan": 1258.6
   }
  ],
  "differ": [
   {
    "n": 10,
    "split_collect": 125.9,
    "split_lazy": 58.8,
    "text_compare": 59.4,
    "digit_scan": 27
   },
   {
    "n": 30,
    "split_collect": 396,
    "split_lazy": 158.1,
    "text_compare": 167.7,
    "digit_scan": 57.3
   },
   {
    "n": 100,
    "split_collect": 1271,
    "split_lazy": 509.2,
    "text_compare": 536.2,
    "digit_scan": 145.2
   },
   {
    "n": 200,
    "split_collect": 2312.9,
    "split_lazy": 975.4,
    "text_compare": 1025.6,
    "digit_scan": 273.2
   },
   {
    "n": 300,
    "split_collect": 3194.7,
    "split_lazy": 1440.5,
    "text_compare": 1513.7,
    "digit_scan": 396.2
   },
   {
    "n": 500,
    "split_collect": 5048.6,
    "split_lazy": 2368.8,
    "text_compare": 2490,
    "digit_scan": 653.8
   }
  ],
  "zeros": [
   {
    "n": 10,
    "split_collect": 163.2,
    "split_lazy": 101.8,
    "text_compare": 105.3,
    "digit_scan": 31.5
   },
   {
    "n": 30,
    "split_collect": 420.9,
    "split_lazy": 306.2,
    "text_compare": 327.6,
    "digit_scan": 70.5
   },
   {
    "n": 100,
    "split_collect": 1318.4,
    "split_lazy": 1102.3,
    "text_compare": 1179.5,
    "digit_scan": 211.6
   },
   {
    "n": 200,
    "split_collect": 2397.5,
    "split_lazy": 2185.1,
    "text_compare": 2363.9,
    "digit_scan": 408.3
   },
   {
    "n": 300,
    "split_collect": 3376.5,
    "split_lazy": 3273.3,
    "text_compare": 3498.5,
    "digit_scan": 612.2
   },
   {
    "n": 500,
    "split_collect": 5409.8,
    "split_lazy": 5355.6,
    "text_compare": 5833,
    "digit_scan": 1002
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
     "Strings",
     "tekst.html"
    ]
   ]
  ],
  [
   "Tehnike",
   [
    [
     "Digit by digit",
     "cifra-po-cifra.html"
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
     "Ordering",
     "ordering.html"
    ],
    [
     "parse",
     "parse.html"
    ],
    [
     "split",
     "split.html"
    ],
    [
     "trim",
     "trim.html"
    ]
   ]
  ]
 ]
};
