/// Nacrt oglasa.
pub struct Draft {
    text: String,
}

/// Objavljen oglas: deo adrese i tekst za arhivu.
pub struct Page {
    pub slug: String,
    pub text: String,
}

impl Draft {
    pub fn new(text: String) -> Draft {
        Draft { text }
    }

    /// Pogled na tekst. Ništa se ne kopira.
    pub fn as_str(&self) -> &str {
        &self.text
    }

    /// Deo adrese. Svaki poziv pravi nov tekst.
    pub fn to_slug(&self) -> String {
        self.text.to_lowercase().replace(' ', "-")
    }

    /// Preda tekst pozivaocu. Nacrt posle toga ne postoji.
    pub fn into_string(self) -> String {
        self.text
    }
}

/// Objavi nacrt, ili vrati prvu zabranjenu reč koja je u njemu.
pub fn publish(draft: Draft, banned: &[&str]) -> Result<Page, String> {
    for word in banned {
        if draft.as_str().contains(word) {
            return Err(word.to_string());
        }
    }
    // Prvo ono što nacrt samo čita, pa tek onda predaja.
    let slug = draft.to_slug();
    let text = draft.into_string();
    Ok(Page { slug, text })
}
