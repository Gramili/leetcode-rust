//! Prvo samo dužine, pa svaki par slova jednom, sa jedne strane dijagonale.

/// Kad je slova sa obe strane jednako, dovoljno je proveriti jednu stranu.
pub fn valid_word_square(words: Vec<String>) -> bool {
    let (mut above, mut below) = (0, 0);
    for (i, word) in words.iter().enumerate() {
        // Red i ima i mesta levo od dijagonale, i jedno na njoj.
        below += word.len().min(i);
        above += word.len().max(i + 1) - (i + 1);
    }
    // Nijedno slovo još nije pročitano, a loš oblik je već otpao.
    if above != below {
        return false;
    }
    words.iter().enumerate().all(|(i, word)| {
        // Samo desno od dijagonale: svoj par svako slovo ima ispod nje.
        let mut right = word.bytes().enumerate().skip(i + 1);
        right.all(|(j, letter)| {
            let mirror = words.get(j).and_then(|row| row.as_bytes().get(i));
            mirror == Some(&letter)
        })
    })
}
