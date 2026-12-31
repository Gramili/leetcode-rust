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

    // „Neka bude String, zatrebaće nekome.“ Ime o tome ćuti.
    pub fn text(&self) -> String {
        self.text.clone()
    }

    pub fn slug(&self) -> String {
        self.text.to_lowercase().replace(' ', "-")
    }
}

/// Objavi nacrt, ili vrati prvu zabranjenu reč koja je u njemu.
pub fn publish(draft: Draft, banned: &[&str]) -> Result<Page, String> {
    for word in banned {
        // Poziv liči na čitanje polja, pa ne deluje skupo u petlji.
        if draft.text().contains(word) {
            return Err(word.to_string());
        }
    }
    let slug = draft.slug();
    // Nacrt više nikome ne treba, a tekst se opet kopira.
    let text = draft.text();
    Ok(Page { slug, text })
}
