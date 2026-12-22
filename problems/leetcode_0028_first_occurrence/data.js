// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "brute_force": "pub fn str_str(haystack: String, needle: String) -> i32 {\n    // Zadatak garantuje da needle nije prazan; windows(0) bi prekinuo rad.\n    haystack\n        .as_bytes()\n        // Svi uzastopni delovi dužine kao needle. Ako je tekst kraći od\n        // njega, nema nijednog, pa poseban uslov nije potreban.\n        .windows(needle.len())\n        // Poređenje staje na prvoj razlici, a traženje na prvom pogotku.\n        .position(|window| window == needle.as_bytes())\n        .map_or(-1, |start| start as i32)\n}\n",
  "built_in": "pub fn str_str(haystack: String, needle: String) -> i32 {\n    // find vraća mesto prvog pogotka u bajtovima, ili None. Unutra je\n    // algoritam Two-Way: linearan je i ne zauzima dodatnu memoriju.\n    haystack.find(&needle).map_or(-1, |start| start as i32)\n}\n",
  "horspool": "pub fn str_str(haystack: String, needle: String) -> i32 {\n    let (text, word) = (haystack.as_bytes(), needle.as_bytes());\n    let m = word.len();\n\n    // Za svako slovo: koliko je njegovo poslednje mesto u reči daleko od\n    // kraja. Poslednje slovo reči se ne računa, jer bi dalo pomak 0.\n    let mut shift = [m; 256];\n    for (i, &byte) in word[..m - 1].iter().enumerate() {\n        shift[usize::from(byte)] = m - 1 - i;\n    }\n\n    let mut start = 0;\n    while let Some(window) = text.get(start..start + m) {\n        if window == word {\n            return start as i32;\n        }\n        // Slovo na kraju prozora mora da dođe ispod istog takvog u reči.\n        // Ako ga reč nema, preskače se cela njena dužina.\n        start += shift[usize::from(window[m - 1])];\n    }\n    -1\n}\n",
  "kmp": "pub fn str_str(haystack: String, needle: String) -> i32 {\n    let word = needle.as_bytes();\n\n    // border[i]: dužina najdužeg početka reči koji je istovremeno i kraj\n    // dela word[..=i], a da to nije ceo taj deo.\n    let mut border = vec![0; word.len()];\n    let mut len = 0;\n    for i in 1..word.len() {\n        // Početak dužine len ne može da se produži; probaj sledeći kraći.\n        while len > 0 && word[i] != word[len] {\n            len = border[len - 1];\n        }\n        if word[i] == word[len] {\n            len += 1;\n        }\n        border[i] = len;\n    }\n\n    // Isti postupak, samo se sada reč poredi sa tekstom.\n    let mut matched = 0;\n    for (i, byte) in haystack.bytes().enumerate() {\n        // Mesto u tekstu stoji, a reč se pomera udesno.\n        while matched > 0 && byte != word[matched] {\n            matched = border[matched - 1];\n        }\n        if byte == word[matched] {\n            matched += 1;\n        }\n        if matched == word.len() {\n            return (i + 1 - matched) as i32;\n        }\n    }\n    -1\n}\n",
  "rolling_hash": "pub fn str_str(haystack: String, needle: String) -> i32 {\n    const BASE: u64 = 31;\n    // Prost broj. Proizvod dva ostatka staje u u64.\n    const MOD: u64 = 1_000_000_007;\n\n    let (text, word) = (haystack.as_bytes(), needle.as_bytes());\n    let m = word.len();\n    if m > text.len() {\n        return -1;\n    }\n\n    // Slova su cifre broja u osnovi BASE, a pamti se ostatak pri deljenju.\n    let add = |hash: u64, byte: &u8| (hash * BASE + u64::from(*byte)) % MOD;\n    let target = word.iter().fold(0, add);\n    let mut hash = text[..m].iter().fold(0, add);\n\n    // Koliko vredi prvo slovo prozora: BASE na stepen m - 1.\n    let top = (1..m).fold(1, |power, _| power * BASE % MOD);\n\n    for start in 0..=text.len() - m {\n        // Isti heš je samo nagoveštaj, pa se pogodak potvrđuje slovima.\n        if hash == target && &text[start..start + m] == word {\n            return start as i32;\n        }\n        if let Some(next) = text.get(start + m) {\n            // Dodato MOD čuva razliku od odlaska ispod nule.\n            let without = hash + MOD - u64::from(text[start]) * top % MOD;\n            hash = add(without % MOD, next);\n        }\n    }\n    -1\n}\n"
 },
 "bench": {
  "repeat": [
   {
    "n": 10,
    "brute_force": 48.1,
    "rolling_hash": 98.3,
    "horspool": 86.8,
    "kmp": 88.9,
    "built_in": 91.5
   },
   {
    "n": 30,
    "brute_force": 88.9,
    "rolling_hash": 282.1,
    "horspool": 136.9,
    "kmp": 221.7,
    "built_in": 160
   },
   {
    "n": 100,
    "brute_force": 301.1,
    "rolling_hash": 907.2,
    "horspool": 381.9,
    "kmp": 628.1,
    "built_in": 448.1
   },
   {
    "n": 300,
    "brute_force": 1319.9,
    "rolling_hash": 2700.7,
    "horspool": 1536.1,
    "kmp": 1763.9,
    "built_in": 1225.7
   },
   {
    "n": 1000,
    "brute_force": 9467.6,
    "rolling_hash": 8969.1,
    "horspool": 9729.3,
    "kmp": 5462.7,
    "built_in": 3891
   },
   {
    "n": 3000,
    "brute_force": 67588.3,
    "rolling_hash": 26612.5,
    "horspool": 69648.5,
    "kmp": 16284.7,
    "built_in": 11478.4
   },
   {
    "n": 10000,
    "brute_force": 719253.4,
    "rolling_hash": 89764,
    "horspool": 720398.8,
    "kmp": 55808.3,
    "built_in": 38814
   },
   {
    "n": 30000,
    "brute_force": 6149435.3,
    "rolling_hash": 270700.9,
    "horspool": 6165335,
    "kmp": 187538,
    "built_in": 117965.9
   },
   {
    "n": 100000,
    "brute_force": 101155847,
    "rolling_hash": 901788.6,
    "horspool": 101339450,
    "kmp": 528393.5,
    "built_in": 380108.5
   }
  ],
  "random": [
   {
    "n": 10,
    "brute_force": 47.6,
    "rolling_hash": 98.3,
    "horspool": 74.2,
    "kmp": 75.9,
    "built_in": 62.9
   },
   {
    "n": 30,
    "brute_force": 95.8,
    "rolling_hash": 253.6,
    "horspool": 77.6,
    "kmp": 118.6,
    "built_in": 88.9
   },
   {
    "n": 100,
    "brute_force": 300.4,
    "rolling_hash": 758,
    "horspool": 107.2,
    "kmp": 216.6,
    "built_in": 106.9
   },
   {
    "n": 300,
    "brute_force": 888.9,
    "rolling_hash": 2162.7,
    "horspool": 215,
    "kmp": 504.2,
    "built_in": 158.8
   },
   {
    "n": 1000,
    "brute_force": 2948.5,
    "rolling_hash": 7086.9,
    "horspool": 531.8,
    "kmp": 1528.6,
    "built_in": 247.6
   },
   {
    "n": 3000,
    "brute_force": 8797.2,
    "rolling_hash": 21109.4,
    "horspool": 1345,
    "kmp": 4374.5,
    "built_in": 686.4
   },
   {
    "n": 10000,
    "brute_force": 29430.7,
    "rolling_hash": 70130,
    "horspool": 4366.1,
    "kmp": 14362.7,
    "built_in": 1945.1
   },
   {
    "n": 30000,
    "brute_force": 88209.7,
    "rolling_hash": 210278.5,
    "horspool": 12738,
    "kmp": 43949.8,
    "built_in": 7311.5
   },
   {
    "n": 100000,
    "brute_force": 292451.3,
    "rolling_hash": 701475.2,
    "horspool": 42544.5,
    "kmp": 148594.3,
    "built_in": 42543.8
   }
  ],
  "two_letters": [
   {
    "n": 10,
    "brute_force": 47.5,
    "rolling_hash": 98.3,
    "horspool": 80,
    "kmp": 80.8,
    "built_in": 86.6
   },
   {
    "n": 30,
    "brute_force": 75.4,
    "rolling_hash": 274.4,
    "horspool": 104.4,
    "kmp": 136.7,
    "built_in": 137.2
   },
   {
    "n": 100,
    "brute_force": 272.6,
    "rolling_hash": 798.2,
    "horspool": 227.5,
    "kmp": 312.8,
    "built_in": 252.4
   },
   {
    "n": 300,
    "brute_force": 864.4,
    "rolling_hash": 2208.6,
    "horspool": 767,
    "kmp": 767.8,
    "built_in": 582.2
   },
   {
    "n": 1000,
    "brute_force": 2936.6,
    "rolling_hash": 7221.2,
    "horspool": 1480.6,
    "kmp": 2262.7,
    "built_in": 1742.4
   },
   {
    "n": 3000,
    "brute_force": 8837.7,
    "rolling_hash": 21226.8,
    "horspool": 7164.8,
    "kmp": 6521.8,
    "built_in": 5344.9
   },
   {
    "n": 10000,
    "brute_force": 29521,
    "rolling_hash": 70432.7,
    "horspool": 24075.6,
    "kmp": 46445.3,
    "built_in": 38283.8
   },
   {
    "n": 30000,
    "brute_force": 88679.5,
    "rolling_hash": 212101,
    "horspool": 72122.9,
    "kmp": 157644.8,
    "built_in": 128161
   },
   {
    "n": 100000,
    "brute_force": 298073.1,
    "rolling_hash": 702650.5,
    "horspool": 142750.9,
    "kmp": 513256.1,
    "built_in": 447032.3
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
     "Brute force",
     "gruba-sila.html"
    ],
    [
     "Direct addressing",
     "direktno-adresiranje.html"
    ],
    [
     "Knuth-Morris-Pratt",
     "kmp.html"
    ],
    [
     "Rolling hash",
     "kotrljajuci-hes.html"
    ]
   ]
  ],
  [
   "Strukture podataka",
   [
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
     "as_bytes",
     "as-bytes.html"
    ],
    [
     "enumerate",
     "enumerate.html"
    ],
    [
     "str::find",
     "str-find.html"
    ],
    [
     "while let",
     "while-let.html"
    ],
    [
     "windows",
     "windows.html"
    ]
   ]
  ]
 ]
};
