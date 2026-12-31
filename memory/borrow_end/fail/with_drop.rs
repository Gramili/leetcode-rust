use std::cell::Cell;

struct Note<'a> {
    on: &'a str,
    seen: &'a Cell<usize>,
}

impl Drop for Note<'_> {
    fn drop(&mut self) {
        self.seen.set(self.on.chars().count());
    }
}

pub fn run(text: &str) -> String {
    let seen = Cell::new(0);
    let mut s = String::from(text);
    let note = Note {
        on: &s,
        seen: &seen,
    };
    let n = note.on.len();
    // note se u kodu više ne pominje.
    s.push('!');
    format!("{s} {n}")
} // a ovde radi njegov drop
