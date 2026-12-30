//! Tabela po reči kojom red počinje: šta se u tom redu završi, i ko je sledeći.

/// Koliko puta cela rečenica stane na ekran.
pub fn words_typing(sentence: Vec<String>, rows: i32, cols: i32) -> i32 {
    let lengths: Vec<i32> = sentence.iter().map(|w| w.len() as i32).collect();
    let n = lengths.len();
    // rečenica sa razmakom iza svake reči
    let whole: i32 = lengths.iter().map(|l| l + 1).sum();
    // iza poslednje reči u redu razmak ne treba, pa kao da je red duži za 1
    let (repeats, rest) = ((cols + 1) / whole, (cols + 1) % whole);
    let table: Vec<(i32, usize)> = (0..n)
        .map(|start| {
            // cele rečenice ne menjaju reč kojom se nastavlja
            let (mut finished, mut word, mut free) = (repeats, start, rest);
            while lengths[word] < free {
                free -= lengths[word] + 1;
                word += 1;
                if word == n {
                    word = 0;
                    finished += 1;
                }
            }
            (finished, word)
        })
        .collect();

    let (mut total, mut start) = (0, 0);
    for _ in 0..rows {
        let (finished, next) = table[start];
        total += finished;
        start = next;
    }
    total
}
