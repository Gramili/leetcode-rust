use std::ffi::CString;

pub fn run(text: &str) -> String {
    let p = CString::new(text).unwrap().as_ptr();
    let other = CString::new("drugi").unwrap();
    // Porede se samo brojevi mesta. Kroz p se ne čita ništa.
    let same = p.addr() == other.as_ptr().addr();
    format!("p vodi u tekst drugi: {same}")
}
