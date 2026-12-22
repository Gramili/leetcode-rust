// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "last_term": "pub fn calculate(s: String) -> i32 {\n    // `last` je poslednji sabirak, zajedno sa svojim znakom. Ne ulazi u\n    // zbir dok se ne vidi da iza njega ne ide * ili /.\n    let (mut sum, mut last, mut number) = (0_i64, 0_i64, 0_i64);\n    // Operator ispred broja koji se čita. Prvi broj je kao posle plusa.\n    let mut before = b'+';\n\n    // Dodati plus na kraju završava i poslednji broj.\n    for byte in s.bytes().chain([b'+']) {\n        match byte {\n            b'0'..=b'9' => number = number * 10 + i64::from(byte - b'0'),\n            b' ' => {}\n            operator => {\n                match before {\n                    // Nov sabirak: prethodni je sigurno završen.\n                    b'+' => (sum, last) = (sum + last, number),\n                    b'-' => (sum, last) = (sum + last, -number),\n                    // Isti sabirak se nastavlja.\n                    b'*' => last *= number,\n                    _ => last /= number, // odseca ka nuli\n                }\n                (before, number) = (operator, 0);\n            }\n        }\n    }\n    (sum + last) as i32\n}\n",
  "split_last": "pub fn calculate(s: String) -> i32 {\n    fn value(text: &[u8]) -> i64 {\n        let last = |a, b| text.iter().rposition(|&c| c == a || c == b);\n\n        // + i − se računaju posle * i /, pa imaju prednost u podeli. Među\n        // jednakima je to onaj najdesniji, jer se računa sleva nadesno.\n        if let Some(at) = last(b'+', b'-').or_else(|| last(b'*', b'/')) {\n            let (left, right) = (value(&text[..at]), value(&text[at + 1..]));\n            return match text[at] {\n                b'+' => left + right,\n                b'-' => left - right,\n                b'*' => left * right,\n                _ => left / right, // odseca ka nuli\n            };\n        }\n\n        // Bez operatora ostaje jedan broj, možda sa razmacima oko njega.\n        let digits = text.iter().filter(|c| c.is_ascii_digit());\n        digits.fold(0, |number, c| number * 10 + i64::from(c - b'0'))\n    }\n\n    value(s.as_bytes()) as i32\n}\n",
  "two_stacks": "pub fn calculate(s: String) -> i32 {\n    fn rank(operator: u8) -> u8 {\n        if matches!(operator, b'*' | b'/') {\n            2\n        } else {\n            1\n        }\n    }\n    /// Skine jedan operator i dva broja, i vrati rezultat među brojeve.\n    fn apply(numbers: &mut Vec<i64>, operators: &mut Vec<u8>) {\n        let operator = operators.pop().expect(\"operator\");\n        // Gornji broj je pročitan kasnije, pa je desni.\n        let right = numbers.pop().expect(\"desni broj\");\n        let left = numbers.pop().expect(\"levi broj\");\n        numbers.push(match operator {\n            b'+' => left + right,\n            b'-' => left - right,\n            b'*' => left * right,\n            _ => left / right, // odseca ka nuli\n        });\n    }\n\n    let (mut numbers, mut operators) = (Vec::new(), Vec::new());\n    let mut number = 0;\n    for byte in s.bytes() {\n        match byte {\n            b'0'..=b'9' => number = number * 10 + i64::from(byte - b'0'),\n            b' ' => {}\n            operator => {\n                numbers.push(number);\n                number = 0;\n                // Ko je jači ili jednak, a napisan ranije, računa se sada.\n                let ready = |&top: &u8| rank(top) >= rank(operator);\n                while operators.last().is_some_and(ready) {\n                    apply(&mut numbers, &mut operators);\n                }\n                operators.push(operator);\n            }\n        }\n    }\n    numbers.push(number);\n    while !operators.is_empty() {\n        apply(&mut numbers, &mut operators);\n    }\n    numbers[0] as i32\n}\n"
 },
 "bench": {
  "mixed": [
   {
    "n": 10,
    "split_last": 50.1,
    "two_stacks": 99.1,
    "last_term": 28.1
   },
   {
    "n": 100,
    "split_last": 738.8,
    "two_stacks": 375.3,
    "last_term": 246.9
   },
   {
    "n": 1000,
    "split_last": 8011.7,
    "two_stacks": 3133.4,
    "last_term": 2448.8
   },
   {
    "n": 10000,
    "split_last": 80826.1,
    "two_stacks": 30734.6,
    "last_term": 24448.7
   },
   {
    "n": 100000,
    "split_last": null,
    "two_stacks": 306539.1,
    "last_term": 240475.2
   },
   {
    "n": 300000,
    "split_last": null,
    "two_stacks": 905657.8,
    "last_term": 718292.7
   }
  ],
  "sums": [
   {
    "n": 10,
    "split_last": 47.1,
    "two_stacks": 95,
    "last_term": 25
   },
   {
    "n": 100,
    "split_last": 502.6,
    "two_stacks": 287.3,
    "last_term": 176.2
   },
   {
    "n": 1000,
    "split_last": 5913.3,
    "two_stacks": 2230.4,
    "last_term": 1693.9
   },
   {
    "n": 10000,
    "split_last": 59963.3,
    "two_stacks": 21682.6,
    "last_term": 16883.6
   },
   {
    "n": 100000,
    "split_last": null,
    "two_stacks": 212115.3,
    "last_term": 164335.5
   },
   {
    "n": 300000,
    "split_last": null,
    "two_stacks": 633971,
    "last_term": 491106.6
   }
  ],
  "products": [
   {
    "n": 10,
    "split_last": 48,
    "two_stacks": 95,
    "last_term": 25.7
   },
   {
    "n": 100,
    "split_last": 1453.6,
    "two_stacks": 384.6,
    "last_term": 216
   },
   {
    "n": 1000,
    "split_last": 88131.9,
    "two_stacks": 3293.2,
    "last_term": 2129.7
   },
   {
    "n": 10000,
    "split_last": 8116526,
    "two_stacks": 32400.8,
    "last_term": 21344
   },
   {
    "n": 100000,
    "split_last": null,
    "two_stacks": 319674.3,
    "last_term": 210488.5
   },
   {
    "n": 300000,
    "split_last": null,
    "two_stacks": 957617,
    "last_term": 625695.2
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
     "Divide and conquer",
     "podeli-pa-vladaj.html"
    ],
    [
     "Recursion",
     "rekurzija.html"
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
     "as_bytes",
     "as-bytes.html"
    ],
    [
     "chain",
     "chain.html"
    ],
    [
     "fold",
     "fold.html"
    ],
    [
     "i64::from",
     "i64-from.html"
    ],
    [
     "is_some_and and is_none_or",
     "is-some-and-i-is-none-or.html"
    ],
    [
     "match",
     "match.html"
    ],
    [
     "matches!",
     "matches.html"
    ],
    [
     "push and pop",
     "push-i-pop.html"
    ],
    [
     "rposition",
     "rposition.html"
    ],
    [
     "Slice",
     "isecak.html"
    ]
   ]
  ]
 ]
};
