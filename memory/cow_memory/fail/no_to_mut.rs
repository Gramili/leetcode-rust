use std::borrow::Cow;

pub fn run(text: &str) -> String {
    let s = String::from(text);
    let mut c: Cow<str> = Cow::Borrowed(&s);
    // Fali to_mut: slova na koja c pokazuje možda nisu njegova.
    c.make_ascii_uppercase();
    format!("{c} {s}")
}
