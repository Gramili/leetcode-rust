//! Stablo slova u jednom nizu. Slovo vodi u jedno dete, a tačka u svako,
//! pa se pretraga na njoj grana.

#[derive(Default)]
struct Node {
    /// Redni broj deteta u nizu čvorova; nula znači da deteta nema.
    children: [u32; 26],
    /// Ovde se završava dodata reč, a ne samo prolazi.
    is_word: bool,
}

pub struct WordDictionary {
    nodes: Vec<Node>,
}

impl WordDictionary {
    pub fn new() -> Self {
        // Koren je na mestu 0.
        WordDictionary {
            nodes: vec![Node::default()],
        }
    }

    pub fn add_word(&mut self, word: String) {
        let mut at = 0;
        for letter in word.bytes() {
            let slot = usize::from(letter - b'a');
            let mut next = self.nodes[at].children[slot];
            if next == 0 {
                next = self.nodes.len() as u32;
                self.nodes[at].children[slot] = next;
                self.nodes.push(Node::default());
            }
            at = next as usize;
        }
        self.nodes[at].is_word = true;
    }

    pub fn search(&self, word: String) -> bool {
        self.matches(0, word.as_bytes())
    }

    /// Može li od čvora `at` da se pročita ceo ostatak obrasca.
    fn matches(&self, at: u32, pattern: &[u8]) -> bool {
        let node = &self.nodes[at as usize];
        match pattern {
            // Obrazac je potrošen: važi samo ako je tu i kraj reči.
            [] => node.is_word,
            // Tačka: probaj svako dete koje postoji, dok neko ne uspe.
            [b'.', rest @ ..] => node
                .children
                .iter()
                .any(|&next| next != 0 && self.matches(next, rest)),
            // Slovo: samo jedno dete dolazi u obzir.
            [letter, rest @ ..] => {
                let next = node.children[usize::from(letter - b'a')];
                next != 0 && self.matches(next, rest)
            }
        }
    }
}

impl Default for WordDictionary {
    fn default() -> Self {
        Self::new()
    }
}
