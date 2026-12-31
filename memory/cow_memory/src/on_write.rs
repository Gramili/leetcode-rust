use std::borrow::Cow;

pub fn run(text: &str) -> String {
    let s = String::from(text);
    let mut c: Cow<str> = Cow::Borrowed(&s);
    for at in 0..s.len() {
        if s.as_bytes()[at] == b'_' {
            // Prvi poziv pravi kopiju, a svaki sledeći je zatekne.
            c.to_mut().replace_range(at..at + 1, "-");
        }
    }
    let owned = matches!(c, Cow::Owned(_));
    format!("{c} {owned}")
}
