/// Nešto što drži komade iste robe.
pub trait Stock {
    /// Koliko komada ima.
    fn count(&self) -> u32;
}

/// Da li ima bar `want` komada. Isto za svaki tip, bez izuzetka.
pub fn covers(stock: &dyn Stock, want: u32) -> bool {
    stock.count() >= want
}

/// Koliko komada fali do `want`.
pub fn missing(stock: &dyn Stock, want: u32) -> u32 {
    want.saturating_sub(stock.count())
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
    let line = |s: &&dyn Stock| (covers(*s, want), missing(*s, want));
    places.iter().map(line).collect()
}
