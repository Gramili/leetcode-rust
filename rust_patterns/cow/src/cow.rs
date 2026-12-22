use std::borrow::Cow;

/// Menja znakove koje bi pregledač pročitao kao HTML.
/// Nov tekst pravi samo ako zaista ima šta da se promeni.
pub fn escape(text: &str) -> Cow<'_, str> {
    let special = |b| matches!(b, b'&' | b'<');
    let Some(first) = text.bytes().position(special) else {
        // Nema šta da se menja: vraća se pogled na isti tekst.
        return Cow::Borrowed(text);
    };
    // Sve pre prvog posebnog znaka je čisto i prepisuje se odjednom.
    let (clean, rest) = text.split_at(first);
    let mut out = String::with_capacity(text.len());
    out.push_str(clean);
    for c in rest.chars() {
        match c {
            '&' => out.push_str("&amp;"),
            '<' => out.push_str("&lt;"),
            _ => out.push(c),
        }
    }
    Cow::Owned(out)
}

/// Rezultat pozajmljuje `texts`, pa ne može da ga nadživi.
pub fn escape_all(texts: &[String]) -> Vec<Cow<'_, str>> {
    texts.iter().map(|text| escape(text)).collect()
}
