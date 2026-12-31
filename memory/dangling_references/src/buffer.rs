pub fn run(text: &str) -> String {
    let mut buf = String::with_capacity(12);
    let short = code_of(text, &mut buf);
    format!("{short}!")
}

// Oznaka vezuje rezultat za buf, a ne za text.
pub fn code_of<'a>(text: &str, buf: &'a mut String) -> &'a str {
    buf.clear();
    buf.push_str(text);
    buf.make_ascii_uppercase();
    &buf[..buf.len().min(3)]
}
