// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "in_place": "pub fn is_valid(s: String) -> bool {\n    // Tekst je naš, pa njegova memorija sme da se koristi ponovo.\n    let mut bytes = s.into_bytes();\n\n    // Stek je bytes[..top]. Za svaki pročitan znak se upiše najviše\n    // jedan, pa vrh nikad ne pretekne mesto sa kog se čita.\n    let mut top = 0;\n\n    for i in 0..bytes.len() {\n        let close = match bytes[i] {\n            b'(' => b')',\n            b'[' => b']',\n            b'{' => b'}',\n\n            // Zatvorena zagrada: mora da bude jednaka onoj na vrhu.\n            c => {\n                if top == 0 || bytes[top - 1] != c {\n                    return false;\n                }\n                // Skidanje sa steka je samo pomeranje granice.\n                top -= 1;\n                continue;\n            }\n        };\n\n        // Otvorena zagrada: na vrh ide ona koja mora da je zatvori.\n        bytes[top] = close;\n        top += 1;\n    }\n\n    // Ako je nešto ostalo, neka zagrada nije zatvorena.\n    top == 0\n}\n",
  "recursive": "pub fn is_valid(s: String) -> bool {\n    /// Čita sa početka sve cele grupe, na primer `()[{}]`, i vraća deo iza\n    /// njih. None znači da neka grupa nije ispravno zatvorena.\n    fn skip_groups(mut rest: &[u8]) -> Option<&[u8]> {\n        while let Some((open, inside)) = rest.split_first() {\n            let close = match open {\n                b'(' => b')',\n                b'[' => b']',\n                b'{' => b'}',\n                // Nije otvorena: to je kraj grupe u kojoj smo.\n                _ => break,\n            };\n\n            // Sadržaj je opet niz celih grupa, pa ga čita ista funkcija.\n            let after = skip_groups(inside)?;\n            // Odmah iza sadržaja mora da stoji baš naš par.\n            rest = after.strip_prefix(&[close])?;\n        }\n        Some(rest)\n    }\n\n    // Ispravno je samo ako iza celih grupa ne ostane ništa.\n    skip_groups(s.as_bytes()).is_some_and(|rest| rest.is_empty())\n}\n",
  "remove_pairs": "pub fn is_valid(s: String) -> bool {\n    let mut text = s;\n    loop {\n        // Svaka replace pravi nov tekst, bez jedne vrste susednih parova.\n        let shorter = text.replace(\"()\", \"\").replace(\"[]\", \"\");\n        let shorter = shorter.replace(\"{}\", \"\");\n\n        // Ništa nije obrisano: ostalo je prazno ili neispravno.\n        if shorter.len() == text.len() {\n            return text.is_empty();\n        }\n\n        // Brisanje je možda spojilo nove parove, pa sve ispočetka.\n        text = shorter;\n    }\n}\n",
  "stack": "pub fn is_valid(s: String) -> bool {\n    let mut expected = Vec::new();\n\n    for c in s.chars() {\n        match c {\n            // Otvorena zagrada: zapamti čime mora da se zatvori.\n            '(' => expected.push(')'),\n            '[' => expected.push(']'),\n            '{' => expected.push('}'),\n\n            // Zatvorena: mora da bude baš ona sa vrha. Za prazan stek pop\n            // vraća None, pa višak zatvorenih pada na istoj proveri.\n            _ => {\n                if expected.pop() != Some(c) {\n                    return false;\n                }\n            }\n        }\n    }\n\n    // Ako je nešto ostalo, neka zagrada nije zatvorena.\n    expected.is_empty()\n}\n"
 },
 "bench": {
  "nested": [
   {
    "n": 10,
    "remove_pairs": 970.7,
    "recursive": 42,
    "stack": 111.9,
    "in_place": 38.5
   },
   {
    "n": 30,
    "remove_pairs": 4082.2,
    "recursive": 91.2,
    "stack": 209.4,
    "in_place": 79.5
   },
   {
    "n": 100,
    "remove_pairs": 20734.9,
    "recursive": 256.1,
    "stack": 505.2,
    "in_place": 214
   },
   {
    "n": 300,
    "remove_pairs": 123218,
    "recursive": 680.6,
    "stack": 1113.8,
    "in_place": 577.9
   },
   {
    "n": 1000,
    "remove_pairs": 1024442,
    "recursive": 2069.7,
    "stack": 2796.9,
    "in_place": 1823.4
   },
   {
    "n": 3000,
    "remove_pairs": 8299803.9,
    "recursive": 6141.4,
    "stack": 7395.1,
    "in_place": 5367.3
   },
   {
    "n": 10000,
    "remove_pairs": 87006739.3,
    "recursive": 20305.2,
    "stack": 22208.1,
    "in_place": 17623
   }
  ],
  "flat": [
   {
    "n": 10,
    "remove_pairs": 231.7,
    "recursive": 42,
    "stack": 68.5,
    "in_place": 38.2
   },
   {
    "n": 30,
    "remove_pairs": 321,
    "recursive": 82.8,
    "stack": 115.9,
    "in_place": 80.9
   },
   {
    "n": 100,
    "remove_pairs": 628.9,
    "recursive": 233,
    "stack": 285.9,
    "in_place": 202.5
   },
   {
    "n": 300,
    "remove_pairs": 1570.1,
    "recursive": 662.2,
    "stack": 779.9,
    "in_place": 566.1
   },
   {
    "n": 1000,
    "remove_pairs": 4634.8,
    "recursive": 2125.6,
    "stack": 2461.5,
    "in_place": 1806.7
   },
   {
    "n": 3000,
    "remove_pairs": 13680.9,
    "recursive": 6296.8,
    "stack": 7265.7,
    "in_place": 5355.9
   },
   {
    "n": 10000,
    "remove_pairs": 44386.8,
    "recursive": 20748.3,
    "stack": 23968.1,
    "in_place": 17609.6
   }
  ],
  "mixed": [
   {
    "n": 10,
    "remove_pairs": 286.2,
    "recursive": 43.6,
    "stack": 66.9,
    "in_place": 39.3
   },
   {
    "n": 30,
    "remove_pairs": 1176.7,
    "recursive": 88.9,
    "stack": 162.9,
    "in_place": 80
   },
   {
    "n": 100,
    "remove_pairs": 2688,
    "recursive": 249.8,
    "stack": 358.4,
    "in_place": 222.2
   },
   {
    "n": 300,
    "remove_pairs": 6133.5,
    "recursive": 734.9,
    "stack": 822.7,
    "in_place": 656.1
   },
   {
    "n": 1000,
    "remove_pairs": 22647.1,
    "recursive": 2474.6,
    "stack": 2533.1,
    "in_place": 2153.6
   },
   {
    "n": 3000,
    "remove_pairs": 110927.5,
    "recursive": 8733.8,
    "stack": 10933.1,
    "in_place": 9950.7
   },
   {
    "n": 10000,
    "remove_pairs": 425120.8,
    "recursive": 49922.9,
    "stack": 52319.3,
    "in_place": 54540.6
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
     "Strings",
     "tekst.html"
    ]
   ]
  ],
  [
   "Tehnike",
   [
    [
     "In-place modification",
     "izmena-u-mestu.html"
    ],
    [
     "Recursion",
     "rekurzija.html"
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
     "? operator",
     "operator-upitnik.html"
    ],
    [
     "Slice",
     "isecak.html"
    ],
    [
     "while let",
     "while-let.html"
    ]
   ]
  ]
 ]
};
