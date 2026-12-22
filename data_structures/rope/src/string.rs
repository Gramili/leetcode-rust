//! Tekst u jednom `String`-u: svaka izmena pomera sve iza sebe.
//! Umetanje, isecanje i premeštanje O(n), čitanje znaka O(1).

pub struct Text {
    text: String,
}

impl Text {
    pub fn new(text: &str) -> Self {
        Self {
            text: text.to_string(),
        }
    }

    pub fn char_at(&self, at: usize) -> Option<char> {
        // Mesto je redni broj bajta, pa se do njega dolazi odmah.
        self.text.get(at..)?.chars().next()
    }

    pub fn insert(&mut self, at: usize, text: &str) {
        // Ceo ostatak prvo ide udesno, za dužinu novog teksta.
        self.text.insert_str(at, text);
    }

    /// Vadi bajtove od `from` do `to` i vraća ih kao poseban tekst.
    pub fn cut(&mut self, from: usize, to: usize) -> String {
        // Isečak se prepiše napolje, a ostatak dođe na njegovo mesto.
        self.text.drain(from..to).collect()
    }

    pub fn paste(&mut self, at: usize, piece: String) {
        self.text.insert_str(at, &piece);
    }

    pub fn as_str(&self) -> &str {
        &self.text
    }

    pub fn text(&self) -> String {
        self.text.clone()
    }
}
