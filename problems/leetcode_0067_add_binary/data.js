// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "blocks": "pub fn add_binary(a: String, b: String) -> String {\n    // Po jedan bajt za svaku od osam cifara.\n    const ONES: u64 = 0x0101_0101_0101_0101;\n    const FILL: u64 = 0xFEFE_FEFE_FEFE_FEFE;\n    const ZEROS: u64 = u64::from_be_bytes([b'0'; 8]);\n\n    /// Osam znakova kao osam bajtova 0 ili 1 u jednom broju. Od svakog\n    /// znaka se oduzima '0', i to od svih osam jednim oduzimanjem.\n    fn load(block: [u8; 8]) -> u64 {\n        u64::from_be_bytes(block) - ZEROS\n    }\n\n    // Duži broj menjamo na mestu, a kraći samo čitamo.\n    let (long, short) = if a.len() >= b.len() { (a, b) } else { (b, a) };\n    let mut digits = long.into_bytes();\n    let mut rest = short.as_bytes();\n    let mut carry = 0;\n\n    // Blokovi od po osam cifara, od kraja broja ka početku.\n    let mut blocks = digits.rchunks_exact_mut(8);\n    for block in &mut blocks {\n        let other = match rest.split_last_chunk::<8>() {\n            Some((before, last)) => {\n                rest = before;\n                load(*last)\n            }\n            // Nema više šta da se doda: cifre levo odavde su već tačne.\n            None if rest.is_empty() && carry == 0 => break,\n            // Kraći broj ima manje od osam cifara: dopuni ga nulama.\n            None => {\n                let mut padded = [b'0'; 8];\n                padded[8 - rest.len()..].copy_from_slice(rest);\n                rest = &[];\n                load(padded)\n            }\n        };\n\n        // Svaki bajt dobija cifru + cifru + 254. Za dve jedinice to je 256:\n        // u bajtu ostaje 0, a jedinica prelazi u bajt levo. Tako se prenosi\n        // kroz svih osam cifara, a iz poslednje izlazi kao prelivanje.\n        let left = load(block.try_into().unwrap()) + carry;\n        let (sum, overflow) = left.overflowing_add(other + FILL);\n        carry = u64::from(overflow);\n\n        // Cifra zbira je poslednji bit svakog bajta; nazad u znakove.\n        block.copy_from_slice(&(sum & ONES | ZEROS).to_be_bytes());\n    }\n\n    // Najviše sedam cifara na početku ne čine ceo blok: one idu po jedna.\n    let mut carry = carry as u8;\n    for digit in blocks.into_remainder().iter_mut().rev() {\n        let other = match rest.split_last() {\n            Some((last, before)) => {\n                rest = before;\n                last - b'0'\n            }\n            None => 0,\n        };\n        let sum = *digit - b'0' + other + carry;\n        *digit = b'0' + (sum & 1);\n        carry = sum >> 1;\n    }\n\n    // Prenos je izašao iz najviše cifre: 111 + 1 = 1000.\n    if carry == 1 {\n        digits.insert(0, b'1');\n    }\n    String::from_utf8(digits).unwrap()\n}\n",
  "digit_by_digit": "pub fn add_binary(a: String, b: String) -> String {\n    // Isti niz bajtova čita se od kraja, jer su tamo jedinice.\n    let mut left = a.bytes().rev();\n    let mut right = b.bytes().rev();\n    let mut result = Vec::with_capacity(a.len().max(b.len()) + 1);\n    let mut carry = 0;\n\n    loop {\n        // Broj koji se potrošio daje None, a to znači nulu.\n        let (x, y) = (left.next(), right.next());\n        if x.is_none() && y.is_none() {\n            break;\n        }\n\n        // Znak '1' ima kod 49, a '0' kod 48, pa razlika daje cifru.\n        let digit = |c: Option<u8>| c.map_or(0, |c| c - b'0');\n        let sum = digit(x) + digit(y) + carry;\n\n        // Zbir je od 0 do 3: piše se ostatak pri deljenju sa 2, a\n        // polovina se prenosi u sledeću kolonu.\n        result.push(b'0' + sum % 2);\n        carry = sum / 2;\n    }\n\n    // Prenos iz najviše kolone je nova cifra.\n    if carry == 1 {\n        result.push(b'1');\n    }\n\n    // Cifre su upisane od jedinica naviše, a tekst ide obrnuto.\n    result.reverse();\n    String::from_utf8(result).unwrap()\n}\n",
  "in_place": "pub fn add_binary(a: String, b: String) -> String {\n    // Duži broj menjamo, a kraći samo čitamo. into_bytes ne kopira ništa:\n    // isti komad memorije samo prestaje da bude tekst.\n    let (long, short) = if a.len() >= b.len() { (a, b) } else { (b, a) };\n    let mut digits = long.into_bytes();\n    let mut rest = short.bytes().rev();\n    let mut carry = 0;\n\n    for digit in digits.iter_mut().rev() {\n        let other = match rest.next() {\n            Some(c) => c - b'0',\n            // Kraći broj je potrošen i ništa se ne prenosi: cifre levo\n            // odavde su već tačne.\n            None if carry == 0 => break,\n            None => 0,\n        };\n        let sum = *digit - b'0' + other + carry;\n        // sum & 1 je ostatak pri deljenju sa 2, a sum >> 1 je količnik.\n        *digit = b'0' + (sum & 1);\n        carry = sum >> 1;\n    }\n\n    // Prenos je izašao iz najviše cifre. Sve se pomera za jedno mesto.\n    if carry == 1 {\n        digits.insert(0, b'1');\n    }\n    String::from_utf8(digits).unwrap()\n}\n",
  "xor_and": "pub fn add_binary(a: String, b: String) -> String {\n    // Jedno mesto više od dužeg broja, da i poslednji prenos ima gde.\n    let length = a.len().max(b.len()) + 1;\n\n    // Cifre kao brojevi 0 i 1, poravnate udesno i dopunjene nulama sleva.\n    let bits = |text: &str| {\n        let mut bits = vec![0; length - text.len()];\n        bits.extend(text.bytes().map(|c| c - b'0'));\n        bits\n    };\n    let (mut sum, mut carry) = (bits(&a), bits(&b));\n\n    // Vrednost sum + carry je sve vreme ista. Kad je carry nula, zbir je\n    // gotov.\n    while carry.contains(&1) {\n        for i in 0..length {\n            // Dve jedinice u istoj koloni daju prenos u kolonu levo. Zato\n            // kolona i dobija ono što je nastalo u koloni i + 1. Ide se\n            // sleva, pa su tamo još uvek stare cifre.\n            let from_right = if i + 1 < length {\n                sum[i + 1] & carry[i + 1]\n            } else {\n                0\n            };\n            // Ostatak zbira: jedinica samo ako su cifre različite.\n            sum[i] ^= carry[i];\n            carry[i] = from_right;\n        }\n    }\n\n    // Dodatno mesto je možda ostalo nula, a broj ne sme da počne nulom.\n    let start = sum.iter().position(|&bit| bit == 1);\n    let digits = &sum[start.unwrap_or(length - 1)..];\n    digits.iter().map(|&bit| char::from(b'0' + bit)).collect()\n}\n"
 },
 "bench": {
  "equal": [
   {
    "n": 1,
    "digit_by_digit": 51.2,
    "xor_and": 172.4,
    "in_place": 60.4,
    "blocks": 62.8
   },
   {
    "n": 10,
    "digit_by_digit": 85.7,
    "xor_and": 332.8,
    "in_place": 85.9,
    "blocks": 74.9
   },
   {
    "n": 30,
    "digit_by_digit": 142.8,
    "xor_and": 876.2,
    "in_place": 149.1,
    "blocks": 125.2
   },
   {
    "n": 100,
    "digit_by_digit": 278.2,
    "xor_and": 2276.7,
    "in_place": 273.7,
    "blocks": 152.1
   },
   {
    "n": 300,
    "digit_by_digit": 723,
    "xor_and": 6803.6,
    "in_place": 616.3,
    "blocks": 254
   },
   {
    "n": 1000,
    "digit_by_digit": 2246.8,
    "xor_and": 25440.4,
    "in_place": 1791.8,
    "blocks": 536.3
   },
   {
    "n": 10000,
    "digit_by_digit": 20999.9,
    "xor_and": 319581.5,
    "in_place": 16291.1,
    "blocks": 3753.8
   }
  ],
  "short": [
   {
    "n": 1,
    "digit_by_digit": 54.3,
    "xor_and": 197.3,
    "in_place": 62,
    "blocks": 62.4
   },
   {
    "n": 10,
    "digit_by_digit": 81.5,
    "xor_and": 302,
    "in_place": 51.4,
    "blocks": 49
   },
   {
    "n": 30,
    "digit_by_digit": 127.3,
    "xor_and": 572.9,
    "in_place": 60.5,
    "blocks": 58.1
   },
   {
    "n": 100,
    "digit_by_digit": 271.7,
    "xor_and": 1588.2,
    "in_place": 75.9,
    "blocks": 66
   },
   {
    "n": 300,
    "digit_by_digit": 710.9,
    "xor_and": 4805.7,
    "in_place": 120.1,
    "blocks": 85.7
   },
   {
    "n": 1000,
    "digit_by_digit": 2302.6,
    "xor_and": 19012.9,
    "in_place": 274.7,
    "blocks": 146.6
   },
   {
    "n": 10000,
    "digit_by_digit": 20838.3,
    "xor_and": 250714.7,
    "in_place": 2129.8,
    "blocks": 894.7
   }
  ],
  "carry": [
   {
    "n": 1,
    "digit_by_digit": 53.7,
    "xor_and": 197.9,
    "in_place": 61.3,
    "blocks": 64.1
   },
   {
    "n": 10,
    "digit_by_digit": 82.4,
    "xor_and": 559.2,
    "in_place": 86.2,
    "blocks": 78.2
   },
   {
    "n": 30,
    "digit_by_digit": 128.4,
    "xor_and": 3087,
    "in_place": 156.8,
    "blocks": 130.6
   },
   {
    "n": 100,
    "digit_by_digit": 271.5,
    "xor_and": 25584.7,
    "in_place": 337.9,
    "blocks": 228
   },
   {
    "n": 300,
    "digit_by_digit": 696.7,
    "xor_and": 178719.5,
    "in_place": 667.9,
    "blocks": 388.5
   },
   {
    "n": 1000,
    "digit_by_digit": 2087.4,
    "xor_and": 1921661.3,
    "in_place": 2201.6,
    "blocks": 1225.3
   },
   {
    "n": 10000,
    "digit_by_digit": 19811.7,
    "xor_and": null,
    "in_place": 19087.7,
    "blocks": 9345.1
   }
  ]
 },
 "concepts": [
  [
   "Teme",
   [
    [
     "Binary representation",
     "binarni-zapis.html"
    ],
    [
     "Bit manipulation",
     "operacije-nad-bitovima.html"
    ],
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
     "fill",
     "fill.html"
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
