//! Reči se čitaju sleva, a svaka nova ide na početak rezultata, ispred
//! već upisanih. Vreme O(n²) u najgorem slučaju, dodatna memorija O(n).

pub fn reverse_words(s: String) -> String {
    let mut result = String::with_capacity(s.len());
    for word in s.split_whitespace() {
        // Razmak ide ispred svega što je već upisano, osim pre prve reči.
        if !result.is_empty() {
            result.insert(0, ' ');
        }
        // Sve upisano se pomera udesno za dužinu reči, da napravi mesto.
        result.insert_str(0, word);
    }
    result
}
