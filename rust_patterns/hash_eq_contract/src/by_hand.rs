use std::collections::HashMap;
use std::hash::{Hash, Hasher};

/// Ime zaglavlja, zapisano onako kako je stiglo.
pub struct Name(String);

impl PartialEq for Name {
    fn eq(&self, other: &Self) -> bool {
        self.0.eq_ignore_ascii_case(&other.0)
    }
}

impl Eq for Name {}

impl Hash for Name {
    fn hash<H: Hasher>(&self, state: &mut H) {
        // Heširaju se ista slova koja poredi i eq: sva mala.
        for byte in self.0.bytes() {
            state.write_u8(byte.to_ascii_lowercase());
        }
        // Oznaka kraja, da se („ab“, „c“) i („a“, „bc“) razlikuju.
        state.write_u8(0xff);
    }
}

impl Name {
    /// Tekst kakav je stigao, za ispis.
    pub fn as_str(&self) -> &str {
        &self.0
    }
}

pub type Headers = HashMap<Name, String>;

pub fn collect(pairs: &[(&str, &str)]) -> Headers {
    let mut headers = Headers::new();
    for &(name, value) in pairs {
        // Kad ime već postoji, menja se vrednost, a stari ključ ostaje.
        headers.insert(Name(name.to_string()), value.to_string());
    }
    headers
}

pub fn find<'a>(headers: &'a Headers, wanted: &str) -> Option<&'a str> {
    let key = Name(wanted.to_string());
    headers.get(&key).map(String::as_str)
}
