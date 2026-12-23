//! Uređen niz: termini po početku, a uz svaki i najveći kraj do tog mesta.
//! Dodavanje O(n), pitanje O(log n + dužina dela između dve granice).

/// Termin je (početak, kraj), a kraj mu ne pripada.
#[derive(Default)]
pub struct Terms {
    items: Vec<(u32, u32)>,
    /// `last[i]` je najveći kraj među prvih i + 1 termina, pa nikad ne
    /// opada.
    last: Vec<u32>,
}

impl Terms {
    pub fn add(&mut self, term: (u32, u32)) {
        // Jednaki termini stoje jedan do drugog, novi iza starih.
        let at = self.items.partition_point(|&item| item <= term);
        self.items.insert(at, term);
        // Isti kraj koji važi levo od novog; ispravlja se odmah zatim.
        let before = at.checked_sub(1).map_or(0, |i| self.last[i]);
        self.last.insert(at, before);
        for last in &mut self.last[at..] {
            // Odavde nadesno neko već traje bar toliko.
            if *last >= term.1 {
                break;
            }
            *last = term.1;
        }
    }

    /// Svi termini koji se preklapaju sa delom od `from` do `to`, po
    /// početku.
    pub fn overlapping(&self, from: u32, to: u32) -> Vec<(u32, u32)> {
        // Od `right` nadesno svi počinju prekasno.
        let right = self.items.partition_point(|&(start, _)| start < to);
        // Levo od `left` su se svi do jednog završili pre pitanja.
        let left = self.last[..right].partition_point(|&last| last <= from);
        self.items[left..right]
            .iter()
            .filter(|&&(_, end)| end > from)
            .copied()
            .collect()
    }
}

/// Svi termini odjednom: jedno uređivanje i jedan prolaz.
impl From<Vec<(u32, u32)>> for Terms {
    fn from(mut items: Vec<(u32, u32)>) -> Self {
        items.sort_unstable();
        let mut most = 0;
        let last = items
            .iter()
            .map(|&(_, end)| {
                most = end.max(most);
                most
            })
            .collect();
        Self { items, last }
    }
}
