//! Niz komada: tekst u mnogo kratkih `String`-ova, jedan do drugog.
//! Izmena O(broj komada + MAX), jer se komad traži redom od početka.

/// Komad ima najviše `MAX` bajtova; `MAX` je bar 6.
pub struct Chunks<const MAX: usize = 1024> {
    /// Uvek bar jedan komad, makar i prazan.
    pieces: Vec<String>,
}

impl<const MAX: usize> Chunks<MAX> {
    pub fn new(text: &str) -> Self {
        let mut pieces = Vec::new();
        chop(text, MAX, &mut pieces);
        Self { pieces }
    }

    /// Redni broj komada i mesto u njemu.
    fn find(&self, mut at: usize) -> (usize, usize) {
        let last = self.pieces.len() - 1;
        for (i, piece) in self.pieces[..last].iter().enumerate() {
            if at <= piece.len() {
                return (i, at);
            }
            // Traženo mesto je dalje, pa se ovaj komad samo preskoči.
            at -= piece.len();
        }
        (last, at)
    }

    pub fn char_at(&self, at: usize) -> Option<char> {
        let (i, inner) = self.find(at);
        // Kraj jednog komada je isto mesto kao početak sledećeg.
        let mut rest = self.pieces[i].get(inner..)?.chars();
        let next = || self.pieces.get(i + 1)?.chars().next();
        rest.next().or_else(next)
    }

    pub fn insert(&mut self, at: usize, text: &str) {
        let (i, inner) = self.find(at);
        self.pieces[i].insert_str(inner, text);
        if self.pieces[i].len() > MAX {
            // Prevelik komad se podeli, a opisi svih iza njega se pomere.
            let mut parts = Vec::new();
            chop(&self.pieces[i], MAX, &mut parts);
            self.pieces.splice(i..=i, parts);
        }
    }

    /// Seče tekst na mestu `at` i vraća redni broj komada koji tu počinje.
    fn split(&mut self, at: usize) -> usize {
        let (i, inner) = self.find(at);
        if inner == 0 {
            return i;
        }
        let rest = self.pieces[i].split_off(inner);
        if !rest.is_empty() {
            self.pieces.insert(i + 1, rest);
        }
        i + 1
    }

    /// Vadi bajtove od `from` do `to`. Celi komadi izlaze bez prepisivanja.
    pub fn cut(&mut self, from: usize, to: usize) -> Vec<String> {
        let first = self.split(from);
        let last = self.split(to);
        let out = self.pieces.drain(first..last).collect();
        self.merge(first, first);
        out
    }

    pub fn paste(&mut self, at: usize, pieces: Vec<String>) {
        let first = self.split(at);
        let last = first + pieces.len();
        self.pieces.splice(first..first, pieces);
        self.merge(first, last);
    }

    /// Spaja susede koji zajedno staju u jedan, da se tekst ne usitni.
    fn merge(&mut self, first: usize, last: usize) {
        for i in (first.saturating_sub(1)..=last + 1).rev() {
            if i == 0 || i >= self.pieces.len() {
                continue;
            }
            if self.pieces[i - 1].len() + self.pieces[i].len() <= MAX {
                let next = self.pieces.remove(i);
                self.pieces[i - 1].push_str(&next);
            }
        }
        if self.pieces.is_empty() {
            self.pieces.push(String::new());
        }
    }

    pub fn pieces(&self) -> impl Iterator<Item = &str> {
        self.pieces.iter().map(String::as_str)
    }

    pub fn text(&self) -> String {
        self.pieces.concat()
    }
}

/// Polovi tekst dok svaki deo ne stane u `max` bajtova.
fn chop(text: &str, max: usize, out: &mut Vec<String>) {
    if text.len() <= max {
        return out.push(text.to_string());
    }
    let mut half = text.len() / 2;
    // Usred znaka se ne seče, nego tek iza njega.
    while !text.is_char_boundary(half) {
        half += 1;
    }
    chop(&text[..half], max, out);
    chop(&text[half..], max, out);
}
