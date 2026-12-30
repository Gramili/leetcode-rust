// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "blocks": "/// Vreme O(n), dodatna memorija O(1), gde je n dužina dužeg broja.\npub fn add_strings(num1: String, num2: String) -> String {\n    const ONES: u64 = 0x0101_0101_0101_0101;\n    const FILL: u64 = 246 * ONES; // 246 u svakom bajtu\n    const ZEROS: u64 = u64::from_be_bytes([b'0'; 8]);\n\n    /// Osam znakova kao osam bajtova od 0 do 9 u jednom broju.\n    fn load(block: [u8; 8]) -> u64 {\n        u64::from_be_bytes(block) - ZEROS\n    }\n\n    // Duži broj se menja na mestu, a kraći samo čita.\n    let (long, short) = if num1.len() >= num2.len() {\n        (num1, num2)\n    } else {\n        (num2, num1)\n    };\n    let mut digits = long.into_bytes();\n    let mut rest = short.as_bytes();\n    let mut carry = 0;\n\n    // Blokovi od po osam cifara, od kraja broja ka početku.\n    let mut blocks = digits.rchunks_exact_mut(8);\n    for block in &mut blocks {\n        let other = match rest.split_last_chunk::<8>() {\n            Some((before, last)) => {\n                rest = before;\n                load(*last)\n            }\n            // Nema više šta da se doda: cifre levo odavde su već tačne.\n            None if rest.is_empty() && carry == 0 => break,\n            // Kraći broj je potrošen, ali prenos još putuje.\n            None if rest.is_empty() => 0,\n            // Kraći broj ima manje od osam cifara: dopuni ga nulama.\n            None => {\n                let mut padded = [b'0'; 8];\n                padded[8 - rest.len()..].copy_from_slice(rest);\n                rest = &[];\n                load(padded)\n            }\n        };\n\n        // Svaki bajt dobija cifru + cifru + 246. Kad je zbir cifara 10, to\n        // je 256: u bajtu ostaje 0, a jedinica prelazi u bajt levo.\n        let left = load(block.try_into().unwrap()) + carry;\n        let (sum, overflow) = left.overflowing_add(other + FILL);\n        carry = u64::from(overflow);\n\n        // Bajt koji nije preneo još nosi svojih 246, pa je najviši bit 1.\n        // Onaj koji jeste je od 0 do 9. Prvima se dodatak oduzme.\n        let kept = (sum >> 7) & ONES;\n        let sum = sum - kept * 246;\n        block.copy_from_slice(&(sum + ZEROS).to_be_bytes());\n    }\n\n    // Najviše sedam cifara na početku ne čine ceo blok: one idu po jedna.\n    let mut carry = carry as u8;\n    for digit in blocks.into_remainder().iter_mut().rev() {\n        let other = match rest.split_last() {\n            Some((last, before)) => {\n                rest = before;\n                last - b'0'\n            }\n            None => 0,\n        };\n        let sum = *digit - b'0' + other + carry;\n        *digit = b'0' + sum % 10;\n        carry = sum / 10;\n    }\n\n    // prenos je izašao iz najviše cifre: 999 + 1 = 1000\n    if carry == 1 {\n        digits.insert(0, b'1');\n    }\n    String::from_utf8(digits).unwrap()\n}\n",
  "digit_by_digit": "/// Vreme O(n), dodatna memorija O(n), gde je n dužina dužeg broja.\npub fn add_strings(num1: String, num2: String) -> String {\n    let mut a = num1.bytes().rev();\n    let mut b = num2.bytes().rev();\n    // jedno mesto više, za prenos iz najviše cifre\n    let mut out = Vec::with_capacity(num1.len().max(num2.len()) + 1);\n    let mut carry = 0;\n    loop {\n        let (x, y) = (a.next(), b.next());\n        // staje se tek kad nema ni cifara ni prenosa\n        if x.is_none() && y.is_none() && carry == 0 {\n            break;\n        }\n        // kraći broj se ponaša kao da ima nule ispred\n        let digit = |c: Option<u8>| c.map_or(0, |c| c - b'0');\n        let sum = digit(x) + digit(y) + carry;\n        out.push(b'0' + sum % 10);\n        carry = sum / 10;\n    }\n    // cifre su nastajale od poslednje ka prvoj\n    out.reverse();\n    String::from_utf8(out).unwrap()\n}\n",
  "in_place": "/// Vreme O(n), dodatna memorija O(1), gde je n dužina dužeg broja.\npub fn add_strings(num1: String, num2: String) -> String {\n    // Duži broj se menja, kraći samo čita. into_bytes ne kopira ništa.\n    let (long, short) = if num1.len() >= num2.len() {\n        (num1, num2)\n    } else {\n        (num2, num1)\n    };\n    let mut digits = long.into_bytes();\n    let mut rest = short.bytes().rev();\n    let mut carry = 0;\n\n    for digit in digits.iter_mut().rev() {\n        let other = match rest.next() {\n            Some(c) => c - b'0',\n            // cifre levo odavde su već tačne\n            None if carry == 0 => break,\n            None => 0,\n        };\n        let sum = *digit - b'0' + other + carry;\n        *digit = b'0' + sum % 10;\n        // zbir je najviše 9 + 9 + 1 = 19, pa je prenos uvek 0 ili 1\n        carry = sum / 10;\n    }\n\n    // prenos je izašao iz najviše cifre: 999 + 1 = 1000\n    if carry == 1 {\n        digits.insert(0, b'1');\n    }\n    String::from_utf8(digits).unwrap()\n}\n"
 },
 "bench": {
  "equal": [
   {
    "n": 1,
    "digit_by_digit": 63.9,
    "in_place": 49.3,
    "blocks": 52.2,
    "wide_blocks": 106
   },
   {
    "n": 5,
    "digit_by_digit": 79.5,
    "in_place": 65,
    "blocks": 66.1,
    "wide_blocks": 112.4
   },
   {
    "n": 10,
    "digit_by_digit": 98.8,
    "in_place": 99.4,
    "blocks": 78.6,
    "wide_blocks": 123.9
   },
   {
    "n": 20,
    "digit_by_digit": 128.8,
    "in_place": 155.1,
    "blocks": 113.4,
    "wide_blocks": 218.6
   },
   {
    "n": 100,
    "digit_by_digit": 350.8,
    "in_place": 436.6,
    "blocks": 159.7,
    "wide_blocks": 514.7
   },
   {
    "n": 1000,
    "digit_by_digit": 2974.1,
    "in_place": 3473.9,
    "blocks": 575.5,
    "wide_blocks": 4151.7
   },
   {
    "n": 10000,
    "digit_by_digit": 28017.1,
    "in_place": 33636.8,
    "blocks": 4561.4,
    "wide_blocks": 39786
   }
  ],
  "short": [
   {
    "n": 1,
    "digit_by_digit": 63.9,
    "in_place": 49.6,
    "blocks": 51.4,
    "wide_blocks": 105.8
   },
   {
    "n": 5,
    "digit_by_digit": 73.6,
    "in_place": 52.6,
    "blocks": 57.2,
    "wide_blocks": 105.9
   },
   {
    "n": 10,
    "digit_by_digit": 94.2,
    "in_place": 55.5,
    "blocks": 58.8,
    "wide_blocks": 113.6
   },
   {
    "n": 20,
    "digit_by_digit": 126.3,
    "in_place": 57.4,
    "blocks": 60.6,
    "wide_blocks": 200.5
   },
   {
    "n": 100,
    "digit_by_digit": 348.4,
    "in_place": 82.7,
    "blocks": 64.2,
    "wide_blocks": 431.7
   },
   {
    "n": 1000,
    "digit_by_digit": 3029.8,
    "in_place": 442.9,
    "blocks": 153.8,
    "wide_blocks": 3449.1
   },
   {
    "n": 10000,
    "digit_by_digit": 28151.2,
    "in_place": 3857.1,
    "blocks": 960.1,
    "wide_blocks": 32524.6
   }
  ],
  "carry": [
   {
    "n": 1,
    "digit_by_digit": 62,
    "in_place": 43.8,
    "blocks": 45.1,
    "wide_blocks": 102.3
   },
   {
    "n": 5,
    "digit_by_digit": 77.9,
    "in_place": 61.5,
    "blocks": 61.7,
    "wide_blocks": 107.2
   },
   {
    "n": 10,
    "digit_by_digit": 97.6,
    "in_place": 104.6,
    "blocks": 88.7,
    "wide_blocks": 114.1
   },
   {
    "n": 20,
    "digit_by_digit": 130.2,
    "in_place": 170.5,
    "blocks": 134.5,
    "wide_blocks": 261.7
   },
   {
    "n": 100,
    "digit_by_digit": 348.3,
    "in_place": 428.9,
    "blocks": 161.8,
    "wide_blocks": 739.4
   },
   {
    "n": 1000,
    "digit_by_digit": 3107.5,
    "in_place": 3549.5,
    "blocks": 731.9,
    "wide_blocks": 6681.5
   },
   {
    "n": 10000,
    "digit_by_digit": 28166.1,
    "in_place": 33523.9,
    "blocks": 5271.7,
    "wide_blocks": 65275.4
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
     "Block-wise addition",
     "sabiranje-po-blokovima.html"
    ],
    [
     "Carry propagation",
     "prenos-cifre.html"
    ],
    [
     "Digit by digit",
     "cifra-po-cifra.html"
    ],
    [
     "In-place modification",
     "izmena-u-mestu.html"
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
     "Bit shifts",
     "pomeranje-bitova.html"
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
     "from_be_bytes and to_be_bytes",
     "from-be-bytes-i-to-be-bytes.html"
    ],
    [
     "match guards",
     "match-sa-uslovom.html"
    ],
    [
     "overflowing_add",
     "overflowing-add.html"
    ],
    [
     "rev",
     "rev.html"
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
     "Vec::insert",
     "vec-insert.html"
    ],
    [
     "with_capacity",
     "with-capacity.html"
    ]
   ]
  ]
 ]
};
