// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "innermost": "pub fn decode_string(s: String) -> String {\n    let mut text = s;\n    // Prva zatvorena zagrada u tekstu uvek zatvara neku bez zagrada u sebi.\n    while let Some(close) = text.find(']') {\n        // Njen par je najbliža otvorena levo od nje.\n        let open = text[..close].rfind('[').unwrap();\n        // Broj ima jednu, dve ili tri cifre, pa se broje unazad.\n        let before = text[..open].bytes().rev();\n        let digits = before.take_while(u8::is_ascii_digit).count();\n        let count = text[open - digits..open].parse().unwrap();\n        let unpacked = text[open + 1..close].repeat(count);\n        // Broj i obe zagrade nestaju, a sve iza njih se pomera.\n        text.replace_range(open - digits..=close, &unpacked);\n    }\n    text\n}\n",
  "one_output": "pub fn decode_string(s: String) -> String {\n    // Bez zagrada izlaz nije duži od zapisa, a zagrade ga proširuju same.\n    let mut out = String::with_capacity(s.len());\n    // Za svaku otvorenu zagradu: gde u izlazu počinje njen tekst i koliko\n    // puta treba da se pojavi.\n    let mut waiting: Vec<(usize, usize)> = Vec::new();\n    let mut count = 0;\n    for byte in s.bytes() {\n        match byte {\n            b'0'..=b'9' => count = count * 10 + usize::from(byte - b'0'),\n            b'[' => {\n                waiting.push((out.len(), count));\n                count = 0;\n            }\n            b']' => {\n                let (start, times) = waiting.pop().unwrap();\n                // Prvi primerak već stoji u izlazu, na pravom mestu.\n                let end = start + (out.len() - start) * times;\n                // Konačna dužina je poznata, pa se memorija širi jednom.\n                out.reserve(end - out.len());\n                while out.len() < end {\n                    // Umnožava se sve što je do sada spremno, pa svaki\n                    // korak udvostruči urađeno; poslednji uzme ostatak.\n                    let ready = out.len() - start;\n                    let step = ready.min(end - out.len());\n                    out.extend_from_within(start..start + step);\n                }\n            }\n            _ => out.push(char::from(byte)),\n        }\n    }\n    out\n}\n",
  "recursion": "pub fn decode_string(s: String) -> String {\n    /// Čita do svoje zatvorene zagrade, ili do kraja teksta, i nju potroši.\n    fn part(bytes: &[u8], at: &mut usize) -> String {\n        let mut text = String::new();\n        let mut count = 0;\n        while *at < bytes.len() {\n            let byte = bytes[*at];\n            // Pomera se pre obrade, pa unutrašnji poziv kreće iza zagrade.\n            *at += 1;\n            match byte {\n                b'0'..=b'9' => count = count * 10 + usize::from(byte - b'0'),\n                b'[' => {\n                    let inner = part(bytes, at);\n                    for _ in 0..count {\n                        text.push_str(&inner);\n                    }\n                    // Sledeći broj se opet skuplja od nule.\n                    count = 0;\n                }\n                b']' => break,\n                _ => text.push(char::from(byte)),\n            }\n        }\n        text\n    }\n\n    part(s.as_bytes(), &mut 0)\n}\n",
  "stack": "pub fn decode_string(s: String) -> String {\n    // Tekstovi oko tekućeg, i koliko puta tekući treba ponoviti u njima.\n    let mut waiting: Vec<(String, usize)> = Vec::new();\n    let mut current = String::new();\n    let mut count = 0;\n    for byte in s.bytes() {\n        match byte {\n            b'0'..=b'9' => count = count * 10 + usize::from(byte - b'0'),\n            b'[' => {\n                // Oba podatka se odlože, i oba kreću ispočetka.\n                let outer = std::mem::take(&mut current);\n                waiting.push((outer, std::mem::take(&mut count)));\n            }\n            b']' => {\n                let (outer, times) = waiting.pop().unwrap();\n                // Tekući je gotov, a nastavlja se onaj oko njega.\n                let inner = std::mem::replace(&mut current, outer);\n                for _ in 0..times {\n                    current.push_str(&inner);\n                }\n            }\n            _ => current.push(char::from(byte)),\n        }\n    }\n    current\n}\n"
 },
 "bench": {
  "mixed": [
   {
    "n": 10,
    "innermost": 136.1,
    "recursion": 132.2,
    "stack": 152.8,
    "one_output": 117.7,
    "one_simple": 123,
    "one_bytes": 129.2,
    "stack_repeat": 179.6,
    "plain_innermost": 28.4,
    "plain_recursion": 179.9,
    "plain_stack": 206,
    "plain_one_output": 103.5
   },
   {
    "n": 100,
    "innermost": 325.2,
    "recursion": 419.4,
    "stack": 448.7,
    "one_output": 238.4,
    "one_simple": 334.1,
    "one_bytes": 251.1,
    "stack_repeat": 308.2
   },
   {
    "n": 1000,
    "innermost": 1415.9,
    "recursion": 890.6,
    "stack": 936.1,
    "one_output": 262.4,
    "one_simple": 821.1,
    "one_bytes": 300,
    "stack_repeat": 461.2
   },
   {
    "n": 10000,
    "innermost": 11719.3,
    "recursion": 1693.4,
    "stack": 1753,
    "one_output": 667.4,
    "one_simple": 1283.6,
    "one_bytes": 944.5,
    "stack_repeat": 1012.7
   },
   {
    "n": 100000,
    "innermost": 132368.9,
    "recursion": 4588.6,
    "stack": 4676.4,
    "one_output": 3438.3,
    "one_simple": 4111.4,
    "one_bytes": 6449.5,
    "stack_repeat": 7561.8
   }
  ],
  "words": [
   {
    "n": 10,
    "innermost": 113.3,
    "recursion": 122.1,
    "stack": 149.3,
    "one_output": 111.2,
    "one_simple": 110,
    "one_bytes": 113.1,
    "stack_repeat": 138.4
   },
   {
    "n": 100,
    "innermost": 158.4,
    "recursion": 334.2,
    "stack": 358.4,
    "one_output": 155.2,
    "one_simple": 170.3,
    "one_bytes": 153.7,
    "stack_repeat": 186.8
   },
   {
    "n": 1000,
    "innermost": 324.9,
    "recursion": 775.5,
    "stack": 804.4,
    "one_output": 224.1,
    "one_simple": 561,
    "one_bytes": 270.5,
    "stack_repeat": 233.2
   },
   {
    "n": 10000,
    "innermost": 3506.4,
    "recursion": 1314.6,
    "stack": 1443.4,
    "one_output": 510.1,
    "one_simple": 867.2,
    "one_bytes": 849.1,
    "stack_repeat": 771.9
   },
   {
    "n": 100000,
    "innermost": 18116.9,
    "recursion": 4595.7,
    "stack": 4623.2,
    "one_output": 3715.7,
    "one_simple": 3590.6,
    "one_bytes": 7208.4,
    "stack_repeat": 7655.5
   }
  ],
  "letter": [
   {
    "n": 10,
    "innermost": 116.9,
    "recursion": 133.5,
    "stack": 154.9,
    "one_output": 114.2,
    "one_simple": 133.4,
    "one_bytes": 118.2,
    "stack_repeat": 135.9
   },
   {
    "n": 100,
    "innermost": 155.3,
    "recursion": 563.9,
    "stack": 594.8,
    "one_output": 143,
    "one_simple": 535.6,
    "one_bytes": 144.6,
    "stack_repeat": 147
   },
   {
    "n": 1000,
    "innermost": 605.1,
    "recursion": 994.5,
    "stack": 1065.7,
    "one_output": 281,
    "one_simple": 634.2,
    "one_bytes": 288.6,
    "stack_repeat": 264.6
   },
   {
    "n": 10000,
    "innermost": 1835.9,
    "recursion": 1533.1,
    "stack": 1569.2,
    "one_output": 515.5,
    "one_simple": 1126.7,
    "one_bytes": 836.3,
    "stack_repeat": 703
   },
   {
    "n": 100000,
    "innermost": 54671.6,
    "recursion": 5806.4,
    "stack": 5862.3,
    "one_output": 3808,
    "one_simple": 4835,
    "one_bytes": 7161,
    "stack_repeat": 9540.3
   }
  ],
  "ones": [
   {
    "n": 10,
    "innermost": 674.3,
    "recursion": 375.8,
    "stack": 460,
    "one_output": 177.8,
    "one_simple": 194.6,
    "one_bytes": 206,
    "stack_repeat": 612.2
   },
   {
    "n": 100,
    "innermost": 1874.2,
    "recursion": 623.4,
    "stack": 714.3,
    "one_output": 232.5,
    "one_simple": 332.1,
    "one_bytes": 258.6,
    "stack_repeat": 643.2
   },
   {
    "n": 1000,
    "innermost": 14137.4,
    "recursion": 1578.1,
    "stack": 1641.6,
    "one_output": 313.1,
    "one_simple": 1150.3,
    "one_bytes": 347.5,
    "stack_repeat": 909.4
   },
   {
    "n": 10000,
    "innermost": 95808,
    "recursion": 2915.3,
    "stack": 3016.8,
    "one_output": 599.2,
    "one_simple": 963.8,
    "one_bytes": 945.9,
    "stack_repeat": 3436.4
   },
   {
    "n": 100000,
    "innermost": 926568,
    "recursion": 24743.3,
    "stack": 24983.3,
    "one_output": 3745.1,
    "one_simple": 4152.4,
    "one_bytes": 7236.2,
    "stack_repeat": 49564.7
   }
  ]
 },
 "concepts": [
  [
   "Teme",
   [
    [
     "Recursion",
     "rekurzija.html"
    ],
    [
     "Stack",
     "stek.html"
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
     "Doubling",
     "udvostrucavanje.html"
    ],
    [
     "Recursion",
     "rekurzija.html"
    ],
    [
     "Recursive descent parsing",
     "rastavljanje-po-gramatici.html"
    ],
    [
     "Repeated passes",
     "ponavljanje-prolaza.html"
    ]
   ]
  ],
  [
   "Strukture podataka",
   [
    [
     "Stack",
     "stek.html"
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
     "extend",
     "extend.html"
    ],
    [
     "match",
     "match.html"
    ],
    [
     "mem::replace",
     "mem-replace.html"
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
     "push and pop",
     "push-i-pop.html"
    ],
    [
     "repeat",
     "repeat.html"
    ],
    [
     "str::find",
     "str-find.html"
    ],
    [
     "take_while",
     "take-while.html"
    ],
    [
     "while let",
     "while-let.html"
    ]
   ]
  ]
 ]
};
