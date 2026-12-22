// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "blocks": "use std::fmt::Write;\n\npub fn multiply(num1: String, num2: String) -> String {\n    const SIZE: usize = 8;\n    const BASE: u64 = 100_000_000;\n\n    /// Seče broj na blokove, od kraja ka početku: prvi je blok najnižih.\n    fn blocks(number: &str) -> Vec<u64> {\n        let digit = |c: &u8| u64::from(c - b'0');\n        // Osam cifara u jedan broj, sleva nadesno.\n        let append = |n: u64, c: &u8| n * 10 + digit(c);\n        let value = |part: &[u8]| part.iter().fold(0, append);\n        number.as_bytes().rchunks(SIZE).map(value).collect()\n    }\n\n    let (a, b) = (blocks(&num1), blocks(&num2));\n    let mut cells = vec![0_u64; a.len() + b.len()];\n\n    // Samo sabiranje proizvoda, bez prenosa. Jedan proizvod je manji od\n    // 10^16, pa u u64 staje zbir od 1.844 takva. Ovde ih je najviše 25.\n    for (i, x) in a.iter().enumerate() {\n        for (cell, y) in cells[i..].iter_mut().zip(&b) {\n            *cell += x * y;\n        }\n    }\n\n    // Prenos tek sada, jednom za svako mesto.\n    let mut carry = 0;\n    for cell in &mut cells {\n        let sum = *cell + carry;\n        *cell = sum % BASE;\n        carry = sum / BASE;\n    }\n\n    // Vodeći blokovi od samih nula se ne ispisuju.\n    while cells.len() > 1 && cells.last() == Some(&0) {\n        cells.pop();\n    }\n\n    // Prvi blok ide bez vodećih nula, a svaki sledeći sa tačno osam cifara.\n    let mut text = String::with_capacity(cells.len() * SIZE);\n    for (i, cell) in cells.iter().rev().enumerate() {\n        let width = if i == 0 { 1 } else { SIZE };\n        write!(text, \"{cell:0width$}\").unwrap();\n    }\n    text\n}\n",
  "karatsuba": "use std::fmt::Write;\n\npub fn multiply(num1: String, num2: String) -> String {\n    // Blok je kraći nego što bi morao: zbirovi polovina rastu sa dubinom,\n    // pa njihovim proizvodima treba više mesta u i64.\n    const SIZE: usize = 6;\n    const BASE: i64 = 1_000_000;\n\n    /// Blokovi od najnižeg, dopunjeni nulama do dužine len.\n    fn blocks(number: &str, len: usize) -> Vec<i64> {\n        let digit = |c: &u8| i64::from(c - b'0');\n        let append = |n: i64, c: &u8| n * 10 + digit(c);\n        let value = |part: &[u8]| part.iter().fold(0, append);\n        let parts = number.as_bytes().rchunks(SIZE);\n        let mut out: Vec<i64> = parts.map(value).collect();\n        out.resize(len, 0);\n        out\n    }\n\n    /// Zbir po mestima, bez prenosa. Viši deo može da bude duži za jedno.\n    fn sum(low: &[i64], high: &[i64]) -> Vec<i64> {\n        let mut out = high.to_vec();\n        for (cell, x) in out.iter_mut().zip(low) {\n            *cell += x;\n        }\n        out\n    }\n\n    /// Proizvod dva niza iste dužine, opet bez prenosa.\n    fn product(a: &[i64], b: &[i64]) -> Vec<i64> {\n        let n = a.len();\n        let mut out = vec![0; 2 * n];\n\n        // Za kratke nizove je obično množenje brže od pripreme za podelu.\n        if n <= 32 {\n            for (i, x) in a.iter().enumerate() {\n                for (cell, y) in out[i..].iter_mut().zip(b) {\n                    *cell += x * y;\n                }\n            }\n            return out;\n        }\n\n        let half = n / 2;\n        let (a_low, a_high) = a.split_at(half);\n        let (b_low, b_high) = b.split_at(half);\n\n        let low = product(a_low, b_low);\n        let high = product(a_high, b_high);\n        // Ovde su oba unakrsna proizvoda zajedno, i još low i high.\n        let both = product(&sum(a_low, a_high), &sum(b_low, b_high));\n\n        for (i, x) in low.iter().enumerate() {\n            out[i] += x;\n            out[i + half] -= x; // višak iz both\n        }\n        for (i, x) in high.iter().enumerate() {\n            out[i + 2 * half] += x;\n            out[i + half] -= x; // višak iz both\n        }\n        for (i, x) in both.iter().enumerate() {\n            out[i + half] += x;\n        }\n        out\n    }\n\n    let len = num1.len().max(num2.len()).div_ceil(SIZE);\n    let mut cells = product(&blocks(&num1, len), &blocks(&num2, len));\n\n    // Tek na kraju svako mesto postaje pravi blok, a višak ide dalje.\n    let mut carry = 0;\n    for cell in &mut cells {\n        let sum = *cell + carry;\n        *cell = sum % BASE;\n        carry = sum / BASE;\n    }\n    while cells.len() > 1 && cells.last() == Some(&0) {\n        cells.pop();\n    }\n\n    let mut text = String::with_capacity(cells.len() * SIZE);\n    for (i, cell) in cells.iter().rev().enumerate() {\n        let width = if i == 0 { 1 } else { SIZE };\n        write!(text, \"{cell:0width$}\").unwrap();\n    }\n    text\n}\n",
  "positions": "pub fn multiply(num1: String, num2: String) -> String {\n    let (a, b) = (num1.as_bytes(), num2.as_bytes());\n\n    // Proizvod brojeva od m i n cifara nikad nema više od m + n cifara.\n    let mut cells = vec![0_u8; a.len() + b.len()];\n\n    for i in (0..a.len()).rev() {\n        for j in (0..b.len()).rev() {\n            let product = (a[i] - b'0') * (b[j] - b'0');\n\n            // Proizvod ima najviše dve cifre. Niža ide na mesto i + j + 1,\n            // a viša na mesto levo od njega.\n            let sum = cells[i + j + 1] + product;\n            cells[i + j + 1] = sum % 10;\n            // Ovde privremeno može da stoji i broj veći od 9. Sledeći korak\n            // u istom redu ga odmah svodi na cifru.\n            cells[i + j] += sum / 10;\n        }\n    }\n\n    // Preskoči vodeće nule, ali poslednju cifru uvek ostavi.\n    let start = cells.iter().position(|&d| d != 0);\n    let start = start.unwrap_or(cells.len() - 1);\n    cells[start..]\n        .iter()\n        .map(|&d| char::from(b'0' + d))\n        .collect()\n}\n",
  "row_by_row": "pub fn multiply(num1: String, num2: String) -> String {\n    /// Proizvod broja i jedne cifre. Sve cifre idu od jedinica naviše.\n    fn times_digit(number: &[u8], digit: u8) -> Vec<u8> {\n        let mut row = Vec::with_capacity(number.len() + 1);\n        let mut carry = 0;\n        for &d in number {\n            // Najviše 9 · 9 + 8 = 89: jedna cifra u red, ostatak dalje.\n            let product = d * digit + carry;\n            row.push(product % 10);\n            carry = product / 10;\n        }\n        row.push(carry);\n        row\n    }\n\n    /// Dodaje red na zbir, pomeren za shift mesta ulevo.\n    fn add_shifted(total: &mut Vec<u8>, row: &[u8], shift: usize) {\n        // Pomereni red je duži od zbira; nule sa leve strane ne smetaju.\n        total.resize(shift + row.len(), 0);\n        let mut carry = 0;\n        for (cell, &d) in total[shift..].iter_mut().zip(row) {\n            let sum = *cell + d + carry;\n            *cell = sum % 10;\n            carry = sum / 10;\n        }\n        // Zbir je deo konačnog proizvoda i tu staje: carry je 0.\n    }\n\n    // Od jedinica naviše, jer prenos ide u tom smeru.\n    let digits = |text: &str| {\n        let values = text.bytes().rev().map(|c| c - b'0');\n        values.collect::<Vec<u8>>()\n    };\n    let (a, b) = (digits(&num1), digits(&num2));\n\n    let mut total = Vec::new();\n    for (shift, &digit) in b.iter().enumerate() {\n        let row = times_digit(&a, digit);\n        add_shifted(&mut total, &row, shift);\n    }\n\n    // Vodeće nule su na kraju niza. Poslednja cifra uvek ostaje.\n    while total.len() > 1 && total.last() == Some(&0) {\n        total.pop();\n    }\n    total.iter().rev().map(|&d| char::from(b'0' + d)).collect()\n}\n"
 },
 "bench": {
  "equal": [
   {
    "n": 10,
    "row_by_row": 787.1,
    "positions": 472.5,
    "karatsuba": 298.8,
    "blocks": 293.3
   },
   {
    "n": 20,
    "row_by_row": 2560.7,
    "positions": 1617,
    "karatsuba": 503.2,
    "blocks": 398.2
   },
   {
    "n": 50,
    "row_by_row": 13166.8,
    "positions": 9979.5,
    "karatsuba": 1040.5,
    "blocks": 833
   },
   {
    "n": 100,
    "row_by_row": 42859.2,
    "positions": 36148.7,
    "karatsuba": 1933.7,
    "blocks": 1551.4
   },
   {
    "n": 200,
    "row_by_row": 193072.3,
    "positions": 161047.3,
    "karatsuba": 4686.4,
    "blocks": 3110.6
   },
   {
    "n": 500,
    "row_by_row": 1003370.7,
    "positions": 848904.6,
    "karatsuba": 12914.1,
    "blocks": 9283.4
   },
   {
    "n": 1000,
    "row_by_row": 3960256.1,
    "positions": 3392809.6,
    "karatsuba": 33240.6,
    "blocks": 24257.6
   },
   {
    "n": 2000,
    "row_by_row": 15835424.5,
    "positions": 13579827.1,
    "karatsuba": 82577.2,
    "blocks": 69900
   },
   {
    "n": 5000,
    "row_by_row": null,
    "positions": null,
    "karatsuba": 284538.9,
    "blocks": 342162.9
   },
   {
    "n": 10000,
    "row_by_row": null,
    "positions": null,
    "karatsuba": 835400.8,
    "blocks": 1260182.8
   }
  ],
  "short": [
   {
    "n": 10,
    "row_by_row": 916.7,
    "positions": 454.7,
    "karatsuba": 316.9,
    "blocks": 297.1
   },
   {
    "n": 20,
    "row_by_row": 1372.2,
    "positions": 876.1,
    "karatsuba": 509.2,
    "blocks": 398.3
   },
   {
    "n": 50,
    "row_by_row": 2981.3,
    "positions": 1989.6,
    "karatsuba": 937.5,
    "blocks": 602.8
   },
   {
    "n": 100,
    "row_by_row": 5453.5,
    "positions": 3810.1,
    "karatsuba": 1575.9,
    "blocks": 887
   },
   {
    "n": 200,
    "row_by_row": 10334.3,
    "positions": 7506.7,
    "karatsuba": 3508.9,
    "blocks": 1543.5
   },
   {
    "n": 500,
    "row_by_row": 24961.9,
    "positions": 18427.9,
    "karatsuba": 11035.3,
    "blocks": 3378.9
   },
   {
    "n": 1000,
    "row_by_row": 49578.1,
    "positions": 36769.4,
    "karatsuba": 28800,
    "blocks": 6701.4
   },
   {
    "n": 2000,
    "row_by_row": 98403.2,
    "positions": 73317.6,
    "karatsuba": 77789.4,
    "blocks": 12567.1
   },
   {
    "n": 5000,
    "row_by_row": 244506.3,
    "positions": 182897.7,
    "karatsuba": 298855.7,
    "blocks": 30729.7
   },
   {
    "n": 10000,
    "row_by_row": 503168,
    "positions": 365750.3,
    "karatsuba": 857986.4,
    "blocks": 60969.5
   }
  ]
 },
 "concepts": [
  [
   "Teme",
   [
    [
     "Math",
     "matematika.html"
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
     "Carry propagation",
     "prenos-cifre.html"
    ],
    [
     "Digit by digit",
     "cifra-po-cifra.html"
    ],
    [
     "Divide and conquer",
     "podeli-pa-vladaj.html"
    ],
    [
     "Karatsuba algorithm",
     "karacubin-algoritam.html"
    ],
    [
     "Long multiplication",
     "mnozenje-na-papiru.html"
    ],
    [
     "Simulation",
     "simulacija.html"
    ]
   ]
  ],
  [
   "Strukture podataka",
   [
    [
     "Array",
     "niz.html"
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
     "char::from",
     "char-from.html"
    ],
    [
     "chunks",
     "chunks.html"
    ],
    [
     "const",
     "const.html"
    ],
    [
     "format!",
     "format.html"
    ],
    [
     "with_capacity",
     "with-capacity.html"
    ],
    [
     "zip",
     "zip.html"
    ]
   ]
  ]
 ]
};
