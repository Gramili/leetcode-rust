// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "backtracking": "pub fn original_digits(s: String) -> String {\n    const WORDS: [&str; 10] = [\n        \"zero\", \"one\", \"two\", \"three\", \"four\", \"five\", \"six\", \"seven\", \"eight\", \"nine\",\n    ];\n    type Letters = [u32; 26];\n\n    fn letters(word: &str) -> Letters {\n        let mut counts = [0; 26];\n        for letter in word.bytes() {\n            counts[usize::from(letter - b'a')] += 1;\n        }\n        counts\n    }\n\n    /// Skida reči za cifre od `from` naviše. Vraća `true` kad ne ostane\n    /// nijedno slovo; tada su u `digits` sve cifre, i to uređene.\n    fn take(from: usize, needs: &[Letters; 10], left: &mut Letters, digits: &mut String) -> bool {\n        if left.iter().all(|&many| many == 0) {\n            return true;\n        }\n        for digit in from..10 {\n            let need = &needs[digit];\n            if left.iter().zip(need).any(|(have, want)| have < want) {\n                continue;\n            }\n            // reč može da se složi: njena slova odlaze\n            left.iter_mut().zip(need).for_each(|(l, n)| *l -= n);\n            digits.push(char::from(b'0' + digit as u8));\n            // ista cifra sme ponovo, manja više ne\n            if take(digit, needs, left, digits) {\n                return true;\n            }\n            // ostatak ne može da se složi: slova se vraćaju\n            digits.pop();\n            left.iter_mut().zip(need).for_each(|(l, n)| *l += n);\n        }\n        false\n    }\n\n    let needs = WORDS.map(letters);\n    let mut left = letters(&s);\n    let mut digits = String::new();\n    take(0, &needs, &mut left, &mut digits);\n    digits\n}\n",
  "solved_system": "pub fn original_digits(s: String) -> String {\n    let mut counts = [0; 26];\n    for letter in s.bytes() {\n        counts[usize::from(letter - b'a')] += 1;\n    }\n    let of = |letter: u8| counts[usize::from(letter - b'a')];\n\n    let mut times = [0; 10];\n    // z, w, u, x i g ima samo po jedna reč\n    times[0] = of(b'z');\n    times[2] = of(b'w');\n    times[4] = of(b'u');\n    times[6] = of(b'x');\n    times[8] = of(b'g');\n    // po dve reči: three i eight, five i four, seven i six\n    times[3] = of(b'h') - times[8];\n    times[5] = of(b'f') - times[4];\n    times[7] = of(b's') - times[6];\n    // po četiri reči, od kojih su tri već poznate\n    times[1] = of(b'o') - times[0] - times[2] - times[4];\n    times[9] = of(b'i') - times[5] - times[6] - times[8];\n\n    let mut digits = Vec::new();\n    for (digit, many) in (b'0'..).zip(times) {\n        // dopiši cifru onoliko puta koliko se javlja\n        digits.resize(digits.len() + many, digit);\n    }\n    String::from_utf8(digits).unwrap()\n}\n",
  "unique_letters": "pub fn original_digits(s: String) -> String {\n    // Cifra, njeno slovo i njena reč. U času kad cifra dođe na red, to\n    // slovo nema nijedna od preostalih reči.\n    const STEPS: [(usize, u8, &str); 10] = [\n        (0, b'z', \"zero\"),\n        (2, b'w', \"two\"),\n        (4, b'u', \"four\"),\n        (6, b'x', \"six\"),\n        (8, b'g', \"eight\"),\n        // od ovih reči svaka je morala da sačeka neku iznad sebe\n        (3, b'h', \"three\"),\n        (5, b'f', \"five\"),\n        (7, b's', \"seven\"),\n        (1, b'o', \"one\"),\n        (9, b'i', \"nine\"),\n    ];\n    let slot = |letter: u8| usize::from(letter - b'a');\n\n    let mut left = [0; 26];\n    for letter in s.bytes() {\n        left[slot(letter)] += 1;\n    }\n\n    let mut times = [0; 10];\n    for (digit, own, word) in STEPS {\n        // koliko je ostalo njenog slova, toliko puta se javlja i reč\n        let many = left[slot(own)];\n        times[digit] = many;\n        // sve njene reči odlaze odjednom, sa svim svojim slovima\n        for letter in word.bytes() {\n            left[slot(letter)] -= many;\n        }\n    }\n\n    let mut digits = Vec::new();\n    for (digit, many) in (b'0'..).zip(times) {\n        // dopiši cifru onoliko puta koliko se javlja\n        digits.resize(digits.len() + many, digit);\n    }\n    String::from_utf8(digits).unwrap()\n}\n"
 },
 "bench": {
  "mixed": [
   {
    "n": 1,
    "backtracking": 167.7,
    "unique_letters": 149.7,
    "solved_system": 82.1
   },
   {
    "n": 10,
    "backtracking": 9644.7,
    "unique_letters": 289.2,
    "solved_system": 223.4
   },
   {
    "n": 20,
    "backtracking": 619061.4,
    "unique_letters": 443.8,
    "solved_system": 396
   },
   {
    "n": 100,
    "backtracking": null,
    "unique_letters": 955.3,
    "solved_system": 890.5
   },
   {
    "n": 1000,
    "backtracking": null,
    "unique_letters": 4821.4,
    "solved_system": 4748.1
   },
   {
    "n": 10000,
    "backtracking": null,
    "unique_letters": 44287.6,
    "solved_system": 45474
   },
   {
    "n": 25000,
    "backtracking": null,
    "unique_letters": 110161.6,
    "solved_system": 109370.7
   }
  ],
  "zeros": [
   {
    "n": 1,
    "backtracking": 141,
    "unique_letters": 138.6,
    "solved_system": 71.3
   },
   {
    "n": 10,
    "backtracking": 583.8,
    "unique_letters": 188.4,
    "solved_system": 123.8
   },
   {
    "n": 20,
    "backtracking": 1146,
    "unique_letters": 237.8,
    "solved_system": 168.7
   },
   {
    "n": 100,
    "backtracking": 5245.2,
    "unique_letters": 592.8,
    "solved_system": 524
   },
   {
    "n": 1000,
    "backtracking": 56317.9,
    "unique_letters": 4564.9,
    "solved_system": 4525
   },
   {
    "n": 10000,
    "backtracking": 582035.4,
    "unique_letters": 44239.9,
    "solved_system": 44213.5
   },
   {
    "n": 25000,
    "backtracking": null,
    "unique_letters": 110677.8,
    "solved_system": 110067.5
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
     "Backtracking",
     "vracanje-unazad.html"
    ],
    [
     "Counting",
     "prebrojavanje.html"
    ],
    [
     "Direct addressing",
     "direktno-adresiranje.html"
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
     "any and all",
     "any-i-all.html"
    ],
    [
     "const",
     "const.html"
    ],
    [
     "resize",
     "resize.html"
    ],
    [
     "String::from_utf8",
     "from-utf8.html"
    ],
    [
     "zip",
     "zip.html"
    ]
   ]
  ]
 ]
};
