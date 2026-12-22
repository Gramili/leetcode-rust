/// Lager. Od juče pamti i koliko je komada odvojeno za rezervacije.
pub mod stock {
    pub struct Stock {
        pub shelf: u32,
        pub held: u32,
    }

    impl Stock {
        /// Dolazi vlasnik rezervacije. Vraća koliko komada mu fali.
        pub fn pick_up(&mut self) -> u32 {
            let missing = self.held.saturating_sub(self.shelf);
            self.shelf -= self.held - missing;
            self.held = 0;
            missing
        }
    }
}

/// Prodaja, pisana dok rezervacija još nije bilo.
pub mod sales {
    use super::stock::Stock;

    pub fn sell(qty: u32, stock: &mut Stock) -> bool {
        // Nekad je tačno ovo i značilo „ima li slobodnih“.
        if stock.shelf < qty {
            return false;
        }
        stock.shelf -= qty;
        true
    }
}

/// Nabavka: čita isto polje, iz svog razloga.
pub mod supply {
    use super::stock::Stock;

    pub fn must_order(min: u32, stock: &Stock) -> bool {
        stock.shelf < min
    }
}
