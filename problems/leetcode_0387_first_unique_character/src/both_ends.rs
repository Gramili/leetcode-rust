//! Slovo po slovo azbuke: jedinstveno je ako mu je prvo mesto i poslednje.

/// `best` je najranije do sada nađeno jedinstveno slovo.
pub fn first_uniq_char(s: String) -> i32 {
    // nijedno mesto nije toliko veliko, pa dužina znači „nije nađeno“
    let mut best = s.len();
    for letter in 'a'..='z' {
        // slova koje se ne javlja nema ni na jednom kraju
        let Some(first) = s.find(letter) else {
            continue;
        };
        if s.rfind(letter) == Some(first) {
            // azbuka ne ide redom teksta, pa se traži najmanje mesto
            best = best.min(first);
        }
    }
    if best < s.len() { best as i32 } else { -1 }
}
