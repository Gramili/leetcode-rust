/// Menja znakove koje bi pregledač pročitao kao HTML. Uvek nov tekst.
pub fn escape(text: &str) -> String {
    let mut out = String::with_capacity(text.len());
    for c in text.chars() {
        match c {
            '&' => out.push_str("&amp;"),
            '<' => out.push_str("&lt;"),
            // Najčešći slučaj: znak se samo prepiše.
            _ => out.push(c),
        }
    }
    out
}

/// Po jedan nov tekst za svaki komentar, i za onaj koji je već čist.
pub fn escape_all(texts: &[String]) -> Vec<String> {
    texts.iter().map(|text| escape(text)).collect()
}
