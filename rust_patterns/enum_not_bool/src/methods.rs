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

fn write(slot: &mut Slot, text: &str, zipped: bool) -> Reply {
    let text = text.to_string();
    *slot = Some(File { text, zipped });
    Reply::Saved
}

/// Upis samo ako fajla još nema.
pub fn save_new(slot: &mut Slot, text: &str) -> Reply {
    match slot {
        Some(_) => Reply::Refused,
        None => write(slot, text, false),
    }
}

/// Isto to, sažeto.
pub fn save_new_zipped(slot: &mut Slot, text: &str) -> Reply {
    match slot {
        Some(_) => Reply::Refused,
        None => write(slot, text, true),
    }
}

/// Upis i preko starog fajla.
pub fn replace(slot: &mut Slot, text: &str) -> Reply {
    write(slot, text, false)
}

/// Isto to, sažeto.
pub fn replace_zipped(slot: &mut Slot, text: &str) -> Reply {
    write(slot, text, true)
}

pub fn submit(slot: &mut Slot, text: &str, form: &Form) -> Reply {
    // Svaki par kućica ima svoju funkciju.
    match (form.replace, form.zip) {
        (false, false) => save_new(slot, text),
        (false, true) => save_new_zipped(slot, text),
        (true, false) => replace(slot, text),
        (true, true) => replace_zipped(slot, text),
    }
}
