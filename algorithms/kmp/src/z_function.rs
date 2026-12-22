//! Z-funkcija: za svako mesto, koliko se slova odatle poklapa sa početkom
//! reči. Vreme O(n + m), dodatna memorija O(m).

pub fn find_all(text: &str, word: &str) -> Vec<usize> {
    let (text, word) = (text.as_bytes(), word.as_bytes());
    let mut found = Vec::new();
    if word.is_empty() {
        return found;
    }

    // z[k]: koliko se od mesta k u reči poklapa sa njenim početkom.
    // Sa mesta 0 se reč poklapa sama sa sobom, cela.
    let mut z = vec![word.len()];
    let mut window = (0, 0);
    for k in 1..word.len() {
        let len = common(word, word, &z, k, &mut window);
        z.push(len);
    }

    // Isto pitanje za svako mesto u tekstu. Cela dužina znači pogodak.
    let mut window = (0, 0);
    for start in 0..text.len() {
        if common(text, word, &z, start, &mut window) == word.len() {
            found.push(start);
        }
    }
    found
}

/// Koliko se slova od mesta `at` poklapa sa početkom reči. Prozor je deo
/// `s[left..right]` koji je već prepoznat kao početak reči.
fn common(
    s: &[u8], // reč ili tekst
    word: &[u8],
    z: &[usize],
    at: usize,
    window: &mut (usize, usize),
) -> usize {
    let (left, right) = *window;
    let mut len = 0;
    if at < right {
        // Ovde piše isto što i u reči od mesta at - left, a to je rešeno.
        len = z[at - left];
        if len < right - at {
            return len; // razlika je unutar prozora: ništa se ne čita
        }
        // Iza prozora se još ništa ne zna, pa se odgovor skrati do ivice.
        len = right - at;
    }
    // Čitaju se samo slova desno od prozora.
    while len < word.len() && s.get(at + len) == Some(&word[len]) {
        len += 1;
    }
    // Novi prozor doseže najdalje do sada.
    if len > 0 {
        *window = (at, at + len);
    }
    len
}
