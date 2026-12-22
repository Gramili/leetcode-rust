/// Dopisuje sređen komentar na kraj teksta koji pripada pozivaocu.
pub fn escape_into(out: &mut String, text: &str) {
    for c in text.chars() {
        match c {
            '&' => out.push_str("&amp;"),
            '<' => out.push_str("&lt;"),
            _ => out.push(c),
        }
    }
}

/// Cela strana u jednom tekstu, svaki komentar u svom redu.
pub fn page(texts: &[String]) -> String {
    // Zbir dužina je donja granica; svaka zamena doda još malo.
    let size = texts.iter().map(|text| text.len() + 1).sum();
    let mut out = String::with_capacity(size);
    for text in texts {
        escape_into(&mut out, text);
        out.push('\n');
    }
    out
}
