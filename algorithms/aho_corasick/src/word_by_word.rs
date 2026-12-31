//! Reč po reč: ceo tekst se pročita za svaku reč posebno.
//! Vreme O(n · M), gde je M zbir dužina reči, bez dodatne memorije.

pub fn find_all(text: &str, words: &[&str]) -> Vec<(usize, usize)> {
    let mut found = Vec::new();
    for (w, word) in words.iter().enumerate() {
        // Prazna reč bi se poklopila svuda, pa se ne traži.
        if word.is_empty() {
            continue;
        }
        // Za svaku reč tekst se čita iz početka.
        let windows = text.as_bytes().windows(word.len());
        for (start, window) in windows.enumerate() {
            if window == word.as_bytes() {
                found.push((start, w));
            }
        }
    }
    // Pogoci su poređani po rečima; dogovor je redom po kraju u tekstu,
    // a kad se dva završe na istom mestu, prvo duži.
    found.sort_by_key(|&(start, w)| (start + words[w].len(), start, w));
    found
}
