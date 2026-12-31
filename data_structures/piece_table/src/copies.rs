//! Tekst je jedan `String`, a pre svakog koraka se sačuva ceo.
//! Izmena O(n), poništavanje O(1), memorija O(n) po koraku.

pub struct Editor {
    text: String,
    /// Ceo tekst pre svakog koraka koji može da se poništi.
    before: Vec<String>,
    /// Kraj onoga što je upravo otkucano, ako se kucanje nastavlja.
    typing: Option<usize>,
}

impl Editor {
    pub fn new(text: String) -> Self {
        Self {
            text,
            before: Vec::new(),
            typing: None,
        }
    }

    pub fn insert(&mut self, at: usize, text: &str) {
        // Slova otkucana jedno za drugim su jedan korak.
        if self.typing != Some(at) {
            self.before.push(self.text.clone());
        }
        self.text.insert_str(at, text);
        self.typing = Some(at + text.len());
    }

    /// Izbacuje bajtove od `from` do `to`.
    pub fn delete(&mut self, from: usize, to: usize) {
        self.before.push(self.text.clone());
        self.text.replace_range(from..to, "");
        self.typing = None;
    }

    /// Vraća poslednji korak. `false` ako ga nema.
    pub fn undo(&mut self) -> bool {
        self.typing = None;
        let Some(text) = self.before.pop() else {
            return false;
        };
        self.text = text;
        true
    }

    pub fn text(&self) -> String {
        self.text.clone()
    }
}
