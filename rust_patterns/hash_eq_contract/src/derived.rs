use std::collections::HashMap;

/// Ime zaglavlja, zapisano onako kako je stiglo.
// Clippy ovaj par odbija; dozvoljen je samo da bi se kvar video.
#[allow(clippy::derived_hash_with_manual_eq)]
#[derive(Hash)]
pub struct Name(String);

impl PartialEq for Name {
    fn eq(&self, other: &Self) -> bool {
        // Velika i mala slova ne prave razliku.
        self.0.eq_ignore_ascii_case(&other.0)
    }
}

impl Eq for Name {}

pub type Headers = HashMap<Name, String>;

pub fn collect(pairs: &[(&str, &str)]) -> Headers {
    let mut headers = Headers::new();
    for &(name, value) in pairs {
        // Isto ime treba da zameni staru vrednost.
        headers.insert(Name(name.to_string()), value.to_string());
    }
    headers
}

pub fn find<'a>(headers: &'a Headers, wanted: &str) -> Option<&'a str> {
    let key = Name(wanted.to_string());
    headers.get(&key).map(String::as_str)
}
