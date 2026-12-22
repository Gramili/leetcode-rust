/// Lager. Napolje se vidi šta ume, a ne kako pamti.
pub mod stock {
    /// Bez `pub` ispred polja: čita ih i menja samo ovaj modul.
    pub struct Stock {
        shelf: u32,
        held: u32,
    }

    impl Stock {
        pub fn new(shelf: u32) -> Stock {
            Stock { shelf, held: 0 }
        }

        /// Koliko sme da se proda. Jedino mesto koje to računa.
        pub fn available(&self) -> u32 {
            self.shelf - self.held
        }

        /// Uzmi za kupca, ili ne diraj ništa.
        pub fn take(&mut self, qty: u32) -> bool {
            let enough = self.available() >= qty;
            if enough {
                self.shelf -= qty;
            }
            enough
        }

        /// Odvoji za rezervaciju, ili ne diraj ništa.
        pub fn hold(&mut self, qty: u32) -> bool {
            let enough = self.available() >= qty;
            if enough {
                self.held += qty;
            }
            enough
        }

        /// Dolazi vlasnik rezervacije. Vraća koliko komada mu fali.
        pub fn pick_up(&mut self) -> u32 {
            // Uvek nula: `take` i `hold` ne puštaju zalihu ispod `held`.
            let missing = self.held.saturating_sub(self.shelf);
            self.shelf -= self.held - missing;
            self.held = 0;
            missing
        }
    }
}

pub mod sales {
    use super::stock::Stock;

    pub fn sell(qty: u32, stock: &mut Stock) -> bool {
        stock.take(qty)
    }
}

pub mod supply {
    use super::stock::Stock;

    pub fn must_order(min: u32, stock: &Stock) -> bool {
        stock.available() < min
    }
}
