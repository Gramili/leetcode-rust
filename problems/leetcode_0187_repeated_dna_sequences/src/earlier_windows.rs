//! Gruba sila: svaki prozor se poredi sa svima koji počinju pre njega.

/// Prozor ide u odgovor tačno kad pre njega postoji **jedan** jednak.
/// Nijedan: prvi put je viđen. Dva i više: već je upisan.
pub fn find_repeated_dna_sequences(s: String) -> Vec<String> {
    let mut repeated = Vec::new();
    // `end` je mesto iza prozora; za tekst kraći od 10 petlja je prazna
    for end in 10..=s.len() {
        let window = &s[end - 10..end];
        let earlier = (10..end)
            .filter(|&other| &s[other - 10..other] == window)
            // posle drugog jednakog odluka se više ne menja
            .take(2)
            .count();
        if earlier == 1 {
            repeated.push(window.to_string());
        }
    }
    repeated
}
