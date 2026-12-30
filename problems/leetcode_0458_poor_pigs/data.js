// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "logarithm": "pub fn poor_pigs(buckets: i32, minutes_to_die: i32, minutes_to_test: i32) -> i32 {\n    // Celobrojno deljenje: započet krug ne stigne da pokaže ništa.\n    let rounds = minutes_to_test / minutes_to_die;\n    let outcomes = f64::from(rounds + 1);\n\n    // Rešenje jednačine outcomes^x = buckets.\n    let power = f64::from(buckets).ln() / outcomes.ln();\n\n    // Kad je x ceo broj, zaokruživanje ume da ga podigne tik iznad njega:\n    // za 125 kofa i 5 ishoda izađe 3.0000000000000004, a ceil bi dao 4.\n    // Pravi razlomak je u ovom zadatku iznad celog broja bar za 0,0003,\n    // pa oduzimanje milijarditog dela popravi grešku i ne kvari ostalo.\n    (power - 1e-9).ceil() as i32\n}\n",
  "multiply": "pub fn poor_pigs(buckets: i32, minutes_to_die: i32, minutes_to_test: i32) -> i32 {\n    // Celobrojno deljenje: započet krug ne stigne da pokaže ništa.\n    let rounds = minutes_to_test / minutes_to_die;\n\n    // Jedna životinja: uginula u nekom od krugova, ili preživela.\n    let outcomes = i64::from(rounds) + 1;\n\n    // Bez životinja postoji jedan ishod, i razlikuje se jedna kofa.\n    // i64: poslednji proizvod sme da preskoči broj kofa i više puta.\n    let mut told_apart = 1_i64;\n    let mut pigs = 0;\n    while told_apart < i64::from(buckets) {\n        // Svaki stari ishod se spaja sa svakim ishodom nove životinje.\n        told_apart *= outcomes;\n        pigs += 1;\n    }\n    pigs\n}\n",
  "table": "pub fn poor_pigs(buckets: i32, minutes_to_die: i32, minutes_to_test: i32) -> i32 {\n    let rounds = (minutes_to_test / minutes_to_die) as usize;\n\n    // most[p][r]: koliko kofa razlikuje p životinja za r krugova.\n    // Bez životinja, u redu 0, svuda je po jedna kofa.\n    let mut most = vec![vec![1_i64; rounds + 1]];\n\n    while most[most.len() - 1][rounds] < i64::from(buckets) {\n        // Još jedna životinja. Za nula krugova i ona razlikuje jednu kofu.\n        let pigs = most.len();\n        most.push(vec![1; rounds + 1]);\n        for left in 1..=rounds {\n            let mut total = 0;\n            // Na koliko načina se od `pigs` bira `dead` onih koje uginu.\n            let mut ways = 1;\n            for dead in 0..=pigs {\n                // Ko je uginuo, pokazuje grupu kofa. Nju dalje ispituju\n                // preostale životinje, u jednom krugu manje.\n                total += ways * most[pigs - dead][left - 1];\n                // Sledeći binomni koeficijent; deljenje je bez ostatka.\n                ways = ways * (pigs - dead) as i64 / (dead + 1) as i64;\n            }\n            most[pigs][left] = total;\n        }\n    }\n    (most.len() - 1) as i32\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 1,
    "logarithm": 27,
    "table": 51.2,
    "multiply": 5.6,
    "ilog": 6.9
   },
   {
    "n": 10,
    "logarithm": 40.6,
    "table": 255.2,
    "multiply": 15.3,
    "ilog": 16.1
   },
   {
    "n": 100,
    "logarithm": 39.3,
    "table": 513.2,
    "multiply": 17.1,
    "ilog": 20.2
   },
   {
    "n": 1000,
    "logarithm": 39.3,
    "table": 823.1,
    "multiply": 15.5,
    "ilog": 19.4
   }
  ],
  "one": [
   {
    "n": 1,
    "logarithm": 26.9,
    "table": 46.8,
    "multiply": 5.6,
    "ilog": 6.9
   },
   {
    "n": 10,
    "logarithm": 39.3,
    "table": 262.2,
    "multiply": 13.2,
    "ilog": 17.6
   },
   {
    "n": 100,
    "logarithm": 39.3,
    "table": 549.4,
    "multiply": 14.7,
    "ilog": 18
   },
   {
    "n": 1000,
    "logarithm": 39.3,
    "table": 889.1,
    "multiply": 11.2,
    "ilog": 15
   }
  ],
  "hundred": [
   {
    "n": 1,
    "logarithm": 26.1,
    "table": 69.8,
    "multiply": 5.9,
    "ilog": 6.9
   },
   {
    "n": 10,
    "logarithm": 33.3,
    "table": 1378.9,
    "multiply": 6.6,
    "ilog": 7.2
   },
   {
    "n": 100,
    "logarithm": 33.3,
    "table": 1379.5,
    "multiply": 6.7,
    "ilog": 7.2
   },
   {
    "n": 1000,
    "logarithm": 39.2,
    "table": 3204.6,
    "multiply": 6.9,
    "ilog": 10.3
   }
  ]
 },
 "concepts": [
  [
   "Teme",
   [
    [
     "Binomial coefficients",
     "binomni-koeficijenti.html"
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
     "Dynamic programming",
     "dinamicko-programiranje.html"
    ],
    [
     "Information-theoretic lower bound",
     "donja-granica-po-ishodima.html"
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
     "f64",
     "f64.html"
    ],
    [
     "i64::from",
     "i64-from.html"
    ]
   ]
  ]
 ]
};
