// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "divide_spaces": "pub fn full_justify(words: Vec<String>, max_width: i32) -> Vec<String> {\n    let width = max_width as usize;\n    // Praznina bilo koje dužine je isečak ovog teksta. Dodaje se odjednom,\n    // a ne razmak po razmak.\n    let blank = \" \".repeat(width);\n    let mut lines = Vec::new();\n    let mut rest = &words[..];\n\n    while !rest.is_empty() {\n        // letters je zbir dužina bez razmaka. Za k-tu reč treba još bar\n        // k razmaka, po jedan ispred svake osim prve.\n        let (mut letters, mut count) = (0, 0);\n        while count < rest.len() && letters + rest[count].len() + count <= width {\n            letters += rest[count].len();\n            count += 1;\n        }\n\n        // Reči ovog reda i sve posle njih. Zadatak garantuje da svaka\n        // reč staje u red, pa je count bar 1 i petlja napreduje.\n        let (line, later) = rest.split_at(count);\n        rest = later;\n\n        // Poslednji red i red sa jednom reči idu uz levu ivicu: razmaci\n        // su po jedan, a proširenih nema.\n        let gaps = count - 1;\n        let (space, wider) = if rest.is_empty() || gaps == 0 {\n            (1, 0)\n        } else {\n            let spaces = width - letters;\n            (spaces / gaps, spaces % gaps)\n        };\n\n        // Krajnja dužina je poznata, pa se memorija zauzima jednom.\n        let mut text = String::with_capacity(width);\n        for (i, word) in line.iter().enumerate() {\n            if i > 0 {\n                // Praznina pre i-te reči; prvih wider ih je šire za jedan.\n                let size = space + usize::from(i <= wider);\n                text.push_str(&blank[..size]);\n            }\n            text.push_str(word);\n        }\n        // Dopuna do širine. Kod poravnatih redova ovde nema šta da se doda.\n        text.push_str(&blank[text.len()..]);\n        lines.push(text);\n    }\n    lines\n}\n",
  "space_by_space": "pub fn full_justify(words: Vec<String>, max_width: i32) -> Vec<String> {\n    let width = max_width as usize;\n    let mut lines = Vec::new();\n    let mut start = 0;\n\n    while start < words.len() {\n        // Dodaj reči dok staju. Svaka nova traži i jedan razmak ispred.\n        let mut length = words[start].len();\n        let mut end = start + 1;\n        while end < words.len() && length + 1 + words[end].len() <= width {\n            length += 1 + words[end].len();\n            end += 1;\n        }\n\n        // Kopija reči ovog reda; razmaci se lepe na kraj svake.\n        let mut line = words[start..end].to_vec();\n        let gaps = line.len() - 1;\n\n        if end == words.len() || gaps == 0 {\n            // Poslednji red, ili jedna reč: uz levu ivicu, ostatak prazno.\n            let mut text = line.join(\" \");\n            text.push_str(&\" \".repeat(width - text.len()));\n            lines.push(text);\n        } else {\n            // Koliko razmaka ukupno treba: sve što nije slovo.\n            let letters = length - gaps;\n            for k in 0..width - letters {\n                // Ostatak pri deljenju vraća na prvu prazninu, pa leve\n                // praznine dobiju višak pre desnih.\n                line[k % gaps].push(' ');\n            }\n            lines.push(line.concat());\n        }\n        start = end;\n    }\n    lines\n}\n",
  "word_positions": "pub fn full_justify(words: Vec<String>, max_width: i32) -> Vec<String> {\n    let (n, width) = (words.len(), max_width as usize);\n\n    // place[i] je mesto i-te reči kad bi sve stajale u jednom beskrajnom\n    // redu, sa po jednim razmakom. Poslednji broj je mesto iza svih.\n    let mut place = Vec::with_capacity(n + 1);\n    place.push(0);\n    for word in &words {\n        place.push(place[place.len() - 1] + word.len() + 1);\n    }\n\n    let mut lines = Vec::new();\n    let mut start = 0;\n    while start < n {\n        // Red koji počinje rečju start sme da dopre do limit. Jedinica je\n        // razmak iza poslednje reči, koji ne mora da stane.\n        let limit = place[start] + width + 1;\n\n        // Mesta su uređena, pa se prva reč koja ne staje traži\n        // binarnom pretragom.\n        let end = start + place[start + 1..].partition_point(|&at| at <= limit);\n\n        let gaps = end - start - 1;\n        let (space, wider) = if end == n || gaps == 0 {\n            // Poslednji red, ili jedna reč: po jedan razmak.\n            (1, 0)\n        } else {\n            let letters = place[end] - place[start] - (end - start);\n            ((width - letters) / gaps, (width - letters) % gaps)\n        };\n\n        // Red je od početka pun razmaka, pa se upisuju samo slova.\n        let mut line = vec![b' '; width];\n        for (k, word) in words[start..end].iter().enumerate() {\n            // Levo od k-te reči su slova prethodnih i k praznina, od\n            // kojih je najviše wider šire za jedan razmak.\n            let letters = place[start + k] - place[start] - k;\n            let at = letters + k * space + k.min(wider);\n            line[at..at + word.len()].copy_from_slice(word.as_bytes());\n        }\n        // Upisane su cele reči i razmaci, pa je tekst uvek ispravan.\n        lines.push(String::from_utf8(line).expect(\"ispravan tekst\"));\n        start = end;\n    }\n    lines\n}\n"
 },
 "bench": {
  "text": [
   {
    "n": 3,
    "space_by_space": 386.9,
    "word_positions": 202.9,
    "divide_spaces": 219.5
   },
   {
    "n": 10,
    "space_by_space": 1071.2,
    "word_positions": 476.4,
    "divide_spaces": 495.9
   },
   {
    "n": 30,
    "space_by_space": 3279.1,
    "word_positions": 1217.8,
    "divide_spaces": 1263.1
   },
   {
    "n": 100,
    "space_by_space": 10680,
    "word_positions": 3813.6,
    "divide_spaces": 3842
   },
   {
    "n": 300,
    "space_by_space": 32959,
    "word_positions": 13392.1,
    "divide_spaces": 12475.5
   },
   {
    "n": 1000,
    "space_by_space": 111377.9,
    "word_positions": 44147,
    "divide_spaces": 43515.5
   }
  ],
  "letters": [
   {
    "n": 3,
    "space_by_space": 398.5,
    "word_positions": 239.4,
    "divide_spaces": 252.9
   },
   {
    "n": 10,
    "space_by_space": 777.1,
    "word_positions": 373.4,
    "divide_spaces": 406.4
   },
   {
    "n": 30,
    "space_by_space": 1782.2,
    "word_positions": 800.4,
    "divide_spaces": 880.2
   },
   {
    "n": 100,
    "space_by_space": 9939.4,
    "word_positions": 2330.3,
    "divide_spaces": 2511.5
   },
   {
    "n": 300,
    "space_by_space": 32828.3,
    "word_positions": 9099.7,
    "divide_spaces": 7206.4
   },
   {
    "n": 1000,
    "space_by_space": 112355.6,
    "word_positions": 30456.2,
    "divide_spaces": 23870.4
   }
  ],
  "narrow": [
   {
    "n": 3,
    "space_by_space": 613.5,
    "word_positions": 238.8,
    "divide_spaces": 247.7
   },
   {
    "n": 10,
    "space_by_space": 1887.6,
    "word_positions": 745.6,
    "divide_spaces": 692.4
   },
   {
    "n": 30,
    "space_by_space": 5755.3,
    "word_positions": 2188.2,
    "divide_spaces": 1853.3
   },
   {
    "n": 100,
    "space_by_space": 18936,
    "word_positions": 8186,
    "divide_spaces": 6695.9
   },
   {
    "n": 300,
    "space_by_space": 56448.2,
    "word_positions": 27152.5,
    "divide_spaces": 19741.3
   },
   {
    "n": 1000,
    "space_by_space": 184828.8,
    "word_positions": 87754.2,
    "divide_spaces": 63557.8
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
     "Text wrapping",
     "prelamanje-teksta.html"
    ]
   ]
  ],
  [
   "Tehnike",
   [
    [
     "Binary search",
     "binarna-pretraga.html"
    ],
    [
     "Greedy",
     "pohlepni-izbor.html"
    ],
    [
     "Prefix sums",
     "prefiksni-zbirovi.html"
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
     "copy_from_slice",
     "copy-from-slice.html"
    ],
    [
     "enumerate",
     "enumerate.html"
    ],
    [
     "join and concat",
     "join-i-concat.html"
    ],
    [
     "partition_point",
     "partition-point.html"
    ],
    [
     "push and pop",
     "push-i-pop.html"
    ],
    [
     "repeat",
     "repeat.html"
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
