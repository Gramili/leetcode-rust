//! Kanonski oblik: svako slovo zameni mestom prvog pojavljivanja.
//! Vreme O(n), dodatna memorija O(n).

pub fn is_isomorphic(s: String, t: String) -> bool {
    /// Reč bez imena slova: ostaje samo to šta se gde ponavlja.
    fn shape(word: &str) -> Vec<usize> {
        // Za svaki od 256 bajtova: gde je prvi put viđen.
        let mut first = [None; 256];
        (word.bytes().enumerate())
            // Upiši mesto ako je prazno, a pročitaj ono što tu stoji.
            .map(|(i, byte)| *first[usize::from(byte)].get_or_insert(i))
            .collect()
    }

    shape(&s) == shape(&t)
}
