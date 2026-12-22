//! Isto stablo sa 26 mesta po čvoru, ali su svi čvorovi u jednom nizu, a
//! veza je redni broj čvora. Upola manje memorije i mnogo manje zahteva.

#[derive(Default)]
struct Node {
    /// Redni broj deteta. Nula znači „nema ga“: na mestu 0 je koren, a on
    /// nije ničije dete.
    children: [u32; 26],
    /// Ovde se završava ubačena reč, a ne samo prolazi.
    is_word: bool,
}

pub struct Trie {
    nodes: Vec<Node>,
}

impl Trie {
    pub fn new() -> Self {
        // Koren postoji od početka.
        Trie {
            nodes: vec![Node::default()],
        }
    }

    pub fn insert(&mut self, word: String) {
        let mut at = 0;
        for letter in word.bytes() {
            let slot = usize::from(letter - b'a');
            let mut next = self.nodes[at].children[slot];
            if next == 0 {
                // Nov čvor ide na kraj niza, pa mu je broj sadašnja dužina.
                next = self.nodes.len() as u32;
                self.nodes[at].children[slot] = next;
                self.nodes.push(Node::default());
            }
            at = next as usize;
        }
        self.nodes[at].is_word = true;
    }

    /// Čvor do kog vodi tekst, ili `None` ako se put negde prekine.
    fn walk(&self, text: &str) -> Option<&Node> {
        let mut node = &self.nodes[0];
        for letter in text.bytes() {
            match node.children[usize::from(letter - b'a')] {
                0 => return None,
                next => node = &self.nodes[next as usize],
            }
        }
        Some(node)
    }

    pub fn search(&self, word: String) -> bool {
        // Put mora da postoji, i da se baš tu završava reč.
        self.walk(&word).is_some_and(|node| node.is_word)
    }

    pub fn starts_with(&self, prefix: String) -> bool {
        // Dovoljno je da put postoji.
        self.walk(&prefix).is_some()
    }
}

impl Default for Trie {
    fn default() -> Self {
        Self::new()
    }
}
