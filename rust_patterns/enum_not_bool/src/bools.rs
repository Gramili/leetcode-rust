/// Ono što je u fajlu: tekst, i da li je sažet.
#[derive(Clone, Debug, PartialEq)]
pub struct File {
    pub text: String,
    pub zipped: bool,
}

/// Mesto na disku: prazno, ili sa starim fajlom.
pub type Slot = Option<File>;

/// Kućice sa ekrana, redom kojim tamo stoje.
pub struct Form {
    pub replace: bool,
    pub zip: bool,
}

#[derive(Debug, PartialEq)]
pub enum Reply {
    Saved,
    Refused,
}

fn save(slot: &mut Slot, text: &str, zip: bool, replace: bool) -> Reply {
    // Stari fajl se dira samo uz izričitu dozvolu.
    if slot.is_some() && !replace {
        return Reply::Refused;
    }
    let text = text.to_string();
    *slot = Some(File { text, zipped: zip });
    Reply::Saved
}

pub fn submit(slot: &mut Slot, text: &str, form: &Form) -> Reply {
    // Redom kao na ekranu. Oba su bool, pa se prevodi.
    save(slot, text, form.replace, form.zip)
}
