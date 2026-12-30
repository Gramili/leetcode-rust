//! Kolone se sastave kao reči, pa se ceo spisak uporedi sa redovima.

/// Kolona je `String` kome svaki red doda najviše jedno slovo.
pub fn valid_word_square(words: Vec<String>) -> bool {
    // Kolona ima koliko i najduža reč, a ne koliko ima reči.
    let longest = words.iter().map(String::len).max().unwrap_or(0);
    let mut columns = vec![String::new(); longest];
    for word in &words {
        // Kratka reč ne stigne do poslednjih kolona, i ne doda im ništa.
        for (column, letter) in columns.iter_mut().zip(word.chars()) {
            column.push(letter);
        }
    }
    // Poredi se i broj reči, i dužina svake, i svako slovo.
    columns == words
}
