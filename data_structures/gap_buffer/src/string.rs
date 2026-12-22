//! Tekst u jednom `String`-u: umetanje pomera sve iza kursora.
//! Slovo O(n), pomeranje kursora O(1).

pub struct Editor {
    text: String,
    /// Mesto kursora u bajtovima, uvek na granici između dva znaka.
    cursor: usize,
}

impl Editor {
    pub fn new(text: &str) -> Self {
        Self {
            text: text.to_string(),
            cursor: 0,
        }
    }

    pub fn move_to(&mut self, at: usize) {
        assert!(self.text.is_char_boundary(at), "usred znaka");
        self.cursor = at;
    }

    pub fn insert(&mut self, c: char) {
        // Ceo ostatak teksta prvo odlazi udesno, da napravi mesto.
        self.text.insert(self.cursor, c);
        self.cursor += c.len_utf8();
    }

    /// Briše znak levo od kursora. `false` ako ga nema.
    pub fn backspace(&mut self) -> bool {
        let before = &self.text[..self.cursor];
        let Some(c) = before.chars().next_back() else {
            return false;
        };
        self.cursor -= c.len_utf8();
        // A sada ceo ostatak ide ulevo, da popuni prazninu.
        self.text.remove(self.cursor);
        true
    }

    pub fn text(&self) -> String {
        self.text.clone()
    }
}
