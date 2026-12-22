//! Stablo slova u kom svaki čvor ima mapu slovo → dete. Veza postoji samo
//! za slovo koje se stvarno javlja.

use std::collections::HashMap;

#[derive(Default)]
struct Node {
    children: HashMap<u8, Node>,
    /// Ovde se završava ubačena reč, a ne samo prolazi.
    is_word: bool,
}

#[derive(Default)]
pub struct Trie {
    root: Node,
}

impl Trie {
    pub fn new() -> Self {
        Self::default()
    }

    pub fn insert(&mut self, word: String) {
        let mut node = &mut self.root;
        for letter in word.bytes() {
            // Dete koje postoji, ili novo i prazno na njegovom mestu.
            node = node.children.entry(letter).or_default();
        }
        node.is_word = true;
    }

    /// Čvor do kog vodi tekst, ili `None` ako se put negde prekine.
    fn walk(&self, text: &str) -> Option<&Node> {
        let mut node = &self.root;
        for letter in text.bytes() {
            node = node.children.get(&letter)?;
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
