// Ceo javni spisak biblioteke. Raspored ispod ne vidi niko.
pub use invoice::Invoice;
pub use tax::Vat;

mod invoice {
    use super::tax::{Vat, round};

    /// Račun: osnovica u parama.
    pub struct Invoice(u64);

    impl Invoice {
        pub fn new(net: u64) -> Invoice {
            Invoice(net)
        }

        /// Za uplatu, u celim dinarima.
        pub fn total(&self, vat: Vat) -> u64 {
            round(self.0 + vat.of(self.0))
        }
    }
}

mod tax {
    /// Stopa poreza, u procentima.
    pub struct Vat(u64);

    impl Vat {
        pub fn new(percent: u64) -> Vat {
            Vat(percent)
        }

        pub fn of(&self, net: u64) -> u64 {
            net * self.0 / 100
        }
    }

    // Za sve module ovog paketa, i ni za koga drugog.
    pub(crate) fn round(para: u64) -> u64 {
        (para + 50) / 100
    }
}
