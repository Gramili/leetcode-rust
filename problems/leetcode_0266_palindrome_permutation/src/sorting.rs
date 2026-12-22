//! Sortiranje: jednaka slova stanu zajedno, pa se broje neparne grupe.

/// Uredi slova, podeli ih na grupe jednakih i pogledaj dužine grupa.
pub fn can_permute_palindrome(s: String) -> bool {
    // reč je predata funkciji, pa sme da je menja u mestu
    let mut letters = s.into_bytes();
    letters.sort_unstable();
    let groups = letters.chunk_by(|a, b| a == b);
    // grupa neparne dužine ima jedno slovo bez para
    let odd = groups.filter(|group| group.len() % 2 == 1).count();
    odd <= 1
}
