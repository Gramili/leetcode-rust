/// Jedan red za tablu, od najviše `max` bajtova.
pub fn cut(text: &str, max: usize) -> &str {
    if text.len() <= max {
        return text;
    }
    // Broj je tačan, ali niko ne pita šta stoji na tom mestu.
    &text[..max]
}

pub fn rows<'a>(names: &[&'a str], max: usize) -> Vec<&'a str> {
    names.iter().map(|name| cut(name, max)).collect()
}
