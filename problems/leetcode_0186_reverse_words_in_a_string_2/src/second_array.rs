//! Drugi niz: reči se čitaju od poslednje ka prvoj i dopisuju redom.

/// Vreme O(n), dodatna memorija O(n).
pub fn reverse_words(s: &mut Vec<char>) {
    // dužina rezultata je poznata, pa se memorija zauzme jednom
    let mut result = Vec::with_capacity(s.len());
    for word in s.rsplit(|&c| c == ' ') {
        // razmak ide između reči, dakle ispred svake osim prve
        if !result.is_empty() {
            result.push(' ');
        }
        result.extend_from_slice(word);
    }
    // ulaz dobija sadržaj iz drugog niza
    s.copy_from_slice(&result);
}
