use std::borrow::Cow;

pub fn run(text: &str) -> String {
    let s = String::from(text);
    let view: Cow<str> = Cow::Borrowed(&s);
    let ready: Cow<str> = Cow::Owned(String::from("nov"));
    let view2 = view.clone();
    let ready2 = ready.clone();
    // Porede se adrese slova, a ne sama slova.
    let same_view = view2.as_ptr() == view.as_ptr();
    let same_ready = ready2.as_ptr() == ready.as_ptr();
    format!("{same_view} {same_ready}")
}
