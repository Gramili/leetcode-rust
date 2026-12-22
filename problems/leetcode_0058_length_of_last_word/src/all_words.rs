//! Podeli tekst na reči, pa uzmi poslednju.
//! Vreme O(n), dodatna memorija O(n).

pub fn length_of_last_word(s: String) -> i32 {
    // Razmaci zaredom se računaju kao jedan, a oni sa krajeva se
    // preskaču, pa praznih reči nema.
    let words: Vec<&str> = s.split_whitespace().collect();

    // Zadatak garantuje bar jednu reč. Bez nje bi odgovor bio 0.
    words.last().map_or(0, |word| word.len() as i32)
}
