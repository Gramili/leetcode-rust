// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "floyd": "pub fn fraction_to_decimal(numerator: i32, denominator: i32) -> String {\n    // i64 zbog i32::MIN / -1, čija vrednost ne staje u i32.\n    let num = i64::from(numerator);\n    let den = i64::from(denominator);\n    let mut out = String::new();\n    if (num < 0) != (den < 0) && num != 0 {\n        out.push('-');\n    }\n    let (num, den) = (num.unsigned_abs(), den.unsigned_abs());\n    out += &(num / den).to_string();\n\n    let first = num % den;\n    if first == 0 {\n        return out;\n    }\n    out.push('.');\n    // Sledeći ostatak zavisi samo od prethodnog. Nula prelazi u nulu,\n    // pa i konačan zapis završava „krugom“ dužine 1.\n    let next = |r: u64| r * 10 % den;\n\n    // 1. Brzi ide dva koraka, spori jedan, dok se ne sretnu u krugu.\n    let (mut slow, mut fast) = (next(first), next(next(first)));\n    while slow != fast {\n        slow = next(slow);\n        fast = next(next(fast));\n    }\n    // 2. Jedan kreće ispočetka; sreću se tačno na početku kruga.\n    let mut entry = first;\n    let mut lead = 0;\n    while entry != slow {\n        entry = next(entry);\n        slow = next(slow);\n        lead += 1;\n    }\n\n    // 3. Ispis: cifre pre kruga, pa jedan obilazak kruga.\n    let mut rem = first;\n    let digit = |rem: &mut u64, out: &mut String| {\n        *rem *= 10;\n        out.push(char::from(b'0' + (*rem / den) as u8));\n        *rem %= den;\n    };\n    for _ in 0..lead {\n        digit(&mut rem, &mut out);\n    }\n    if rem == 0 {\n        return out; // krug je nula: zapis je konačan\n    }\n    out.push('(');\n    loop {\n        digit(&mut rem, &mut out);\n        if rem == entry {\n            break;\n        }\n    }\n    out.push(')');\n    out\n}\n",
  "hash_map": "use std::collections::HashMap;\n\npub fn fraction_to_decimal(numerator: i32, denominator: i32) -> String {\n    // i64 zbog i32::MIN / -1, čija vrednost ne staje u i32.\n    let num = i64::from(numerator);\n    let den = i64::from(denominator);\n    let mut out = String::new();\n    if (num < 0) != (den < 0) && num != 0 {\n        out.push('-');\n    }\n    let (num, den) = (num.unsigned_abs(), den.unsigned_abs());\n    out += &(num / den).to_string();\n\n    let mut rem = num % den;\n    if rem == 0 {\n        return out;\n    }\n    out.push('.');\n    // Ostatak -> mesto u `out` na kome je njegova cifra.\n    let mut place: HashMap<u64, usize> = HashMap::new();\n    while rem != 0 {\n        // insert vraća staro mesto ako je ostatak već viđen.\n        if let Some(at) = place.insert(rem, out.len()) {\n            out.insert(at, '(');\n            out.push(')');\n            return out;\n        }\n        rem *= 10;\n        out.push(char::from(b'0' + (rem / den) as u8));\n        rem %= den;\n    }\n    out\n}\n",
  "linear_search": "pub fn fraction_to_decimal(numerator: i32, denominator: i32) -> String {\n    // i64 zbog i32::MIN / -1, čija vrednost ne staje u i32.\n    let num = i64::from(numerator);\n    let den = i64::from(denominator);\n    let mut out = String::new();\n    if (num < 0) != (den < 0) && num != 0 {\n        out.push('-');\n    }\n    let (num, den) = (num.unsigned_abs(), den.unsigned_abs());\n    out += &(num / den).to_string();\n\n    let mut rem = num % den;\n    if rem == 0 {\n        return out;\n    }\n    out.push('.');\n    let start = out.len();\n    // seen[k] je ostatak od kog je nastala k-ta cifra posle zareza.\n    let mut seen: Vec<u64> = Vec::new();\n    while rem != 0 {\n        // Isti ostatak daje iste cifre, pa odatle počinje period.\n        if let Some(k) = seen.iter().position(|&r| r == rem) {\n            out.insert(start + k, '(');\n            out.push(')');\n            return out;\n        }\n        seen.push(rem);\n        rem *= 10;\n        out.push(char::from(b'0' + (rem / den) as u8));\n        rem %= den;\n    }\n    out\n}\n",
  "number_theory": "pub fn fraction_to_decimal(numerator: i32, denominator: i32) -> String {\n    fn gcd(mut a: u64, mut b: u64) -> u64 {\n        while b != 0 {\n            (a, b) = (b, a % b);\n        }\n        a\n    }\n\n    // i64 zbog i32::MIN / -1, čija vrednost ne staje u i32.\n    let num = i64::from(numerator);\n    let den = i64::from(denominator);\n    let mut out = String::new();\n    if (num < 0) != (den < 0) && num != 0 {\n        out.push('-');\n    }\n    let (num, den) = (num.unsigned_abs(), den.unsigned_abs());\n    out += &(num / den).to_string();\n\n    let rem = num % den;\n    if rem == 0 {\n        return out;\n    }\n    out.push('.');\n    // Skraćen razlomak rem / den ima iste cifre posle zareza.\n    let g = gcd(rem, den);\n    let (mut rem, den) = (rem / g, den / g);\n\n    // den = 2^twos * 5^fives * ostalo; pre perioda je max(twos, fives)\n    // cifara, jer toliko puta treba pomnožiti sa 10 da 2 i 5 nestanu.\n    let twos = den.trailing_zeros();\n    let mut rest = den >> twos;\n    let mut fives = 0;\n    while rest % 5 == 0 {\n        rest /= 5;\n        fives += 1;\n    }\n    let lead = twos.max(fives);\n\n    let digit = |rem: &mut u64, out: &mut String| {\n        *rem *= 10;\n        out.push(char::from(b'0' + (*rem / den) as u8));\n        *rem %= den;\n    };\n    for _ in 0..lead {\n        digit(&mut rem, &mut out);\n    }\n    // Imenilac je bio samo od dvojki i petica: ostatak je već nula.\n    if rest == 1 {\n        return out;\n    }\n    // Ovaj ostatak je već u krugu; period traje dok se ne vrati.\n    let entry = rem;\n    out.push('(');\n    loop {\n        digit(&mut rem, &mut out);\n        if rem == entry {\n            break;\n        }\n    }\n    out.push(')');\n    out\n}\n"
 },
 "bench": {
  "prime": [
   {
    "n": 10,
    "linear_search": 969.6,
    "hash_map": 1926.1,
    "floyd": 870.4,
    "number_theory": 468.2
   },
   {
    "n": 30,
    "linear_search": 3189.4,
    "hash_map": 4673.7,
    "floyd": 1983.3,
    "number_theory": 915.6
   },
   {
    "n": 100,
    "linear_search": 7584.9,
    "hash_map": 7744.8,
    "floyd": 3411.3,
    "number_theory": 1491.5
   },
   {
    "n": 300,
    "linear_search": 39209.3,
    "hash_map": 17911.7,
    "floyd": 8359.9,
    "number_theory": 3381.1
   },
   {
    "n": 1000,
    "linear_search": 303681.2,
    "hash_map": 59697.8,
    "floyd": 24068.3,
    "number_theory": 9384.1
   },
   {
    "n": 3000,
    "linear_search": 2637392.2,
    "hash_map": 159348.2,
    "floyd": 69624,
    "number_theory": 25766.7
   },
   {
    "n": 9000,
    "linear_search": 22219216,
    "hash_map": 624001.2,
    "floyd": 198944.9,
    "number_theory": 74454.6
   }
  ],
  "random": [
   {
    "n": 10,
    "linear_search": 160.2,
    "hash_map": 217.2,
    "floyd": 154.1,
    "number_theory": 152.6
   },
   {
    "n": 30,
    "linear_search": 312.1,
    "hash_map": 590.8,
    "floyd": 307.5,
    "number_theory": 231.6
   },
   {
    "n": 100,
    "linear_search": 666.8,
    "hash_map": 1160,
    "floyd": 560.3,
    "number_theory": 364
   },
   {
    "n": 300,
    "linear_search": 2535.3,
    "hash_map": 2777.9,
    "floyd": 1301.3,
    "number_theory": 719.9
   },
   {
    "n": 1000,
    "linear_search": 17305.9,
    "hash_map": 7794.4,
    "floyd": 3606.4,
    "number_theory": 1722.1
   },
   {
    "n": 3000,
    "linear_search": 171094,
    "hash_map": 21327.5,
    "floyd": 9150.6,
    "number_theory": 3790.2
   },
   {
    "n": 9000,
    "linear_search": 1033513.2,
    "hash_map": 53289.5,
    "floyd": 24126.6,
    "number_theory": 9115.1
   }
  ]
 },
 "concepts": [
  [
   "Teme",
   [
    [
     "Hash table",
     "hes-tabela.html"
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
     "Greatest common divisor",
     "najveci-zajednicki-delilac.html"
    ],
    [
     "Long division",
     "deljenje-na-papiru.html"
    ],
    [
     "Slow and fast pointers",
     "spori-i-brzi-pokazivac.html"
    ]
   ]
  ],
  [
   "Strukture podataka",
   [
    [
     "HashMap",
     "hashmap.html"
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
     "char::from",
     "char-from.html"
    ],
    [
     "i64::from",
     "i64-from.html"
    ],
    [
     "position",
     "position.html"
    ],
    [
     "trailing_zeros and count_ones",
     "trailing-zeros-i-count-ones.html"
    ],
    [
     "unsigned_abs",
     "unsigned-abs.html"
    ]
   ]
  ]
 ]
};
