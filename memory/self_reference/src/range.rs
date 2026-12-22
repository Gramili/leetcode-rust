use std::ops::Range;

struct Note {
    text: String,
    first: Range<usize>,
}

impl Note {
    fn new(text: &str) -> Note {
        let end = text.find(' ').unwrap_or(text.len());
        // Umesto adrese se pamti od kog do kog mesta ide reč.
        Note {
            text: String::from(text),
            first: 0..end,
        }
    }

    fn first(&self) -> &str {
        // Pogled nastaje tek sada, i traje koliko i ova pozajmica.
        &self.text[self.first.clone()]
    }
}

pub fn run(text: &str) -> String {
    let note = Note::new(text);
    let mut moved = note;
    moved.text.push('!');
    format!("{} {}", moved.first(), moved.text)
}
