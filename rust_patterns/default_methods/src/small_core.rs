/// Nešto što drži komade iste robe.
pub trait Stock {
    /// Koliko komada ima. Jedino što tip mora da napiše.
    fn count(&self) -> u32;

    /// Da li ima bar `want` komada.
    fn covers(&self, want: u32) -> bool {
        self.count() >= want
    }

    /// Koliko komada fali do `want`.
    fn missing(&self, want: u32) -> u32 {
        want.saturating_sub(self.count())
    }
}

/// Polica: broj komada se zna.
pub struct Shelf(pub u32);

impl Stock for Shelf {
    fn count(&self) -> u32 {
        self.0
    }
}

/// Zatvorene kutije: u svakoj piše koliko ima.
pub struct Boxes(pub Vec<u32>);

impl Stock for Boxes {
    fn count(&self) -> u32 {
        self.0.iter().sum()
    }

    /// Isti odgovor, ali se staje čim je dovoljno.
    fn covers(&self, want: u32) -> bool {
        let mut left = want;
        for &pieces in &self.0 {
            left = left.saturating_sub(pieces);
            if left == 0 {
                return true;
            }
        }
        left == 0
    }
}

/// Polica na kojoj je deo komada obećan drugom kupcu.
pub struct Reserved {
    pub total: u32,
    pub held: u32,
}

impl Stock for Reserved {
    fn count(&self) -> u32 {
        self.total.saturating_sub(self.held)
    }
}

/// Za svako mesto: da li ima dovoljno, i koliko fali.
pub fn report(places: &[&dyn Stock], want: u32) -> Vec<(bool, u32)> {
    let line = |s: &&dyn Stock| (s.covers(want), s.missing(want));
    places.iter().map(line).collect()
}
