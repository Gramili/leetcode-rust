//! Spisak: termin se dopiše na kraj, a pitanje pregleda sve termine.
//! Dodavanje O(1), pitanje O(n).

/// Termin je (početak, kraj), a kraj mu ne pripada: 9–10 i 10–11 se ne
/// preklapaju. Početak je uvek pre kraja.
#[derive(Default)]
pub struct Terms {
    items: Vec<(u32, u32)>,
}

impl Terms {
    pub fn add(&mut self, term: (u32, u32)) {
        self.items.push(term);
    }

    /// Svi termini koji se preklapaju sa delom od `from` do `to`, redom
    /// kojim su dodati.
    pub fn overlapping(&self, from: u32, to: u32) -> Vec<(u32, u32)> {
        // Preklapanje: počeo je pre kraja pitanja, a završava se posle
        // njegovog početka.
        self.items
            .iter()
            .filter(|&&(start, end)| start < to && end > from)
            .copied()
            .collect()
    }
}
