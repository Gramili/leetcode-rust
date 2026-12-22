struct Note<'a> {
    letters: [u8; 12],
    first: &'a [u8],
}

pub fn run(text: &str) -> String {
    let mut note = Note { letters: [b'.'; 12], first: &[] };
    note.letters[..text.len()].copy_from_slice(text.as_bytes());
    let end = text.find(' ').unwrap_or(text.len());
    // Pogled na polje iste strukture. Dovde još prolazi.
    note.first = &note.letters[..end];
    // Slova sele na novo mesto, a adresa u first se ne menja.
    let moved = note;
    String::from_utf8_lossy(moved.first).into_owned()
}
