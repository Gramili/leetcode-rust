//! Stablo slova u kom svaki čvor ima 26 mesta za decu. Slovo je odmah i
//! broj mesta, pa nema ni heširanja ni traženja.

#[derive(Default)]
struct Node {
    /// Mesto 0 je za „a“, 25 za „z“. Svaki čvor je posebno zauzet.
    children: [Option<Box<Node>>; 26],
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
            let place = &mut node.children[usize::from(letter - b'a')];
            // Prazno mesto dobije nov čvor; popunjeno ostaje kakvo je.
            node = place.get_or_insert_with(Box::default);
        }
        node.is_word = true;
    }

    /// Čvor do kog vodi tekst, ili `None` ako se put negde prekine.
    fn walk(&self, text: &str) -> Option<&Node> {
        let mut node = &self.root;
        for letter in text.bytes() {
            let place = &node.children[usize::from(letter - b'a')];
            node = place.as_deref()?;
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
