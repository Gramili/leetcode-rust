// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "brute_force": "pub fn strobogrammatic_in_range(low: String, high: String) -> i32 {\n    /// Okreće broj cifru po cifru, zdesna, i poredi ga sa početnim.\n    fn same_turned(number: u64) -> bool {\n        let (mut rest, mut turned) = (number, 0);\n        loop {\n            let digit = match rest % 10 {\n                6 => 9,\n                9 => 6,\n                same @ (0 | 1 | 8) => same,\n                _ => return false,\n            };\n            turned = turned * 10 + digit;\n            rest /= 10;\n            if rest == 0 {\n                return turned == number;\n            }\n        }\n    }\n\n    // petnaest cifara ne staje u u32, a u u64 staje lako\n    let low: u64 = low.parse().expect(\"ceo broj\");\n    let high: u64 = high.parse().expect(\"ceo broj\");\n    (low..=high).filter(|number| same_turned(*number)).count() as i32\n}\n",
  "digit_dp": "pub fn strobogrammatic_in_range(low: String, high: String) -> i32 {\n    /// Koliko ih je manjih od `bound`; sa `or_equal` računa se i on sam.\n    fn up_to(bound: &[u8], or_equal: bool, middles: &[i32; 16]) -> i32 {\n        let n = bound.len();\n        // svi kraći su manji: jednocifrena tri, a duži nemaju nulu spolja\n        let mut total = if n > 1 { 3 } else { 0 };\n        total += (2..n).map(|len| 4 * middles[len - 2]).sum::<i32>();\n\n        // iste dužine: prati granicu po prvoj polovini\n        for (left, digit) in bound.iter().enumerate().take(n.div_ceil(2)) {\n            let right = n - 1 - left;\n            // srednja cifra stoji sama, pa 6 i 9 tu ne mogu\n            let middle = left == right;\n            let allowed: &[u8] = if middle { b\"018\" } else { b\"01689\" };\n            let first = usize::from(left == 0 && n > 1);\n            // manja cifra ovde čini ceo broj manjim, šta god da je dalje\n            let smaller = allowed[first..].iter().filter(|d| *d < digit);\n            let inside = right.saturating_sub(left + 1);\n            total += smaller.count() as i32 * middles[inside];\n            // cifru granice ne može da prati nijedan ovakav broj\n            if !allowed.contains(digit) {\n                return total;\n            }\n        }\n\n        // ostao je jedan: prva polovina je kao u granici, a druga je ona,\n        // okrenuta; poredi se sa stvarnom drugom polovinom\n        let back = bound[..n / 2].iter().rev().map(|d| match d {\n            b'6' => b'9',\n            b'9' => b'6',\n            same => *same,\n        });\n        let last = back.cmp(bound[n.div_ceil(2)..].iter().copied());\n        total + i32::from(last.is_lt() || (or_equal && last.is_eq()))\n    }\n\n    // middles[k]: na koliko načina se popuni k mesta unutar broja, gde je\n    // i nula dozvoljena; svaki spoljni par ima pet mogućnosti\n    let mut middles = [1, 3, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];\n    for k in 2..middles.len() {\n        middles[k] = 5 * middles[k - 2];\n    }\n    let below_low = up_to(low.as_bytes(), false, &middles);\n    up_to(high.as_bytes(), true, &middles) - below_low\n}\n",
  "generate": "pub fn strobogrammatic_in_range(low: String, high: String) -> i32 {\n    const PAIRS: [(u8, u8); 5] = [\n        (b'0', b'0'),\n        (b'1', b'1'),\n        (b'6', b'9'),\n        (b'8', b'8'),\n        (b'9', b'6'),\n    ];\n\n    /// Popunjava par po par ka sredini i broji gotove koji su u opsegu.\n    fn fill(at: usize, digits: &mut [u8], low: &[u8], high: &[u8]) -> i32 {\n        let n = digits.len();\n        if at == n.div_ceil(2) {\n            // kao tekst smeju da se porede samo brojevi iste dužine\n            let big_enough = n > low.len() || &*digits >= low;\n            let small_enough = n < high.len() || &*digits <= high;\n            return i32::from(big_enough && small_enough);\n        }\n        let right = n - 1 - at;\n        let mut count = 0;\n        for (front, back) in PAIRS {\n            let leading_zero = front == b'0' && at == 0 && n > 1;\n            let split_middle = at == right && front != back;\n            if !leading_zero && !split_middle {\n                digits[at] = front;\n                digits[right] = back;\n                count += fill(at + 1, digits, low, high);\n            }\n        }\n        count\n    }\n\n    // svaka dužina od kraće do duže granice\n    (low.len()..=high.len())\n        .map(|n| {\n            let mut digits = vec![b'0'; n];\n            fill(0, &mut digits, low.as_bytes(), high.as_bytes())\n        })\n        .sum()\n}\n"
 },
 "bench": {
  "wide": [
   {
    "n": 1,
    "brute_force": 53.3,
    "generate": 92.5,
    "digit_dp": 54.5
   },
   {
    "n": 2,
    "brute_force": 203.3,
    "generate": 146.1,
    "digit_dp": 58.8
   },
   {
    "n": 3,
    "brute_force": 1982.6,
    "generate": 306.4,
    "digit_dp": 61.5
   },
   {
    "n": 4,
    "brute_force": 21744.6,
    "generate": 553.4,
    "digit_dp": 63.5
   },
   {
    "n": 6,
    "brute_force": 2551805,
    "generate": 2314.2,
    "digit_dp": 65.8
   },
   {
    "n": 8,
    "brute_force": null,
    "generate": 10919.8,
    "digit_dp": 67.8
   },
   {
    "n": 10,
    "brute_force": null,
    "generate": 52336.3,
    "digit_dp": 67.4
   },
   {
    "n": 12,
    "brute_force": null,
    "generate": 261080.1,
    "digit_dp": 68
   },
   {
    "n": 15,
    "brute_force": null,
    "generate": 3569552.5,
    "digit_dp": 69.6
   }
  ],
  "narrow": [
   {
    "n": 1,
    "brute_force": 53.5,
    "generate": 93.3,
    "digit_dp": 51.2
   },
   {
    "n": 2,
    "brute_force": 129.2,
    "generate": 93.1,
    "digit_dp": 53.6
   },
   {
    "n": 3,
    "brute_force": 217,
    "generate": 209.2,
    "digit_dp": 57.4
   },
   {
    "n": 4,
    "brute_force": 238.7,
    "generate": 324,
    "digit_dp": 59.4
   },
   {
    "n": 6,
    "brute_force": 254.1,
    "generate": 1375.9,
    "digit_dp": 62.5
   },
   {
    "n": 8,
    "brute_force": 262.3,
    "generate": 6649.4,
    "digit_dp": 65.7
   },
   {
    "n": 10,
    "brute_force": 265.1,
    "generate": 29839.5,
    "digit_dp": 65
   },
   {
    "n": 12,
    "brute_force": 272.3,
    "generate": 149934.3,
    "digit_dp": 66.8
   },
   {
    "n": 15,
    "brute_force": 283,
    "generate": 2538885.5,
    "digit_dp": 69.6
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
     "Brute force",
     "gruba-sila.html"
    ],
    [
     "Digit DP",
     "cifarski-dp.html"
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
     "Ordering",
     "ordering.html"
    ],
    [
     "parse",
     "parse.html"
    ],
    [
     "rev",
     "rev.html"
    ],
    [
     "Slice",
     "isecak.html"
    ]
   ]
  ]
 ]
};
