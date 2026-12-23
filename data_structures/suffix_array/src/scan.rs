//! Pretraga bez pripreme: `str::find` za svaku reč, od početka teksta.
//! Priprema je kopija teksta, a pitanje O(n) za svaku reč.

pub struct Text {
    text: String,
}

impl Text {
    pub fn new(text: &str) -> Self {
        Self {
            text: text.to_string(),
        }
    }

    /// Mesta (u bajtovima) na kojima reč počinje, i ona koja se preklapaju.
    pub fn find_all(&self, word: &str) -> Vec<usize> {
        let mut places = Vec::new();
        // Prazna reč nema prvo slovo, a ni smislen odgovor.
        let Some(first) = word.chars().next() else {
            return places;
        };
        let mut from = 0;
        while let Some(skipped) = self.text[from..].find(word) {
            let at = from + skipped;
            places.push(at);
            // Samo jedno slovo dalje, da se ne preskoči preklopljena reč.
            from = at + first.len_utf8();
        }
        places
    }
}
