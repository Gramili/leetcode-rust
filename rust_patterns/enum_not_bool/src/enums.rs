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

/// Šta sa fajlom koji već postoji.
#[derive(Clone, Copy, Debug, PartialEq)]
pub enum Existing {
    Keep,
    Replace,
}

/// Kako se tekst zapisuje.
#[derive(Clone, Copy, Debug, PartialEq)]
pub enum Packing {
    Plain,
    Zip,
}

pub fn save(
    slot: &mut Slot,
    text: &str,
    // Svako pitanje ima svoj tip, pa mesta ne mogu da se zamene.
    packing: Packing,
    existing: Existing,
) -> Reply {
    match (&slot, existing) {
        (Some(_), Existing::Keep) => return Reply::Refused,
        (Some(_), Existing::Replace) | (None, _) => {}
    }
    let zipped = match packing {
        Packing::Plain => false,
        Packing::Zip => true,
    };
    let text = text.to_string();
    *slot = Some(File { text, zipped });
    Reply::Saved
}

pub fn submit(slot: &mut Slot, text: &str, form: &Form) -> Reply {
    // Kućica dobija značenje ovde, jednom, dok joj se zna ime.
    let existing = match form.replace {
        true => Existing::Replace,
        false => Existing::Keep,
    };
    let packing = match form.zip {
        true => Packing::Zip,
        false => Packing::Plain,
    };
    save(slot, text, packing, existing)
}
