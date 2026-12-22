/// Jedan čvor za svaki početak. Grana 0 znači da deteta nema.
#[derive(Default)]
struct Node {
    children: [u32; 26],
    /// Koliko reči prolazi kroz ovaj čvor ili se u njemu završava.
    count: u32,
    ends: bool,
}

/// Nađene reči i koliko ih najviše treba.
struct Found {
    words: Vec<String>,
    limit: usize,
}

/// Samo mala slova od a do z.
pub struct Words {
    nodes: Vec<Node>,
}

impl Words {
    pub fn new() -> Words {
        // Koren je prazan početak, i niko ne pokazuje na njega.
        Words {
            nodes: vec![Node::default()],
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

    /// Čvor do koga vode slova početka.
    fn reach(&self, prefix: &str) -> Option<&Node> {
        let mut node = &self.nodes[0];
        for letter in prefix.bytes() {
            let slot = letter.wrapping_sub(b'a') as usize;
            match *node.children.get(slot)? {
                0 => return None,
                next => node = &self.nodes[next as usize],
            }
        }
        Some(node)
    }

    /// Vraća `false` ako je reč već tu.
    pub fn insert(&mut self, word: &str) -> bool {
        assert!(word.bytes().all(|b| b.is_ascii_lowercase()));
        if self.contains(word) {
            return false;
        }
        let mut at = 0;
        self.nodes[0].count += 1;
        for letter in word.bytes() {
            let slot = (letter - b'a') as usize;
            if self.nodes[at].children[slot] == 0 {
                // Novo slovo na ovom mestu: nov čvor na kraju niza.
                self.nodes[at].children[slot] = self.nodes.len() as u32;
                self.nodes.push(Node::default());
            }
            at = self.nodes[at].children[slot] as usize;
            self.nodes[at].count += 1;
        }
        self.nodes[at].ends = true;
        true
    }

    pub fn contains(&self, word: &str) -> bool {
        self.reach(word).is_some_and(|node| node.ends)
    }

    pub fn count(&self, prefix: &str) -> usize {
        self.reach(prefix).map_or(0, |node| node.count as usize)
    }

    /// Prvih `limit` reči sa ovim početkom, po abecedi.
    pub fn first(&self, prefix: &str, limit: usize) -> Vec<String> {
        let words = Vec::new();
        let mut found = Found { words, limit };
        if let Some(node) = self.reach(prefix) {
            self.collect(node, &mut prefix.to_string(), &mut found);
        }
        found.words
    }

    fn collect(&self, node: &Node, path: &mut String, out: &mut Found) {
        // Kraća reč je po abecedi ispred svih svojih nastavaka.
        if node.ends && out.words.len() < out.limit {
            out.words.push(path.clone());
        }
        for (slot, &next) in node.children.iter().enumerate() {
            if out.words.len() == out.limit {
                return;
            }
            if next != 0 {
                path.push((b'a' + slot as u8) as char);
                self.collect(&self.nodes[next as usize], path, out);
                path.pop();
            }
        }
    }
}

impl Default for Words {
    fn default() -> Words {
        Words::new()
    }
}
