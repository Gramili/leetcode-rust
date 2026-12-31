use std::borrow::Cow;

pub fn run(text: &str) -> String {
    let s = String::from(text);
    let view: Cow<str> = Cow::Borrowed(&s);
    let ready: Cow<str> = Cow::Owned(String::from("nov"));
    // Isti poziv dvaput, a posao nije isti.
    let a: String = view.into_owned();
    let b: String = ready.into_owned();
    // Pogleda na s više nema, pa s sme da nestane.
    drop(s);
    format!("{a} {b}")
}
