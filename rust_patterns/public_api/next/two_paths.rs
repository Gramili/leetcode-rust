// Verzija 1.1: `Vat` je u svom modulu, a `round` ima novo ime.
pub use invoice::Invoice;
pub use rates::Vat;

pub mod invoice {
    use super::rates::Vat;
    use super::tax::to_dinars;

    /// Račun: osnovica u parama.
    pub struct Invoice(u64);

    impl Invoice {
        pub fn new(net: u64) -> Invoice {
            Invoice(net)
        }

        /// Za uplatu, u celim dinarima.
        pub fn total(&self, vat: Vat) -> u64 {
            to_dinars(self.0 + vat.of(self.0))
        }
    }
}

pub mod tax {
    // Treba samo modulu za račun, a vidi je i ceo svet.
    pub fn to_dinars(para: u64) -> u64 {
        (para + 50) / 100
    }
}

pub mod rates {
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
}
