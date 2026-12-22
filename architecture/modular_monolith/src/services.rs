/// Lager kao poseban program. Pravila su ista kao u jednom programu.
pub mod stock {
    pub struct Stock {
        shelf: u32,
        held: u32,
    }

    impl Stock {
        /// `held` mora da stane u `shelf`.
        pub fn new(shelf: u32, held: u32) -> Option<Stock> {
            (held <= shelf).then_some(Stock { shelf, held })
        }

        pub fn available(&self) -> u32 {
            self.shelf - self.held
        }

        pub fn take(&mut self, qty: u32) -> bool {
            let enough = self.available() >= qty;
            if enough {
                self.shelf -= qty;
            }
            enough
        }
    }
}

/// Mreža između programa. Ovde glumi: izgubi odgovor broj `lost_at`.
pub mod network {
    use super::stock::Stock;

    /// Odgovor nije stigao. Da li je posao urađen, ne zna se.
    #[derive(Debug, PartialEq)]
    pub struct NoReply;

    pub struct Link {
        pub server: Stock,
        pub lost_at: Option<usize>,
        pub calls: usize,
    }

    impl Link {
        pub fn take(&mut self, qty: u32) -> Result<bool, NoReply> {
            self.calls += 1;
            // Druga strana je zahtev dobila i izvršila.
            let done = self.server.take(qty);
            if self.lost_at == Some(self.calls) {
                return Err(NoReply);
            }
            Ok(done)
        }
    }
}

/// Prodaja kao poseban program: ishoda je sada tri, a ne dva.
pub mod sales {
    use super::network::{Link, NoReply};

    #[derive(Debug, PartialEq)]
    pub enum Sale {
        Sold,
        Refused,
        Unknown,
    }

    pub fn sell(qty: u32, stock: &mut Link) -> Sale {
        match stock.take(qty) {
            Ok(true) => Sale::Sold,
            Ok(false) => Sale::Refused,
            // Ponoviti? Ako je roba već skinuta, skinuće se opet.
            Err(NoReply) => Sale::Unknown,
        }
    }
}
