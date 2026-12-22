// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "ancestor_stack": "pub fn verify_preorder(preorder: Vec<i32>) -> bool {\n    // Od dna ka vrhu vrednosti opadaju: svaki je u levoj strani onog ispod.\n    let mut stack: Vec<i32> = Vec::new();\n    // Poslednji čvor od kog se otišlo desno. Manje od njega više ne sme.\n    let mut low = i32::MIN;\n\n    for x in preorder {\n        if x < low {\n            return false;\n        }\n        // Veći broj od vrha znači da je leva strana vrha gotova.\n        while let Some(&top) = stack.last() {\n            if top > x {\n                break;\n            }\n            // Skinuti rastu, pa ostaje najveći: x mu je u desnoj strani.\n            low = top;\n            stack.pop();\n        }\n        // Sve što sledi može da bude levo od x.\n        stack.push(x);\n    }\n    true\n}\n",
  "in_place_stack": "pub fn verify_preorder(mut preorder: Vec<i32>) -> bool {\n    // Prvih `size` mesta u nizu je stek, a vrh je na mestu size - 1.\n    let mut size = 0;\n    // Poslednji čvor od kog se otišlo desno. Manje od njega više ne sme.\n    let mut low = i32::MIN;\n\n    for i in 0..preorder.len() {\n        // Broj se prvo pročita, jer se njegovo mesto možda odmah prepiše.\n        let x = preorder[i];\n        if x < low {\n            return false;\n        }\n        // Skidanje ne briše ništa, samo skrati stek.\n        while size > 0 && preorder[size - 1] < x {\n            size -= 1;\n            low = preorder[size];\n        }\n        // Pre broja x ih je na steku najviše i, pa se ovim nikad ne\n        // prepisuje nešto što još nije pročitano.\n        preorder[size] = x;\n        size += 1;\n    }\n    true\n}\n",
  "split_parts": "pub fn verify_preorder(preorder: Vec<i32>) -> bool {\n    /// Da li je ovaj deo niza preorder nekog stabla pretrage?\n    fn valid(part: &[i32]) -> bool {\n        // Prazan deo je prazno stablo, i ono je ispravno.\n        let Some((&root, below)) = part.split_first() else {\n            return true;\n        };\n        // Levo podstablo ide prvo, pa traje do prvog većeg od korena.\n        let bigger = below.iter().position(|&x| x > root);\n        // Ako većeg nema, sve pripada levoj strani, a desna je prazna.\n        let (left, right) = below.split_at(bigger.unwrap_or(below.len()));\n\n        // Levi deo je po načinu sečenja manji od korena, a desni se ne zna.\n        right.iter().all(|&x| x > root) && valid(left) && valid(right)\n    }\n\n    valid(&preorder)\n}\n",
  "value_bounds": "pub fn verify_preorder(preorder: Vec<i32>) -> bool {\n    /// Skida sa početka `rest` jedno podstablo sa vrednostima između\n    /// `low` i `high`. Ako prvi broj tu ne sme, podstablo je prazno.\n    fn take_tree(rest: &mut &[i32], low: i32, high: i32) {\n        let Some((&root, after)) = rest.split_first() else {\n            return;\n        };\n        if root <= low || root >= high {\n            // Nije greška: možda mu je mesto kod nekog pretka.\n            return;\n        }\n        *rest = after;\n        take_tree(rest, low, root);\n        take_tree(rest, root, high);\n    }\n\n    let mut rest = &preorder[..];\n    take_tree(&mut rest, i32::MIN, i32::MAX);\n    // Broj koji je preostao nije mogao ni na jedno slobodno mesto.\n    rest.is_empty()\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 10,
    "split_parts": 116.3,
    "value_bounds": 94.8,
    "ancestor_stack": 108.5,
    "in_place_stack": 73.2
   },
   {
    "n": 100,
    "split_parts": 1421.7,
    "value_bounds": 893.9,
    "ancestor_stack": 874.4,
    "in_place_stack": 678.6
   },
   {
    "n": 1000,
    "split_parts": 16283.7,
    "value_bounds": 8831.5,
    "ancestor_stack": 7210.6,
    "in_place_stack": 6611.1
   },
   {
    "n": 10000,
    "split_parts": 187451.9,
    "value_bounds": 86104.9,
    "ancestor_stack": 68978.9,
    "in_place_stack": 67214.7
   }
  ],
  "falling": [
   {
    "n": 10,
    "split_parts": 81.6,
    "value_bounds": 42.2,
    "ancestor_stack": 132.4,
    "in_place_stack": 30.8
   },
   {
    "n": 100,
    "split_parts": 3464.6,
    "value_bounds": 320.4,
    "ancestor_stack": 517.5,
    "in_place_stack": 188.6
   },
   {
    "n": 1000,
    "split_parts": 275297.4,
    "value_bounds": 3057.7,
    "ancestor_stack": 1876.3,
    "in_place_stack": 1629.2
   },
   {
    "n": 10000,
    "split_parts": 26943383.3,
    "value_bounds": 52408.7,
    "ancestor_stack": 15671.3,
    "in_place_stack": 16119.7
   }
  ],
  "rising": [
   {
    "n": 10,
    "split_parts": 81.2,
    "value_bounds": 45.1,
    "ancestor_stack": 62.5,
    "in_place_stack": 35.8
   },
   {
    "n": 100,
    "split_parts": 3504.8,
    "value_bounds": 328.7,
    "ancestor_stack": 244.3,
    "in_place_stack": 225.5
   },
   {
    "n": 1000,
    "split_parts": 282590.6,
    "value_bounds": 3043.3,
    "ancestor_stack": 1929.7,
    "in_place_stack": 1899.1
   },
   {
    "n": 10000,
    "split_parts": 26798937.7,
    "value_bounds": 31788.1,
    "ancestor_stack": 19386.5,
    "in_place_stack": 19049.6
   }
  ],
  "late": [
   {
    "n": 10,
    "split_parts": 30,
    "value_bounds": 101,
    "ancestor_stack": 95.8,
    "in_place_stack": 65.5
   },
   {
    "n": 100,
    "split_parts": 92.9,
    "value_bounds": 867,
    "ancestor_stack": 825.6,
    "in_place_stack": 664.7
   },
   {
    "n": 1000,
    "split_parts": 589.3,
    "value_bounds": 8469.1,
    "ancestor_stack": 6894.3,
    "in_place_stack": 6480.7
   },
   {
    "n": 10000,
    "split_parts": 5615.9,
    "value_bounds": 84537,
    "ancestor_stack": 67223.1,
    "in_place_stack": 64781.6
   }
  ]
 },
 "concepts": [
  [
   "Teme",
   [
    [
     "Array",
     "niz.html"
    ],
    [
     "Binary search tree",
     "binarno-stablo-pretrage.html"
    ],
    [
     "Recursion",
     "rekurzija.html"
    ],
    [
     "Stack",
     "stek.html"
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
     "In-place modification",
     "izmena-u-mestu.html"
    ],
    [
     "Monotonic stack",
     "monotoni-stek.html"
    ],
    [
     "Recursion",
     "rekurzija.html"
    ],
    [
     "Tree from traversals",
     "stablo-iz-obilazaka.html"
    ]
   ]
  ],
  [
   "Strukture podataka",
   [
    [
     "Binary search tree",
     "binarno-stablo-pretrage.html"
    ],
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
     "any and all",
     "any-i-all.html"
    ],
    [
     "i32::MIN and i32::MAX",
     "min-max.html"
    ],
    [
     "let else",
     "let-else.html"
    ],
    [
     "position",
     "position.html"
    ],
    [
     "push and pop",
     "push-i-pop.html"
    ],
    [
     "Slice",
     "isecak.html"
    ],
    [
     "split_at",
     "split-at.html"
    ],
    [
     "split_first and split_last",
     "split-first.html"
    ],
    [
     "while let",
     "while-let.html"
    ]
   ]
  ]
 ]
};
