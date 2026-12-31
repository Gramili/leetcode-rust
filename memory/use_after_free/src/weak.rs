use std::rc::Rc;

pub fn run(text: &str) -> String {
    let note = Rc::new(*b"sastanak");
    let old = Rc::downgrade(&note);
    drop(note);
    let pass = Rc::new(eight(text));
    // Umesto čitanja na slepo, prvo pitanje: ima li koga?
    let alive = old.upgrade().is_some();
    let same = old.as_ptr() == Rc::as_ptr(&pass);
    format!("postoji: {alive}, isto mesto: {same}")
}

/// Reč na osam mesta, dopunjena tačkama.
fn eight(text: &str) -> [u8; 8] {
    let mut letters = [b'.'; 8];
    letters[..text.len()].copy_from_slice(text.as_bytes());
    letters
}
