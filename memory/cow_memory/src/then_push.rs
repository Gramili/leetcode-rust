use std::borrow::Cow;

pub fn run(text: &str) -> String {
    let s = String::from(text);
    let mut c: Cow<str> = Cow::Borrowed(&s);
    let copy: &mut String = c.to_mut();
    let before = copy.capacity();
    // Kopija je tačno po meri, pa za još jedan znak nema mesta.
    copy.push('!');
    let after = copy.capacity();
    format!("{c} {before} {after}")
}
