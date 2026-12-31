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
        /// Pravilo: smena počinje pre kraja i ne izlazi iz dana.
        pub fn new(start: i32, end: i32) -> Result<Shift, BadShift> {
            if 0 <= start && start < end && end <= 24 {
                Ok(Shift { start, end })
            } else {
                Err(BadShift)
            }
        }

        /// Nov početak, uz kraj koji je već upisan.
        pub fn set_start(&mut self, start: i32) -> Reply {
            *self = Shift::new(start, self.end)?;
            Ok(())
        }

        /// Nov kraj, uz početak koji je već upisan.
        pub fn set_end(&mut self, end: i32) -> Reply {
            *self = Shift::new(self.start, end)?;
            Ok(())
        }

        pub fn hours(&self) -> i32 {
            self.end - self.start
        }
    }
}

use shift::{Reply, Shift};

/// Zahtev iz kalendara: smena se pomera na drugo vreme.
pub fn reschedule(shift: &mut Shift, start: i32, end: i32) -> Reply {
    // Dve izmene, a između njih smena koju niko nije tražio.
    shift.set_start(start)?;
    shift.set_end(end)
}

/// Sati za platu, zbir po svim smenama.
pub fn total(shifts: &[Shift]) -> i32 {
    shifts.iter().map(|s| s.hours()).sum()
}
