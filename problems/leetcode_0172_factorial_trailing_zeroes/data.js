// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "big_product": "/// Veliki broj je vektor delova po devet cifara, od najnižeg ka najvišem:\n/// 25 milijardi i 7 je `[7, 25]` u osnovi 10^9.\npub fn trailing_zeroes(n: i32) -> i32 {\n    const BASE: i64 = 1_000_000_000;\n    let mut parts = vec![1_i64]; // 0! je 1\n    for factor in 2..=i64::from(n) {\n        // kao množenje na papiru, samo je „cifra“ od devet cifara\n        let mut carry = 0;\n        for part in &mut parts {\n            let value = *part * factor + carry;\n            *part = value % BASE;\n            carry = value / BASE;\n        }\n        if carry > 0 {\n            // prenos je manji od činioca, pa je dovoljan jedan nov deo\n            parts.push(carry);\n        }\n    }\n    // delovi koji su cela nula donose po devet nula\n    let empty = parts.iter().take_while(|&&part| part == 0).count();\n    // prvi deo različit od nule donosi ostatak, cifru po cifru\n    let mut part = parts[empty];\n    let mut zeros = 9 * empty as i32;\n    while part % 10 == 0 {\n        part /= 10;\n        zeros += 1;\n    }\n    zeros\n}\n",
  "divide_by_five": "/// Svaki krug broji jedan sloj petica: prvo po jednu iz svakog umnoška\n/// broja 5, pa još po jednu iz umnožaka broja 25, pa 125...\npub fn trailing_zeroes(mut n: i32) -> i32 {\n    let mut zeros = 0;\n    while n > 0 {\n        // posle k krugova ovo je početno n / 5^k; deli se broj, a ne\n        // množi stepen petice, pa ništa ne može da se prelije\n        n /= 5;\n        zeros += n;\n    }\n    zeros\n}\n",
  "each_multiple": "/// Činioci koji nisu deljivi sa 5 ne donose nijednu peticu, pa se\n/// preskaču. Broj 25 donosi dve, 125 tri.\npub fn trailing_zeroes(n: i32) -> i32 {\n    let mut zeros = 0;\n    for multiple in (5..=n).step_by(5) {\n        let mut rest = multiple;\n        // izvlači petice jednu po jednu: 50 = 5 · 10 = 5 · 5 · 2\n        while rest % 5 == 0 {\n            rest /= 5;\n            zeros += 1;\n        }\n    }\n    zeros\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 10,
    "big_product": 119.1,
    "each_multiple": 10.1,
    "divide_by_five": 3.6
   },
   {
    "n": 30,
    "big_product": 238.7,
    "each_multiple": 25.9,
    "divide_by_five": 7.4
   },
   {
    "n": 100,
    "big_product": 1624.1,
    "each_multiple": 68.9,
    "divide_by_five": 4.6
   },
   {
    "n": 300,
    "big_product": 16230.4,
    "each_multiple": 189.5,
    "divide_by_five": 5.8
   },
   {
    "n": 1000,
    "big_product": 231764.1,
    "each_multiple": 624.4,
    "divide_by_five": 9.7
   },
   {
    "n": 3000,
    "big_product": 2291784,
    "each_multiple": 1888.9,
    "divide_by_five": 7.3
   },
   {
    "n": 10000,
    "big_product": 29780044,
    "each_multiple": 6333.2,
    "divide_by_five": 8.6
   }
  ]
 },
 "concepts": [
  [
   "Teme",
   [
    [
     "Factorial",
     "faktorijel.html"
    ],
    [
     "Math",
     "matematika.html"
    ]
   ]
  ],
  [
   "Tehnike",
   [
    [
     "Brute force",
     "gruba-sila.html"
    ],
    [
     "Carry propagation",
     "prenos-cifre.html"
    ],
    [
     "Legendre's formula",
     "legendrova-formula.html"
    ],
    [
     "Long multiplication",
     "mnozenje-na-papiru.html"
    ]
   ]
  ],
  [
   "Strukture podataka",
   [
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
     "step_by",
     "step-by.html"
    ],
    [
     "take_while",
     "take-while.html"
    ]
   ]
  ]
 ]
};
