//! Vraćanje unazad: isto slovo na oba kraja, od spolja ka sredini.

pub fn generate_palindromes(s: String) -> Vec<String> {
    /// Mesta pre `from`, i njihovi parovi sa desne strane, su popunjena.
    fn fill(
        from: usize,
        pairs: &mut [(u8, usize)], // slovo i koliko mu je parova ostalo
        word: &mut [u8],
        found: &mut Vec<String>,
    ) {
        if from == word.len() / 2 {
            let text = String::from_utf8(word.to_vec());
            found.push(text.expect("samo slova"));
            return;
        }
        let mirror = word.len() - 1 - from;
        for k in 0..pairs.len() {
            // svi parovi ovog slova su već ugrađeni
            if pairs[k].1 == 0 {
                continue;
            }
            // jedan par: levo mesto i njegovo ogledalo
            pairs[k].1 -= 1;
            word[from] = pairs[k].0;
            word[mirror] = pairs[k].0;
            fill(from + 1, pairs, word, found);
            // vrati par, pa probaj sledeće slovo
            pairs[k].1 += 1;
        }
    }

    let mut letters = s.into_bytes();
    letters.sort_unstable();
    let mut word = vec![0; letters.len()];
    let mut pairs = Vec::new();
    let mut odd = 0;
    for group in letters.chunk_by(|a, b| a == b) {
        if group.len() % 2 == 1 {
            // slovo bez para može samo u sredinu
            word[letters.len() / 2] = group[0];
            odd += 1;
        }
        if group.len() > 1 {
            pairs.push((group[0], group.len() / 2));
        }
    }
    let mut found = Vec::new();
    if odd <= 1 {
        fill(0, &mut pairs, &mut word, &mut found);
    }
    found
}
