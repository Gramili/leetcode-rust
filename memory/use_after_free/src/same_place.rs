pub fn run(text: &str) -> String {
    let note = Box::new(*b"sastanak");
    let old = &raw const *note;
    drop(note);
    let pass = Box::new(eight(text));
    let new = &raw const *pass;
    // Porede se samo brojevi mesta. Kroz old se ne čita ništa.
    let same = old.addr() == new.addr();
    format!("isto mesto: {same}")
}

/// Reč na osam mesta, dopunjena tačkama.
fn eight(text: &str) -> [u8; 8] {
    let mut letters = [b'.'; 8];
    letters[..text.len()].copy_from_slice(text.as_bytes());
    letters
}
