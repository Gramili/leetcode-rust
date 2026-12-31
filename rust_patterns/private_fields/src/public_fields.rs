/// Smena u jednom danu, u punim satima: od `start` do `end`.
#[derive(Clone, Debug, PartialEq)]
pub struct Shift {
    pub start: i32,
    pub end: i32,
}

impl Shift {
    /// Pravilo: smena počinje pre kraja i ne izlazi iz dana.
    pub fn new(start: i32, end: i32) -> Option<Shift> {
        let ok = 0 <= start && start < end && end <= 24;
        ok.then_some(Shift { start, end })
    }

    pub fn hours(&self) -> i32 {
        self.end - self.start
    }
}

/// Zahtev iz kalendara: smena se pomera na drugo vreme.
pub fn reschedule(shift: &mut Shift, start: i32, end: i32) {
    // Polja su javna, pa se do njih stiže i mimo `new`.
    shift.start = start;
    shift.end = end;
}

/// Sati za platu, zbir po svim smenama.
pub fn total(shifts: &[Shift]) -> i32 {
    shifts.iter().map(|s| s.hours()).sum()
}
