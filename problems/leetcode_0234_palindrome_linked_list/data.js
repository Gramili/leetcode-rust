// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "recursive": "use leetcode_types::ListNode;\n\npub fn is_palindrome(\n    // Lista se samo čita, a oslobodi se na kraju funkcije.\n    head: Option<Box<ListNode>>,\n) -> bool {\n    /// Čvor na kom se stoji, ili `None` iza kraja liste.\n    type Spot<'a> = Option<&'a ListNode>;\n\n    /// Da li se sve od `back` do kraja liste slaže sa početkom. Posle toga\n    /// je `front` pomeren za toliko čvorova.\n    fn matches<'a>(back: Spot<'a>, front: &mut Spot<'a>) -> bool {\n        let Some(node) = back else {\n            return true; // iza poslednjeg čvora nema šta da se poredi\n        };\n        // Prvo svi iza ovog čvora: tako se poslednji poredi prvi.\n        if !matches(node.next.as_deref(), front) {\n            return false;\n        }\n        let Some(mirror) = *front else {\n            return false; // ne dešava se: obe strane broje iste čvorove\n        };\n        *front = mirror.next.as_deref();\n        mirror.val == node.val\n    }\n\n    let mut front = head.as_deref();\n    matches(head.as_deref(), &mut front)\n}\n",
  "reverse_half": "use leetcode_types::ListNode;\n\npub fn is_palindrome(\n    // Lista je naša, pa strelice smeju da se menjaju.\n    head: Option<Box<ListNode>>,\n) -> bool {\n    // Da bi se znalo gde je sredina, lista se prvo prebroji.\n    let mut length = 0;\n    let mut current = head.as_deref();\n    while let Some(node) = current {\n        length += 1;\n        current = node.next.as_deref();\n    }\n\n    // Prva polovina prelazi u `left`, čvor po čvor, pa je tamo obrnuta.\n    let mut left = None;\n    let mut right = head;\n    for _ in 0..length / 2 {\n        let Some(mut node) = right else {\n            return false; // ne dešava se: polovina je kraća od liste\n        };\n        // Strelica se okreće, a ono na šta je pokazivala postaje ostatak.\n        right = std::mem::replace(&mut node.next, left);\n        left = Some(node);\n    }\n\n    // Kod neparnog broja čvorova srednji nema par, i preskače se.\n    if length % 2 == 1 {\n        right = right.and_then(|middle| middle.next);\n    }\n\n    // Obe polovine su iste dužine i kreću od sredine. Upoređeni čvorovi se\n    // usput oslobađaju.\n    while let (Some(a), Some(b)) = (left, right) {\n        if a.val != b.val {\n            return false;\n        }\n        left = a.next;\n        right = b.next;\n    }\n    true\n}\n",
  "values_in_array": "use leetcode_types::ListNode;\n\npub fn is_palindrome(\n    // Lista je naša: čvorovi se troše jedan po jedan.\n    head: Option<Box<ListNode>>,\n) -> bool {\n    let mut values = Vec::new();\n    let mut rest = head;\n    while let Some(node) = rest {\n        values.push(node.val);\n        // Ostatak se iznosi iz čvora, a sam čvor se oslobađa na kraju kruga.\n        rest = node.next;\n    }\n\n    // Niz može da se čita i od kraja. Dovoljno je pola: srednji element\n    // nema par, a druga polovina bi ponovila ista poređenja.\n    let n = values.len();\n    (0..n / 2).all(|i| values[i] == values[n - 1 - i])\n}\n"
 },
 "bench": {
  "in_order": [
   {
    "n": 10,
    "values_in_array": 250.7,
    "recursive": 195,
    "reverse_half": 143.1
   },
   {
    "n": 30,
    "values_in_array": 577.7,
    "recursive": 721.3,
    "reverse_half": 464.5
   },
   {
    "n": 100,
    "values_in_array": 1652.1,
    "recursive": 2803.3,
    "reverse_half": 1683
   },
   {
    "n": 300,
    "values_in_array": 5445.4,
    "recursive": 8560.6,
    "reverse_half": 4820.9
   },
   {
    "n": 1000,
    "values_in_array": 19450.2,
    "recursive": 29782.5,
    "reverse_half": 16409
   },
   {
    "n": 10000,
    "values_in_array": 225203.8,
    "recursive": 308062.6,
    "reverse_half": 164547.6
   },
   {
    "n": 100000,
    "values_in_array": 2257386.5,
    "recursive": 3503416,
    "reverse_half": 1630351
   }
  ],
  "scattered": [
   {
    "n": 10,
    "values_in_array": 257.6,
    "recursive": 190.2,
    "reverse_half": 153
   },
   {
    "n": 30,
    "values_in_array": 627,
    "recursive": 769.6,
    "reverse_half": 515.7
   },
   {
    "n": 100,
    "values_in_array": 1645.9,
    "recursive": 2845.2,
    "reverse_half": 1785.3
   },
   {
    "n": 300,
    "values_in_array": 9067,
    "recursive": 8860.6,
    "reverse_half": 5468.4
   },
   {
    "n": 1000,
    "values_in_array": 30891.4,
    "recursive": 33826.7,
    "reverse_half": 20120.1
   },
   {
    "n": 10000,
    "values_in_array": 369707,
    "recursive": 538645.5,
    "reverse_half": 282126.3
   },
   {
    "n": 100000,
    "values_in_array": 5684172.5,
    "recursive": 8352083,
    "reverse_half": 4066204
   }
  ],
  "early": [
   {
    "n": 10,
    "values_in_array": 259.7,
    "recursive": 166.6,
    "reverse_half": 147.8
   },
   {
    "n": 30,
    "values_in_array": 570.2,
    "recursive": 689.7,
    "reverse_half": 481.2
   },
   {
    "n": 100,
    "values_in_array": 1584.7,
    "recursive": 2499.8,
    "reverse_half": 1627.4
   },
   {
    "n": 300,
    "values_in_array": 6423.9,
    "recursive": 7819.4,
    "reverse_half": 5045.3
   },
   {
    "n": 1000,
    "values_in_array": 14714.7,
    "recursive": 26847.9,
    "reverse_half": 16719
   },
   {
    "n": 10000,
    "values_in_array": 219169.1,
    "recursive": 281823.7,
    "reverse_half": 159248.1
   },
   {
    "n": 100000,
    "values_in_array": 2203192,
    "recursive": 2938660.3,
    "reverse_half": 1665674.8
   }
  ]
 },
 "concepts": [
  [
   "Teme",
   [
    [
     "Linked list",
     "povezana-lista.html"
    ],
    [
     "Palindrome",
     "palindrom.html"
    ],
    [
     "Recursion",
     "rekurzija.html"
    ]
   ]
  ],
  [
   "Tehnike",
   [
    [
     "Auxiliary array",
     "pomocni-niz.html"
    ],
    [
     "In-place modification",
     "izmena-u-mestu.html"
    ],
    [
     "Recursion",
     "rekurzija.html"
    ],
    [
     "Reversing a linked list",
     "obrtanje-povezane-liste.html"
    ],
    [
     "Two pointers",
     "dva-pokazivaca.html"
    ]
   ]
  ],
  [
   "Strukture podataka",
   [
    [
     "Linked list",
     "povezana-lista.html"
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
     "let else",
     "let-else.html"
    ],
    [
     "Lifetimes",
     "zivotni-vek.html"
    ],
    [
     "mem::replace",
     "mem-replace.html"
    ],
    [
     "Option<Box<T>>",
     "option-box.html"
    ],
    [
     "while let",
     "while-let.html"
    ]
   ]
  ]
 ]
};
