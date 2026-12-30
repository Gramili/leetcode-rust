//! Spojen tekst, a kad red počne na već viđenom mestu, ostatak se izračuna.

/// Koliko puta cela rečenica stane na ekran.
pub fn words_typing(sentence: Vec<String>, rows: i32, cols: i32) -> i32 {
    let (rows, cols) = (rows as usize, cols as usize);
    // takva reč ne staje ni u prazan red, pa se rečenica nikad ne završi
    if sentence.iter().any(|w| w.len() > cols) {
        return 0;
    }
    let text = sentence.join(" ") + " ";
    let text = text.as_bytes();
    // starts[r]: znak kojim počinje red r, u beskonačno ponovljenom tekstu
    let mut starts = vec![0];
    // za svako mesto u rečenici: prvi red koji je tu počeo
    let mut seen = vec![None; text.len()];
    for row in 0..rows {
        let at = starts[row];
        if let Some(first) = seen[at % text.len()] {
            // Od reda first se sve ponavlja: isti redovi, isti pomeraj.
            let (period, left) = (row - first, rows - row);
            let whole = left / period * (at - starts[first]);
            let part = starts[first + left % period] - starts[first];
            return ((at + whole + part) / text.len()) as i32;
        }
        seen[at % text.len()] = Some(row);
        // skok za ceo red, pa nazad do razmaka ispred reči koja ne staje
        let mut end = at + cols;
        while text[end % text.len()] != b' ' {
            end -= 1;
        }
        starts.push(end + 1);
    }
    // redova je bilo premalo da se išta ponovi
    (starts[rows] / text.len()) as i32
}
