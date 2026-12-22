// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "dp_row": "pub fn is_match(s: String, p: String) -> bool {\n    let p = p.as_bytes();\n    let n = p.len();\n\n    // row[j]: prvih j znakova obrasca opisuje sve što je pročitano.\n    // Pre prvog slova to važi za prazan obrazac i za same zvezdice.\n    let mut row = vec![false; n + 1];\n    row[0] = true;\n    for j in 0..n {\n        row[j + 1] = row[j] && p[j] == b'*';\n    }\n\n    for c in s.bytes() {\n        // Stara vrednost levog suseda; nova je već upisana preko nje.\n        let mut diagonal = row[0];\n        row[0] = false;\n        for j in 0..n {\n            let old = row[j + 1];\n            row[j + 1] = if p[j] == b'*' {\n                // Zvezdica ne uzima ništa, ili uzima i ovo slovo.\n                row[j] || old\n            } else {\n                // Slovo mora da odgovara, a sve pre njega da važi.\n                diagonal && (p[j] == b'?' || p[j] == c)\n            };\n            diagonal = old;\n        }\n    }\n\n    row[n]\n}\n",
  "last_star": "pub fn is_match(s: String, p: String) -> bool {\n    let (s, p) = (s.as_bytes(), p.as_bytes());\n    let (mut i, mut j) = (0, 0);\n\n    // Poslednja zvezdica: mesto u obrascu odmah iza nje, i mesto u tekstu\n    // do kog je ona za sada uzela slova.\n    let mut star: Option<(usize, usize)> = None;\n\n    while i < s.len() {\n        if p.get(j) == Some(&b'*') {\n            // Prvo probaj da ne uzme ništa, a zapamti gde se vraća.\n            j += 1;\n            star = Some((j, i));\n        } else if p.get(j).is_some_and(|&x| x == b'?' || x == s[i]) {\n            // Slovo odgovara: oba idu dalje.\n            i += 1;\n            j += 1;\n        } else if let Some((after, taken)) = star {\n            // Zapelo je. Zvezdica uzima još jedno slovo, pa se sve iza\n            // nje proverava ispočetka.\n            j = after;\n            i = taken + 1;\n            star = Some((after, i));\n        } else {\n            // Nema zvezdice koja bi to popravila.\n            return false;\n        }\n    }\n\n    // Tekst je potrošen; u obrascu smeju da ostanu samo zvezdice.\n    p[j..].iter().all(|&x| x == b'*')\n}\n",
  "recursive": "pub fn is_match(s: String, p: String) -> bool {\n    /// Da li obrazac p opisuje ceo tekst s?\n    fn matches(s: &[u8], p: &[u8]) -> bool {\n        match (s, p) {\n            // Potrošen obrazac opisuje samo potrošen tekst.\n            (_, []) => s.is_empty(),\n            // Prvo pokušaj bez ijednog znaka. Ako ne uspe, uzmi jedan,\n            // a zvezdica ostaje i možda uzme još.\n            (_, [b'*', rest @ ..]) => {\n                let nothing = matches(s, rest);\n                nothing || (!s.is_empty() && matches(&s[1..], p))\n            }\n            // Običan znak i upitnik troše tačno jedno slovo.\n            ([c, after @ ..], [x, rest @ ..]) => {\n                let fits = *x == b'?' || x == c;\n                fits && matches(after, rest)\n            }\n            // Obrazac traži slovo, a teksta nema.\n            ([], _) => false,\n        }\n    }\n\n    matches(s.as_bytes(), p.as_bytes())\n}\n",
  "star_pieces": "pub fn is_match(s: String, p: String) -> bool {\n    /// Da li se komad poklapa sa početkom teksta?\n    fn fits(piece: &[u8], text: &[u8]) -> bool {\n        piece.iter().zip(text).all(|(&x, &c)| x == b'?' || x == c)\n    }\n\n    /// Gde se u tekstu završava prvo pojavljivanje komada?\n    fn find_end(mut text: &[u8], piece: &[u8]) -> Option<usize> {\n        let len = piece.len();\n\n        // Prvo obično poređenje od svakog mesta. Broji se koliko je slova\n        // poređeno uzalud; ako ih je previše, prelazi se na bitove.\n        let (mut start, mut wasted) = (0, 0);\n        while wasted <= 16 * (start + 4) {\n            let part = text.get(start..start + len)?;\n            let pairs = part.iter().zip(piece);\n            let same = pairs.take_while(|&(c, &x)| x == b'?' || x == *c);\n            let same = same.count();\n            if same == len {\n                return Some(start + len);\n            }\n            wasted += same;\n            start += 1;\n        }\n        // Ranija mesta su isključena, pa se dalje gleda samo ostatak.\n        text = &text[start..];\n\n        // Za svako slovo jedan red bitova: bit k kaže da ga k-ti znak\n        // komada prima. U jedan broj staje 64 znaka.\n        let words = len.div_ceil(64);\n        let mut accepts = vec![0_u64; 26 * words];\n        for (k, &x) in piece.iter().enumerate() {\n            let letters = if x == b'?' { b'a'..=b'z' } else { x..=x };\n            for c in letters {\n                let row = usize::from(c - b'a') * words;\n                accepts[row + k / 64] |= 1 << (k % 64);\n            }\n        }\n\n        // Bit k: prvih k + 1 znakova komada se poklapa sa slovima koja se\n        // završavaju baš ovde. Svaki bit je jedan započet pokušaj.\n        let mut tries = vec![0_u64; words];\n        for (i, &c) in text.iter().enumerate() {\n            let row = &accepts[usize::from(c - b'a') * words..];\n            // Jedinica na ulazu: od svakog slova kreće i nov pokušaj.\n            let mut carry = 1;\n            for (word, &accept) in tries.iter_mut().zip(row) {\n                // Svi napreduju za jedan znak, a ostaju samo oni kojima\n                // slovo odgovara. Najviši bit prelazi u sledeći broj.\n                let moved = *word << 1 | carry;\n                carry = *word >> 63;\n                *word = moved & accept;\n            }\n            // Bit poslednjeg znaka znači da je ceo komad nađen.\n            if tries[words - 1] >> ((len - 1) % 64) & 1 == 1 {\n                return Some(start + i + 1);\n            }\n        }\n        None\n    }\n\n    let (s, p) = (s.as_bytes(), p.as_bytes());\n\n    // Bez zvezdice se poredi znak po znak, i dužine moraju biti iste.\n    let Some(first) = p.iter().position(|&x| x == b'*') else {\n        return s.len() == p.len() && fits(p, s);\n    };\n    let last = p.iter().rposition(|&x| x == b'*').unwrap_or(first);\n\n    // Prvi komad stoji na početku teksta, a poslednji na kraju.\n    let (head, tail) = (&p[..first], &p[last + 1..]);\n    if s.len() < head.len() + tail.len() {\n        return false;\n    }\n    let (front, end) = s.split_at(s.len() - tail.len());\n    if !fits(head, front) || !fits(tail, end) {\n        return false;\n    }\n\n    // Ostali idu redom, svaki na prvo mesto na kom može da stane.\n    let mut text = &front[head.len()..];\n    for piece in p[first..last].split(|&x| x == b'*') {\n        // Dve zvezdice zaredom daju prazan komad, i on ne traži ništa.\n        if piece.is_empty() {\n            continue;\n        }\n        match find_end(text, piece) {\n            Some(used) => text = &text[used..],\n            None => return false,\n        }\n    }\n    true\n}\n"
 },
 "bench": {
  "usual": [
   {
    "n": 10,
    "recursive": 77.8,
    "dp_row": 222.5,
    "last_star": 66.1,
    "star_pieces": 66.6
   },
   {
    "n": 20,
    "recursive": 90.8,
    "dp_row": 778.5,
    "last_star": 93.9,
    "star_pieces": 93.1
   },
   {
    "n": 30,
    "recursive": 122.6,
    "dp_row": 1563.8,
    "last_star": 98.4,
    "star_pieces": 93.5
   },
   {
    "n": 100,
    "recursive": 393.2,
    "dp_row": 14002.9,
    "last_star": 319.7,
    "star_pieces": 356.8
   },
   {
    "n": 200,
    "recursive": 968.2,
    "dp_row": 51161.2,
    "last_star": 768.9,
    "star_pieces": 870.6
   },
   {
    "n": 500,
    "recursive": 2574.8,
    "dp_row": 303199,
    "last_star": 2051.6,
    "star_pieces": 2229.6
   },
   {
    "n": 1000,
    "recursive": 5265.1,
    "dp_row": 1213367.8,
    "last_star": 4082.9,
    "star_pieces": 4501.8
   },
   {
    "n": 2000,
    "recursive": 10844.7,
    "dp_row": 4934664.2,
    "last_star": 8456,
    "star_pieces": 9357.5
   }
  ],
  "repeat": [
   {
    "n": 10,
    "recursive": 125.9,
    "dp_row": 167.7,
    "last_star": 87.8,
    "star_pieces": 81.2
   },
   {
    "n": 20,
    "recursive": 312.6,
    "dp_row": 386.9,
    "last_star": 214.3,
    "star_pieces": 160.5
   },
   {
    "n": 30,
    "recursive": 588.1,
    "dp_row": 752,
    "last_star": 404.4,
    "star_pieces": 274.3
   },
   {
    "n": 100,
    "recursive": 5713.7,
    "dp_row": 7311.9,
    "last_star": 3790.4,
    "star_pieces": 816.9
   },
   {
    "n": 200,
    "recursive": 21422.4,
    "dp_row": 26638.1,
    "last_star": 14102.9,
    "star_pieces": 1434
   },
   {
    "n": 500,
    "recursive": 128298.7,
    "dp_row": 148983.8,
    "last_star": 84557.3,
    "star_pieces": 3922.1
   },
   {
    "n": 1000,
    "recursive": 502951.7,
    "dp_row": 576937.3,
    "last_star": 334087,
    "star_pieces": 9543.3
   },
   {
    "n": 2000,
    "recursive": 1996180.6,
    "dp_row": 2267950.4,
    "last_star": 1328348.2,
    "star_pieces": 26199
   }
  ],
  "stars": [
   {
    "n": 10,
    "recursive": 412.7,
    "dp_row": 170.5,
    "last_star": 67.4,
    "star_pieces": 79.9
   },
   {
    "n": 20,
    "recursive": 17269.1,
    "dp_row": 420.9,
    "last_star": 90.1,
    "star_pieces": 108.7
   },
   {
    "n": 30,
    "recursive": null,
    "dp_row": 733.3,
    "last_star": 115.6,
    "star_pieces": 142.3
   },
   {
    "n": 100,
    "recursive": null,
    "dp_row": 6572.8,
    "last_star": 361.2,
    "star_pieces": 432.8
   },
   {
    "n": 200,
    "recursive": null,
    "dp_row": 22816.6,
    "last_star": 739.9,
    "star_pieces": 835.9
   },
   {
    "n": 500,
    "recursive": null,
    "dp_row": 126499.3,
    "last_star": 1847.7,
    "star_pieces": 2075.9
   },
   {
    "n": 1000,
    "recursive": null,
    "dp_row": 472925.8,
    "last_star": 3726.9,
    "star_pieces": 4133.3
   },
   {
    "n": 2000,
    "recursive": null,
    "dp_row": 1851366.3,
    "last_star": 7499.2,
    "star_pieces": 8229.7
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
    ],
    [
     "Wildcard matching",
     "dzokeri-u-obrascu.html"
    ]
   ]
  ],
  [
   "Tehnike",
   [
    [
     "Dynamic programming",
     "dinamicko-programiranje.html"
    ],
    [
     "Greedy",
     "pohlepni-izbor.html"
    ],
    [
     "Recursion",
     "rekurzija.html"
    ],
    [
     "Shift-And",
     "shift-and.html"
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
     "as_bytes",
     "as-bytes.html"
    ],
    [
     "Bit shifts",
     "pomeranje-bitova.html"
    ],
    [
     "let else",
     "let-else.html"
    ],
    [
     "? operator",
     "operator-upitnik.html"
    ],
    [
     "rposition",
     "rposition.html"
    ],
    [
     "Slice patterns",
     "sabloni-isecaka.html"
    ],
    [
     "split",
     "split.html"
    ],
    [
     "take_while",
     "take-while.html"
    ],
    [
     "zip",
     "zip.html"
    ]
   ]
  ]
 ]
};
