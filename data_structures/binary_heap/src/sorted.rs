//! Red po važnosti u uređenom nizu: najveći je na kraju, a ubacivanje
//! pomera sve veće od novog.
//! push O(n), pop O(1).

pub struct Line<T> {
    /// Od najmanjeg do najvećeg, pa je najveći tamo gde je vađenje jeftino.
    items: Vec<T>,
}

impl<T: Ord> Line<T> {
    pub fn new() -> Self {
        Self { items: Vec::new() }
    }

    pub fn push(&mut self, item: T) {
        // Mesto se nađe polovljenjem: prvo na kom stoji nešto veće.
        let at = self.items.partition_point(|other| *other <= item);
        // Sve od tog mesta do kraja pomeri se za jedno polje udesno.
        self.items.insert(at, item);
    }

    pub fn pop(&mut self) -> Option<T> {
        // Sa kraja niza se uzima bez pomeranja.
        self.items.pop()
    }
}

impl<T: Ord> Default for Line<T> {
    fn default() -> Self {
        Self::new()
    }
}

impl<T: Ord> From<Vec<T>> for Line<T> {
    /// Kad svi stignu zajedno, jedno uređivanje zameni n ubacivanja.
    fn from(mut items: Vec<T>) -> Self {
        items.sort_unstable();
        Self { items }
    }
}
