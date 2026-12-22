// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "brute_force": "/// Početak koji je palindrom ostaje kakav jeste. Ono iza njega se obrne i\n/// dopiše ispred, pa duži početak znači kraći dodatak.\npub fn shortest_palindrome(s: String) -> String {\n    let bytes = s.as_bytes();\n    let is_palindrome = |part: &[u8]| {\n        let (left, right) = part.split_at(part.len() / 2);\n        // srednje slovo neparnog dela ostane bez para, i ne smeta\n        left.iter().eq(right.iter().rev().take(left.len()))\n    };\n    // prazan početak je uvek palindrom, pa pretraga sigurno uspe\n    let kept = (0..=bytes.len())\n        .rev()\n        .find(|&len| is_palindrome(&bytes[..len]))\n        .unwrap_or(0);\n    // ostatak unazad, pa ceo s\n    let mut result = Vec::with_capacity(2 * bytes.len() - kept);\n    result.extend(bytes[kept..].iter().rev());\n    result.extend(bytes);\n    // samo ASCII slova, pa je rezultat sigurno ispravan tekst\n    String::from_utf8(result).unwrap()\n}\n",
  "kmp": "/// Početak koji je palindrom isti je i kad se čita unazad. Zato je on i\n/// početak teksta s i kraj obrnutog s. Najduži takav je ono što je KMP-u\n/// ostalo poklopljeno kad pročita poslednje slovo.\npub fn shortest_palindrome(s: String) -> String {\n    /// Koliko se slova poklapa kad se pročita još jedno.\n    fn step(\n        word: &[u8],\n        border: &[usize],\n        mut len: usize, // koliko se poklapalo do sada\n        letter: u8,\n    ) -> usize {\n        loop {\n            if letter == word[len] {\n                return len + 1;\n            }\n            if len == 0 {\n                return 0; // ni prvo slovo ne odgovara\n            }\n            len = border[len - 1]; // sledeći kraći koji još može da uspe\n        }\n    }\n    let word = s.as_bytes();\n\n    // border[i]: najduži deo koji je i početak i kraj teksta word[..=i],\n    // a nije ceo taj tekst\n    let mut border = Vec::with_capacity(word.len());\n    border.push(0);\n    let mut len = 0;\n    for &letter in word.iter().skip(1) {\n        len = step(word, &border, len, letter);\n        border.push(len);\n    }\n\n    // isto čitanje, ali sada stižu slova unazad; pune dužine može da\n    // bude tek posle poslednjeg, pa word[len] uvek postoji\n    let mut kept = 0;\n    for &letter in word.iter().rev() {\n        kept = step(word, &border, kept, letter);\n    }\n\n    // ostatak unazad, pa ceo s\n    let mut result = Vec::with_capacity(2 * word.len() - kept);\n    result.extend(word[kept..].iter().rev());\n    result.extend(word);\n    // samo ASCII slova, pa je rezultat sigurno ispravan tekst\n    String::from_utf8(result).unwrap()\n}\n",
  "manacher": "/// Traži se samo palindrom od prvog slova, pa sredine iza polovine\n/// teksta ne dolaze u obzir.\npub fn shortest_palindrome(s: String) -> String {\n    // razdvajač između slova daje sredinu i parnim palindromima\n    let mut t = Vec::with_capacity(2 * s.len() + 1);\n    t.push(b'#');\n    for byte in s.bytes() {\n        t.extend([byte, b'#']);\n    }\n    // sredina je mesto u t; do sredine teksta ih ima n + 1\n    let centers = s.len() + 1;\n    let mut radius = vec![0; centers];\n    // palindrom koji do sada seže najdalje udesno\n    let (mut center, mut right) = (0, 0);\n    let mut kept = 0;\n    for i in 0..centers {\n        // levo od te sredine je ogledalo, ali samo do desnog kraja\n        let mut r = if i < right {\n            radius[2 * center - i].min(right - i)\n        } else {\n            0\n        };\n        // sredina nije iza polovine, pa se levi kraj potroši prvi\n        while r < i && t[i - r - 1] == t[i + r + 1] {\n            r += 1;\n        }\n        radius[i] = r;\n        if i + r > right {\n            (center, right) = (i, i + r);\n        }\n        // r == i znači da palindrom dodiruje početak; dug je r slova\n        if r == i {\n            kept = r;\n        }\n    }\n    // ostatak unazad, pa ceo s\n    let mut result = Vec::with_capacity(2 * s.len() - kept);\n    result.extend(s.as_bytes()[kept..].iter().rev());\n    result.extend(s.as_bytes());\n    // samo ASCII slova, pa je rezultat sigurno ispravan tekst\n    String::from_utf8(result).unwrap()\n}\n",
  "rolling_hash": "/// Dva broja se produžavaju slovo po slovo. Kad su jednaka, početak je\n/// verovatno palindrom. Najduži takav se na kraju proveri slovima.\npub fn shortest_palindrome(s: String) -> String {\n    const BASE: u64 = 131;\n    const MOD: u64 = (1 << 61) - 1; // prost broj\n    let times = |a: u64, b: u64| {\n        let product = u128::from(a) * u128::from(b);\n        // 2⁶¹ daje ostatak 1, pa se gornji bitovi samo dodaju donjim\n        let sum = (product as u64 & MOD) + (product >> 61) as u64;\n        if sum >= MOD { sum - MOD } else { sum }\n    };\n    let plus = |a: u64, b: u64| if a + b >= MOD { a + b - MOD } else { a + b };\n    let bytes = s.as_bytes();\n\n    /// Pravi sudija: poredi slova, pa ne može da pogreši.\n    fn is_palindrome(part: &[u8]) -> bool {\n        (0..part.len() / 2).all(|i| part[i] == part[part.len() - 1 - i])\n    }\n\n    // forward čita početak sleva nadesno, a backward zdesna nalevo\n    let (mut forward, mut backward, mut power) = (0, 0, 1);\n    let mut longest = 0;\n    for (i, &byte) in bytes.iter().enumerate() {\n        let letter = u64::from(byte);\n        // staro se pomeri za jedno mesto, a novo slovo je poslednje\n        forward = plus(times(forward, BASE), letter);\n        // unazad je novo slovo prvo, pa vredi najviše\n        backward = plus(backward, times(letter, power));\n        power = times(power, BASE);\n        if forward == backward {\n            longest = i + 1;\n        }\n    }\n    // Palindrom uvek daje jednake brojeve, pa duži od ovog ne postoji.\n    // Obrnuto ne važi, pa presuđuju slova. Posle sudara se skraćuje.\n    let kept = (0..=longest)\n        .rev()\n        .find(|&len| is_palindrome(&bytes[..len]))\n        .unwrap_or(0);\n    // ostatak unazad, pa ceo s\n    let mut result = Vec::with_capacity(2 * bytes.len() - kept);\n    result.extend(bytes[kept..].iter().rev());\n    result.extend(bytes);\n    // samo ASCII slova, pa je rezultat sigurno ispravan tekst\n    String::from_utf8(result).unwrap()\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 10,
    "brute_force": 71.8,
    "rolling_hash": 104.5,
    "manacher": 149.8,
    "kmp": 112.9
   },
   {
    "n": 100,
    "brute_force": 365.6,
    "rolling_hash": 661.6,
    "manacher": 615.9,
    "kmp": 477.8
   },
   {
    "n": 1000,
    "brute_force": 3218.2,
    "rolling_hash": 6137.4,
    "manacher": 5201.9,
    "kmp": 3927.5
   },
   {
    "n": 10000,
    "brute_force": 31507.8,
    "rolling_hash": 60688.2,
    "manacher": 50839.1,
    "kmp": 38080.7
   },
   {
    "n": 50000,
    "brute_force": 156312.4,
    "rolling_hash": 302085.8,
    "manacher": 257712.1,
    "kmp": 189772.7
   }
  ],
  "same": [
   {
    "n": 10,
    "brute_force": 51.6,
    "rolling_hash": 108.4,
    "manacher": 166.7,
    "kmp": 100.7
   },
   {
    "n": 100,
    "brute_force": 118.1,
    "rolling_hash": 691.5,
    "manacher": 724.5,
    "kmp": 317.1
   },
   {
    "n": 1000,
    "brute_force": 711.3,
    "rolling_hash": 6410.6,
    "manacher": 6280,
    "kmp": 2388
   },
   {
    "n": 10000,
    "brute_force": 6426.7,
    "rolling_hash": 63467.8,
    "manacher": 62020.4,
    "kmp": 22806.5
   },
   {
    "n": 50000,
    "brute_force": 30834,
    "rolling_hash": 316033.9,
    "manacher": 313768.2,
    "kmp": 114343.7
   }
  ],
  "middle": [
   {
    "n": 10,
    "brute_force": 78,
    "rolling_hash": 116,
    "manacher": 167.8,
    "kmp": 117.2
   },
   {
    "n": 100,
    "brute_force": 1863.8,
    "rolling_hash": 680.9,
    "manacher": 747.6,
    "kmp": 502.4
   },
   {
    "n": 1000,
    "brute_force": 138790.5,
    "rolling_hash": 6289.7,
    "manacher": 6485.2,
    "kmp": 3966.7
   },
   {
    "n": 10000,
    "brute_force": 13249432,
    "rolling_hash": 62309.9,
    "manacher": 63718.3,
    "kmp": 38371.2
   },
   {
    "n": 50000,
    "brute_force": 330160780,
    "rolling_hash": 309188.7,
    "manacher": 320957.4,
    "kmp": 192230
   }
  ]
 },
 "concepts": [
  [
   "Teme",
   [
    [
     "Palindrome",
     "palindrom.html"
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
     "Brute force",
     "gruba-sila.html"
    ],
    [
     "Knuth-Morris-Pratt",
     "kmp.html"
    ],
    [
     "Manacher's algorithm",
     "manacherov-algoritam.html"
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
     "extend",
     "extend.html"
    ],
    [
     "rev",
     "rev.html"
    ],
    [
     "Slice",
     "isecak.html"
    ],
    [
     "split_at",
     "split-at.html"
    ],
    [
     "String::from_utf8",
     "from-utf8.html"
    ],
    [
     "take",
     "take.html"
    ],
    [
     "with_capacity",
     "with-capacity.html"
    ]
   ]
  ]
 ]
};
