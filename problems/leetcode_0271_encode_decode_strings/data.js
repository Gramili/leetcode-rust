// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "escaping": "#[derive(Default)]\npub struct Codec;\n\nimpl Codec {\n    pub fn new() -> Self {\n        Codec\n    }\n\n    pub fn encode(&self, strs: Vec<String>) -> String {\n        let mut out = String::new();\n        for text in &strs {\n            for c in text.chars() {\n                // obična kosa crta se piše dvaput\n                if c == '/' {\n                    out.push('/');\n                }\n                out.push(c);\n            }\n            // jedna crta i tačka-zarez: to iz teksta ne može da nastane\n            out.push_str(\"/;\");\n        }\n        out\n    }\n\n    pub fn decode(&self, s: String) -> Vec<String> {\n        let mut out = Vec::new();\n        let mut text = String::new();\n        let mut chars = s.chars();\n        while let Some(c) = chars.next() {\n            if c != '/' {\n                text.push(c);\n            } else if chars.next() == Some('/') {\n                // dve crte: jedna prava iz teksta\n                text.push('/');\n            } else {\n                // crta i još nešto: kraj; u `text` ostaje prazan String\n                out.push(std::mem::take(&mut text));\n            }\n        }\n        out\n    }\n}\n",
  "foreign_separator": "/// Zadatak dozvoljava znakove do koda 255, pa je 256 sigurno slobodan.\nconst SEPARATOR: char = '\\u{100}';\n\n#[derive(Default)]\npub struct Codec;\n\nimpl Codec {\n    pub fn new() -> Self {\n        Codec\n    }\n\n    pub fn encode(&self, strs: Vec<String>) -> String {\n        // join traži tekst, a ne znak, pa se od znaka pravi kratak String\n        strs.join(&SEPARATOR.to_string())\n    }\n\n    pub fn decode(&self, s: String) -> Vec<String> {\n        // dva razdvajača zaredom daju prazan tekst, baš kako i treba\n        s.split(SEPARATOR).map(String::from).collect()\n    }\n}\n",
  "length_prefix": "#[derive(Default)]\npub struct Codec;\n\nimpl Codec {\n    pub fn new() -> Self {\n        Codec\n    }\n\n    pub fn encode(&self, strs: Vec<String>) -> String {\n        /// Cifre broja, od prve: prvo sve ispred poslednje, pa ona.\n        fn push_number(out: &mut String, n: usize) {\n            if n > 9 {\n                push_number(out, n / 10);\n            }\n            out.push(char::from(b'0' + (n % 10) as u8));\n        }\n\n        // najviše tri cifre i taraba uz svaki tekst: jedno zauzimanje\n        let size = strs.iter().map(|text| text.len() + 4).sum();\n        let mut out = String::with_capacity(size);\n        for text in &strs {\n            // dužina je u bajtovima, jer se po bajtovima posle i seče\n            push_number(&mut out, text.len());\n            out.push('#');\n            out.push_str(text);\n        }\n        out\n    }\n\n    pub fn decode(&self, s: String) -> Vec<String> {\n        let mut out = Vec::new();\n        let mut rest = s.as_str();\n        // prva taraba je uvek naša: ispred nje mogu da budu samo cifre\n        while let Some(at) = rest.bytes().position(|b| b == b'#') {\n            let len = rest[..at].parse().unwrap();\n            // tarabe i cifre iz samog teksta se ovde i ne pogledaju\n            let (text, next) = rest[at + 1..].split_at(len);\n            out.push(text.to_string());\n            rest = next;\n        }\n        out\n    }\n}\n"
 },
 "bench": {
  "long": [
   {
    "n": 1,
    "foreign_separator": 160.2,
    "escaping": 998.9,
    "length_prefix": 144.4,
    "escaping_blocks": 347.5,
    "fixed_width": 130.2
   },
   {
    "n": 10,
    "foreign_separator": 1263.8,
    "escaping": 8090.9,
    "length_prefix": 1008.3,
    "escaping_blocks": 2270,
    "fixed_width": 865
   },
   {
    "n": 100,
    "foreign_separator": 10722.4,
    "escaping": 73061.6,
    "length_prefix": 8346,
    "escaping_blocks": 17175.3,
    "fixed_width": 7004.1
   },
   {
    "n": 200,
    "foreign_separator": 23646.1,
    "escaping": 143301,
    "length_prefix": 18911.2,
    "escaping_blocks": 35213.8,
    "fixed_width": 16338.6
   }
  ],
  "short": [
   {
    "n": 1,
    "foreign_separator": 134.5,
    "escaping": 159.2,
    "length_prefix": 128.7,
    "escaping_blocks": 173.4,
    "fixed_width": 118.8
   },
   {
    "n": 10,
    "foreign_separator": 867.6,
    "escaping": 1092.8,
    "length_prefix": 729.6,
    "escaping_blocks": 1366.3,
    "fixed_width": 710.6
   },
   {
    "n": 100,
    "foreign_separator": 8699.2,
    "escaping": 9382.9,
    "length_prefix": 7074.5,
    "escaping_blocks": 11886.4,
    "fixed_width": 6880.3
   },
   {
    "n": 200,
    "foreign_separator": 17593.4,
    "escaping": 18484.4,
    "length_prefix": 15493.9,
    "escaping_blocks": 23702.3,
    "fixed_width": 14110.9
   }
  ],
  "slash": [
   {
    "n": 1,
    "foreign_separator": 163.2,
    "escaping": 1071,
    "length_prefix": 142.6,
    "escaping_blocks": 3339.5,
    "fixed_width": 124.4
   },
   {
    "n": 10,
    "foreign_separator": 1259.8,
    "escaping": 8153.6,
    "length_prefix": 1007.2,
    "escaping_blocks": 30937,
    "fixed_width": 860
   },
   {
    "n": 100,
    "foreign_separator": 10675.8,
    "escaping": 72058.4,
    "length_prefix": 8408.7,
    "escaping_blocks": 299139,
    "fixed_width": 6981.9
   },
   {
    "n": 200,
    "foreign_separator": 24175,
    "escaping": 142266,
    "length_prefix": 18766.7,
    "escaping_blocks": 595612.2,
    "fixed_width": 16005.9
   }
  ]
 },
 "concepts": [
  [
   "Teme",
   [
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
     "Escaping",
     "escaping.html"
    ],
    [
     "Length prefix",
     "prefiks-duzine.html"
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
     "char::from",
     "char-from.html"
    ],
    [
     "join and concat",
     "join-i-concat.html"
    ],
    [
     "mem::take",
     "mem-take.html"
    ],
    [
     "parse",
     "parse.html"
    ],
    [
     "position",
     "position.html"
    ],
    [
     "split",
     "split.html"
    ],
    [
     "split_at",
     "split-at.html"
    ],
    [
     "while let",
     "while-let.html"
    ],
    [
     "with_capacity",
     "with-capacity.html"
    ]
   ]
  ]
 ]
};
