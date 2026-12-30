//! Sortiranje: u uređenim tekstovima je dodato slovo na prvoj razlici.

/// Uređuje oba teksta, pa ih poredi mesto po mesto.
pub fn find_the_difference(s: String, t: String) -> char {
    // tekstovi su predati funkciji, pa sme da ih uredi u mestu
    let (mut s, mut t) = (s.into_bytes(), t.into_bytes());
    s.sort_unstable();
    t.sort_unstable();
    let differs = s.iter().zip(&t).position(|(a, b)| a != b);
    // bez razlike je dodato slovo najveće, i stoji na kraju
    char::from(t[differs.unwrap_or(s.len())])
}
