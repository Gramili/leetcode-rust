// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "backtracking": "pub fn generate_parenthesis(n: i32) -> Vec<String> {\n    /// Dopunjava text na sve ispravne načine. open i close kažu koliko je\n    /// otvorenih i zatvorenih zagrada ostalo da se napiše.\n    fn extend(\n        open: i32,\n        close: i32,\n        text: &mut String,\n        found: &mut Vec<String>, // gotovi zapisi\n    ) {\n        // Sve je napisano. Tekst se dalje menja, pa u rezultat ide kopija.\n        if close == 0 {\n            found.push(text.clone());\n            return;\n        }\n\n        // Otvorena sme uvek, dok ih ima.\n        if open > 0 {\n            text.push('(');\n            extend(open - 1, close, text, found);\n            text.pop(); // skloni otvorenu\n        }\n\n        // Zatvorena sme samo ako neka već otvorena čeka svoj par. Tada je\n        // zatvorenih ostalo više nego otvorenih.\n        if close > open {\n            text.push(')');\n            extend(open, close - 1, text, found);\n            text.pop(); // skloni zatvorenu\n        }\n    }\n\n    let mut found = Vec::new();\n    extend(n, n, &mut String::with_capacity(2 * n as usize), &mut found);\n    found\n}\n",
  "brute_force": "pub fn generate_parenthesis(n: i32) -> Vec<String> {\n    /// Broj otvorenih nikad ne sme da padne ispod nule, a na kraju je nula.\n    fn is_valid(text: &str) -> bool {\n        let mut depth = 0;\n        for c in text.chars() {\n            depth += if c == '(' { 1 } else { -1 };\n            // Zatvorena je zagrada koja nikad nije otvorena.\n            if depth < 0 {\n                return false;\n            }\n        }\n        depth == 0\n    }\n\n    let length = 2 * n;\n    let mut found = Vec::new();\n\n    // Svaki bit je jedno mesto: 0 je otvorena, a 1 zatvorena zagrada.\n    for mask in 0..1_u32 << length {\n        // Najviši bit je prvi znak, pa redni brojevi prate abecedu.\n        let text: String = (0..length)\n            .rev()\n            .map(|bit| if mask >> bit & 1 == 0 { '(' } else { ')' })\n            .collect();\n\n        if is_valid(&text) {\n            found.push(text);\n        }\n    }\n\n    found\n}\n",
  "by_first_pair": "pub fn generate_parenthesis(n: i32) -> Vec<String> {\n    // by_count[k] su svi ispravni zapisi sa k parova. Nula parova može da se\n    // napiše na tačno jedan način: prazan tekst.\n    let mut by_count = vec![vec![String::new()]];\n\n    for pairs in 1..=n as usize {\n        let mut current = Vec::new();\n\n        // Jedan par je onaj prvi. Ostalih pairs - 1 se dele: deo stoji\n        // unutar njega, a ostatak iza njega.\n        for inside in 0..pairs {\n            let behind = pairs - 1 - inside;\n            for a in &by_count[inside] {\n                for b in &by_count[behind] {\n                    // Svaki sadržaj ide sa svakim nastavkom.\n                    current.push([\"(\", a, \")\", b].concat());\n                }\n            }\n        }\n\n        by_count.push(current);\n    }\n\n    // Poslednji spisak je odgovor, a kraći više nisu potrebni.\n    by_count.pop().unwrap()\n}\n",
  "next_in_order": "pub fn generate_parenthesis(n: i32) -> Vec<String> {\n    let n = n as usize;\n\n    // Prvi po abecedi: sve otvorene, pa sve zatvorene.\n    let mut text = [vec![b'('; n], vec![b')'; n]].concat();\n    let mut found = Vec::new();\n\n    loop {\n        found.push(String::from_utf8(text.clone()).unwrap());\n\n        // Zdesna traži otvorenu zagradu koja sme da postane zatvorena.\n        // open broji otvorene od mesta i do kraja.\n        let (mut i, mut open) = (text.len(), 0);\n        loop {\n            // Nema je: ovo je bio poslednji zapis, ()()()...\n            if i == 0 {\n                return found;\n            }\n            i -= 1;\n            if text[i] == b'(' {\n                open += 1;\n                // Ako do kraja ima više zatvorenih, neka ranija zagrada\n                // čeka svoj par, pa on može da stane baš ovde.\n                let close = text.len() - i - open;\n                if close > open {\n                    break;\n                }\n            }\n        }\n\n        // Zapis raste na mestu i, a ostatak treba da bude što manji:\n        // prvo sve preostale otvorene, pa zatvorene.\n        text[i] = b')';\n        text[i + 1..][..open].fill(b'(');\n        text[i + 1 + open..].fill(b')');\n    }\n}\n"
 },
 "bench": {
  "all": [
   {
    "n": 1,
    "brute_force": 173.7,
    "by_first_pair": 161.4,
    "next_in_order": 137,
    "backtracking": 91.3
   },
   {
    "n": 2,
    "brute_force": 623.7,
    "by_first_pair": 320.2,
    "next_in_order": 190.4,
    "backtracking": 145.6
   },
   {
    "n": 3,
    "brute_force": 2557.5,
    "by_first_pair": 618.1,
    "next_in_order": 356.1,
    "backtracking": 324.8
   },
   {
    "n": 4,
    "brute_force": 10489.8,
    "by_first_pair": 1571.4,
    "next_in_order": 923.5,
    "backtracking": 870.3
   },
   {
    "n": 6,
    "brute_force": 191562.1,
    "by_first_pair": 11081.7,
    "next_in_order": 8516.4,
    "backtracking": 8353.3
   },
   {
    "n": 8,
    "brute_force": 3198644.5,
    "by_first_pair": 106241.7,
    "next_in_order": 63668.9,
    "backtracking": 70884.2
   },
   {
    "n": 9,
    "brute_force": 14266553,
    "by_first_pair": 342444.2,
    "next_in_order": 209583.5,
    "backtracking": 227675.5
   },
   {
    "n": 10,
    "brute_force": 57139332,
    "by_first_pair": 1554684.3,
    "next_in_order": 771208.2,
    "backtracking": 816293.2
   }
  ]
 },
 "concepts": [
  [
   "Teme",
   [
    [
     "Catalan numbers",
     "katalanovi-brojevi.html"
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
     "Brute force",
     "gruba-sila.html"
    ],
    [
     "Dynamic programming",
     "dinamicko-programiranje.html"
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
     "push and pop",
     "push-i-pop.html"
    ],
    [
     "Slice",
     "isecak.html"
    ],
    [
     "with_capacity",
     "with-capacity.html"
    ]
   ]
  ]
 ]
};
