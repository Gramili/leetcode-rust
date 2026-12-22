/// Na grani stoji više slova: deo zajedničkog teksta, `from..to`.
#[derive(Default)]
struct Node {
    from: u32,
    to: u32,
    /// Prvi bajt grane i čvor ispod nje, uređeno po bajtu.
    children: Vec<(u8, u32)>,
    count: u32,
    ends: bool,
}

/// Nađene reči i koliko ih najviše treba.
struct Found {
    words: Vec<String>,
    limit: usize,
}

/// Čvor postoji samo gde se reči razilaze ili završavaju.
pub struct Words {
    nodes: Vec<Node>,
    /// Slova svih grana, jedna za drugom.
    text: Vec<u8>,
}

impl Words {
    pub fn new() -> Words {
        Words {
            nodes: vec![Node::default()],
            text: Vec::new(),
        }
    }

    pub fn len(&self) -> usize {
        self.nodes[0].count as usize
    }

    pub fn is_empty(&self) -> bool {
        self.len() == 0
    }

    pub fn nodes(&self) -> usize {
        self.nodes.len()
    }

    fn label(&self, at: u32) -> &[u8] {
        let node = &self.nodes[at as usize];
        &self.text[node.from as usize..node.to as usize]
    }

    /// Mesto deteta čija grana počinje ovim bajtom.
    fn slot(&self, at: u32, byte: u8) -> Result<usize, usize> {
        let children = &self.nodes[at as usize].children;
        children.binary_search_by_key(&byte, |child| child.0)
    }

    /// Čvor ispod početka, i deo njegove grane koji je preostao.
    fn reach(&self, prefix: &str) -> Option<(u32, &[u8])> {
        let (mut at, mut rest) = (0, prefix.as_bytes());
        while let Some(&byte) = rest.first() {
            let slot = self.slot(at, byte).ok()?;
            at = self.nodes[at as usize].children[slot].1;
            let label = self.label(at);
            if let Some(left) = label.strip_prefix(rest) {
                // Početak se završio na sredini grane, ili baš na kraju.
                return Some((at, left));
            }
            rest = rest.strip_prefix(label)?;
        }
        Some((at, &[]))
    }

    /// Vraća `false` ako je reč već tu.
    pub fn insert(&mut self, word: &str) -> bool {
        if self.contains(word) {
            return false;
        }
        let (mut at, mut rest) = (0, word.as_bytes());
        self.nodes[0].count += 1;
        while let Some(&byte) = rest.first() {
            let slot = match self.slot(at, byte) {
                Ok(slot) => slot,
                Err(slot) => {
                    // Niko ne počinje ovako: ceo ostatak je jedna grana.
                    let from = self.text.len() as u32;
                    self.text.extend_from_slice(rest);
                    let leaf = Node {
                        from,
                        to: self.text.len() as u32,
                        count: 1,
                        ends: true,
                        ..Node::default()
                    };
                    self.add_child(at, slot, leaf);
                    return true;
                }
            };
            let child = self.nodes[at as usize].children[slot].1;
            let label = self.label(child);
            let same = label.iter().zip(rest).take_while(|(a, b)| a == b);
            let same = same.count();
            at = if same < label.len() {
                self.split(at, slot, same as u32)
            } else {
                child
            };
            self.nodes[at as usize].count += 1;
            rest = &rest[same..];
        }
        self.nodes[at as usize].ends = true;
        true
    }

    fn add_child(&mut self, at: u32, slot: usize, node: Node) {
        let id = self.nodes.len() as u32;
        let first = self.text[node.from as usize];
        self.nodes.push(node);
        let children = &mut self.nodes[at as usize].children;
        children.insert(slot, (first, id));
    }

    /// Grana se preseče: gornji deo dobija nov čvor. Slova se ne kopiraju.
    fn split(&mut self, at: u32, slot: usize, same: u32) -> u32 {
        let upper = self.nodes.len() as u32;
        let child = self.nodes[at as usize].children[slot].1;
        let lower = &mut self.nodes[child as usize];
        let from = lower.from;
        lower.from += same;
        let count = lower.count;
        // Donji deo sada počinje drugim slovom.
        let first = self.text[lower.from as usize];
        self.nodes.push(Node {
            from,
            to: from + same,
            children: vec![(first, child)],
            count,
            ends: false,
        });
        self.nodes[at as usize].children[slot].1 = upper;
        upper
    }

    pub fn contains(&self, word: &str) -> bool {
        let Some((at, left)) = self.reach(word) else {
            return false;
        };
        // Reč koja se završi usred grane ovde nije upisana.
        left.is_empty() && self.nodes[at as usize].ends
    }

    pub fn count(&self, prefix: &str) -> usize {
        let Some((at, _)) = self.reach(prefix) else {
            return 0;
        };
        self.nodes[at as usize].count as usize
    }

    /// Prvih `limit` reči sa ovim početkom, po abecedi.
    pub fn first(&self, prefix: &str, limit: usize) -> Vec<String> {
        let words = Vec::new();
        let mut found = Found { words, limit };
        if let Some((at, left)) = self.reach(prefix) {
            let mut path = [prefix.as_bytes(), left].concat();
            self.collect(at, &mut path, &mut found);
        }
        found.words
    }

    fn collect(&self, at: u32, path: &mut Vec<u8>, out: &mut Found) {
        let node = &self.nodes[at as usize];
        if node.ends && out.words.len() < out.limit {
            let word = String::from_utf8(path.clone());
            out.words.push(word.expect("cele reči su ispravan UTF-8"));
        }
        for &(_, child) in &node.children {
            if out.words.len() == out.limit {
                return;
            }
            let before = path.len();
            path.extend_from_slice(self.label(child));
            self.collect(child, path, out);
            path.truncate(before);
        }
    }

    /// Nijedan čvor osim korena nije suvišan, a zbirovi se slažu.
    #[cfg(test)]
    pub fn check(&self) {
        for (i, node) in self.nodes.iter().enumerate() {
            let below: u32 = node
                .children
                .iter()
                .map(|c| self.nodes[c.1 as usize].count)
                .sum();
            assert_eq!(node.count, below + u32::from(node.ends));
            assert!(i == 0 || node.from < node.to);
            assert!(i == 0 || node.ends || node.children.len() > 1);
            assert!(node.children.is_sorted_by(|a, b| a.0 < b.0));
            for &(first, c) in &node.children {
                assert_eq!(first, self.label(c)[0]);
            }
        }
        assert!(self.nodes() <= 2 * self.len() + 1);
    }
}

impl Default for Words {
    fn default() -> Words {
        Words::new()
    }
}
