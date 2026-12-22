// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "bidirectional": "use std::collections::HashMap;\nuse std::mem;\n\npub fn find_ladders(\n    begin_word: String,\n    end_word: String,\n    word_list: Vec<String>,\n) -> Vec<Vec<String>> {\n    // Indeksi reči koje se od `word` razlikuju u tačno jednom slovu.\n    fn neighbors(word: &[u8], index: &HashMap<&[u8], usize>, out: &mut Vec<usize>) {\n        out.clear();\n        let mut buf = word.to_vec();\n        for i in 0..buf.len() {\n            let old = buf[i];\n            for c in b'a'..=b'z' {\n                if c == old {\n                    continue;\n                }\n                buf[i] = c;\n                if let Some(&j) = index.get(&buf[..]) {\n                    out.push(j);\n                }\n            }\n            buf[i] = old;\n        }\n    }\n\n    // Svi putevi od u do cilja kroz zapamćene grane.\n    fn walk(\n        u: usize,\n        goal: usize,\n        next: &[Vec<usize>],\n        words: &[&str],\n        path: &mut Vec<usize>,\n        out: &mut Vec<Vec<String>>,\n    ) {\n        path.push(u);\n        if u == goal {\n            out.push(path.iter().map(|&i| words[i].to_string()).collect());\n        } else {\n            for &v in &next[u] {\n                walk(v, goal, next, words, path, out);\n            }\n        }\n        path.pop();\n    }\n\n    let mut words: Vec<&str> = word_list.iter().map(|w| w.as_str()).collect();\n    let mut index: HashMap<&[u8], usize> = HashMap::new();\n    for (i, w) in words.iter().enumerate() {\n        index.insert(w.as_bytes(), i);\n    }\n    let Some(&goal) = index.get(end_word.as_bytes()) else {\n        return Vec::new();\n    };\n    let start = *index.entry(begin_word.as_bytes()).or_insert_with(|| {\n        words.push(&begin_word);\n        words.len() - 1\n    });\n    let n = words.len();\n\n    // Strana reči: 0 još niko, 1 talas sa početka, 2 talas sa cilja.\n    let mut side = vec![0u8; n];\n    side[start] = 1;\n    side[goal] = 2;\n    // U kom krugu je reč dobila stranu; više roditelja iz istog kruga.\n    let mut round_of = vec![0usize; n];\n    // toward[u]: reči korak bliže cilju na nekom najkraćem putu.\n    let mut toward: Vec<Vec<usize>> = vec![Vec::new(); n];\n    let (mut front, mut back) = (vec![start], vec![goal]);\n    let mut forward = true; // da li je front talas sa početka\n    let mut met = false;\n    let mut near = Vec::new();\n    let mut round = 0;\n    while !front.is_empty() && !back.is_empty() && !met {\n        // Širi se manji talas.\n        if front.len() > back.len() {\n            mem::swap(&mut front, &mut back);\n            forward = !forward;\n        }\n        round += 1;\n        let (mine, theirs) = if forward { (1, 2) } else { (2, 1) };\n        let mut next = Vec::new();\n        // Grane ka novim rečima čekaju kraj kruga: posle susreta\n        // ne trebaju, jer ne vode do drugog talasa.\n        let mut pending = Vec::new();\n        let mut meeting = Vec::new();\n        for &u in &front {\n            neighbors(words[u].as_bytes(), &index, &mut near);\n            for &v in &near {\n                if side[v] == theirs {\n                    met = true;\n                    meeting.push((u, v));\n                } else if side[v] == 0 {\n                    side[v] = mine; // prvi dolazak u ovom krugu\n                    round_of[v] = round;\n                    next.push(v);\n                    pending.push((u, v));\n                } else if side[v] == mine && round_of[v] == round {\n                    pending.push((u, v)); // još jedan roditelj iz kruga\n                }\n            }\n        }\n        let keep = if met { meeting } else { pending };\n        // Grana uvek pokazuje od početka ka cilju.\n        for (u, v) in keep {\n            if forward {\n                toward[u].push(v);\n            } else {\n                toward[v].push(u);\n            }\n        }\n        front = next;\n    }\n    let mut out = Vec::new();\n    if met {\n        walk(start, goal, &toward, &words, &mut Vec::new(), &mut out);\n    }\n    out\n}\n",
  "iterative_deepening": "use std::collections::HashMap;\n\npub fn find_ladders(\n    begin_word: String,\n    end_word: String,\n    word_list: Vec<String>,\n) -> Vec<Vec<String>> {\n    // Indeksi reči koje se od `word` razlikuju u tačno jednom slovu.\n    fn neighbors(word: &[u8], index: &HashMap<&[u8], usize>, out: &mut Vec<usize>) {\n        out.clear();\n        let mut buf = word.to_vec();\n        for i in 0..buf.len() {\n            let old = buf[i];\n            for c in b'a'..=b'z' {\n                if c == old {\n                    continue;\n                }\n                buf[i] = c;\n                if let Some(&j) = index.get(&buf[..]) {\n                    out.push(j);\n                }\n            }\n            buf[i] = old;\n        }\n    }\n\n    struct Search<'a> {\n        words: Vec<&'a str>,\n        index: HashMap<&'a [u8], usize>,\n        goal: usize,\n        on_path: Vec<bool>,\n        path: Vec<usize>,\n        found: Vec<Vec<usize>>,\n        // Da li je granica bar jednom presekla put koji je mogao dalje.\n        cut: bool,\n    }\n\n    // Svi putevi od `u` do cilja sa tačno `left` preostalih koraka.\n    fn dfs(s: &mut Search, u: usize, left: usize) {\n        if u == s.goal {\n            // Kraći put bi bio nađen sa manjom granicom, pa je left 0.\n            s.found.push(s.path.clone());\n            return;\n        }\n        if left == 0 {\n            s.cut = true; // možda bi uspelo sa većom granicom\n            return;\n        }\n        let mut near = Vec::new();\n        neighbors(s.words[u].as_bytes(), &s.index, &mut near);\n        for v in near {\n            if s.on_path[v] {\n                continue; // reč je već na ovom putu\n            }\n            s.on_path[v] = true;\n            s.path.push(v);\n            dfs(s, v, left - 1);\n            s.path.pop();\n            s.on_path[v] = false;\n        }\n    }\n\n    let mut words: Vec<&str> = word_list.iter().map(|w| w.as_str()).collect();\n    let mut index: HashMap<&[u8], usize> = HashMap::new();\n    for (i, w) in words.iter().enumerate() {\n        index.insert(w.as_bytes(), i);\n    }\n    let Some(&goal) = index.get(end_word.as_bytes()) else {\n        return Vec::new();\n    };\n    let start = *index.entry(begin_word.as_bytes()).or_insert_with(|| {\n        words.push(&begin_word);\n        words.len() - 1\n    });\n    let n = words.len();\n    let mut s = Search {\n        words,\n        index,\n        goal,\n        on_path: vec![false; n],\n        path: vec![start],\n        found: Vec::new(),\n        cut: false,\n    };\n    s.on_path[start] = true;\n    for limit in 1..n {\n        s.cut = false;\n        dfs(&mut s, start, limit);\n        // Stani kod prve granice sa rešenjem, ili kad granica nije\n        // presekla nijedan put: tada su svi putevi već isprobani.\n        if !s.found.is_empty() || !s.cut {\n            break;\n        }\n    }\n    let words = &s.words;\n    s.found\n        .iter()\n        .map(|p| p.iter().map(|&i| words[i].to_string()).collect())\n        .collect()\n}\n",
  "parent_lists": "use std::collections::HashMap;\n\npub fn find_ladders(\n    begin_word: String,\n    end_word: String,\n    word_list: Vec<String>,\n) -> Vec<Vec<String>> {\n    // Indeksi reči koje se od `word` razlikuju u tačno jednom slovu.\n    fn neighbors(word: &[u8], index: &HashMap<&[u8], usize>, out: &mut Vec<usize>) {\n        out.clear();\n        let mut buf = word.to_vec();\n        for i in 0..buf.len() {\n            let old = buf[i];\n            for c in b'a'..=b'z' {\n                if c == old {\n                    continue;\n                }\n                buf[i] = c;\n                if let Some(&j) = index.get(&buf[..]) {\n                    out.push(j);\n                }\n            }\n            buf[i] = old;\n        }\n    }\n\n    // Od reči v nazad ka početku, kroz sve roditelje; put je obrnut.\n    fn collect(\n        v: usize,\n        start: usize,\n        parents: &[Vec<usize>],\n        words: &[&str],\n        path: &mut Vec<usize>,\n        out: &mut Vec<Vec<String>>,\n    ) {\n        path.push(v);\n        if v == start {\n            out.push(path.iter().rev().map(|&i| words[i].to_string()).collect());\n        } else {\n            for &p in &parents[v] {\n                collect(p, start, parents, words, path, out);\n            }\n        }\n        path.pop();\n    }\n\n    let mut words: Vec<&str> = word_list.iter().map(|w| w.as_str()).collect();\n    let mut index: HashMap<&[u8], usize> = HashMap::new();\n    for (i, w) in words.iter().enumerate() {\n        index.insert(w.as_bytes(), i);\n    }\n    let Some(&goal) = index.get(end_word.as_bytes()) else {\n        return Vec::new();\n    };\n    let start = *index.entry(begin_word.as_bytes()).or_insert_with(|| {\n        words.push(&begin_word);\n        words.len() - 1\n    });\n\n    const FAR: usize = usize::MAX; // reč do koje se još nije stiglo\n    let mut depth = vec![FAR; words.len()];\n    depth[start] = 0;\n    // parents[v]: sve reči iz prethodnog sloja iz kojih se stiže u v.\n    let mut parents: Vec<Vec<usize>> = vec![Vec::new(); words.len()];\n    let mut layer = vec![start];\n    let mut near = Vec::new();\n    let mut d = 0;\n    while !layer.is_empty() && depth[goal] == FAR {\n        d += 1;\n        let mut next = Vec::new();\n        for &u in &layer {\n            neighbors(words[u].as_bytes(), &index, &mut near);\n            for &v in &near {\n                if depth[v] == FAR {\n                    depth[v] = d; // prvi dolazak: v je u sledećem sloju\n                    next.push(v);\n                }\n                // Isti sloj, pa je i ovo najkraći dolazak u v.\n                if depth[v] == d {\n                    parents[v].push(u);\n                }\n            }\n        }\n        layer = next;\n    }\n    let mut out = Vec::new();\n    if depth[goal] != FAR {\n        collect(goal, start, &parents, &words, &mut Vec::new(), &mut out);\n    }\n    out\n}\n",
  "path_queue": "use std::collections::HashMap;\n\npub fn find_ladders(\n    begin_word: String,\n    end_word: String,\n    word_list: Vec<String>,\n) -> Vec<Vec<String>> {\n    // Indeksi reči koje se od `word` razlikuju u tačno jednom slovu.\n    fn neighbors(word: &[u8], index: &HashMap<&[u8], usize>, out: &mut Vec<usize>) {\n        out.clear();\n        let mut buf = word.to_vec();\n        for i in 0..buf.len() {\n            let old = buf[i];\n            for c in b'a'..=b'z' {\n                if c == old {\n                    continue;\n                }\n                buf[i] = c;\n                if let Some(&j) = index.get(&buf[..]) {\n                    out.push(j);\n                }\n            }\n            buf[i] = old;\n        }\n    }\n\n    // Reči dobijaju redne brojeve; početna se dodaje ako je nema.\n    let mut words: Vec<&str> = word_list.iter().map(|w| w.as_str()).collect();\n    let mut index: HashMap<&[u8], usize> = HashMap::new();\n    for (i, w) in words.iter().enumerate() {\n        index.insert(w.as_bytes(), i);\n    }\n    let Some(&goal) = index.get(end_word.as_bytes()) else {\n        return Vec::new(); // cilj nije u rečniku\n    };\n    let start = *index.entry(begin_word.as_bytes()).or_insert_with(|| {\n        words.push(&begin_word);\n        words.len() - 1\n    });\n\n    // Reč je „iskorišćena“ kad se do nje stiglo u nekom ranijem sloju.\n    let mut used = vec![false; words.len()];\n    used[start] = true;\n    // Jedan sloj: svi najkraći putevi iste dužine, svaki ceo.\n    let mut level: Vec<Vec<usize>> = vec![vec![start]];\n    let mut done: Vec<Vec<usize>> = Vec::new();\n    let mut near = Vec::new();\n    while !level.is_empty() && done.is_empty() {\n        let mut next = Vec::new();\n        let mut reached = Vec::new();\n        for path in &level {\n            let last = path[path.len() - 1];\n            neighbors(words[last].as_bytes(), &index, &mut near);\n            for &v in &near {\n                if used[v] {\n                    continue; // do v već vodi kraći put\n                }\n                // Svaki nastavak je nova kopija celog puta.\n                let mut longer = path.clone();\n                longer.push(v);\n                if v == goal {\n                    done.push(longer);\n                } else {\n                    reached.push(v);\n                    next.push(longer);\n                }\n            }\n        }\n        // Tek posle celog sloja: više puteva sme da stigne do iste reči.\n        for v in reached {\n            used[v] = true;\n        }\n        level = next;\n    }\n    done.into_iter()\n        .map(|p| p.into_iter().map(|i| words[i].to_string()).collect())\n        .collect()\n}\n"
 },
 "bench": {
  "dense": [
   {
    "n": 10,
    "iterative_deepening": 24984.5,
    "path_queue": 12670,
    "parent_lists": 12500.8,
    "bidirectional": 11668.3
   },
   {
    "n": 30,
    "iterative_deepening": 27069.1,
    "path_queue": 16071,
    "parent_lists": 15235.7,
    "bidirectional": 13877.1
   },
   {
    "n": 100,
    "iterative_deepening": 146164.9,
    "path_queue": 76760.1,
    "parent_lists": 64841,
    "bidirectional": 31315.1
   },
   {
    "n": 300,
    "iterative_deepening": 1454565.9,
    "path_queue": 734890.9,
    "parent_lists": 387962.5,
    "bidirectional": 87745.5
   },
   {
    "n": 500,
    "iterative_deepening": 4995494.8,
    "path_queue": 2374575.1,
    "parent_lists": 696397.2,
    "bidirectional": 139926
   }
  ],
  "sparse": [
   {
    "n": 10,
    "iterative_deepening": 55988.4,
    "path_queue": 20398,
    "parent_lists": 20018.4,
    "bidirectional": 20514.4
   },
   {
    "n": 30,
    "iterative_deepening": 56476.5,
    "path_queue": 22708.5,
    "parent_lists": 22500.4,
    "bidirectional": 22651.3
   },
   {
    "n": 100,
    "iterative_deepening": 65685.1,
    "path_queue": 30971.8,
    "parent_lists": 30915.4,
    "bidirectional": 31118.5
   },
   {
    "n": 300,
    "iterative_deepening": 84732.6,
    "path_queue": 52031.7,
    "parent_lists": 52683.6,
    "bidirectional": 52690.9
   },
   {
    "n": 500,
    "iterative_deepening": 112524.1,
    "path_queue": 78974.6,
    "parent_lists": 80051.1,
    "bidirectional": 79797.4
   }
  ],
  "none": [
   {
    "n": 10,
    "iterative_deepening": 4747.4,
    "path_queue": 4494.1,
    "parent_lists": 4434,
    "bidirectional": 4469.5
   },
   {
    "n": 30,
    "iterative_deepening": 30554.9,
    "path_queue": 11361.9,
    "parent_lists": 11188.1,
    "bidirectional": 9535.4
   },
   {
    "n": 100,
    "iterative_deepening": null,
    "path_queue": 530849.3,
    "parent_lists": 297535.5,
    "bidirectional": 17336.5
   },
   {
    "n": 300,
    "iterative_deepening": null,
    "path_queue": 3701337.8,
    "parent_lists": 931545.6,
    "bidirectional": 39727.4
   },
   {
    "n": 500,
    "iterative_deepening": null,
    "path_queue": 11383923.4,
    "parent_lists": 1532225.6,
    "bidirectional": 65977
   }
  ]
 },
 "concepts": [
  [
   "Teme",
   [
    [
     "Graph",
     "graf.html"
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
     "Bidirectional BFS",
     "dvosmerna-pretraga-u-sirinu.html"
    ],
    [
     "Breadth-first search",
     "pretraga-u-sirinu.html"
    ],
    [
     "Depth-first search",
     "pretraga-u-dubinu.html"
    ],
    [
     "Iterative deepening",
     "iterativno-produbljivanje.html"
    ]
   ]
  ],
  [
   "Strukture podataka",
   [
    [
     "Graph",
     "graf.html"
    ],
    [
     "HashMap",
     "hashmap.html"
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
     "clone",
     "clone.html"
    ],
    [
     "const",
     "const.html"
    ],
    [
     "entry",
     "entry.html"
    ],
    [
     "let else",
     "let-else.html"
    ],
    [
     "mem::swap",
     "mem-swap.html"
    ]
   ]
  ]
 ]
};
