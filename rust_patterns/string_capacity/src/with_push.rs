/// Reči u jedan red, dopisivanjem na kraj istog teksta.
pub fn line(words: &[&str]) -> String {
    // Prazan tekst još nema svoju memoriju.
    let mut line = String::new();
    for word in words {
        // Ako nema mesta, tekst sam pređe u bar dvostruko veći prostor.
        line.push_str(word);
        line.push(',');
    }
    line
}
