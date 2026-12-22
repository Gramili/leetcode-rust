/// Reči u abecednom redu, sve sa istim početkom jedna do druge.
#[derive(Default)]
pub struct Words {
    words: Vec<String>,
}

impl Words {
    pub fn new() -> Words {
        Words::default()
    }

    pub fn len(&self) -> usize {
        self.words.len()
    }

    pub fn is_empty(&self) -> bool {
        self.words.is_empty()
    }

    fn find(&self, word: &str) -> Result<usize, usize> {
        self.words.binary_search_by(|w| w.as_str().cmp(word))
    }

    /// Vraća `false` ako je reč već tu.
    pub fn insert(&mut self, word: &str) -> bool {
        match self.find(word) {
            Ok(_) => false,
            Err(at) => {
                // Sve reči iza nje se pomere za jedno mesto.
                self.words.insert(at, word.to_string());
                true
            }
        }
    }

    pub fn contains(&self, word: &str) -> bool {
        self.find(word).is_ok()
    }

    /// Sve reči sa ovim početkom su jedan isečak niza.
    fn range(&self, prefix: &str) -> &[String] {
        let from = self.words.partition_point(|w| w.as_str() < prefix);
        let rest = &self.words[from..];
        let len = rest.partition_point(|w| w.starts_with(prefix));
        &rest[..len]
    }

    pub fn count(&self, prefix: &str) -> usize {
        self.range(prefix).len()
    }

    /// Prvih `limit` reči sa ovim početkom, po abecedi.
    pub fn first(&self, prefix: &str, limit: usize) -> Vec<String> {
        let range = self.range(prefix);
        range[..limit.min(range.len())].to_vec()
    }
}
