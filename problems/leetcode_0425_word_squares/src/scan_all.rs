//! Vraćanje unazad: za svaki red se ispočetka proveravaju sve reči.

pub fn word_squares(words: Vec<String>) -> Vec<Vec<String>> {
    type Square = Vec<String>;

    /// Dopuni kvadrat od reda `rows.len()` nadalje, na sve načine.
    fn fill(words: &[String], rows: &mut Vec<usize>, all: &mut Vec<Square>) {
        let row = rows.len();
        if row == words[0].len() {
            all.push(rows.iter().map(|&i| words[i].clone()).collect());
            return;
        }
        for (i, word) in words.iter().enumerate() {
            // Reč iznad već ima slovo u ovoj koloni, i ono mora da bude i ovde.
            let mut above = rows.iter().zip(word.bytes());
            if above.all(|(&r, letter)| words[r].as_bytes()[row] == letter) {
                rows.push(i);
                fill(words, rows, all);
                rows.pop();
            }
        }
    }

    let mut all = Vec::new();
    fill(&words, &mut Vec::new(), &mut all);
    all
}
