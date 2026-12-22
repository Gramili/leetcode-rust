// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "digit_rule": "pub fn int_to_roman(num: i32) -> String {\n    let mut roman = String::new();\n\n    // Za svako mesto: koliko vredi i kojim slovima se piše 1, 5 i 10.\n    // Za hiljade 5 i 10 ne postoje. Broj je najviše 3999, pa ni ne treba.\n    for (place, one, five, ten) in [\n        (1000, 'M', '?', '?'),\n        (100, 'C', 'D', 'M'),\n        (10, 'X', 'L', 'C'),\n        (1, 'I', 'V', 'X'),\n    ] {\n        // Cifra na tom mestu. Na ostalim mestima se ponavlja isti oblik.\n        match num / place % 10 {\n            // Četiri je pet manje jedan: manji znak ide ispred većeg.\n            4 => roman.extend([one, five]),\n            9 => roman.extend([one, ten]),\n            // Ostale su: možda pet, pa do tri puta jedan.\n            digit => {\n                if digit >= 5 {\n                    roman.push(five);\n                }\n                for _ in 0..digit % 5 {\n                    roman.push(one);\n                }\n            }\n        }\n    }\n\n    roman\n}\n",
  "greedy": "pub fn int_to_roman(num: i32) -> String {\n    // Sve vrednosti koje imaju svoj zapis, od najveće ka najmanjoj.\n    // Parovi sa oduzimanjem (CM, XL...) su ravnopravni sa slovima, pa\n    // im nije potrebno nikakvo posebno pravilo.\n    const SYMBOLS: [(i32, &str); 13] = [\n        (1000, \"M\"),\n        (900, \"CM\"),\n        (500, \"D\"),\n        (400, \"CD\"),\n        (100, \"C\"),\n        (90, \"XC\"),\n        (50, \"L\"),\n        (40, \"XL\"),\n        (10, \"X\"),\n        (9, \"IX\"),\n        (5, \"V\"),\n        (4, \"IV\"),\n        (1, \"I\"),\n    ];\n\n    let mut rest = num;\n    let mut roman = String::new();\n\n    for (value, symbol) in SYMBOLS {\n        // Ista vrednost može da stane više puta: 3000 je MMM.\n        while rest >= value {\n            roman.push_str(symbol);\n            rest -= value;\n        }\n        // Ostatak je sada manji od value, pa se na nju više ne vraća.\n    }\n\n    roman\n}\n",
  "place_table": "pub fn int_to_roman(num: i32) -> String {\n    // Cifra je indeks u redu. Prazan tekst za nulu: nula se ne piše.\n    const THOUSANDS: [&str; 4] = [\"\", \"M\", \"MM\", \"MMM\"];\n    const HUNDREDS: [&str; 10] = [\n        \"\", \"C\", \"CC\", \"CCC\", \"CD\", // 0 do 4\n        \"D\", \"DC\", \"DCC\", \"DCCC\", \"CM\", // 5 do 9\n    ];\n    const TENS: [&str; 10] = [\n        \"\", \"X\", \"XX\", \"XXX\", \"XL\", // 0 do 4\n        \"L\", \"LX\", \"LXX\", \"LXXX\", \"XC\", // 5 do 9\n    ];\n    const ONES: [&str; 10] = [\n        \"\", \"I\", \"II\", \"III\", \"IV\", // 0 do 4\n        \"V\", \"VI\", \"VII\", \"VIII\", \"IX\", // 5 do 9\n    ];\n\n    // Zadatak garantuje broj od 1 do 3999, pa pretvaranje ništa ne gubi.\n    let n = num as usize;\n\n    // concat unapred sabere dužine, pa memoriju zauzima samo jednom.\n    [\n        THOUSANDS[n / 1000],\n        HUNDREDS[n / 100 % 10],\n        TENS[n / 10 % 10],\n        ONES[n % 10],\n    ]\n    .concat()\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 1,
    "greedy": 94.4,
    "digit_rule": 86.3,
    "place_table": 59.3
   },
   {
    "n": 10,
    "greedy": 111,
    "digit_rule": 104.4,
    "place_table": 53.1
   },
   {
    "n": 100,
    "greedy": 143.5,
    "digit_rule": 125.7,
    "place_table": 57.8
   },
   {
    "n": 1000,
    "greedy": 159.4,
    "digit_rule": 140.5,
    "place_table": 64.4
   }
  ],
  "longest": [
   {
    "n": 1,
    "greedy": 90.2,
    "digit_rule": 86.5,
    "place_table": 61.5
   },
   {
    "n": 10,
    "greedy": 103.2,
    "digit_rule": 96.7,
    "place_table": 58.7
   },
   {
    "n": 100,
    "greedy": 143.8,
    "digit_rule": 134.7,
    "place_table": 55.5
   },
   {
    "n": 1000,
    "greedy": 146.9,
    "digit_rule": 134.8,
    "place_table": 58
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
     "Roman numerals",
     "rimski-brojevi.html"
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
     "Direct addressing",
     "direktno-adresiranje.html"
    ],
    [
     "Greedy",
     "pohlepni-izbor.html"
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
     "match",
     "match.html"
    ]
   ]
  ]
 ]
};
