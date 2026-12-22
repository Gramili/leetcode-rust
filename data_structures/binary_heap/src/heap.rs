//! Binarna gomila: potpuno stablo zapisano u običnom nizu, u kom nijedno
//! dete nije veće od svog roditelja.
//! push O(log n), pop O(log n), pogled na vrh O(1), pravljenje O(n).

pub struct Heap<T> {
    /// Deca polja i su na 2i + 1 i 2i + 2; strelice se nigde ne čuvaju.
    items: Vec<T>,
}

impl<T: Ord> Heap<T> {
    pub fn new() -> Self {
        Self { items: Vec::new() }
    }

    /// Najveći, bez vađenja.
    pub fn peek(&self) -> Option<&T> {
        self.items.first()
    }

    pub fn push(&mut self, item: T) {
        // Kraj niza je jedino mesto koje stablu ne pravi rupu.
        self.items.push(item);
        let mut at = self.items.len() - 1;
        // Pravilo može da bude narušeno samo između njega i roditelja.
        while at > 0 {
            let up = (at - 1) / 2;
            if self.items[at] <= self.items[up] {
                break;
            }
            self.items.swap(at, up);
            at = up;
        }
    }

    pub fn pop(&mut self) -> Option<T> {
        if self.items.is_empty() {
            return None;
        }
        // Vrh izlazi, a na njegovo mesto dolazi poslednji iz niza.
        let top = self.items.swap_remove(0);
        self.sink(0);
        Some(top)
    }

    /// Spušta element dok ispod sebe ima nekog većeg.
    fn sink(&mut self, mut at: usize) {
        loop {
            let mut child = 2 * at + 1;
            if child >= self.items.len() {
                break;
            }
            // Gore sme samo veće dete: ono mora da bude iznad drugog.
            let next = self.items.get(child + 1);
            if next.is_some_and(|other| *other > self.items[child]) {
                child += 1;
            }
            if self.items[child] <= self.items[at] {
                break;
            }
            self.items.swap(at, child);
            at = child;
        }
    }
}

impl<T: Ord> Default for Heap<T> {
    fn default() -> Self {
        Self::new()
    }
}

impl<T: Ord> From<Vec<T>> for Heap<T> {
    /// Svi odjednom, u O(n): od poslednjeg roditelja ka vrhu.
    fn from(items: Vec<T>) -> Self {
        let mut heap = Self { items };
        // Druga polovina su listovi; oni nemaju kuda da tonu.
        for at in (0..heap.items.len() / 2).rev() {
            heap.sink(at);
        }
        heap
    }
}
