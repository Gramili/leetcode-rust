// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "counters": "/// Vreme O(n), dodatna memorija O(1) pored odgovora.\npub fn fizz_buzz(n: i32) -> Vec<String> {\n    // koliko još koraka do sledećeg deljivog sa 3, odnosno sa 5\n    let (mut to_fizz, mut to_buzz) = (3, 5);\n    let mut answer = Vec::with_capacity(n as usize);\n    for i in 1..=n {\n        to_fizz -= 1;\n        to_buzz -= 1;\n        answer.push(match (to_fizz, to_buzz) {\n            (0, 0) => \"FizzBuzz\".to_string(),\n            (0, _) => \"Fizz\".to_string(),\n            (_, 0) => \"Buzz\".to_string(),\n            _ => i.to_string(),\n        });\n        // brojač koji je stigao do nule kreće iz početka\n        if to_fizz == 0 {\n            to_fizz = 3;\n        }\n        if to_buzz == 0 {\n            to_buzz = 5;\n        }\n    }\n    answer\n}\n",
  "parts": "/// Vreme O(n) za stalan broj pravila, dodatna memorija O(1) pored odgovora.\npub fn fizz_buzz(n: i32) -> Vec<String> {\n    // novo pravilo je nov red ovde, a petlja ispod ostaje ista\n    const RULES: [(i32, &str); 2] = [(3, \"Fizz\"), (5, \"Buzz\")];\n\n    let mut answer = Vec::with_capacity(n as usize);\n    for i in 1..=n {\n        let mut text = String::new();\n        for (divisor, word) in RULES {\n            if i % divisor == 0 {\n                text.push_str(word);\n            }\n        }\n        // nijedno pravilo se nije javilo: ostaje sam broj\n        if text.is_empty() {\n            text = i.to_string();\n        }\n        answer.push(text);\n    }\n    answer\n}\n",
  "pattern": "/// Vreme O(n), dodatna memorija O(1) pored odgovora.\npub fn fizz_buzz(n: i32) -> Vec<String> {\n    const F: Option<&str> = Some(\"Fizz\");\n    const B: Option<&str> = Some(\"Buzz\");\n    const FB: Option<&str> = Some(\"FizzBuzz\");\n    const N: Option<&str> = None; // tu ide sam broj\n\n    // brojevi od 1 do 15; za 16 je opet prvo mesto\n    #[rustfmt::skip]\n    const PATTERN: [Option<&str>; 15] =\n        [N, N, F, N, B, F, N, N, F, B, N, F, N, N, FB];\n\n    let mut answer = Vec::with_capacity(n as usize);\n    for (i, word) in (1..=n).zip(PATTERN.iter().cycle()) {\n        answer.push(match word {\n            Some(word) => word.to_string(),\n            None => i.to_string(),\n        });\n    }\n    answer\n}\n",
  "remainders": "/// Vreme O(n), dodatna memorija O(1) pored odgovora.\npub fn fizz_buzz(n: i32) -> Vec<String> {\n    let mut answer = Vec::with_capacity(n as usize);\n    for i in 1..=n {\n        answer.push(match (i % 3, i % 5) {\n            // oba uslova moraju da budu prva: ispod je svaki posebno\n            (0, 0) => \"FizzBuzz\".to_string(),\n            (0, _) => \"Fizz\".to_string(),\n            (_, 0) => \"Buzz\".to_string(),\n            _ => i.to_string(),\n        });\n    }\n    answer\n}\n"
 },
 "bench": {
  "all": [
   {
    "n": 5,
    "remainders": 166.5,
    "parts": 182.7,
    "counters": 168.2,
    "pattern": 171.3,
    "decide": 43.5,
    "borrowed": 129.6,
    "one_text": 116.4
   },
   {
    "n": 15,
    "remainders": 477.3,
    "parts": 531.2,
    "counters": 487.5,
    "pattern": 502.8,
    "decide": 75.3,
    "borrowed": 351.8,
    "one_text": 287.8
   },
   {
    "n": 100,
    "remainders": 5074.2,
    "parts": 5451.7,
    "counters": 5077.2,
    "pattern": 5299.4,
    "decide": 340.2,
    "borrowed": 3174.3,
    "one_text": 1712.2
   },
   {
    "n": 1000,
    "remainders": 49701.7,
    "parts": 53069.8,
    "counters": 49949.4,
    "pattern": 52325.3,
    "decide": 2932.7,
    "borrowed": 30458.7,
    "one_text": 17124.9
   },
   {
    "n": 10000,
    "remainders": 656685.3,
    "parts": 700229.2,
    "counters": 666672.1,
    "pattern": 693063.8,
    "decide": 28886.5,
    "borrowed": 319239.3,
    "one_text": 169994.7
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
     "Direct addressing",
     "direktno-adresiranje.html"
    ],
    [
     "Simulation",
     "simulacija.html"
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
     "const",
     "const.html"
    ],
    [
     "cycle",
     "cycle.html"
    ],
    [
     "match",
     "match.html"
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
