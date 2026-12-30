// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "look_ahead": "use leetcode_types::ListNode;\n\npub fn add_two_numbers(\n    mut l1: Option<Box<ListNode>>,\n    mut l2: Option<Box<ListNode>>,\n) -> Option<Box<ListNode>> {\n    fn length(mut list: &Option<Box<ListNode>>) -> usize {\n        let mut count = 0;\n        while let Some(node) = list {\n            count += 1;\n            list = &node.next;\n        }\n        count\n    }\n\n    let (mut m, mut n) = (length(&l1), length(&l2));\n    if m < n {\n        (l1, l2) = (l2, l1);\n        (m, n) = (n, m);\n    }\n    // Toliko prvih cifara dužeg broja nema para u kraćem.\n    let mut gap = m - n;\n\n    // Nula ispred broja prima prenos iz najviše cifre.\n    let mut front = ListNode { val: 0, next: l1 };\n    // Cifra koja je upisana, ali još može da poraste za jedan.\n    let mut keep = &mut front;\n    loop {\n        // Zbir 9 ne zna sam da li će preći: zavisi od onoga iza njega.\n        let (mut nines, mut sum) = (0, 9);\n        let mut ahead = keep.next.as_deref();\n        while let Some(node) = ahead {\n            sum = node.val;\n            if gap > 0 {\n                gap -= 1;\n            } else if let Some(other) = l2.take() {\n                sum += other.val;\n                l2 = other.next;\n            }\n            if sum != 9 {\n                break;\n            }\n            nines += 1;\n            ahead = node.next.as_deref();\n        }\n\n        // Zbir koji nije 9 odlučuje i za sebe i za sve devetke pre sebe.\n        let carry = sum / 10;\n        keep.val += carry;\n        for _ in 0..nines {\n            keep = keep.next.as_deref_mut().unwrap();\n            keep.val = if carry == 1 { 0 } else { 9 };\n        }\n        let Some(next) = keep.next.as_deref_mut() else {\n            break;\n        };\n        keep = next;\n        keep.val = sum - 10 * carry;\n    }\n\n    if front.val == 1 {\n        return Some(Box::new(front));\n    }\n    front.next\n}\n",
  "recursive": "use leetcode_types::ListNode;\n\npub fn add_two_numbers(\n    mut l1: Option<Box<ListNode>>,\n    mut l2: Option<Box<ListNode>>,\n) -> Option<Box<ListNode>> {\n    fn length(mut list: &Option<Box<ListNode>>) -> usize {\n        let mut count = 0;\n        while let Some(node) = list {\n            count += 1;\n            list = &node.next;\n        }\n        count\n    }\n\n    /// Doda `short` broju `long` i vrati prenos. Prvih `gap` cifara dužeg\n    /// broja nema para u kraćem.\n    fn add(long: &mut Option<Box<ListNode>>, short: &Option<Box<ListNode>>, gap: usize) -> i32 {\n        // Iza poslednje cifre: ništa se ne prenosi.\n        let Some(node) = long else { return 0 };\n        let total = match short {\n            // Kraći broj počinje tek posle razmaka.\n            Some(other) if gap == 0 => node.val + other.val + add(&mut node.next, &other.next, 0),\n            _ => node.val + add(&mut node.next, short, gap - 1),\n        };\n        node.val = total % 10;\n        total / 10\n    }\n\n    let (mut m, mut n) = (length(&l1), length(&l2));\n    if m < n {\n        (l1, l2) = (l2, l1);\n        (m, n) = (n, m);\n    }\n    match add(&mut l1, &l2, m - n) {\n        0 => l1,\n        // Prenos je izašao i iz najviše cifre.\n        carry => Some(Box::new(ListNode {\n            val: carry,\n            next: l1,\n        })),\n    }\n}\n",
  "reverse": "use leetcode_types::ListNode;\n\npub fn add_two_numbers(\n    l1: Option<Box<ListNode>>,\n    l2: Option<Box<ListNode>>,\n) -> Option<Box<ListNode>> {\n    /// Skida prvi čvor sa liste; lista počinje od sledećeg.\n    fn pop(list: &mut Option<Box<ListNode>>) -> Option<Box<ListNode>> {\n        let mut node = list.take()?;\n        *list = node.next.take();\n        Some(node)\n    }\n\n    fn reverse(mut list: Option<Box<ListNode>>) -> Option<Box<ListNode>> {\n        let mut reversed = None;\n        while let Some(mut node) = pop(&mut list) {\n            node.next = reversed;\n            reversed = Some(node);\n        }\n        reversed\n    }\n\n    // Sada su na početku jedinice, i prenos ide u smeru strelica.\n    let (mut a, mut b) = (reverse(l1), reverse(l2));\n    let (mut sum, mut carry) = (None, 0);\n    while a.is_some() || b.is_some() || carry > 0 {\n        let (x, y) = (pop(&mut a), pop(&mut b));\n        // Kraća lista ispred svojih cifara kao da ima nule.\n        let digit = |node: &Option<Box<ListNode>>| match node {\n            Some(node) => node.val,\n            None => 0,\n        };\n        let total = digit(&x) + digit(&y) + carry;\n        carry = total / 10;\n        // Nov čvor treba jedino kad je ostao samo prenos.\n        let spare = x.or(y);\n        let mut node = spare.unwrap_or_else(|| Box::new(ListNode::new(0)));\n        node.val = total % 10;\n        // Dodaje se na početak, pa zbir odmah izlazi pravim redom.\n        node.next = sum;\n        sum = Some(node);\n    }\n    sum\n}\n",
  "two_stacks": "use leetcode_types::ListNode;\n\npub fn add_two_numbers(\n    l1: Option<Box<ListNode>>,\n    l2: Option<Box<ListNode>>,\n) -> Option<Box<ListNode>> {\n    fn digits(mut list: Option<Box<ListNode>>) -> Vec<i32> {\n        let mut stack = Vec::new();\n        // Čvor se oslobodi na kraju svakog kruga, jedan po jedan.\n        while let Some(node) = list {\n            stack.push(node.val);\n            list = node.next;\n        }\n        stack\n    }\n\n    let (mut a, mut b) = (digits(l1), digits(l2));\n    let (mut sum, mut carry) = (None, 0);\n    while !a.is_empty() || !b.is_empty() || carry > 0 {\n        // Na vrhu steka je najniža cifra; prazan stek daje nulu.\n        let total = a.pop().unwrap_or(0) + b.pop().unwrap_or(0) + carry;\n        carry = total / 10;\n        // Svaka sledeća cifra je viša, pa dolazi ispred dosadašnjih.\n        sum = Some(Box::new(ListNode {\n            val: total % 10,\n            next: sum,\n        }));\n    }\n    sum\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 10,
    "two_stacks": 641.8,
    "recursive": 219.1,
    "reverse": 222.7,
    "look_ahead": 204.3
   },
   {
    "n": 30,
    "two_stacks": 1649.2,
    "recursive": 817.1,
    "reverse": 676.8,
    "look_ahead": 606.6
   },
   {
    "n": 100,
    "two_stacks": 4535.6,
    "recursive": 3132.9,
    "reverse": 2292.4,
    "look_ahead": 2133.6
   },
   {
    "n": 1000,
    "two_stacks": 41852.8,
    "recursive": 32781.8,
    "reverse": 22604.8,
    "look_ahead": 20682.5
   }
  ],
  "scattered": [
   {
    "n": 10,
    "two_stacks": 644.3,
    "recursive": 224.4,
    "reverse": 232.9,
    "look_ahead": 209.7
   },
   {
    "n": 30,
    "two_stacks": 1582.1,
    "recursive": 877.8,
    "reverse": 750.9,
    "look_ahead": 673.3
   },
   {
    "n": 100,
    "two_stacks": 4594.8,
    "recursive": 3440.8,
    "reverse": 2625.9,
    "look_ahead": 2440.9
   },
   {
    "n": 1000,
    "two_stacks": 73902.6,
    "recursive": 39705,
    "reverse": 26311.6,
    "look_ahead": 24465.5
   }
  ],
  "short": [
   {
    "n": 10,
    "two_stacks": 433.2,
    "recursive": 80.1,
    "reverse": 72.4,
    "look_ahead": 72.9
   },
   {
    "n": 30,
    "two_stacks": 1031.2,
    "recursive": 237,
    "reverse": 195,
    "look_ahead": 199.5
   },
   {
    "n": 100,
    "two_stacks": 3066.4,
    "recursive": 802,
    "reverse": 671.4,
    "look_ahead": 709.6
   },
   {
    "n": 1000,
    "two_stacks": 29219.2,
    "recursive": 8025.5,
    "reverse": 6488.7,
    "look_ahead": 6759.3
   }
  ],
  "nines": [
   {
    "n": 10,
    "two_stacks": 644,
    "recursive": 216.6,
    "reverse": 227.8,
    "look_ahead": 185.7
   },
   {
    "n": 30,
    "two_stacks": 1580.9,
    "recursive": 826.1,
    "reverse": 674.1,
    "look_ahead": 604.9
   },
   {
    "n": 100,
    "two_stacks": 4463.9,
    "recursive": 3120.1,
    "reverse": 2280.8,
    "look_ahead": 2128.8
   },
   {
    "n": 1000,
    "two_stacks": 41251.5,
    "recursive": 32898.2,
    "reverse": 22538.6,
    "look_ahead": 20721.9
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
     "Math",
     "matematika.html"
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
     "Carry propagation",
     "prenos-cifre.html"
    ],
    [
     "Digit by digit",
     "cifra-po-cifra.html"
    ],
    [
     "Dummy head node",
     "cuvar-na-pocetku-liste.html"
    ],
    [
     "In-place modification",
     "izmena-u-mestu.html"
    ],
    [
     "Length alignment",
     "izjednacavanje-duzina.html"
    ],
    [
     "Recursion",
     "rekurzija.html"
    ],
    [
     "Reversing a linked list",
     "obrtanje-povezane-liste.html"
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
     "as_deref_mut",
     "as-deref-mut.html"
    ],
    [
     "let else",
     "let-else.html"
    ],
    [
     "match guards",
     "match-sa-uslovom.html"
    ],
    [
     "&mut Option",
     "mut-option.html"
    ],
    [
     "? operator",
     "operator-upitnik.html"
    ],
    [
     "Option<Box<T>>",
     "option-box.html"
    ],
    [
     "push and pop",
     "push-i-pop.html"
    ],
    [
     "take",
     "take.html"
    ],
    [
     "while let",
     "while-let.html"
    ]
   ]
  ]
 ]
};
