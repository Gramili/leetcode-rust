// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "backtracking": "/// Skrivena slova se samo broje; broj se upiše tek pred slovo koje ostaje.\npub fn generate_abbreviations(word: String) -> Vec<String> {\n    /// Upiši broj skrivenih slova; najviše ih je 15, pa su dve cifre dosta.\n    fn close(text: &mut String, hidden: u8) {\n        if hidden >= 10 {\n            text.push(char::from(b'0' + hidden / 10));\n        }\n        if hidden > 0 {\n            text.push(char::from(b'0' + hidden % 10));\n        }\n    }\n\n    /// Prođi sve izbore za slova iz `rest`, uz već upisan `text`.\n    fn extend(\n        rest: &str,\n        // Koliko je poslednjih slova sakriveno, a broj nije upisan.\n        hidden: u8,\n        text: &mut String,\n        found: &mut Vec<String>,\n    ) {\n        let before = text.len();\n        let mut letters = rest.chars();\n        let Some(letter) = letters.next() else {\n            // kraj reči: upiši zaostali broj i sačuvaj kopiju\n            close(text, hidden);\n            found.push(text.clone());\n            text.truncate(before);\n            return;\n        };\n\n        // sakriveno: tekst se ne menja, samo je broj veći\n        extend(letters.as_str(), hidden + 1, text, found);\n\n        // ostaje: prvo broj koji čeka, pa slovo\n        close(text, hidden);\n        text.push(letter);\n        extend(letters.as_str(), 0, text, found);\n        // skini sve što je ovaj poziv dodao\n        text.truncate(before);\n    }\n\n    let mut found = Vec::with_capacity(1 << word.len());\n    let mut text = String::with_capacity(word.len());\n    extend(&word, 0, &mut text, &mut found);\n    found\n}\n",
  "bitmasks": "/// Maska od 0 do 2ⁿ - 1 kaže koja su slova sakrivena.\npub fn generate_abbreviations(word: String) -> Vec<String> {\n    /// Upiši broj skrivenih slova; najviše ih je 15, pa su dve cifre dosta.\n    fn close(text: &mut String, hidden: u8) {\n        if hidden >= 10 {\n            text.push(char::from(b'0' + hidden / 10));\n        }\n        if hidden > 0 {\n            text.push(char::from(b'0' + hidden % 10));\n        }\n    }\n\n    let mut found = Vec::with_capacity(1 << word.len());\n    for mask in 0_u32..1 << word.len() {\n        // skraćenica nikad nije duža od reči\n        let mut text = String::with_capacity(word.len());\n        let mut hidden = 0;\n        for (i, letter) in word.chars().enumerate() {\n            if mask >> i & 1 == 1 {\n                hidden += 1;\n            } else {\n                // grupa jedinica se ovde završava\n                close(&mut text, hidden);\n                hidden = 0;\n                text.push(letter);\n            }\n        }\n        // grupa na samom kraju nema slovo iza sebe\n        close(&mut text, hidden);\n        found.push(text);\n    }\n    found\n}\n",
  "doubling": "/// Uz tekst ide broj skrivenih slova koji još nije upisan.\npub fn generate_abbreviations(word: String) -> Vec<String> {\n    /// Upiši broj skrivenih slova; najviše ih je 15, pa su dve cifre dosta.\n    fn close(text: &mut String, hidden: u8) {\n        if hidden >= 10 {\n            text.push(char::from(b'0' + hidden / 10));\n        }\n        if hidden > 0 {\n            text.push(char::from(b'0' + hidden % 10));\n        }\n    }\n\n    let n = word.len();\n    let mut started: Vec<(String, u8)> = Vec::with_capacity(1 << n);\n    started.push((String::with_capacity(n), 0));\n    for letter in word.chars() {\n        // samo one koje su postojale pre ovog slova\n        for i in 0..started.len() {\n            let (text, hidden) = &mut started[i];\n            // kopija zadržava slovo\n            let mut kept = String::with_capacity(n);\n            kept.push_str(text);\n            close(&mut kept, *hidden);\n            kept.push(letter);\n            // a original ga sakriva\n            *hidden += 1;\n            started.push((kept, 0));\n        }\n    }\n\n    // reč je pročitana: brojevi koji još čekaju idu na kraj\n    let finish = |(mut text, hidden)| {\n        close(&mut text, hidden);\n        text\n    };\n    started.into_iter().map(finish).collect()\n}\n"
 },
 "bench": {
  "word": [
   {
    "n": 1,
    "backtracking": 113.2,
    "bitmasks": 80.4,
    "doubling": 113.6,
    "to_string": 138.1
   },
   {
    "n": 4,
    "backtracking": 677.8,
    "bitmasks": 557.3,
    "doubling": 572.5,
    "to_string": 1033.6
   },
   {
    "n": 8,
    "backtracking": 14490,
    "bitmasks": 21172.1,
    "doubling": 12839.3,
    "to_string": 21931.8
   },
   {
    "n": 12,
    "backtracking": 228627.3,
    "bitmasks": 440031,
    "doubling": 204646.8,
    "to_string": 345557.8
   },
   {
    "n": 15,
    "backtracking": 1867988.5,
    "bitmasks": 3791778,
    "doubling": 1672651.5,
    "to_string": 2726750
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
    ],
    [
     "Subsets",
     "podskupovi.html"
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
     "Bitmask",
     "bitmaska.html"
    ],
    [
     "Doubling",
     "udvostrucavanje.html"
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
     "Bit shifts",
     "pomeranje-bitova.html"
    ],
    [
     "char::from",
     "char-from.html"
    ],
    [
     "let else",
     "let-else.html"
    ],
    [
     "truncate",
     "truncate.html"
    ],
    [
     "with_capacity",
     "with-capacity.html"
    ]
   ]
  ]
 ]
};
