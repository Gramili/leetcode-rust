//! Svi podskupovi: za svaki predmet obe mogućnosti, uzmi ili preskoči.
//! Vreme O(2ⁿ), memorija O(n).

/// Predmet: težina i vrednost.
pub type Item = (usize, u64);
/// Najveća vrednost i redni brojevi uzetih predmeta, rastući.
pub type Packing = (u64, Vec<usize>);

pub fn pack(items: &[Item], capacity: usize) -> Packing {
    /// Odluke donete do sada i najbolji ranac koji smo videli.
    struct Search<'a> {
        items: &'a [Item],
        taken: Vec<usize>,
        best: Packing,
    }

    impl Search<'_> {
        /// Odluči o predmetu `i` i svima posle njega.
        /// `room` je preostalo mesto, `value` ono što je već u rancu.
        fn decide(&mut self, i: usize, room: usize, value: u64) {
            let Some(&(w, v)) = self.items.get(i) else {
                // Odlučeno je o svima: ovo je jedan ceo podskup.
                if value > self.best.0 {
                    self.best = (value, self.taken.clone());
                }
                return;
            };
            // Prva mogućnost: uzmi ga, ali samo ako staje.
            if w <= room {
                self.taken.push(i);
                self.decide(i + 1, room - w, value + v);
                // Vrati kako je bilo, pa probaj bez njega.
                self.taken.pop();
            }
            // Druga mogućnost: preskoči ga. Mesto ostaje isto.
            self.decide(i + 1, room, value);
        }
    }

    let mut search = Search {
        items,
        taken: Vec::new(),
        // Prazan ranac uvek staje i vredi nula.
        best: (0, Vec::new()),
    };
    search.decide(0, capacity, 0);
    search.best
}
