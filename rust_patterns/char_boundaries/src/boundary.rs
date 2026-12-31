/// Jedan red za tablu, od najviše `max` bajtova.
pub fn cut(text: &str, max: usize) -> &str {
    // Najdalja granica znaka koja nije iza `max`.
    // Za kraći tekst to je njegov kraj, pa `if` ne treba.
    let end = text.floor_char_boundary(max);
    &text[..end]
}

pub fn rows<'a>(names: &[&'a str], max: usize) -> Vec<&'a str> {
    names.iter().map(|name| cut(name, max)).collect()
}
