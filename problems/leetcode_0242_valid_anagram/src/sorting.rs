//! Sortiranje: anagrami posle uređivanja postaju ista reč.

/// Uredi slova obe reči, pa ih uporedi.
pub fn is_anagram(s: String, t: String) -> bool {
    if s.len() != t.len() {
        return false;
    }
    // reči su predate funkciji, pa sme da ih menja u mestu
    let (mut s, mut t) = (s.into_bytes(), t.into_bytes());
    s.sort_unstable();
    t.sort_unstable();
    s == t
}
