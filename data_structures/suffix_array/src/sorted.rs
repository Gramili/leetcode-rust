//! Svi završeci teksta, uređeni običnim sortiranjem.
//! Priprema O(n² · log n) kad se delovi teksta ponavljaju, a pitanje
//! O(m · log n) i uređivanje nađenih mesta.

pub struct Text {
    text: Vec<u8>,
    /// Počeci završetaka, po redosledu u rečniku.
    order: Vec<u32>,
}

impl Text {
    pub fn new(text: &str) -> Self {
        let text = text.as_bytes().to_vec();
        // Mesta su u 32 bita, pa tekst sme da ima do 4 GB.
        let len = u32::try_from(text.len()).expect("tekst do 4 GB");
        let mut order: Vec<u32> = (0..len).collect();
        // Završetak je isečak teksta od svog početka do kraja. Ništa se ne
        // kopira, ali svako poređenje čita slova od početka isečaka.
        order.sort_unstable_by_key(|&at| &text[at as usize..]);
        Self { text, order }
    }

    /// Mesta (u bajtovima) na kojima reč počinje, i ona koja se preklapaju.
    pub fn find_all(&self, word: &str) -> Vec<usize> {
        let word = word.as_bytes();
        if word.is_empty() {
            return Vec::new();
        }
        let tail = |at: &u32| &self.text[*at as usize..];
        // Prvi završetak koji nije ispred reči.
        let first = self.order.partition_point(|at| tail(at) < word);
        let rest = &self.order[first..];
        // Oni koji počinju tom reči stoje zajedno, odmah od te granice.
        let count = rest.partition_point(|at| tail(at).starts_with(word));
        let mut places = Vec::new();
        places.extend(rest[..count].iter().map(|&at| at as usize));
        // U nizu su po rečniku, a odgovor je po mestu u tekstu.
        places.sort_unstable();
        places
    }
}
