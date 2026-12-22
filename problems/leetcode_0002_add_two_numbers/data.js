// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "digit_vectors": "use leetcode_types::ListNode;\n\npub fn add_two_numbers(\n    l1: Option<Box<ListNode>>,\n    l2: Option<Box<ListNode>>,\n) -> Option<Box<ListNode>> {\n    // Pomoćna funkcija: prolazi listu i prepisuje cifre u niz.\n    fn digits(mut list: Option<Box<ListNode>>) -> Vec<i32> {\n        let mut out = Vec::new();\n        // Svaki korak preuzima čvor, uzme cifru i pređe na sledeći.\n        while let Some(node) = list {\n            out.push(node.val);\n            list = node.next;\n        }\n        out\n    }\n\n    let a = digits(l1);\n    let b = digits(l2);\n\n    // Sabiranje kao na papiru, od cifre jedinica (indeks 0) naviše.\n    let len = a.len().max(b.len());\n    let mut result = Vec::with_capacity(len + 1);\n    let mut carry = 0;\n    for i in 0..len {\n        // Kraći broj na mestima koja nema dobija nulu.\n        let x = a.get(i).copied().unwrap_or(0);\n        let y = b.get(i).copied().unwrap_or(0);\n        let sum = x + y + carry;\n        result.push(sum % 10);\n        carry = sum / 10;\n    }\n    // Preostali prenos je nova, najviša cifra: 5 + 5 = 10.\n    if carry > 0 {\n        result.push(carry);\n    }\n\n    // Lista se najlakše pravi od kraja: novi čvor pokazuje na dotadašnju\n    // listu i postaje njen početak.\n    let mut head = None;\n    for &digit in result.iter().rev() {\n        let mut node = Box::new(ListNode::new(digit));\n        node.next = head;\n        head = Some(node);\n    }\n    head\n}\n",
  "in_place": "use leetcode_types::ListNode;\n\npub fn add_two_numbers(\n    mut l1: Option<Box<ListNode>>,\n    mut l2: Option<Box<ListNode>>,\n) -> Option<Box<ListNode>> {\n    let mut carry = 0;\n    // slot je mesto u prvoj listi koje je na redu. U njemu je ili čvor sa\n    // cifrom ili None, ako je prva lista kraća.\n    let mut slot = &mut l1;\n\n    // Kad druga lista nema više cifara i nema prenosa, ostatak prve liste\n    // je već tačan i ne mora ni da se pročita.\n    while l2.is_some() || carry > 0 {\n        // Ako čvor postoji, koristimo njega. Ako ne, dodajemo nulu.\n        let node = slot.get_or_insert_with(|| Box::new(ListNode::new(0)));\n\n        let mut sum = node.val + carry;\n        // take() preuzima čvor druge liste; on se na kraju bloka oslobađa.\n        if let Some(other) = l2.take() {\n            sum += other.val;\n            l2 = other.next;\n        }\n\n        // Nova cifra ide preko stare, a desetica u sledeći korak.\n        node.val = sum % 10;\n        carry = sum / 10;\n\n        // Pređi na sledeće mesto u prvoj listi.\n        slot = &mut node.next;\n    }\n    l1\n}\n",
  "new_list": "use leetcode_types::ListNode;\n\npub fn add_two_numbers(\n    mut l1: Option<Box<ListNode>>,\n    mut l2: Option<Box<ListNode>>,\n) -> Option<Box<ListNode>> {\n    let mut head = None;\n    // tail pokazuje na prazno mesto na kraju rezultata, tamo gde dolazi\n    // sledeći čvor. Na početku je to sam početak liste.\n    let mut tail = &mut head;\n    let mut carry = 0;\n\n    // Radimo dok ima cifara u bar jednoj listi ili dok postoji prenos.\n    while l1.is_some() || l2.is_some() || carry > 0 {\n        let mut sum = carry;\n        // take() uzima čvor iz promenljive i ostavlja None. Ako je lista\n        // potrošena, blok se preskače, što je isto kao sabiranje sa nulom.\n        if let Some(node) = l1.take() {\n            sum += node.val;\n            l1 = node.next;\n        }\n        if let Some(node) = l2.take() {\n            sum += node.val;\n            l2 = node.next;\n        }\n\n        // Zbir je najviše 9 + 9 + 1 = 19, pa je prenos uvek 0 ili 1.\n        carry = sum / 10;\n\n        // insert upisuje čvor na prazno mesto i vraća referencu na njega.\n        // Novo prazno mesto je njegovo polje next.\n        tail = &mut tail.insert(Box::new(ListNode::new(sum % 10))).next;\n    }\n    head\n}\n",
  "recursive": "use leetcode_types::ListNode;\n\npub fn add_two_numbers(\n    l1: Option<Box<ListNode>>,\n    l2: Option<Box<ListNode>>,\n) -> Option<Box<ListNode>> {\n    // Razdvaja listu na prvu cifru i ostatak. Prazna lista daje cifru 0\n    // i opet praznu listu, pa kraći broj ne traži poseban slučaj.\n    fn split(list: Option<Box<ListNode>>) -> (i32, Option<Box<ListNode>>) {\n        match list {\n            Some(node) => (node.val, node.next),\n            None => (0, None),\n        }\n    }\n\n    // LeetCode potpis nema mesta za prenos, pa ga nosi unutrašnja funkcija.\n    fn add(\n        l1: Option<Box<ListNode>>,\n        l2: Option<Box<ListNode>>,\n        carry: i32,\n    ) -> Option<Box<ListNode>> {\n        // Nema više cifara ni prenosa: ovde se rezultat završava.\n        if l1.is_none() && l2.is_none() && carry == 0 {\n            return None;\n        }\n\n        let (x, rest1) = split(l1);\n        let (y, rest2) = split(l2);\n        let sum = x + y + carry;\n\n        // Čvor za ovu cifru čeka da dublji poziv vrati ostatak rezultata.\n        let mut node = Box::new(ListNode::new(sum % 10));\n        node.next = add(rest1, rest2, sum / 10);\n        Some(node)\n    }\n\n    // Na mestu jedinica još nema prenosa.\n    add(l1, l2, 0)\n}\n"
 },
 "bench": {
  "equal": [
   {
    "n": 10,
    "digit_vectors": 585.5,
    "recursive": 308.2,
    "new_list": 289.6,
    "in_place": 136.1
   },
   {
    "n": 30,
    "digit_vectors": 1356.2,
    "recursive": 945,
    "new_list": 821.9,
    "in_place": 373.1
   },
   {
    "n": 100,
    "digit_vectors": 4426.2,
    "recursive": 3354.6,
    "new_list": 2974.2,
    "in_place": 1413.8
   },
   {
    "n": 300,
    "digit_vectors": 21112.9,
    "recursive": 9729.8,
    "new_list": 8635.2,
    "in_place": 4311.3
   },
   {
    "n": 1000,
    "digit_vectors": 64776.3,
    "recursive": 31332,
    "new_list": 26698.5,
    "in_place": 12168.2
   },
   {
    "n": 3000,
    "digit_vectors": 189133.5,
    "recursive": 95268.9,
    "new_list": 79741.1,
    "in_place": 35700.1
   },
   {
    "n": 10000,
    "digit_vectors": 622682.4,
    "recursive": 324089.7,
    "new_list": 266105.6,
    "in_place": 117956.2
   }
  ],
  "second_short": [
   {
    "n": 10,
    "digit_vectors": 426.1,
    "recursive": 230.2,
    "new_list": 205.8,
    "in_place": 32.3
   },
   {
    "n": 30,
    "digit_vectors": 937.1,
    "recursive": 612.1,
    "new_list": 536.7,
    "in_place": 32.2
   },
   {
    "n": 100,
    "digit_vectors": 2747.6,
    "recursive": 2036.4,
    "new_list": 1725.2,
    "in_place": 33.4
   },
   {
    "n": 300,
    "digit_vectors": 14721,
    "recursive": 6404.2,
    "new_list": 5317.6,
    "in_place": 38.1
   },
   {
    "n": 1000,
    "digit_vectors": 46396.3,
    "recursive": 21090,
    "new_list": 16972.3,
    "in_place": 72.9
   },
   {
    "n": 3000,
    "digit_vectors": 131682.3,
    "recursive": 63642.3,
    "new_list": 50673.2,
    "in_place": 172.4
   },
   {
    "n": 10000,
    "digit_vectors": 432901.8,
    "recursive": 221742,
    "new_list": 169025.2,
    "in_place": 405.2
   }
  ],
  "first_short": [
   {
    "n": 10,
    "digit_vectors": 426.9,
    "recursive": 293.8,
    "new_list": 265.6,
    "in_place": 230.8
   },
   {
    "n": 30,
    "digit_vectors": 1116.7,
    "recursive": 778.1,
    "new_list": 684.2,
    "in_place": 663.9
   },
   {
    "n": 100,
    "digit_vectors": 3279.9,
    "recursive": 2466.7,
    "new_list": 2214.5,
    "in_place": 2106.3
   },
   {
    "n": 300,
    "digit_vectors": 17540.8,
    "recursive": 7648.6,
    "new_list": 6626.4,
    "in_place": 6446.1
   },
   {
    "n": 1000,
    "digit_vectors": 46752.1,
    "recursive": 21395.5,
    "new_list": 18290.9,
    "in_place": 17789.6
   },
   {
    "n": 3000,
    "digit_vectors": 131347.1,
    "recursive": 66466.8,
    "new_list": 54420,
    "in_place": 52781.1
   },
   {
    "n": 10000,
    "digit_vectors": 435712.8,
    "recursive": 224412.5,
    "new_list": 180917.9,
    "in_place": 178188.5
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
    ]
   ]
  ],
  [
   "Tehnike",
   [
    [
     "Appending to a list tail",
     "dodavanje-na-kraj-liste.html"
    ],
    [
     "Carry propagation",
     "prenos-cifre.html"
    ],
    [
     "In-place modification",
     "izmena-u-mestu.html"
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
     "get_or_insert_with",
     "get-or-insert-with.html"
    ],
    [
     "&mut Option",
     "mut-option.html"
    ],
    [
     "Option<Box<T>>",
     "option-box.html"
    ],
    [
     "Option::insert",
     "option-insert.html"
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
