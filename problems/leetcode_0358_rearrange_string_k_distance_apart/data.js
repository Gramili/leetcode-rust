// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "best_letter": "/// Slobodno je slovo koje je poslednji put upisano bar k mesta ranije.\npub fn rearrange_string(s: String, k: i32) -> String {\n    let (n, k) = (s.len(), k as usize);\n    let mut left = [0_usize; 26];\n    for b in s.bytes() {\n        left[(b - b'a') as usize] += 1;\n    }\n    // prvo mesto na kome slovo opet sme da stoji\n    let mut free_at = [0_usize; 26];\n    let mut answer = String::with_capacity(n);\n    for i in 0..n {\n        let free = (0..26).filter(|&c| left[c] > 0 && free_at[c] <= i);\n        // najviše preostalih: ono najteže nalazi mesta kasnije\n        let Some(c) = free.max_by_key(|&c| left[c]) else {\n            return String::new();\n        };\n        left[c] -= 1;\n        free_at[c] = i + k;\n        answer.push((b'a' + c as u8) as char);\n    }\n    answer\n}\n",
  "blocks": "/// Mesto svakog slova se izračuna, pa se ništa ne bira usput.\npub fn rearrange_string(s: String, k: i32) -> String {\n    let (n, k) = (s.len(), k as usize);\n    let mut count = [0_usize; 26];\n    for b in s.bytes() {\n        count[(b - b'a') as usize] += 1;\n    }\n    let most = count.into_iter().max().unwrap_or(0);\n    // koliko slova deli prvo mesto; ona čine i rep iza poslednjeg bloka\n    let tops = count.iter().filter(|&&times| times == most).count();\n    if most <= 1 || k <= 1 {\n        // nema ponavljanja, ili smeju da budu i susedna\n        return s;\n    }\n    let blocks = most - 1;\n    // svaki blok mora da ima bar k mesta\n    if blocks * k + tops > n {\n        return String::new();\n    }\n    // sve osim repa se deli na jednake blokove; prvih `longer` ima još jedno\n    let (size, longer) = ((n - tops) / blocks, (n - tops) % blocks);\n    let mut answer = vec![b' '; n];\n    let (mut block, mut start, mut offset) = (0, 0, 0);\n    // prvo najčešća, pa ona kojih je za jedno manje, pa sva ostala\n    for missing in 0..3 {\n        // rep primaju samo najčešća, a ostala se posle bloka vraćaju\n        let end = blocks + usize::from(missing == 0);\n        for (letter, times) in (b'a'..).zip(count) {\n            if times == 0 || (most - times).min(2) != missing {\n                continue;\n            }\n            for _ in 0..times {\n                answer[start + offset] = letter;\n                // isto mesto u sledećem bloku\n                start += size + usize::from(block < longer);\n                block += 1;\n                if block == end {\n                    // opet od prvog bloka, jedno mesto dalje\n                    (block, start) = (0, 0);\n                    offset += 1;\n                }\n            }\n        }\n    }\n    String::from_utf8(answer).unwrap()\n}\n",
  "heap_queue": "use std::collections::{BinaryHeap, VecDeque};\n\n/// Svako slovo je u svakom trenutku ili u gomili ili u redu.\npub fn rearrange_string(s: String, k: i32) -> String {\n    if k <= 1 {\n        // susedi smeju da budu isti, pa nema šta da se premešta\n        return s;\n    }\n    let mut count = [0_u32; 26];\n    for b in s.bytes() {\n        count[(b - b'a') as usize] += 1;\n    }\n    // par (koliko je ostalo, slovo): na vrhu je slovo kog ima najviše\n    let mut free: BinaryHeap<(u32, u8)> = (b'a'..=b'z')\n        .zip(count)\n        .filter(|&(_, left)| left > 0)\n        .map(|(letter, left)| (left, letter))\n        .collect();\n    let mut waiting = VecDeque::new();\n    let mut answer = String::with_capacity(s.len());\n    while let Some((left, letter)) = free.pop() {\n        answer.push(letter as char);\n        // čeka i potrošeno slovo, da bi red merio korake\n        waiting.push_back((left - 1, letter));\n        if waiting.len() == k as usize {\n            // prvo u redu je upisano pre k - 1 koraka: u sledećem sme\n            let back = waiting.pop_front().unwrap();\n            if back.0 > 0 {\n                free.push(back);\n            }\n        }\n    }\n    // gomila se ispraznila pre kraja: neko slovo je ostalo da čeka\n    if answer.len() == s.len() {\n        answer\n    } else {\n        String::new()\n    }\n}\n"
 },
 "bench": {
  "even": [
   {
    "n": 10,
    "best_letter": 728.6,
    "heap_queue": 644.3,
    "blocks": 473.6
   },
   {
    "n": 100,
    "best_letter": 8154.3,
    "heap_queue": 4345.4,
    "blocks": 736.4
   },
   {
    "n": 1000,
    "best_letter": 47081.2,
    "heap_queue": 27185,
    "blocks": 3543.4
   },
   {
    "n": 10000,
    "best_letter": 304821.2,
    "heap_queue": 195716.2,
    "blocks": 33095.5
   },
   {
    "n": 100000,
    "best_letter": 2687116,
    "heap_queue": 1618527,
    "blocks": 351912.9
   }
  ],
  "few": [
   {
    "n": 10,
    "best_letter": 420.7,
    "heap_queue": 386.8,
    "blocks": 337.3
   },
   {
    "n": 100,
    "best_letter": 2490.9,
    "heap_queue": 2018.9,
    "blocks": 587.3
   },
   {
    "n": 1000,
    "best_letter": 22783.1,
    "heap_queue": 17904.9,
    "blocks": 3565.4
   },
   {
    "n": 10000,
    "best_letter": 224982.6,
    "heap_queue": 176212.6,
    "blocks": 33318.8
   },
   {
    "n": 100000,
    "best_letter": 2247801,
    "heap_queue": 1783449,
    "blocks": 355390.9
   }
  ],
  "heavy": [
   {
    "n": 10,
    "best_letter": 595.8,
    "heap_queue": 514.8,
    "blocks": 410.8
   },
   {
    "n": 100,
    "best_letter": 5267.4,
    "heap_queue": 3932.2,
    "blocks": 778.2
   },
   {
    "n": 1000,
    "best_letter": 42826.3,
    "heap_queue": 38024.1,
    "blocks": 3590.2
   },
   {
    "n": 10000,
    "best_letter": 410899.8,
    "heap_queue": 381987,
    "blocks": 33154.7
   },
   {
    "n": 100000,
    "best_letter": 4110516,
    "heap_queue": 3673715.5,
    "blocks": 355251.1
   }
  ],
  "fail": [
   {
    "n": 10,
    "best_letter": 695.6,
    "heap_queue": 643.1,
    "blocks": 96.8
   },
   {
    "n": 100,
    "best_letter": 8111,
    "heap_queue": 4039.3,
    "blocks": 189
   },
   {
    "n": 1000,
    "best_letter": 47182.5,
    "heap_queue": 25642.7,
    "blocks": 1180.3
   },
   {
    "n": 10000,
    "best_letter": 300009.5,
    "heap_queue": 177636.4,
    "blocks": 11235
   },
   {
    "n": 100000,
    "best_letter": 2520622.5,
    "heap_queue": 1251005.2,
    "blocks": 113733.3
   }
  ]
 },
 "concepts": [
  [
   "Teme",
   [
    [
     "Hash table",
     "hes-tabela.html"
    ],
    [
     "Sorting",
     "sortiranje.html"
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
     "Counting",
     "prebrojavanje.html"
    ],
    [
     "Greedy",
     "pohlepni-izbor.html"
    ],
    [
     "Task scheduling",
     "raspored-sa-razmakom.html"
    ]
   ]
  ],
  [
   "Strukture podataka",
   [
    [
     "Array",
     "niz.html"
    ],
    [
     "BinaryHeap",
     "binaryheap.html"
    ],
    [
     "String",
     "string.html"
    ],
    [
     "VecDeque",
     "vecdeque.html"
    ]
   ]
  ],
  [
   "Iz Rusta",
   [
    [
     "BinaryHeap",
     "binaryheap.html"
    ],
    [
     "let else",
     "let-else.html"
    ],
    [
     "max_by_key",
     "max-by-key.html"
    ],
    [
     "String::from_utf8",
     "from-utf8.html"
    ],
    [
     "while let",
     "while-let.html"
    ],
    [
     "with_capacity",
     "with-capacity.html"
    ],
    [
     "zip",
     "zip.html"
    ]
   ]
  ]
 ]
};
