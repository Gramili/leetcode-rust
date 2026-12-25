// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "backtracking": "pub fn is_additive_number(num: String) -> bool {\n    /// Može li ostatak, od mesta `at`, da nastavi niz?\n    fn extend(\n        digits: &[u8],\n        at: usize,\n        // koliko je brojeva isečeno, i koja su poslednja dva\n        count: usize,\n        first: u128,\n        second: u128,\n    ) -> bool {\n        if at == digits.len() {\n            return count >= 3;\n        }\n        // 35 cifara staje u u128: najveći takav broj ima 39.\n        let mut number = 0;\n        for end in at + 1..=digits.len() {\n            number = number * 10 + u128::from(digits[end - 1] - b'0');\n            // Prva dva broja su slobodna, a svaki sledeći mora biti zbir.\n            if (count < 2 || number == first + second)\n                && extend(digits, end, count + 1, second, number)\n            {\n                return true;\n            }\n            // Nula sme da bude broj, ali ne i početak dužeg broja.\n            if number == 0 {\n                break;\n            }\n        }\n        false\n    }\n\n    extend(num.as_bytes(), 0, 0, 0, 0)\n}\n",
  "compare_in_place": "pub fn is_additive_number(num: String) -> bool {\n    /// Da li je `sum` baš zbir `a` i `b`, zapisan bez suvišne nule?\n    fn is_sum(a: &[u8], b: &[u8], sum: &[u8]) -> bool {\n        // Cifra na k-tom mestu zdesna; ispred broja su nule.\n        let digit = |x: &[u8], k: usize| match x.len().checked_sub(k + 1) {\n            Some(i) => x[i] - b'0',\n            None => 0,\n        };\n        let mut carry = 0;\n        for k in 0..sum.len() {\n            let total = digit(a, k) + digit(b, k) + carry;\n            // Prva razlika prekida, a kod pogrešnog para je obično odmah.\n            if total % 10 != digit(sum, k) {\n                return false;\n            }\n            carry = total / 10;\n        }\n        // Prenos ne sme da ostane, a duži zapis ne sme da počne nulom.\n        carry == 0 && (sum.len() == 1 || sum[0] != b'0')\n    }\n\n    let digits = num.as_bytes();\n    let n = digits.len();\n    for i in 1..=n / 2 {\n        for j in 1..n - i {\n            // Zbir nema manje cifara od dužeg sabirka, pa mora da stane.\n            if i + j + i.max(j) > n {\n                break;\n            }\n            // Suvišna nula: jedna cifra sme, duži broj ne.\n            let zero = |from: usize, len| len > 1 && digits[from] == b'0';\n            if zero(0, i) || zero(i, j) {\n                break;\n            }\n            // Poslednja dva broja su [a, b) i [b, at).\n            let (mut a, mut b, mut at) = (0, i, i + j);\n            while at < n {\n                let long = (b - a).max(at - b);\n                let (first, second) = (&digits[a..b], &digits[b..at]);\n                let fits = |&end: &usize| {\n                    let sum = digits.get(at..end);\n                    sum.is_some_and(|sum| is_sum(first, second, sum))\n                };\n                // Zbir ima toliko cifara, ili jednu više.\n                let ends = [at + long, at + long + 1];\n                let Some(end) = ends.into_iter().find(fits) else {\n                    break;\n                };\n                (a, b, at) = (b, at, end);\n            }\n            if at == n {\n                return true;\n            }\n        }\n    }\n    false\n}\n",
  "prefix_values": "pub fn is_additive_number(num: String) -> bool {\n    // 10^0 do 10^19: najveći stepen desetice koji staje u u64. Tabela se\n    // računa pri prevođenju, a tamo `for` nije dozvoljen.\n    const POWER: [u64; 20] = {\n        let mut power = [1; 20];\n        let mut k = 1;\n        while k < power.len() {\n            power[k] = power[k - 1] * 10;\n            k += 1;\n        }\n        power\n    };\n\n    let n = num.len();\n    // value[i] je broj od prvih i cifara, u 64 bita. Kod dužih početaka se\n    // višak odbaci, ali je razlika tačna čim sam broj staje u 64 bita.\n    let mut value = vec![0_u64; n + 1];\n    for (i, digit) in num.bytes().enumerate() {\n        let digit = u64::from(digit - b'0');\n        value[i + 1] = value[i].wrapping_mul(10).wrapping_add(digit);\n    }\n    // Broj od mesta `from` do `to`: duži početak bez kraćeg.\n    let part = |from: usize, to: usize| {\n        let before = value[from].wrapping_mul(POWER[to - from]);\n        value[to].wrapping_sub(before)\n    };\n\n    for i in 1..=n / 2 {\n        let start = part(0, i);\n        // Vodeća nula: 0 sme samo kao broj od jedne cifre.\n        if i > 1 && start < POWER[i - 1] {\n            break;\n        }\n        for j in 1..n - i {\n            // Zbir nema manje cifara od dužeg sabirka, pa mora da stane.\n            // Za n = 35 su zato oba broja do 17 cifara.\n            let mut long = i.max(j);\n            if i + j + long > n {\n                break;\n            }\n            let mut at = i + j;\n            let (mut first, mut second) = (start, part(i, at));\n            if j > 1 && second < POWER[j - 1] {\n                break;\n            }\n            while at < n {\n                let sum = first + second;\n                // Zbir ima cifara kao duži sabirak, ili jednu više.\n                if sum >= POWER[long] {\n                    long += 1;\n                }\n                if at + long > n || part(at, at + long) != sum {\n                    break;\n                }\n                at += long;\n                (first, second) = (second, sum);\n            }\n            if at == n {\n                return true;\n            }\n        }\n    }\n    false\n}\n",
  "text_addition": "pub fn is_additive_number(num: String) -> bool {\n    /// Sabiranje kao na papiru, od poslednje cifre. Dužina nije ograničena.\n    fn add(a: &[u8], b: &[u8]) -> Vec<u8> {\n        let mut sum = Vec::with_capacity(a.len().max(b.len()) + 1);\n        let (mut a, mut b) = (a.iter().rev(), b.iter().rev());\n        let mut carry = 0;\n        loop {\n            let (x, y) = (a.next(), b.next());\n            if x.is_none() && y.is_none() && carry == 0 {\n                break;\n            }\n            // Kraći broj se dopunjava nulama.\n            let digit = |d: Option<&u8>| d.map_or(0, |d| d - b'0');\n            let total = digit(x) + digit(y) + carry;\n            sum.push(b'0' + total % 10);\n            carry = total / 10;\n        }\n        // Cifre su nastale od poslednje ka prvoj.\n        sum.reverse();\n        sum\n    }\n\n    let digits = num.as_bytes();\n    let n = digits.len();\n    for i in 1..=n / 2 {\n        for j in 1..n - i {\n            // Zbir nema manje cifara od dužeg sabirka, pa mora da stane.\n            if i + j + i.max(j) > n {\n                break;\n            }\n            // Suvišna nula: jedna cifra sme, duži broj ne.\n            let zero = |from: usize, len| len > 1 && digits[from] == b'0';\n            if zero(0, i) || zero(i, j) {\n                break;\n            }\n            let mut first = digits[..i].to_vec();\n            let mut second = digits[i..i + j].to_vec();\n            let mut rest = &digits[i + j..];\n            // Ostatak mora da počne baš zbirom.\n            loop {\n                let sum = add(&first, &second);\n                let Some(tail) = rest.strip_prefix(&sum[..]) else {\n                    break;\n                };\n                if tail.is_empty() {\n                    return true;\n                }\n                (first, second, rest) = (second, sum, tail);\n            }\n        }\n    }\n    false\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 5,
    "backtracking": 112.8,
    "text_addition": 245.4,
    "compare_in_place": 47.9,
    "prefix_values": 68.3,
    "add_u64": 128.3
   },
   {
    "n": 10,
    "backtracking": 541.8,
    "text_addition": 976.3,
    "compare_in_place": 161,
    "prefix_values": 120.3,
    "add_u64": 445.1
   },
   {
    "n": 15,
    "backtracking": 1584.5,
    "text_addition": 2522.4,
    "compare_in_place": 381.3,
    "prefix_values": 224.8,
    "add_u64": 1063.3
   },
   {
    "n": 25,
    "backtracking": 6630.1,
    "text_addition": 8298.6,
    "compare_in_place": 1057.4,
    "prefix_values": 488,
    "add_u64": 3929
   },
   {
    "n": 35,
    "backtracking": 19889.6,
    "text_addition": 22081.6,
    "compare_in_place": 2371.4,
    "prefix_values": 1011.8,
    "add_u64": 8821.3
   }
  ],
  "yes": [
   {
    "n": 5,
    "backtracking": 74.5,
    "text_addition": 224,
    "compare_in_place": 54,
    "prefix_values": 65.7,
    "add_u64": 111.3
   },
   {
    "n": 10,
    "backtracking": 245.8,
    "text_addition": 620.3,
    "compare_in_place": 124.4,
    "prefix_values": 100,
    "add_u64": 299.6
   },
   {
    "n": 15,
    "backtracking": 719.7,
    "text_addition": 1506.6,
    "compare_in_place": 266.8,
    "prefix_values": 174.7,
    "add_u64": 657.1
   },
   {
    "n": 25,
    "backtracking": 3212.5,
    "text_addition": 4908.2,
    "compare_in_place": 712.8,
    "prefix_values": 355,
    "add_u64": 2025.3
   },
   {
    "n": 35,
    "backtracking": 7819.3,
    "text_addition": 10186.1,
    "compare_in_place": 1255.2,
    "prefix_values": 576.8,
    "add_u64": 4075.4
   }
  ],
  "broken": [
   {
    "n": 5,
    "backtracking": 124.5,
    "text_addition": 261.8,
    "compare_in_place": 55.9,
    "prefix_values": 75.5,
    "add_u64": 142
   },
   {
    "n": 10,
    "backtracking": 620.6,
    "text_addition": 1100.5,
    "compare_in_place": 201.3,
    "prefix_values": 140.6,
    "add_u64": 507.7
   },
   {
    "n": 15,
    "backtracking": 1791.4,
    "text_addition": 2976.3,
    "compare_in_place": 474.1,
    "prefix_values": 245.7,
    "add_u64": 1216
   },
   {
    "n": 25,
    "backtracking": 7268.9,
    "text_addition": 9073.3,
    "compare_in_place": 1215.9,
    "prefix_values": 562.5,
    "add_u64": 3741.7
   },
   {
    "n": 35,
    "backtracking": 18881.9,
    "text_addition": 21051.4,
    "compare_in_place": 2379.6,
    "prefix_values": 961,
    "add_u64": 8457.4
   }
  ],
  "binary": [
   {
    "n": 5,
    "backtracking": 83.8,
    "text_addition": 197,
    "compare_in_place": 51.6,
    "prefix_values": 71.4,
    "add_u64": 117.6
   },
   {
    "n": 10,
    "backtracking": 278.7,
    "text_addition": 524,
    "compare_in_place": 137.8,
    "prefix_values": 102.8,
    "add_u64": 268.7
   },
   {
    "n": 15,
    "backtracking": 665.4,
    "text_addition": 1280.2,
    "compare_in_place": 325.6,
    "prefix_values": 177.7,
    "add_u64": 549.1
   },
   {
    "n": 25,
    "backtracking": 2025.6,
    "text_addition": 3382.2,
    "compare_in_place": 735.9,
    "prefix_values": 287.5,
    "add_u64": 1378.7
   },
   {
    "n": 35,
    "backtracking": 4477.8,
    "text_addition": 6592.8,
    "compare_in_place": 1313.8,
    "prefix_values": 432.1,
    "add_u64": 2846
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
     "Backtracking",
     "vracanje-unazad.html"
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
     "Rolling hash",
     "kotrljajuci-hes.html"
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
     "get",
     "get.html"
    ],
    [
     "is_some_and and is_none_or",
     "is-some-and-i-is-none-or.html"
    ],
    [
     "let else",
     "let-else.html"
    ],
    [
     "rev",
     "rev.html"
    ],
    [
     "Slice",
     "isecak.html"
    ],
    [
     "strip_prefix",
     "strip-prefix.html"
    ],
    [
     "wrapping_add",
     "wrapping-add.html"
    ]
   ]
  ]
 ]
};
