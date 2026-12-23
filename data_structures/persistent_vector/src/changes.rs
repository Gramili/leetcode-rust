//! Pamte se početni niz i spisak izmena. Verzija je mesto u spisku.

pub struct History<T> {
    base: Vec<T>,
    /// Mesto i nova vrednost, redom kako su izmene stizale.
    changes: Vec<(usize, T)>,
    len: usize,
    /// Za svaku verziju: koliko je tada bilo izmena i elemenata.
    saved: Vec<(usize, usize)>,
}

impl<T: Clone> History<T> {
    pub fn new(items: Vec<T>) -> Self {
        Self {
            len: items.len(),
            base: items,
            changes: Vec::new(),
            saved: Vec::new(),
        }
    }

    /// Čuva sadašnje stanje i vraća redni broj te verzije.
    pub fn save(&mut self) -> usize {
        // Dva broja, ma koliki bio niz.
        self.saved.push((self.changes.len(), self.len));
        self.saved.len() - 1
    }

    /// Menja element. `false` ako tog mesta nema.
    pub fn set(&mut self, at: usize, value: T) -> bool {
        let known = at < self.len;
        if known {
            // Početni niz se ne dira. Izmena se samo dopiše.
            self.changes.push((at, value));
        }
        known
    }

    pub fn push(&mut self, value: T) {
        // Nov element je izmena mesta odmah iza kraja.
        self.changes.push((self.len, value));
        self.len += 1;
    }

    /// Element sadašnjeg stanja.
    pub fn now(&self, at: usize) -> Option<&T> {
        self.find(self.changes.len(), at)
    }

    /// Element sačuvane verzije.
    pub fn version(&self, version: usize, at: usize) -> Option<&T> {
        let &(count, len) = self.saved.get(version)?;
        if at < len { self.find(count, at) } else { None }
    }

    /// Važi poslednja izmena tog mesta među prvih `count`.
    fn find(&self, count: usize, at: usize) -> Option<&T> {
        let old = self.changes[..count].iter().rev();
        match old.into_iter().find(|change| change.0 == at) {
            Some(change) => Some(&change.1),
            // Mesto nije menjano, pa važi početna vrednost.
            None => self.base.get(at),
        }
    }

    /// Ceo niz sadašnjeg stanja: početni, pa sve izmene redom.
    pub fn to_vec(&self) -> Vec<T> {
        let mut items = self.base.clone();
        for (at, value) in &self.changes {
            if *at < items.len() {
                items[*at] = value.clone();
            } else {
                items.push(value.clone());
            }
        }
        items
    }

    /// Zaboravlja sve verzije, a sadašnje stanje postaje početno.
    pub fn forget(&mut self) {
        for (at, value) in self.changes.drain(..) {
            if at < self.base.len() {
                self.base[at] = value;
            } else {
                self.base.push(value);
            }
        }
        self.saved.clear();
    }
}
