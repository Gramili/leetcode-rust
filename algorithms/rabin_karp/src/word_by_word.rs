//! Reč po reč: na svakom mestu u tekstu proba se svaka reč, slovo po slovo.
//! Vreme O(n · k · m) za k reči dužine m, bez dodatne memorije.

pub fn find_any(text: &str, words: &[&str]) -> Vec<(usize, usize)> {
    let text = text.as_bytes();
    let m = words.first().map_or(0, |word| word.len());
    assert!(words.iter().all(|word| word.len() == m), "ista dužina");
    let mut found = Vec::new();
    // Prazna reč ne traži ništa, a predugačka nema gde da stane.
    if m == 0 || m > text.len() {
        return found;
    }
    // Isečak od mesta start do kraja reči zove se prozor.
    for (start, window) in text.windows(m).enumerate() {
        // Svaka nova reč je još jedno čitanje istog prozora.
        for (w, word) in words.iter().enumerate() {
            // Poređenje isečaka staje na prvom različitom slovu.
            if window == word.as_bytes() {
                found.push((start, w));
            }
        }
    }
    found
}
