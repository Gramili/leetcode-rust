//! Svaka reč na početak: sledeća reč preskoči sve što je već složeno.

/// Vreme O(n · w) za w reči, dodatna memorija O(1).
pub fn reverse_words(s: &mut Vec<char>) {
    // s[..done] su složene reči; prva reč je složena sama po sebi
    let mut done = s.iter().position(|&c| c == ' ').unwrap_or(s.len());
    while done < s.len() {
        // na mestu done je razmak, a iza njega sledeća reč
        let word = &s[done + 1..];
        let len = word.iter().position(|&c| c == ' ').unwrap_or(word.len());
        let end = done + 1 + len;
        // „složeno_reč“ → „rečsloženo_“: reč na početak
        s[..end].rotate_right(len);
        // „rečsloženo_“ → „reč_složeno“: razmak odmah iza nje
        s[len..end].rotate_right(1);
        done = end;
    }
}
