// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "brute_force": "pub fn longest_palindrome(s: String) -> String {\n    // Poredi krajeve, pa ide ka sredini. all staje na prvoj razlici.\n    fn is_palindrome(part: &[u8]) -> bool {\n        let n = part.len();\n        (0..n / 2).all(|i| part[i] == part[n - 1 - i])\n    }\n\n    // Zadatak garantuje slova i cifre, pa je jedan bajt jedan znak.\n    let bytes = s.as_bytes();\n    let n = bytes.len();\n\n    // Duže podniske idu prve. Zato je prvi nađeni palindrom i najduži,\n    // i ne treba pamtiti najbolji do sada.\n    for len in (1..=n).rev() {\n        // Prozor dužine len može da počne na n - len + 1 mesta.\n        for start in 0..=n - len {\n            if is_palindrome(&bytes[start..start + len]) {\n                return s[start..start + len].to_string();\n            }\n        }\n    }\n\n    // Samo za prazan tekst; jedno slovo je uvek palindrom.\n    String::new()\n}\n",
  "dp_table": "pub fn longest_palindrome(s: String) -> String {\n    let bytes = s.as_bytes();\n    let n = bytes.len();\n\n    // table[i][j] kaže da li je deo od i do j, uključujući oba, palindrom.\n    let mut table = vec![vec![false; n]; n];\n\n    // Najduži do sada, kao početak i dužina. Jedno slovo uvek postoji.\n    let (mut best_start, mut best_len) = (0, n.min(1));\n    for (i, row) in table.iter_mut().enumerate() {\n        row[i] = true;\n    }\n\n    // Idemo od kraćih ka dužim: kad stignemo do dužine len, unutrašnjost,\n    // koja je za dva kraća, već je upisana u tabelu.\n    for len in 2..=n {\n        for i in 0..=n - len {\n            let j = i + len - 1;\n            // Dva susedna slova nemaju unutrašnjost, pa je dovoljno da\n            // budu jednaka.\n            let inside = len == 2 || table[i + 1][j - 1];\n            if bytes[i] == bytes[j] && inside {\n                table[i][j] = true;\n                // Dužine samo rastu, pa je nov palindrom bar jednako dug\n                // kao dosadašnji. Pamtimo prvi od svake dužine.\n                if len > best_len {\n                    (best_start, best_len) = (i, len);\n                }\n            }\n        }\n    }\n\n    s[best_start..best_start + best_len].to_string()\n}\n",
  "expand_center": "pub fn longest_palindrome(s: String) -> String {\n    // Širi palindrom [l, r) u tekstu t dok može. Desna granica se ne\n    // računa, pa l == r znači prazan deo: to je sredina između dva slova.\n    fn expand(t: &[u8], mut l: usize, mut r: usize) -> (usize, usize) {\n        // Prva dva uslova čuvaju ivice, treći poredi sledeći par.\n        while l > 0 && r < t.len() && t[l - 1] == t[r] {\n            l -= 1;\n            r += 1;\n        }\n        (l, r)\n    }\n\n    let bytes = s.as_bytes();\n    let (mut best_left, mut best_right) = (0, 0);\n\n    for i in 0..bytes.len() {\n        // Neparna dužina: sredina je slovo i.\n        // Parna dužina: sredina je između slova i - 1 i slova i.\n        for (from, to) in [(i, i + 1), (i, i)] {\n            let (left, right) = expand(bytes, from, to);\n            // Strogo veće, pa od jednako dugih ostaje prvi nađeni.\n            if right - left > best_right - best_left {\n                (best_left, best_right) = (left, right);\n            }\n        }\n    }\n\n    // Tekst se kopira samo jednom, na samom kraju.\n    s[best_left..best_right].to_string()\n}\n",
  "manacher": "pub fn longest_palindrome(s: String) -> String {\n    // Između slova i na krajeve ide razdvajač: aba -> #a#b#a#.\n    // Tako svaki palindrom, i paran, ima sredinu na nekom mestu u t.\n    let mut t = Vec::with_capacity(2 * s.len() + 1);\n    t.push(b'#');\n    for byte in s.bytes() {\n        t.extend([byte, b'#']);\n    }\n\n    // radius[i]: koliko mesta levo i desno od i se poklapa. To je ujedno\n    // dužina tog palindroma u polaznom tekstu, bez razdvajača.\n    let mut radius = vec![0; t.len()];\n\n    // Palindrom koji do sada seže najdalje udesno: sredina i desni kraj.\n    let (mut center, mut right) = (0, 0);\n    let mut best = 0;\n\n    for i in 0..t.len() {\n        // Unutar tog palindroma sve levo od sredine postoji i desno.\n        // Iza desnog kraja se ništa ne zna, pa se uzima najviše do njega.\n        let mut r = if i < right {\n            radius[2 * center - i].min(right - i)\n        } else {\n            0\n        };\n\n        // Dalje se širi običnim poređenjem, od prvog nepoznatog para.\n        while r < i && i + r + 1 < t.len() && t[i - r - 1] == t[i + r + 1] {\n            r += 1;\n        }\n        radius[i] = r;\n\n        // Novi palindrom seže dalje, pa od sada on služi kao ogledalo.\n        if i + r > right {\n            (center, right) = (i, i + r);\n        }\n        if r > radius[best] {\n            best = i;\n        }\n    }\n\n    // Mesto u t je dvostruko veće od mesta u s.\n    let start = (best - radius[best]) / 2;\n    s[start..start + radius[best]].to_string()\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 10,
    "brute_force": 132.3,
    "dp_table": 453.4,
    "expand_center": 78.3,
    "manacher": 221.5
   },
   {
    "n": 30,
    "brute_force": 1069.4,
    "dp_table": 2005.5,
    "expand_center": 187.5,
    "manacher": 480.3
   },
   {
    "n": 100,
    "brute_force": 12716.4,
    "dp_table": 18331.1,
    "expand_center": 525.7,
    "manacher": 1377.9
   },
   {
    "n": 300,
    "brute_force": 122723.2,
    "dp_table": 140285.7,
    "expand_center": 1511.4,
    "manacher": 3772.5
   },
   {
    "n": 1000,
    "brute_force": 1374456.3,
    "dp_table": 1766688.7,
    "expand_center": 4926.9,
    "manacher": 12277.7
   },
   {
    "n": 3000,
    "brute_force": null,
    "dp_table": 17583222,
    "expand_center": 14879.2,
    "manacher": 36890.2
   }
  ],
  "halves": [
   {
    "n": 10,
    "brute_force": 128.6,
    "dp_table": 472.2,
    "expand_center": 82.9,
    "manacher": 238.1
   },
   {
    "n": 30,
    "brute_force": 1254.8,
    "dp_table": 2392.5,
    "expand_center": 334.1,
    "manacher": 608.6
   },
   {
    "n": 100,
    "brute_force": 40160.3,
    "dp_table": 22688.3,
    "expand_center": 2723.4,
    "manacher": 1869.1
   },
   {
    "n": 300,
    "brute_force": 892835.2,
    "dp_table": 168875.1,
    "expand_center": 24535.2,
    "manacher": 5121.2
   },
   {
    "n": 1000,
    "brute_force": 30448686,
    "dp_table": 2225873,
    "expand_center": 249247.2,
    "manacher": 16692.3
   },
   {
    "n": 3000,
    "brute_force": null,
    "dp_table": 32475661,
    "expand_center": 2155581,
    "manacher": 50181.8
   }
  ],
  "same": [
   {
    "n": 10,
    "brute_force": 42.9,
    "dp_table": 522.1,
    "expand_center": 108.4,
    "manacher": 251.3
   },
   {
    "n": 30,
    "brute_force": 51,
    "dp_table": 2665.8,
    "expand_center": 536.9,
    "manacher": 551.1
   },
   {
    "n": 100,
    "brute_force": 95.1,
    "dp_table": 25954,
    "expand_center": 5581.6,
    "manacher": 1635.3
   },
   {
    "n": 300,
    "brute_force": 196.5,
    "dp_table": 197490.9,
    "expand_center": 46103.6,
    "manacher": 4676.8
   },
   {
    "n": 1000,
    "brute_force": 541.6,
    "dp_table": 2516992,
    "expand_center": 484620.4,
    "manacher": 15235.3
   },
   {
    "n": 3000,
    "brute_force": null,
    "dp_table": 33309664,
    "expand_center": 4268631,
    "manacher": 46047.7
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
     "Dynamic programming",
     "dinamicko-programiranje.html"
    ],
    [
     "Expand around center",
     "sirenje-iz-centra.html"
    ],
    [
     "Manacher's algorithm",
     "manacherov-algoritam.html"
    ]
   ]
  ],
  [
   "Strukture podataka",
   [
    [
     "Matrix",
     "matrica.html"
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
     "as_bytes",
     "as-bytes.html"
    ],
    [
     "enumerate",
     "enumerate.html"
    ]
   ]
  ]
 ]
};
