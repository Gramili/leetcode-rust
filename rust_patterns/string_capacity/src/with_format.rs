/// Reči u jedan red, svaka sa zarezom iza. Svaki krug pravi nov tekst.
pub fn line(words: &[&str]) -> String {
    let mut line = String::new();
    for word in words {
        // Sve dosad napisano prepisuje se u nov tekst, pa se stari baca.
        line = format!("{line}{word},");
    }
    line
}
