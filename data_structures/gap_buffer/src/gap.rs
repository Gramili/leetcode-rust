//! Gap buffer: slobodan prostor stoji usred teksta, baš gde se kuca.
//! Slovo O(1) amortizovano, a posle skoka O(razdaljina).

pub struct Editor {
    /// Tekst je `buf[..start]`, pa `buf[end..]`. Između je rupa.
    buf: Vec<u8>,
    start: usize,
    end: usize,
    /// Mesto u tekstu, kao da rupe nema.
    cursor: usize,
}

const MIN_GAP: usize = 4;

impl Editor {
    pub fn new(text: &str) -> Self {
        // Rupa je na početku, a tekst odmah iza nje.
        let mut buf = vec![0; MIN_GAP];
        buf.extend_from_slice(text.as_bytes());
        Self {
            buf,
            start: 0,
            end: MIN_GAP,
            cursor: 0,
        }
    }

    pub fn len(&self) -> usize {
        self.buf.len() - (self.end - self.start)
    }

    pub fn is_empty(&self) -> bool {
        self.len() == 0
    }

    /// Kursor se samo zapamti. Rupa kreće tek kad treba nešto izmeniti.
    pub fn move_to(&mut self, at: usize) {
        // Mesto iza rupe je u nizu dalje za njenu širinu.
        let gap = self.end - self.start;
        let place = if at < self.start { at } else { at + gap };
        // Kraj teksta, ili bajt kojim neki znak počinje.
        let first = self.buf.get(place).is_none_or(|&b| starts_char(b));
        assert!(at <= self.len() && first, "usred znaka");
        self.cursor = at;
    }

    /// Dovodi rupu do kursora: pomera se samo ono što je između njih.
    fn bring_gap(&mut self) {
        let (at, start, end) = (self.cursor, self.start, self.end);
        if at < start {
            let count = start - at;
            self.buf.copy_within(at..start, end - count);
            (self.start, self.end) = (at, end - count);
        } else {
            let count = at - start;
            self.buf.copy_within(end..end + count, start);
            (self.start, self.end) = (at, end + count);
        }
    }

    /// Rupa je premala, pa se pravi nova, srazmerna tekstu.
    fn grow(&mut self) {
        let gap = MIN_GAP + self.len() / 4;
        let mut bigger = Vec::with_capacity(self.len() + gap);
        bigger.extend_from_slice(&self.buf[..self.start]);
        bigger.resize(self.start + gap, 0);
        bigger.extend_from_slice(&self.buf[self.end..]);
        self.buf = bigger;
        self.end = self.start + gap;
    }

    pub fn insert(&mut self, c: char) {
        self.bring_gap();
        let mut space = [0; 4];
        // Znak je od jednog do četiri bajta, i svi idu zajedno.
        let bytes = c.encode_utf8(&mut space).as_bytes();
        if self.end - self.start < bytes.len() {
            self.grow();
        }
        let after = self.start + bytes.len();
        self.buf[self.start..after].copy_from_slice(bytes);
        self.start = after;
        self.cursor = after;
    }

    /// Briše znak levo od kursora. `false` ako ga nema.
    pub fn backspace(&mut self) -> bool {
        self.bring_gap();
        let before = &self.buf[..self.start];
        let Some(at) = before.iter().rposition(|&b| starts_char(b)) else {
            return false;
        };
        // Ništa se ne briše: rupa se proširi preko bajtova tog znaka.
        (self.start, self.cursor) = (at, at);
        true
    }

    /// Dva dela teksta, bez ijedne kopije. Dovoljno za upis u datoteku.
    pub fn halves(&self) -> (&[u8], &[u8]) {
        (&self.buf[..self.start], &self.buf[self.end..])
    }

    pub fn text(&self) -> String {
        let (before, after) = self.halves();
        // Provera prolazi kroz ceo tekst, jer Vec<u8> ne obećava UTF-8.
        String::from_utf8([before, after].concat()).expect("celi znaci")
    }
}

/// U UTF-8 svaki bajt oblika 10xxxxxx nastavlja znak; ostali ga počinju.
fn starts_char(byte: u8) -> bool {
    byte & 0b1100_0000 != 0b1000_0000
}
