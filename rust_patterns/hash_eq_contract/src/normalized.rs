use std::borrow::Borrow;
use std::collections::HashMap;

/// Ime zaglavlja. Unutra su uvek mala slova, i to sređuje samo `new`.
#[derive(Debug, Clone, PartialEq, Eq, Hash, PartialOrd, Ord)]
pub struct Name(String);

impl Name {
    pub fn new(text: &str) -> Self {
        Name(text.to_ascii_lowercase())
    }
}

/// Dozvoljeno, jer Name i njegov tekst imaju isti Eq, Ord i Hash.
impl Borrow<str> for Name {
    fn borrow(&self) -> &str {
        &self.0
    }
}

pub type Headers = HashMap<Name, String>;

pub fn collect(pairs: &[(&str, &str)]) -> Headers {
    let mut headers = Headers::new();
    for &(name, value) in pairs {
        headers.insert(Name::new(name), value.to_string());
    }
    headers
}

/// Tekst spolja: prvo postaje Name, pa se traži.
pub fn find<'a>(headers: &'a Headers, wanted: &str) -> Option<&'a str> {
    let key = Name::new(wanted);
    headers.get(&key).map(String::as_str)
}

/// Ime koje pišemo mi, već malim slovima: bez pravljenja ključa.
pub fn host(headers: &Headers) -> Option<&str> {
    headers.get("host").map(String::as_str)
}
