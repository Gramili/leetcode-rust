// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "groups_from_left": "pub fn number_to_words(num: i32) -> String {\n    #[rustfmt::skip]\n    const SMALL: [&str; 20] = [\n        \"Zero\", \"One\", \"Two\", \"Three\", \"Four\", \"Five\", \"Six\", \"Seven\",\n        \"Eight\", \"Nine\", \"Ten\", \"Eleven\", \"Twelve\", \"Thirteen\", \"Fourteen\",\n        \"Fifteen\", \"Sixteen\", \"Seventeen\", \"Eighteen\", \"Nineteen\",\n    ];\n    #[rustfmt::skip]\n    const TENS: [&str; 10] = [\n        \"\", \"\", \"Twenty\", \"Thirty\", \"Forty\", \"Fifty\", \"Sixty\", \"Seventy\",\n        \"Eighty\", \"Ninety\",\n    ];\n    const UNITS: [(usize, &str); 4] = [\n        (1_000_000_000, \"Billion\"),\n        (1_000_000, \"Million\"),\n        (1_000, \"Thousand\"),\n        (1, \"\"),\n    ];\n\n    /// Dopiše reč, i razmak ispred nje ako nije prva.\n    fn push(out: &mut String, word: &str) {\n        if !out.is_empty() {\n            out.push(' ');\n        }\n        out.push_str(word);\n    }\n\n    let num = num as usize;\n    if num < 20 {\n        // jedna reč; samo ovde sme da se pojavi \"Zero\"\n        return SMALL[num].to_string();\n    }\n    // najduži odgovor ima 112 znakova, pa se memorija traži jednom\n    let mut out = String::with_capacity(112);\n    for (unit, name) in UNITS {\n        // tri cifre koje pripadaju ovoj jedinici\n        let group = num / unit % 1000;\n        if group == 0 {\n            // bez ovoga bi 1.000.000 bilo \"One Million Thousand\"\n            continue;\n        }\n        if group >= 100 {\n            push(&mut out, SMALL[group / 100]);\n            push(&mut out, \"Hundred\");\n        }\n        let mut low = group % 100;\n        if low >= 20 {\n            push(&mut out, TENS[low / 10]);\n            low %= 10;\n        }\n        // ostalo je od 1 do 19, jedna reč, ili nula, koja se ne izgovara\n        if low > 0 {\n            push(&mut out, SMALL[low]);\n        }\n        if unit > 1 {\n            push(&mut out, name);\n        }\n    }\n    out\n}\n",
  "groups_from_right": "pub fn number_to_words(num: i32) -> String {\n    #[rustfmt::skip]\n    const SMALL: [&str; 20] = [\n        \"\", \"One\", \"Two\", \"Three\", \"Four\", \"Five\", \"Six\", \"Seven\",\n        \"Eight\", \"Nine\", \"Ten\", \"Eleven\", \"Twelve\", \"Thirteen\", \"Fourteen\",\n        \"Fifteen\", \"Sixteen\", \"Seventeen\", \"Eighteen\", \"Nineteen\",\n    ];\n    #[rustfmt::skip]\n    const TENS: [&str; 10] = [\n        \"\", \"\", \"Twenty\", \"Thirty\", \"Forty\", \"Fifty\", \"Sixty\", \"Seventy\",\n        \"Eighty\", \"Ninety\",\n    ];\n\n    if num == 0 {\n        return \"Zero\".to_string();\n    }\n    let mut words = Vec::new();\n    let mut rest = num as usize;\n    for name in [\"\", \"Thousand\", \"Million\", \"Billion\"] {\n        // poslednje tri cifre, pa ih skini sa broja\n        let group = rest % 1000;\n        rest /= 1000;\n        if group == 0 {\n            // prazna grupa nema ni svoje ime\n            continue;\n        }\n        // sve ide obrnutim redom: prvo ono što se poslednje izgovara\n        words.push(name);\n        let low = group % 100;\n        if low < 20 {\n            words.push(SMALL[low]);\n        } else {\n            words.push(SMALL[low % 10]);\n            words.push(TENS[low / 10]);\n        }\n        if group >= 100 {\n            words.push(\"Hundred\");\n            words.push(SMALL[group / 100]);\n        }\n    }\n    // prazni tekstovi stoje umesto nula i umesto imena poslednje grupe\n    words.retain(|word| !word.is_empty());\n    words.reverse();\n    words.join(\" \")\n}\n",
  "recursive_units": "pub fn number_to_words(num: i32) -> String {\n    #[rustfmt::skip]\n    const SMALL: [&str; 20] = [\n        \"Zero\", \"One\", \"Two\", \"Three\", \"Four\", \"Five\", \"Six\", \"Seven\",\n        \"Eight\", \"Nine\", \"Ten\", \"Eleven\", \"Twelve\", \"Thirteen\", \"Fourteen\",\n        \"Fifteen\", \"Sixteen\", \"Seventeen\", \"Eighteen\", \"Nineteen\",\n    ];\n    #[rustfmt::skip]\n    const TENS: [&str; 10] = [\n        \"\", \"\", \"Twenty\", \"Thirty\", \"Forty\", \"Fifty\", \"Sixty\", \"Seventy\",\n        \"Eighty\", \"Ninety\",\n    ];\n    // od najveće: uzima se prva koja staje u broj\n    const UNITS: [(i32, &str); 4] = [\n        (1_000_000_000, \"Billion\"),\n        (1_000_000, \"Million\"),\n        (1_000, \"Thousand\"),\n        (100, \"Hundred\"),\n    ];\n\n    fn words(n: i32) -> String {\n        if n < 20 {\n            return SMALL[n as usize].to_string();\n        }\n        let (head, rest) = if n < 100 {\n            (TENS[n as usize / 10].to_string(), n % 10)\n        } else {\n            let fits = UNITS.into_iter().find(|u| n >= u.0);\n            let (unit, name) = fits.unwrap();\n            // koliko puta staje je opet broj, pa se piše istim pravilom\n            (format!(\"{} {name}\", words(n / unit)), n % unit)\n        };\n        // bez ovoga bi 20 bilo \"Twenty Zero\"\n        if rest == 0 {\n            head\n        } else {\n            format!(\"{head} {}\", words(rest))\n        }\n    }\n\n    words(num)\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 1,
    "recursive_units": 32.3,
    "groups_from_right": 72.5,
    "groups_from_left": 29,
    "from_left_grow": 29.2
   },
   {
    "n": 2,
    "recursive_units": 128.7,
    "groups_from_right": 82.9,
    "groups_from_left": 62.2,
    "from_left_grow": 86.3
   },
   {
    "n": 3,
    "recursive_units": 335,
    "groups_from_right": 169,
    "groups_from_left": 73,
    "from_left_grow": 130.8
   },
   {
    "n": 4,
    "recursive_units": 568.6,
    "groups_from_right": 196.7,
    "groups_from_left": 89.4,
    "from_left_grow": 204.5
   },
   {
    "n": 5,
    "recursive_units": 670.4,
    "groups_from_right": 204.1,
    "groups_from_left": 96.2,
    "from_left_grow": 225
   },
   {
    "n": 6,
    "recursive_units": 856.8,
    "groups_from_right": 308.6,
    "groups_from_left": 105.3,
    "from_left_grow": 213.6
   },
   {
    "n": 7,
    "recursive_units": 1091.4,
    "groups_from_right": 327.5,
    "groups_from_left": 121.2,
    "from_left_grow": 276.7
   },
   {
    "n": 8,
    "recursive_units": 1191.4,
    "groups_from_right": 325.9,
    "groups_from_left": 126.9,
    "from_left_grow": 287.7
   },
   {
    "n": 9,
    "recursive_units": 1440.4,
    "groups_from_right": 342,
    "groups_from_left": 136.1,
    "from_left_grow": 305.2
   },
   {
    "n": 10,
    "recursive_units": 1696,
    "groups_from_right": 395,
    "groups_from_left": 150.6,
    "from_left_grow": 315.5
   }
  ],
  "round": [
   {
    "n": 1,
    "recursive_units": 31.9,
    "groups_from_right": 73.3,
    "groups_from_left": 29.9,
    "from_left_grow": 29.8
   },
   {
    "n": 2,
    "recursive_units": 35.3,
    "groups_from_right": 73,
    "groups_from_left": 53.7,
    "from_left_grow": 61.9
   },
   {
    "n": 3,
    "recursive_units": 128.1,
    "groups_from_right": 78.3,
    "groups_from_left": 60.9,
    "from_left_grow": 92.2
   },
   {
    "n": 4,
    "recursive_units": 127.8,
    "groups_from_right": 73.1,
    "groups_from_left": 62.3,
    "from_left_grow": 93.1
   },
   {
    "n": 5,
    "recursive_units": 138.3,
    "groups_from_right": 80.2,
    "groups_from_left": 61.4,
    "from_left_grow": 95.6
   },
   {
    "n": 6,
    "recursive_units": 223.8,
    "groups_from_right": 82,
    "groups_from_left": 64.8,
    "from_left_grow": 129.2
   },
   {
    "n": 7,
    "recursive_units": 128.5,
    "groups_from_right": 72.8,
    "groups_from_left": 61.7,
    "from_left_grow": 93
   },
   {
    "n": 8,
    "recursive_units": 128,
    "groups_from_right": 74.9,
    "groups_from_left": 60.2,
    "from_left_grow": 94.7
   },
   {
    "n": 9,
    "recursive_units": 224.7,
    "groups_from_right": 82.2,
    "groups_from_left": 64.6,
    "from_left_grow": 129.3
   },
   {
    "n": 10,
    "recursive_units": 124.8,
    "groups_from_right": 69.6,
    "groups_from_left": 58.1,
    "from_left_grow": 91.7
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
     "Recursion",
     "rekurzija.html"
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
     "Recursion",
     "rekurzija.html"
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
     "const",
     "const.html"
    ],
    [
     "format!",
     "format.html"
    ],
    [
     "join and concat",
     "join-i-concat.html"
    ],
    [
     "push and pop",
     "push-i-pop.html"
    ],
    [
     "retain",
     "retain.html"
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
