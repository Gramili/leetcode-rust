use std::borrow::Cow;

pub fn run(text: &str) -> String {
    let s = String::from(text);
    let view: Cow<str> = Cow::Borrowed(&s);
    let own: Cow<str> = Cow::Owned(String::from(text));
    // Oba se čitaju isto, iako slova stoje na dva mesta.
    let same = view == own;
    format!("{same} {} {}", size_of_val(&view), size_of_val(&own))
}
