// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "recursive": "pub fn eval_rpn(tokens: Vec<String>) -> i32 {\n    // Izračuna izraz koji se završava na mestu end - 1, i pomeri end na\n    // njegov početak. Tako sledeći poziv nastavlja tačno ispred njega.\n    fn eval(tokens: &[String], end: &mut usize) -> i32 {\n        *end -= 1;\n        let token = tokens[*end].as_str();\n        if !matches!(token, \"+\" | \"-\" | \"*\" | \"/\") {\n            // Broj je ceo izraz za sebe, i tu se rekurzija zaustavlja.\n            return token.parse().expect(\"ceo broj\");\n        }\n        // Čitano odostraga, prvo dolazi desni operand, pa tek onda levi.\n        let right = eval(tokens, end);\n        let left = eval(tokens, end);\n        match token {\n            \"+\" => left + right,\n            \"-\" => left - right,\n            \"*\" => left * right,\n            _ => left / right,\n        }\n    }\n\n    let mut end = tokens.len();\n    eval(&tokens, &mut end)\n}\n",
  "reduce": "pub fn eval_rpn(tokens: Vec<String>) -> i32 {\n    // Znak posle prevođenja: broj ili operator kao jedan bajt.\n    enum Item {\n        Num(i32),\n        Op(u8),\n    }\n\n    let mut items: Vec<Item> = tokens\n        .iter()\n        .map(|token| match token.as_str() {\n            \"+\" | \"-\" | \"*\" | \"/\" => Item::Op(token.as_bytes()[0]),\n            number => Item::Num(number.parse().expect(\"ceo broj\")),\n        })\n        .collect();\n\n    // Levo od mesta at nema nijednog operatora: oni su već sažeti.\n    let mut at = 0;\n    while items.len() > 1 {\n        let Item::Op(op) = items[at] else {\n            at += 1;\n            continue;\n        };\n        // Ispravan izraz uvek ima dva broja tik ispred prvog operatora.\n        let &[Item::Num(left), Item::Num(right)] = &items[at - 2..at] else {\n            unreachable!(\"ispred prvog operatora su brojevi\");\n        };\n        let value = match op {\n            b'+' => left + right,\n            b'-' => left - right,\n            b'*' => left * right,\n            _ => left / right,\n        };\n        // Tri mesta postaju jedno. drain pomera ceo ostatak niza dva\n        // mesta ulevo, i baš to je skupo.\n        items[at - 2] = Item::Num(value);\n        items.drain(at - 1..=at);\n        at -= 1;\n    }\n    match items[0] {\n        Item::Num(value) => value,\n        Item::Op(_) => unreachable!(\"izraz se ne završava operatorom\"),\n    }\n}\n",
  "stack": "pub fn eval_rpn(tokens: Vec<String>) -> i32 {\n    // Skine dva broja i vrati rezultat operacije. Gornji je desni\n    // operand, jer je napisan kasnije: kod \"5 2 -\" na vrhu je 2.\n    fn apply(stack: &mut Vec<i32>, op: impl Fn(i32, i32) -> i32) -> i32 {\n        let right = stack.pop().expect(\"operator bez desnog broja\");\n        let left = stack.pop().expect(\"operator bez levog broja\");\n        op(left, right)\n    }\n\n    // Brojeva na steku nikad nema više od polovine znakova plus jedan,\n    // jer svaki operator spoji dva u jedan.\n    let mut stack: Vec<i32> = Vec::with_capacity(tokens.len() / 2 + 1);\n    for token in &tokens {\n        let value = match token.as_str() {\n            \"+\" => apply(&mut stack, |a, b| a + b),\n            \"-\" => apply(&mut stack, |a, b| a - b),\n            \"*\" => apply(&mut stack, |a, b| a * b),\n            // Deljenje u Rustu odseca ka nuli, baš kao što zadatak traži.\n            \"/\" => apply(&mut stack, |a, b| a / b),\n            // Sve ostalo je broj, i sa znakom minus: \"-11\" nije operator.\n            number => number.parse().expect(\"ceo broj\"),\n        };\n        stack.push(value);\n    }\n    // Ispravan izraz ostavi tačno jedan broj.\n    stack[0]\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 3,
    "stack": 89.9,
    "recursive": 66.7,
    "reduce": 98.2
   },
   {
    "n": 11,
    "stack": 239.6,
    "recursive": 236,
    "reduce": 303.3
   },
   {
    "n": 101,
    "stack": 1845.9,
    "recursive": 2088.7,
    "reduce": 3300.9
   },
   {
    "n": 1001,
    "stack": 20394.4,
    "recursive": 22267.6,
    "reduce": 72864.6
   },
   {
    "n": 9999,
    "stack": 187602,
    "recursive": 209024.7,
    "reduce": 6434780.2
   }
  ],
  "left": [
   {
    "n": 3,
    "stack": 89,
    "recursive": 66.6,
    "reduce": 94.6
   },
   {
    "n": 11,
    "stack": 217.8,
    "recursive": 219.6,
    "reduce": 255.5
   },
   {
    "n": 101,
    "stack": 1620.5,
    "recursive": 1811.2,
    "reduce": 2444.1
   },
   {
    "n": 1001,
    "stack": 16610.3,
    "recursive": 17381.9,
    "reduce": 63714.6
   },
   {
    "n": 9999,
    "stack": 158012.9,
    "recursive": 176916.8,
    "reduce": 6375487.7
   }
  ],
  "right": [
   {
    "n": 3,
    "stack": 91.3,
    "recursive": 67.4,
    "reduce": 96.1
   },
   {
    "n": 11,
    "stack": 225.7,
    "recursive": 211.2,
    "reduce": 252.8
   },
   {
    "n": 101,
    "stack": 1622.8,
    "recursive": 2042.4,
    "reduce": 2230.7
   },
   {
    "n": 1001,
    "stack": 15443.2,
    "recursive": 22342.8,
    "reduce": 40943.3
   },
   {
    "n": 9999,
    "stack": 160471.1,
    "recursive": 239831,
    "reduce": 2586876.3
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
     "Reverse Polish notation",
     "obrnuta-poljska-notacija.html"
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
     "Recursion",
     "rekurzija.html"
    ],
    [
     "Recursive descent parsing",
     "rastavljanje-po-gramatici.html"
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
     "Vec",
     "vec.html"
    ]
   ]
  ],
  [
   "Iz Rusta",
   [
    [
     "enum",
     "enum.html"
    ],
    [
     "impl Fn",
     "impl-fn.html"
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
     "parse",
     "parse.html"
    ],
    [
     "push and pop",
     "push-i-pop.html"
    ],
    [
     "Slice patterns",
     "sabloni-isecaka.html"
    ],
    [
     "Vec::drain",
     "drain.html"
    ],
    [
     "with_capacity",
     "with-capacity.html"
    ]
   ]
  ]
 ]
};
