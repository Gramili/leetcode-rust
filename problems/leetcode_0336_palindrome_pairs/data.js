// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "brute_force": "pub fn palindrome_pairs(words: Vec<String>) -> Vec<Vec<i32>> {\n    /// Da li se spoj čita isto sa obe strane. Spojen tekst se ne pravi:\n    /// slovo na mestu k je u prvoj reči, ili posle nje u drugoj.\n    fn joined_is_palindrome(first: &[u8], second: &[u8]) -> bool {\n        let total = first.len() + second.len();\n        let letter = |k: usize| {\n            if k < first.len() {\n                first[k]\n            } else {\n                second[k - first.len()]\n            }\n        };\n        // prva razlika prekida poređenje\n        (0..total / 2).all(|k| letter(k) == letter(total - 1 - k))\n    }\n\n    let mut pairs = Vec::new();\n    for (i, first) in words.iter().enumerate() {\n        for (j, second) in words.iter().enumerate() {\n            // redosled je važan, pa se proveravaju i (i, j) i (j, i)\n            let (a, b) = (first.as_bytes(), second.as_bytes());\n            if i != j && joined_is_palindrome(a, b) {\n                pairs.push(vec![i as i32, j as i32]);\n            }\n        }\n    }\n    pairs\n}\n",
  "rolling_hash": "use std::collections::HashMap;\n\npub fn palindrome_pairs(words: Vec<String>) -> Vec<Vec<i32>> {\n    const BASE: u64 = 911_382_323;\n    const MOD: u64 = (1 << 61) - 1; // prost broj\n\n    /// Ostatak do kraja, da bi isti tekst uvek dao isti broj.\n    fn reduce(x: u64) -> u64 {\n        if x >= MOD { x - MOD } else { x }\n    }\n\n    /// Ostatak proizvoda: 2⁶¹ daje ostatak 1, pa se gornji bitovi samo\n    /// dodaju donjim.\n    fn fold(product: u128) -> u64 {\n        (product as u64 & MOD) + (product >> 61) as u64\n    }\n\n    fn times(a: u64, b: u64) -> u64 {\n        reduce(fold(u128::from(a) * u128::from(b)))\n    }\n\n    /// Dopisuje slovo na kraj teksta. Baza ima 30 bita, pa zbir jedva\n    /// prelazi MOD, i puno svođenje može da sačeka.\n    fn push(hash: u64, letter: u8) -> u64 {\n        fold(u128::from(hash) * u128::from(BASE) + u128::from(letter))\n    }\n\n    /// Isto što i palindromic_ends, ali u O(n) za svaku reč.\n    fn manacher(word: &[u8]) -> Vec<(bool, bool)> {\n        // Sredine redom: 0 je ispred prvog slova, 1 na njemu, 2 iza\n        // njega. Sredina na slovu ima neparan palindrom, ona između\n        // slova paran, a radius je njegova dužina.\n        let last = 2 * word.len();\n        let mut ends = vec![(false, false); word.len() + 1];\n        let mut radius = vec![0; last + 1];\n        // palindrom koji do sada seže najdalje udesno\n        let (mut center, mut right) = (0, 0);\n        for i in 0..=last {\n            // ogledalo sa leve strane, ali samo do poznatog kraja\n            let mut r = if i < right {\n                radius[2 * center - i].min(right - i)\n            } else {\n                i % 2\n            };\n            // po jedno slovo sa obe strane, dok se slažu\n            while r < i && i + r < last {\n                if word[(i - r) / 2 - 1] != word[(i + r) / 2] {\n                    break;\n                }\n                r += 2;\n            }\n            radius[i] = r;\n            if i + r > right {\n                (center, right) = (i, i + r);\n            }\n            if r == i {\n                ends[r].0 = true;\n            }\n            if i + r == last {\n                ends[r].1 = true;\n            }\n        }\n        ends\n    }\n\n    /// Koliko parova slova se slaže, od krajeva ka sredini.\n    fn matching(part: &[u8]) -> usize {\n        let (left, right) = part.split_at(part.len() / 2);\n        let pairs = left.iter().zip(right.iter().rev());\n        pairs.take_while(|(a, b)| a == b).count()\n    }\n\n    /// Na mestu `len` piše da li je palindrom početak te dužine, i da li\n    /// je palindrom kraj te dužine.\n    fn palindromic_ends(word: &[u8]) -> Vec<(bool, bool)> {\n        let n = word.len();\n        let mut ends = vec![(false, false); n + 1];\n        // prazan deo je palindrom\n        ends[0] = (true, true);\n        let mut steps = 0;\n        for len in 1..=n {\n            // Spoljna slova odbace skoro svaki deo obične reči.\n            if word[0] == word[len - 1] {\n                let same = matching(&word[..len]);\n                ends[len].0 = same == len / 2;\n                steps += same;\n            }\n            if word[n - 1] == word[n - len] {\n                let same = matching(&word[n - len..]);\n                ends[len].1 = same == len / 2;\n                steps += same;\n            }\n            // Reč se previše ponavlja: Manacher ne čita ništa dvaput.\n            if steps > 4 * n {\n                return manacher(word);\n            }\n        }\n        ends\n    }\n\n    // Broj obrnute reči -> poslednja takva reč. Reči sa istim brojem su\n    // ulančane kroz next, pa ni sudar ne može da sakrije nijednu.\n    let mut first = HashMap::with_capacity(words.len());\n    let next: Vec<Option<usize>> = words\n        .iter()\n        .enumerate()\n        .map(|(j, word)| {\n            let hash = word.bytes().rev().fold(0, push);\n            first.insert(reduce(hash), j)\n        })\n        .collect();\n    // Reč j koja je, čitana unazad, jednaka datom delu.\n    let partner = |hash: u64, part: &[u8]| {\n        let mut at = first.get(&hash).copied();\n        while let Some(j) = at {\n            // jednaki brojevi su samo nagoveštaj, presuđuju slova\n            if words[j].bytes().rev().eq(part.iter().copied()) {\n                break;\n            }\n            at = next[j];\n        }\n        at\n    };\n\n    // powers[k] je BASE na k\n    let longest = words.iter().map(String::len).max().unwrap_or(0);\n    let mut powers = vec![1; longest + 1];\n    for k in 1..=longest {\n        powers[k] = times(powers[k - 1], BASE);\n    }\n\n    let mut pairs = Vec::new();\n    let mut hashes = vec![0];\n    for (i, word) in words.iter().enumerate() {\n        let word = word.as_bytes();\n        let ends = palindromic_ends(word);\n        // hashes[k] je broj početka dužine k\n        hashes.truncate(1);\n        let mut hash = 0;\n        for &letter in word {\n            hash = push(hash, letter);\n            hashes.push(reduce(hash));\n        }\n        for cut in 0..=word.len() {\n            let (head, tail) = word.split_at(cut);\n            // Kraj je palindrom: početku treba par sa desne strane.\n            if ends[tail.len()].1 {\n                // reč koja je i sama palindrom ne sme uz samu sebe\n                let found = partner(hashes[cut], head);\n                if let Some(j) = found.filter(|&j| j != i) {\n                    pairs.push(vec![i as i32, j as i32]);\n                }\n            }\n            // Početak je palindrom: kraju treba par sa leve strane.\n            if cut > 0 && ends[cut].0 {\n                // broj kraja: ceo tekst bez pomerenog početka\n                let shifted = times(hashes[cut], powers[tail.len()]);\n                let rest = reduce(hashes[word.len()] + MOD - shifted);\n                if let Some(j) = partner(rest, tail).filter(|&j| j != i) {\n                    pairs.push(vec![j as i32, i as i32]);\n                }\n            }\n        }\n    }\n    pairs\n}\n",
  "trie": "pub fn palindrome_pairs(words: Vec<String>) -> Vec<Vec<i32>> {\n    /// Nema čvora, odnosno nema reči.\n    const NONE: u32 = u32::MAX;\n\n    struct Node {\n        // po jedno mesto za svako slovo\n        children: [u32; 26],\n        // List: jedina reč koja je ovuda prošla. Ostala njena slova\n        // nisu čvorovi, nego se čitaju iz same reči.\n        waiting: u32,\n        // Unutrašnji čvor: reč koja se, čitana unazad, završava ovde...\n        word: u32,\n        // ...i reči kojima je sve što odavde preostaje palindrom.\n        rest: Vec<u32>,\n    }\n\n    fn new_node(waiting: u32) -> Node {\n        Node {\n            children: [NONE; 26],\n            waiting,\n            word: NONE,\n            rest: Vec::new(),\n        }\n    }\n\n    /// Isto što i palindromic_ends, ali u O(n) za svaku reč.\n    fn manacher(word: &[u8]) -> Vec<(bool, bool)> {\n        // Sredine redom: 0 je ispred prvog slova, 1 na njemu, 2 iza\n        // njega. Sredina na slovu ima neparan palindrom, ona između\n        // slova paran, a radius je njegova dužina.\n        let last = 2 * word.len();\n        let mut ends = vec![(false, false); word.len() + 1];\n        let mut radius = vec![0; last + 1];\n        // palindrom koji do sada seže najdalje udesno\n        let (mut center, mut right) = (0, 0);\n        for i in 0..=last {\n            // ogledalo sa leve strane, ali samo do poznatog kraja\n            let mut r = if i < right {\n                radius[2 * center - i].min(right - i)\n            } else {\n                i % 2\n            };\n            // po jedno slovo sa obe strane, dok se slažu\n            while r < i && i + r < last {\n                if word[(i - r) / 2 - 1] != word[(i + r) / 2] {\n                    break;\n                }\n                r += 2;\n            }\n            radius[i] = r;\n            if i + r > right {\n                (center, right) = (i, i + r);\n            }\n            if r == i {\n                ends[r].0 = true;\n            }\n            if i + r == last {\n                ends[r].1 = true;\n            }\n        }\n        ends\n    }\n\n    /// Koliko parova slova se slaže, od krajeva ka sredini.\n    fn matching(part: &[u8]) -> usize {\n        let (left, right) = part.split_at(part.len() / 2);\n        let pairs = left.iter().zip(right.iter().rev());\n        pairs.take_while(|(a, b)| a == b).count()\n    }\n\n    /// Na mestu `len` piše da li je palindrom početak te dužine, i da li\n    /// je palindrom kraj te dužine.\n    fn palindromic_ends(word: &[u8]) -> Vec<(bool, bool)> {\n        let n = word.len();\n        let mut ends = vec![(false, false); n + 1];\n        // prazan deo je palindrom\n        ends[0] = (true, true);\n        let mut steps = 0;\n        for len in 1..=n {\n            // Spoljna slova odbace skoro svaki deo obične reči.\n            if word[0] == word[len - 1] {\n                let same = matching(&word[..len]);\n                ends[len].0 = same == len / 2;\n                steps += same;\n            }\n            if word[n - 1] == word[n - len] {\n                let same = matching(&word[n - len..]);\n                ends[len].1 = same == len / 2;\n                steps += same;\n            }\n            // Reč se previše ponavlja: Manacher ne čita ništa dvaput.\n            if steps > 4 * n {\n                return manacher(word);\n            }\n        }\n        ends\n    }\n\n    let ends: Vec<_> = words\n        .iter()\n        .map(|word| palindromic_ends(word.as_bytes()))\n        .collect();\n\n    // Reč j stoji u unutrašnjem čvoru, a nepročitan joj je početak\n    // dužine left. Vraća čvor u koji ide dalje, ako takav postoji.\n    let advance = |nodes: &mut Vec<Node>, at: u32, j: usize, left: usize| {\n        if ends[j][left].0 {\n            nodes[at as usize].rest.push(j as u32);\n        }\n        if left == 0 {\n            nodes[at as usize].word = j as u32;\n            return NONE;\n        }\n        let letter = words[j].as_bytes()[left - 1];\n        let slot = usize::from(letter - b'a');\n        let next = nodes[at as usize].children[slot];\n        if next == NONE {\n            nodes[at as usize].children[slot] = nodes.len() as u32;\n            nodes.push(new_node(j as u32));\n        }\n        next\n    };\n\n    // Ubacivanje: svaka reč od poslednjeg slova ka prvom.\n    let mut nodes = vec![new_node(NONE)];\n    for (j, word) in words.iter().enumerate() {\n        let mut at = 0;\n        for left in (0..=word.len()).rev() {\n            // List postaje unutrašnji čvor, a reč koja je u njemu\n            // čekala prva kreće dalje.\n            let waiting = &mut nodes[at as usize].waiting;\n            let other = std::mem::replace(waiting, NONE);\n            if other != NONE {\n                let depth = word.len() - left;\n                let other = other as usize;\n                advance(&mut nodes, at, other, words[other].len() - depth);\n            }\n            at = advance(&mut nodes, at, j, left);\n            if at == NONE {\n                break;\n            }\n        }\n    }\n\n    // Pitanje: svaka reč od prvog slova, kao levi deo spoja.\n    let mut pairs = Vec::new();\n    for (i, word) in words.iter().enumerate() {\n        let word = word.as_bytes();\n        let mut at = 0;\n        for depth in 0..=word.len() {\n            let node = &nodes[at as usize];\n            let left = word.len() - depth;\n            if node.waiting != NONE {\n                // List: slova se porede pravo sa rečju koja u njemu čeka.\n                let j = node.waiting as usize;\n                let unread = &words[j].as_bytes()[..words[j].len() - depth];\n                let common = left.min(unread.len());\n                let mut facing = unread.iter().rev().zip(&word[depth..]);\n                // jedna reč je potrošena, a ostatak druge je sredina\n                if facing.all(|(a, b)| a == b)\n                    && ends[i][left - common].1\n                    && ends[j][unread.len() - common].0\n                    && i != j\n                {\n                    pairs.push(vec![i as i32, j as i32]);\n                }\n                break;\n            }\n            if left == 0 {\n                // Ova reč je potrošena: sredina je ostatak one druge.\n                let others = node.rest.iter().filter(|&&j| j as usize != i);\n                pairs.extend(others.map(|&j| vec![i as i32, j as i32]));\n                break;\n            }\n            // Druga reč je potrošena: sredina je ostatak ove.\n            if node.word != NONE && ends[i][left].1 {\n                pairs.push(vec![i as i32, node.word as i32]);\n            }\n            at = node.children[usize::from(word[depth] - b'a')];\n            if at == NONE {\n                break;\n            }\n        }\n    }\n    pairs\n}\n",
  "word_map": "use std::collections::HashMap;\n\npub fn palindrome_pairs(words: Vec<String>) -> Vec<Vec<i32>> {\n    fn is_palindrome(part: &[u8]) -> bool {\n        (0..part.len() / 2).all(|k| part[k] == part[part.len() - 1 - k])\n    }\n\n    // Obrnuta reč -> njen broj. Pitanje „postoji li ovaj deo unazad“\n    // tako postaje obično traženje, bez okretanja dela.\n    let by_reversed: HashMap<Vec<u8>, usize> = words\n        .iter()\n        .enumerate()\n        .map(|(i, word)| (word.bytes().rev().collect(), i))\n        .collect();\n\n    let mut pairs = Vec::new();\n    for (i, word) in words.iter().enumerate() {\n        let word = word.as_bytes();\n        for cut in 0..=word.len() {\n            let (head, tail) = word.split_at(cut);\n            // Kraj je palindrom: početku treba par sa desne strane.\n            if is_palindrome(tail) {\n                // reč koja je i sama palindrom ne sme uz samu sebe\n                let found = by_reversed.get(head);\n                if let Some(&j) = found.filter(|&&j| j != i) {\n                    pairs.push(vec![i as i32, j as i32]);\n                }\n            }\n            // Početak je palindrom: kraju treba par sa leve strane.\n            // Prazan početak se preskače: taj par već nađe druga reč.\n            if cut > 0 && is_palindrome(head) {\n                // sada je ova reč desni deo spoja\n                let found = by_reversed.get(tail);\n                if let Some(&j) = found.filter(|&&j| j != i) {\n                    pairs.push(vec![j as i32, i as i32]);\n                }\n            }\n        }\n    }\n    pairs\n}\n"
 },
 "bench": {
  "short": [
   {
    "n": 10,
    "brute_force": 680.9,
    "word_map": 2293,
    "rolling_hash": 2782.5,
    "trie": 1760.9
   },
   {
    "n": 100,
    "brute_force": 45917.8,
    "word_map": 27633.8,
    "rolling_hash": 28030.2,
    "trie": 19731.9
   },
   {
    "n": 1000,
    "brute_force": 4404219,
    "word_map": 280406.7,
    "rolling_hash": 282490.2,
    "trie": 238366.1
   },
   {
    "n": 3000,
    "brute_force": 42781618,
    "word_map": 924467,
    "rolling_hash": 916715,
    "trie": 743483.9
   },
   {
    "n": 5000,
    "brute_force": 120634896,
    "word_map": 1575017.8,
    "rolling_hash": 1538685.2,
    "trie": 1331214
   }
  ],
  "long": [
   {
    "n": 10,
    "brute_force": 817,
    "word_map": 24295.8,
    "rolling_hash": 44369.9,
    "trie": 12194.6
   },
   {
    "n": 100,
    "brute_force": 46118,
    "word_map": 244654.2,
    "rolling_hash": 420549.5,
    "trie": 121254.8
   },
   {
    "n": 1000,
    "brute_force": 4436449.5,
    "word_map": 2473290,
    "rolling_hash": 4170507,
    "trie": 1209743.2
   },
   {
    "n": 3000,
    "brute_force": 45795959,
    "word_map": 7508686,
    "rolling_hash": 12581498,
    "trie": 4578499
   },
   {
    "n": 5000,
    "brute_force": 146285779,
    "word_map": 12449924,
    "rolling_hash": 20942625,
    "trie": 7879245
   }
  ],
  "almost": [
   {
    "n": 10,
    "brute_force": 21153.3,
    "word_map": 695558.4,
    "rolling_hash": 158023.5,
    "trie": 78548.7
   },
   {
    "n": 100,
    "brute_force": 2270194.5,
    "word_map": 7042075,
    "rolling_hash": 1659682.4,
    "trie": 773017.7
   },
   {
    "n": 1000,
    "brute_force": 234785452,
    "word_map": 72475554,
    "rolling_hash": 16292262,
    "trie": 7671827.5
   },
   {
    "n": 3000,
    "brute_force": 2103346839,
    "word_map": 221846978,
    "rolling_hash": 53569331,
    "trie": 27133959
   },
   {
    "n": 5000,
    "brute_force": 6148163033,
    "word_map": 377387320,
    "rolling_hash": 86992259,
    "trie": 45440415
   }
  ],
  "twins": [
   {
    "n": 10,
    "brute_force": 895.6,
    "word_map": 27512.3,
    "rolling_hash": 47438.1,
    "trie": 55766.2
   },
   {
    "n": 100,
    "brute_force": 50772.1,
    "word_map": 255739.2,
    "rolling_hash": 424338.2,
    "trie": 512606.3
   },
   {
    "n": 1000,
    "brute_force": 4315141,
    "word_map": 2614449.5,
    "rolling_hash": 4253404.5,
    "trie": 13885300.5
   },
   {
    "n": 3000,
    "brute_force": 49239594,
    "word_map": 7646127,
    "rolling_hash": 13146486,
    "trie": 38025661
   },
   {
    "n": 5000,
    "brute_force": 163989255,
    "word_map": 13034047,
    "rolling_hash": 23049702,
    "trie": 60609615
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
     "Palindrome",
     "palindrom.html"
    ],
    [
     "Strings",
     "tekst.html"
    ],
    [
     "Trie",
     "trie.html"
    ]
   ]
  ],
  [
   "Tehnike",
   [
    [
     "Brute force",
     "gruba-sila.html"
    ],
    [
     "Complement lookup",
     "trazenje-dopune.html"
    ],
    [
     "Manacher's algorithm",
     "manacherov-algoritam.html"
    ],
    [
     "Rolling hash",
     "kotrljajuci-hes.html"
    ],
    [
     "Trie",
     "trie.html"
    ]
   ]
  ],
  [
   "Strukture podataka",
   [
    [
     "HashMap",
     "hashmap.html"
    ],
    [
     "Trie",
     "trie.html"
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
     "enumerate",
     "enumerate.html"
    ],
    [
     "mem::replace",
     "mem-replace.html"
    ],
    [
     "rev",
     "rev.html"
    ],
    [
     "split_at",
     "split-at.html"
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
