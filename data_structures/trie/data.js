// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "letters": "/// Jedan čvor za svaki početak. Grana 0 znači da deteta nema.\n#[derive(Default)]\nstruct Node {\n    children: [u32; 26],\n    /// Koliko reči prolazi kroz ovaj čvor ili se u njemu završava.\n    count: u32,\n    ends: bool,\n}\n\n/// Nađene reči i koliko ih najviše treba.\nstruct Found {\n    words: Vec<String>,\n    limit: usize,\n}\n\n/// Samo mala slova od a do z.\npub struct Words {\n    nodes: Vec<Node>,\n}\n\nimpl Words {\n    pub fn new() -> Words {\n        // Koren je prazan početak, i niko ne pokazuje na njega.\n        Words {\n            nodes: vec![Node::default()],\n        }\n    }\n\n    pub fn len(&self) -> usize {\n        self.nodes[0].count as usize\n    }\n\n    pub fn is_empty(&self) -> bool {\n        self.len() == 0\n    }\n\n    pub fn nodes(&self) -> usize {\n        self.nodes.len()\n    }\n\n    /// Čvor do koga vode slova početka.\n    fn reach(&self, prefix: &str) -> Option<&Node> {\n        let mut node = &self.nodes[0];\n        for letter in prefix.bytes() {\n            let slot = letter.wrapping_sub(b'a') as usize;\n            match *node.children.get(slot)? {\n                0 => return None,\n                next => node = &self.nodes[next as usize],\n            }\n        }\n        Some(node)\n    }\n\n    /// Vraća `false` ako je reč već tu.\n    pub fn insert(&mut self, word: &str) -> bool {\n        assert!(word.bytes().all(|b| b.is_ascii_lowercase()));\n        if self.contains(word) {\n            return false;\n        }\n        let mut at = 0;\n        self.nodes[0].count += 1;\n        for letter in word.bytes() {\n            let slot = (letter - b'a') as usize;\n            if self.nodes[at].children[slot] == 0 {\n                // Novo slovo na ovom mestu: nov čvor na kraju niza.\n                self.nodes[at].children[slot] = self.nodes.len() as u32;\n                self.nodes.push(Node::default());\n            }\n            at = self.nodes[at].children[slot] as usize;\n            self.nodes[at].count += 1;\n        }\n        self.nodes[at].ends = true;\n        true\n    }\n\n    pub fn contains(&self, word: &str) -> bool {\n        self.reach(word).is_some_and(|node| node.ends)\n    }\n\n    pub fn count(&self, prefix: &str) -> usize {\n        self.reach(prefix).map_or(0, |node| node.count as usize)\n    }\n\n    /// Prvih `limit` reči sa ovim početkom, po abecedi.\n    pub fn first(&self, prefix: &str, limit: usize) -> Vec<String> {\n        let words = Vec::new();\n        let mut found = Found { words, limit };\n        if let Some(node) = self.reach(prefix) {\n            self.collect(node, &mut prefix.to_string(), &mut found);\n        }\n        found.words\n    }\n\n    fn collect(&self, node: &Node, path: &mut String, out: &mut Found) {\n        // Kraća reč je po abecedi ispred svih svojih nastavaka.\n        if node.ends && out.words.len() < out.limit {\n            out.words.push(path.clone());\n        }\n        for (slot, &next) in node.children.iter().enumerate() {\n            if out.words.len() == out.limit {\n                return;\n            }\n            if next != 0 {\n                path.push((b'a' + slot as u8) as char);\n                self.collect(&self.nodes[next as usize], path, out);\n                path.pop();\n            }\n        }\n    }\n}\n\nimpl Default for Words {\n    fn default() -> Words {\n        Words::new()\n    }\n}\n",
  "radix": "/// Na grani stoji više slova: deo zajedničkog teksta, `from..to`.\n#[derive(Default)]\nstruct Node {\n    from: u32,\n    to: u32,\n    /// Prvi bajt grane i čvor ispod nje, uređeno po bajtu.\n    children: Vec<(u8, u32)>,\n    count: u32,\n    ends: bool,\n}\n\n/// Nađene reči i koliko ih najviše treba.\nstruct Found {\n    words: Vec<String>,\n    limit: usize,\n}\n\n/// Čvor postoji samo gde se reči razilaze ili završavaju.\npub struct Words {\n    nodes: Vec<Node>,\n    /// Slova svih grana, jedna za drugom.\n    text: Vec<u8>,\n}\n\nimpl Words {\n    pub fn new() -> Words {\n        Words {\n            nodes: vec![Node::default()],\n            text: Vec::new(),\n        }\n    }\n\n    pub fn len(&self) -> usize {\n        self.nodes[0].count as usize\n    }\n\n    pub fn is_empty(&self) -> bool {\n        self.len() == 0\n    }\n\n    pub fn nodes(&self) -> usize {\n        self.nodes.len()\n    }\n\n    fn label(&self, at: u32) -> &[u8] {\n        let node = &self.nodes[at as usize];\n        &self.text[node.from as usize..node.to as usize]\n    }\n\n    /// Mesto deteta čija grana počinje ovim bajtom.\n    fn slot(&self, at: u32, byte: u8) -> Result<usize, usize> {\n        let children = &self.nodes[at as usize].children;\n        children.binary_search_by_key(&byte, |child| child.0)\n    }\n\n    /// Čvor ispod početka, i deo njegove grane koji je preostao.\n    fn reach(&self, prefix: &str) -> Option<(u32, &[u8])> {\n        let (mut at, mut rest) = (0, prefix.as_bytes());\n        while let Some(&byte) = rest.first() {\n            let slot = self.slot(at, byte).ok()?;\n            at = self.nodes[at as usize].children[slot].1;\n            let label = self.label(at);\n            if let Some(left) = label.strip_prefix(rest) {\n                // Početak se završio na sredini grane, ili baš na kraju.\n                return Some((at, left));\n            }\n            rest = rest.strip_prefix(label)?;\n        }\n        Some((at, &[]))\n    }\n\n    /// Vraća `false` ako je reč već tu.\n    pub fn insert(&mut self, word: &str) -> bool {\n        if self.contains(word) {\n            return false;\n        }\n        let (mut at, mut rest) = (0, word.as_bytes());\n        self.nodes[0].count += 1;\n        while let Some(&byte) = rest.first() {\n            let slot = match self.slot(at, byte) {\n                Ok(slot) => slot,\n                Err(slot) => {\n                    // Niko ne počinje ovako: ceo ostatak je jedna grana.\n                    let from = self.text.len() as u32;\n                    self.text.extend_from_slice(rest);\n                    let leaf = Node {\n                        from,\n                        to: self.text.len() as u32,\n                        count: 1,\n                        ends: true,\n                        ..Node::default()\n                    };\n                    self.add_child(at, slot, leaf);\n                    return true;\n                }\n            };\n            let child = self.nodes[at as usize].children[slot].1;\n            let label = self.label(child);\n            let same = label.iter().zip(rest).take_while(|(a, b)| a == b);\n            let same = same.count();\n            at = if same < label.len() {\n                self.split(at, slot, same as u32)\n            } else {\n                child\n            };\n            self.nodes[at as usize].count += 1;\n            rest = &rest[same..];\n        }\n        self.nodes[at as usize].ends = true;\n        true\n    }\n\n    fn add_child(&mut self, at: u32, slot: usize, node: Node) {\n        let id = self.nodes.len() as u32;\n        let first = self.text[node.from as usize];\n        self.nodes.push(node);\n        let children = &mut self.nodes[at as usize].children;\n        children.insert(slot, (first, id));\n    }\n\n    /// Grana se preseče: gornji deo dobija nov čvor. Slova se ne kopiraju.\n    fn split(&mut self, at: u32, slot: usize, same: u32) -> u32 {\n        let upper = self.nodes.len() as u32;\n        let child = self.nodes[at as usize].children[slot].1;\n        let lower = &mut self.nodes[child as usize];\n        let from = lower.from;\n        lower.from += same;\n        let count = lower.count;\n        // Donji deo sada počinje drugim slovom.\n        let first = self.text[lower.from as usize];\n        self.nodes.push(Node {\n            from,\n            to: from + same,\n            children: vec![(first, child)],\n            count,\n            ends: false,\n        });\n        self.nodes[at as usize].children[slot].1 = upper;\n        upper\n    }\n\n    pub fn contains(&self, word: &str) -> bool {\n        let Some((at, left)) = self.reach(word) else {\n            return false;\n        };\n        // Reč koja se završi usred grane ovde nije upisana.\n        left.is_empty() && self.nodes[at as usize].ends\n    }\n\n    pub fn count(&self, prefix: &str) -> usize {\n        let Some((at, _)) = self.reach(prefix) else {\n            return 0;\n        };\n        self.nodes[at as usize].count as usize\n    }\n\n    /// Prvih `limit` reči sa ovim početkom, po abecedi.\n    pub fn first(&self, prefix: &str, limit: usize) -> Vec<String> {\n        let words = Vec::new();\n        let mut found = Found { words, limit };\n        if let Some((at, left)) = self.reach(prefix) {\n            let mut path = [prefix.as_bytes(), left].concat();\n            self.collect(at, &mut path, &mut found);\n        }\n        found.words\n    }\n\n    fn collect(&self, at: u32, path: &mut Vec<u8>, out: &mut Found) {\n        let node = &self.nodes[at as usize];\n        if node.ends && out.words.len() < out.limit {\n            let word = String::from_utf8(path.clone());\n            out.words.push(word.expect(\"cele reči su ispravan UTF-8\"));\n        }\n        for &(_, child) in &node.children {\n            if out.words.len() == out.limit {\n                return;\n            }\n            let before = path.len();\n            path.extend_from_slice(self.label(child));\n            self.collect(child, path, out);\n            path.truncate(before);\n        }\n    }\n\n    /// Nijedan čvor osim korena nije suvišan, a zbirovi se slažu.\n    #[cfg(test)]\n    pub fn check(&self) {\n        for (i, node) in self.nodes.iter().enumerate() {\n            let below: u32 = node\n                .children\n                .iter()\n                .map(|c| self.nodes[c.1 as usize].count)\n                .sum();\n            assert_eq!(node.count, below + u32::from(node.ends));\n            assert!(i == 0 || node.from < node.to);\n            assert!(i == 0 || node.ends || node.children.len() > 1);\n            assert!(node.children.is_sorted_by(|a, b| a.0 < b.0));\n            for &(first, c) in &node.children {\n                assert_eq!(first, self.label(c)[0]);\n            }\n        }\n        assert!(self.nodes() <= 2 * self.len() + 1);\n    }\n}\n\nimpl Default for Words {\n    fn default() -> Words {\n        Words::new()\n    }\n}\n",
  "sorted": "/// Reči u abecednom redu, sve sa istim početkom jedna do druge.\n#[derive(Default)]\npub struct Words {\n    words: Vec<String>,\n}\n\nimpl Words {\n    pub fn new() -> Words {\n        Words::default()\n    }\n\n    pub fn len(&self) -> usize {\n        self.words.len()\n    }\n\n    pub fn is_empty(&self) -> bool {\n        self.words.is_empty()\n    }\n\n    fn find(&self, word: &str) -> Result<usize, usize> {\n        self.words.binary_search_by(|w| w.as_str().cmp(word))\n    }\n\n    /// Vraća `false` ako je reč već tu.\n    pub fn insert(&mut self, word: &str) -> bool {\n        match self.find(word) {\n            Ok(_) => false,\n            Err(at) => {\n                // Sve reči iza nje se pomere za jedno mesto.\n                self.words.insert(at, word.to_string());\n                true\n            }\n        }\n    }\n\n    pub fn contains(&self, word: &str) -> bool {\n        self.find(word).is_ok()\n    }\n\n    /// Sve reči sa ovim početkom su jedan isečak niza.\n    fn range(&self, prefix: &str) -> &[String] {\n        let from = self.words.partition_point(|w| w.as_str() < prefix);\n        let rest = &self.words[from..];\n        let len = rest.partition_point(|w| w.starts_with(prefix));\n        &rest[..len]\n    }\n\n    pub fn count(&self, prefix: &str) -> usize {\n        self.range(prefix).len()\n    }\n\n    /// Prvih `limit` reči sa ovim početkom, po abecedi.\n    pub fn first(&self, prefix: &str, limit: usize) -> Vec<String> {\n        let range = self.range(prefix);\n        range[..limit.min(range.len())].to_vec()\n    }\n}\n"
 },
 "bench": {
  "ima": [
   {
    "n": 100,
    "sorted": 89348.8,
    "letters": 27455.7,
    "radix": 75183.8,
    "std": 87324.6
   },
   {
    "n": 1000,
    "sorted": 136362.8,
    "letters": 41404,
    "radix": 102603.8,
    "std": 134405.2
   },
   {
    "n": 10000,
    "sorted": 262068.8,
    "letters": 63842.7,
    "radix": 163731.6,
    "std": 227798
   },
   {
    "n": 100000,
    "sorted": 456113.3,
    "letters": 105000.7,
    "radix": 289091.7,
    "std": 389186.8
   }
  ],
  "nema": [
   {
    "n": 100,
    "sorted": 89880.8,
    "letters": 36991.4,
    "radix": 77142.5,
    "std": 97345.3
   },
   {
    "n": 1000,
    "sorted": 134792.5,
    "letters": 49719.7,
    "radix": 105322.6,
    "std": 143222.2
   },
   {
    "n": 10000,
    "sorted": 264506.6,
    "letters": 70574.4,
    "radix": 166493.5,
    "std": 245570.7
   },
   {
    "n": 100000,
    "sorted": 437848.6,
    "letters": 96203.9,
    "radix": 278498.2,
    "std": 458601.3
   }
  ],
  "dugacke": [
   {
    "n": 100,
    "sorted": 117528.4,
    "letters": 185785.1,
    "radix": 79555.7,
    "std": 90689.9
   },
   {
    "n": 1000,
    "sorted": 181801.1,
    "letters": 232580.9,
    "radix": 117617.9,
    "std": 154843.7
   },
   {
    "n": 10000,
    "sorted": 415725.2,
    "letters": 263976.2,
    "radix": 192872.6,
    "std": 277572.8
   },
   {
    "n": 100000,
    "sorted": 846146.9,
    "letters": 434734.2,
    "radix": 389715,
    "std": 736885.6
   }
  ],
  "broj": [
   {
    "n": 100,
    "sorted": 132812,
    "letters": 13596.3,
    "radix": 64678.1,
    "std": 151040.8
   },
   {
    "n": 1000,
    "sorted": 187361.9,
    "letters": 13872.1,
    "radix": 69514.3,
    "std": 232448.8
   },
   {
    "n": 10000,
    "sorted": 392945,
    "letters": 17664.3,
    "radix": 74118.7,
    "std": 680238.3
   },
   {
    "n": 100000,
    "sorted": 773978.2,
    "letters": 23428,
    "radix": 92392.8,
    "std": 6811637
   }
  ],
  "prvih": [
   {
    "n": 100,
    "sorted": 218396.1,
    "letters": 508725.2,
    "radix": 233594.6,
    "std": 236195
   },
   {
    "n": 1000,
    "sorted": 365511.8,
    "letters": 1211591,
    "radix": 493485.3,
    "std": 442726.3
   },
   {
    "n": 10000,
    "sorted": 728771.3,
    "letters": 2267985,
    "radix": 1021784.9,
    "std": 776383.2
   },
   {
    "n": 100000,
    "sorted": 1087620.1,
    "letters": 2480134.8,
    "radix": 1290280.9,
    "std": 1052290.9
   }
  ],
  "punjenje": [
   {
    "n": 100,
    "sorted": 136035.2,
    "letters": 418309.8,
    "radix": 139992.2,
    "std": 124746.5
   },
   {
    "n": 1000,
    "sorted": 343929.7,
    "letters": 613586.8,
    "radix": 237033,
    "std": 248805.1
   },
   {
    "n": 10000,
    "sorted": 2756689.4,
    "letters": 701071,
    "radix": 331929,
    "std": 325489.9
   },
   {
    "n": 100000,
    "sorted": 33248158.5,
    "letters": 768140.5,
    "radix": 447961.8,
    "std": 597481.2
   }
  ],
  "memorija": [
   {
    "n": 100,
    "sorted": 37.7,
    "letters": 1146.9,
    "radix": 131,
    "std": 44.4
   },
   {
    "n": 1000,
    "sorted": 31.6,
    "letters": 917.5,
    "radix": 107.3,
    "std": 45.6
   },
   {
    "n": 10000,
    "sorted": 46.7,
    "letters": 734,
    "radix": 88.2,
    "std": 46.9
   },
   {
    "n": 100000,
    "sorted": 39.5,
    "letters": 587.2,
    "radix": 73.9,
    "std": 46.7
   }
  ],
  "memorija_dugacke": [
   {
    "n": 100,
    "sorted": 77.7,
    "letters": 2293.8,
    "radix": 135.4,
    "std": 84.4
   },
   {
    "n": 1000,
    "sorted": 71.6,
    "letters": 917.5,
    "radix": 112.6,
    "std": 86.7
   },
   {
    "n": 10000,
    "sorted": 86.5,
    "letters": 734,
    "radix": 88.3,
    "std": 85.8
   },
   {
    "n": 100000,
    "sorted": 79,
    "letters": 587.2,
    "radix": 130.3,
    "std": 86.5
   }
  ]
 },
 "concepts": []
};
