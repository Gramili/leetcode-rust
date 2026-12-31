/// Nacrt oglasa.
pub struct Draft {
    text: String,
}

/// Objavljen oglas: deo adrese i tekst za arhivu.
pub struct Page {
    pub slug: String,
    pub text: String,
}

/// Deo adrese. Tip postoji da bi `From` imao svoj cilj.
pub struct Slug(pub String);

impl Draft {
    pub fn new(text: String) -> Draft {
        Draft { text }
    }
}

// Pogled na tekst.
impl AsRef<str> for Draft {
    fn as_ref(&self) -> &str {
        &self.text
    }
}

// Nova vrednost; nacrt ostaje.
impl From<&Draft> for Slug {
    fn from(draft: &Draft) -> Slug {
        Slug(draft.text.to_lowercase().replace(' ', "-"))
    }
}

// Predaja; nacrta posle nema.
impl From<Draft> for String {
    fn from(draft: Draft) -> String {
        draft.text
    }
}

/// Objavi nacrt, ili vrati prvu zabranjenu reč koja je u njemu.
pub fn publish(draft: Draft, banned: &[&str]) -> Result<Page, String> {
    for word in banned {
        if draft.as_ref().contains(word) {
            return Err(word.to_string());
        }
    }
    let Slug(slug) = Slug::from(&draft);
    let text = draft.into();
    Ok(Page { slug, text })
}
