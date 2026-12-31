//! Gap buffer i spisak obrnutih izmena: uz svaki korak se pamti čime se
//! poništava. Izmena i poništavanje O(razdaljina od prethodne).

pub struct Editor {
    /// Tekst je `buf[..start]`, pa `buf[end..]`. Između je rupa.
    buf: Vec<u8>,
    start: usize,
    end: usize,
    undo: Vec<Step>,
    /// Kraj onoga što je upravo otkucano, ako se kucanje nastavlja.
    typing: Option<usize>,
}

/// Korak unazad: na mestu `at` izbaci `cut` bajtova i vrati `put`.
struct Step {
    at: usize,
    cut: usize,
    put: Vec<u8>,
}

impl Editor {
    pub fn new(text: String) -> Self {
        let end = text.len();
        Self {
            // Rupa je na kraju i prazna; raste pri prvom kucanju.
            buf: text.into_bytes(),
            start: end,
            end,
            undo: Vec::new(),
            typing: None,
        }
    }

    pub fn insert(&mut self, at: usize, text: &str) {
        self.replace(at, 0, text.as_bytes());
        match self.undo.last_mut() {
            // Nastavak kucanja samo produži poslednji korak.
            Some(step) if self.typing == Some(at) => step.cut += text.len(),
            _ => self.undo.push(Step {
                at,
                cut: text.len(),
                put: Vec::new(),
            }),
        }
        self.typing = Some(at + text.len());
    }

    /// Izbacuje bajtove od `from` do `to`.
    pub fn delete(&mut self, from: usize, to: usize) {
        // Izbačeni bajtovi će biti prepisani, pa moraju u spisak.
        let put = self.replace(from, to - from, &[]);
        self.undo.push(Step {
            at: from,
            cut: 0,
            put,
        });
        self.typing = None;
    }

    /// Vraća poslednji korak. `false` ako ga nema.
    pub fn undo(&mut self) -> bool {
        self.typing = None;
        let Some(step) = self.undo.pop() else {
            return false;
        };
        // Poništavanje je i samo izmena: rupa mora da dođe do nje.
        self.replace(step.at, step.cut, &step.put);
        true
    }

    /// Jedina izmena teksta. Vraća bajtove koje je izbacila.
    fn replace(&mut self, at: usize, cut: usize, put: &[u8]) -> Vec<u8> {
        self.bring_gap(at);
        let gone = self.buf[self.end..self.end + cut].to_vec();
        self.end += cut;
        if self.end - self.start < put.len() {
            self.grow(put.len());
        }
        let after = self.start + put.len();
        self.buf[self.start..after].copy_from_slice(put);
        self.start = after;
        gone
    }

    fn bring_gap(&mut self, at: usize) {
        let (start, end) = (self.start, self.end);
        // Prvi bajt iza mesta `at`; znak ne sme da se preseče.
        let place = if at < start { at } else { at + end - start };
        let next = self.buf.get(place);
        assert!(next.is_none_or(|b| b & 0xC0 != 0x80), "usred znaka");
        if at < start {
            self.end = end - (start - at);
            self.buf.copy_within(at..start, self.end);
        } else {
            self.end = end + (at - start);
            self.buf.copy_within(end..self.end, start);
        }
        self.start = at;
    }

    /// Nova rupa je srazmerna tekstu, da se ovo dešava retko.
    fn grow(&mut self, need: usize) {
        let len = self.buf.len() - (self.end - self.start);
        let gap = need + 16 + len / 8;
        let mut bigger = Vec::with_capacity(len + gap);
        bigger.extend_from_slice(&self.buf[..self.start]);
        bigger.resize(self.start + gap, 0);
        bigger.extend_from_slice(&self.buf[self.end..]);
        self.buf = bigger;
        self.end = self.start + gap;
    }

    pub fn text(&self) -> String {
        let parts = [&self.buf[..self.start], &self.buf[self.end..]];
        String::from_utf8(parts.concat()).expect("celi znaci")
    }
}
