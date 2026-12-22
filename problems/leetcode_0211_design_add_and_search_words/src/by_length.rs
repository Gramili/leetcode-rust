//! Bez stabla: reči iste dužine stoje jedna za drugom u istom nizu, a
//! obrazac se poredi sa svakom od njih, slovo po slovo.

#[derive(Default)]
pub struct WordDictionary {
    /// Na mestu L su sve reči od L slova, spojene u jedan niz bajtova.
    by_length: Vec<Vec<u8>>,
}

impl WordDictionary {
    pub fn new() -> Self {
        Self::default()
    }

    pub fn add_word(&mut self, word: String) {
        let len = word.len();
        if self.by_length.len() <= len {
            self.by_length.resize_with(len + 1, Vec::new);
        }
        self.by_length[len].extend_from_slice(word.as_bytes());
    }

    pub fn search(&self, word: String) -> bool {
        // Tačka zamenjuje tačno jedno slovo, pa druge dužine otpadaju.
        let Some(words) = self.by_length.get(word.len()) else {
            return false;
        };
        // Svaki isečak od L bajtova je jedna reč.
        words.chunks_exact(word.len()).any(|stored| {
            let mut pairs = stored.iter().zip(word.bytes());
            pairs.all(|(&have, want)| want == b'.' || want == have)
        })
    }
}
