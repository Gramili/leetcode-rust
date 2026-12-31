pub mod shift {
    /// Smena u jednom danu, u punim satima. Polja se spolja ne vide.
    #[derive(Clone, Debug, PartialEq)]
    pub struct Shift {
        start: i32,
        end: i32,
    }

    #[derive(Debug, PartialEq)]
    pub struct BadShift;

    /// Odgovor na zahtev za izmenu.
    pub type Reply = Result<(), BadShift>;

    impl Shift {
        /// Jedino mesto na kome smena nastaje, i jedina provera.
        pub fn new(start: i32, end: i32) -> Result<Shift, BadShift> {
            if 0 <= start && start < end && end <= 24 {
                Ok(Shift { start, end })
            } else {
                Err(BadShift)
            }
        }

        /// Oba broja odjednom: ili cela nova smena, ili stara.
        pub fn move_to(&mut self, start: i32, end: i32) -> Reply {
            // Kad `new` odbije, `?` izlazi pre upisa u `*self`.
            *self = Shift::new(start, end)?;
            Ok(())
        }

        pub fn start(&self) -> i32 {
            self.start
        }

        pub fn end(&self) -> i32 {
            self.end
        }

        /// Uvek bar 1, jer se pravilo nema gde prekršiti.
        pub fn hours(&self) -> i32 {
            self.end - self.start
        }
    }
}

use shift::{Reply, Shift};

/// Zahtev iz kalendara: smena se pomera na drugo vreme.
pub fn reschedule(shift: &mut Shift, start: i32, end: i32) -> Reply {
    shift.move_to(start, end)
}

/// Sati za platu, zbir po svim smenama.
pub fn total(shifts: &[Shift]) -> i32 {
    shifts.iter().map(|s| s.hours()).sum()
}
