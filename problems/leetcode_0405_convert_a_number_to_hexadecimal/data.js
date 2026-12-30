// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "byte_table": "pub fn to_hex(num: i32) -> String {\n    /// Za svaki bajt njegove dve cifre, izračunate pri prevođenju.\n    const PAIRS: [[u8; 2]; 256] = {\n        let digits = b\"0123456789abcdef\";\n        let mut pairs = [[0; 2]; 256];\n        let mut byte = 0;\n        while byte < 256 {\n            pairs[byte] = [digits[byte / 16], digits[byte % 16]];\n            byte += 1;\n        }\n        pairs\n    };\n\n    // Bajtovi od najvišeg; negativan broj je već u komplementu dvojke.\n    let mut text = [0; 8];\n    for (pair, byte) in text.chunks_exact_mut(2).zip(num.to_be_bytes()) {\n        pair.copy_from_slice(&PAIRS[usize::from(byte)]);\n    }\n    // Vodeće nule se preskaču, ali poslednja cifra uvek ostaje.\n    let zeros = (num as u32 | 1).leading_zeros() as usize / 4;\n    String::from_utf8(text[zeros..].to_vec()).expect(\"samo cifre i slova\")\n}\n",
  "divide": "pub fn to_hex(num: i32) -> String {\n    const DIGITS: [u8; 16] = *b\"0123456789abcdef\";\n\n    // Isti bitovi, pročitani kao broj bez znaka: -1 postaje 2^32 - 1.\n    let mut rest = num as u32;\n    let mut text = Vec::with_capacity(8);\n    loop {\n        // Ostatak je poslednja cifra, a količnik je broj bez nje.\n        text.push(DIGITS[(rest % 16) as usize]);\n        rest /= 16;\n        // Provera je na kraju, pa i nula dobije svoju jednu cifru.\n        if rest == 0 {\n            break;\n        }\n    }\n    text.reverse();\n    String::from_utf8(text).expect(\"samo cifre i slova a-f\")\n}\n",
  "four_bits": "pub fn to_hex(num: i32) -> String {\n    const DIGITS: [u8; 16] = *b\"0123456789abcdef\";\n\n    // Isti bitovi, bez znaka: pomeranje udesno tada spreda dovodi nule.\n    let bits = num as u32;\n    // Prva cifra je u grupi gde je najviša jedinica. Nula je nema, pa se\n    // pali najniži bit: on ne menja broj grupa, a daje jednu za nulu.\n    let highest = (bits | 1).ilog2();\n    let mut text = String::with_capacity(8);\n    for group in (0..=highest / 4).rev() {\n        // Grupa se spusti na kraj, a ostale se odseku maskom.\n        let digit = (bits >> (4 * group)) & 0b1111;\n        text.push(char::from(DIGITS[digit as usize]));\n    }\n    text\n}\n"
 },
 "bench": {
  "exact": [
   {
    "n": 1,
    "divide": 40.3,
    "four_bits": 32.8,
    "byte_table": 39,
    "library": 72.2,
    "parallel": 39.4
   },
   {
    "n": 2,
    "divide": 43.2,
    "four_bits": 34.6,
    "byte_table": 39.4,
    "library": 74.5,
    "parallel": 39.7
   },
   {
    "n": 3,
    "divide": 45.3,
    "four_bits": 36.5,
    "byte_table": 40,
    "library": 73.5,
    "parallel": 40.3
   },
   {
    "n": 4,
    "divide": 48.1,
    "four_bits": 39,
    "byte_table": 40.9,
    "library": 73.5,
    "parallel": 41.4
   },
   {
    "n": 5,
    "divide": 50.5,
    "four_bits": 41.2,
    "byte_table": 41.6,
    "library": 74.3,
    "parallel": 42
   },
   {
    "n": 6,
    "divide": 53,
    "four_bits": 43,
    "byte_table": 42.3,
    "library": 75.6,
    "parallel": 42.6
   },
   {
    "n": 7,
    "divide": 55.2,
    "four_bits": 45.2,
    "byte_table": 42.9,
    "library": 76.3,
    "parallel": 43.3
   },
   {
    "n": 8,
    "divide": 57.3,
    "four_bits": 47.3,
    "byte_table": 43.9,
    "library": 77.6,
    "parallel": 44.1
   }
  ],
  "mixed": [
   {
    "n": 1,
    "divide": 40.1,
    "four_bits": 32.9,
    "byte_table": 39.2,
    "library": 71.8,
    "parallel": 39.5
   },
   {
    "n": 2,
    "divide": 44.9,
    "four_bits": 36.8,
    "byte_table": 42.6,
    "library": 76.7,
    "parallel": 42.8
   },
   {
    "n": 3,
    "divide": 47.3,
    "four_bits": 38.8,
    "byte_table": 44,
    "library": 78.9,
    "parallel": 44.2
   },
   {
    "n": 4,
    "divide": 49.2,
    "four_bits": 40.7,
    "byte_table": 44.8,
    "library": 79.9,
    "parallel": 45.6
   },
   {
    "n": 5,
    "divide": 51.2,
    "four_bits": 42.3,
    "byte_table": 46.6,
    "library": 80.5,
    "parallel": 46.8
   },
   {
    "n": 6,
    "divide": 52.6,
    "four_bits": 43.7,
    "byte_table": 47.8,
    "library": 81.5,
    "parallel": 48.3
   },
   {
    "n": 7,
    "divide": 54.1,
    "four_bits": 45.1,
    "byte_table": 48.5,
    "library": 82.1,
    "parallel": 48.6
   },
   {
    "n": 8,
    "divide": 55.6,
    "four_bits": 46.4,
    "byte_table": 48.6,
    "library": 82.5,
    "parallel": 48.8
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
     "Digit by digit",
     "cifra-po-cifra.html"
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
     "Bit shifts",
     "pomeranje-bitova.html"
    ],
    [
     "char::from",
     "char-from.html"
    ],
    [
     "chunks_exact",
     "chunks-exact.html"
    ],
    [
     "const",
     "const.html"
    ],
    [
     "copy_from_slice",
     "copy-from-slice.html"
    ],
    [
     "from_be_bytes and to_be_bytes",
     "from-be-bytes-i-to-be-bytes.html"
    ],
    [
     "leading_zeros and ilog2",
     "leading-zeros-i-ilog2.html"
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
