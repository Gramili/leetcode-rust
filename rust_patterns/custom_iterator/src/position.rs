use std::iter::FusedIterator;
use std::num::NonZeroU32;

/// Pravilo ponavljanja: prvi dan, razmaci ukrug i dani bez termina.
pub struct Repeat {
    pub start: u32,
    pub gaps: Vec<NonZeroU32>,
    pub skip: Vec<u32>,
}

/// Jedan obilazak pravila: samo dokle se stiglo, bez ijednog niza.
pub struct Days<'a> {
    rule: &'a Repeat,
    /// Sledeći dan za proveru; `None` znači da ih više nema.
    day: Option<u32>,
    /// Koji razmak je na redu.
    gap: usize,
}

impl Repeat {
    /// Nov obilazak, od prvog dana. Još ništa nije izračunato.
    pub fn days(&self) -> Days<'_> {
        Days {
            rule: self,
            day: Some(self.start),
            gap: 0,
        }
    }
}

impl Days<'_> {
    /// Dan posle datog, ili `None` ako razmaka nema ili je broj prevelik.
    fn after(&mut self, day: u32) -> Option<u32> {
        let gap = self.rule.gaps.get(self.gap)?;
        self.gap = (self.gap + 1) % self.rule.gaps.len();
        day.checked_add(gap.get())
    }
}

impl Iterator for Days<'_> {
    type Item = u32;

    fn next(&mut self) -> Option<u32> {
        // Petlja, jer može da se preskoči i više dana zaredom.
        loop {
            // Kad dana nema, polje ostaje prazno i za sve pozive posle.
            let day = self.day?;
            self.day = self.after(day);
            if !self.rule.skip.contains(&day) {
                return Some(day);
            }
        }
    }
}

/// Obećanje: posle prvog `None` stiže samo `None`.
impl FusedIterator for Days<'_> {}

/// Zbog ovoga radi `for day in &rule`, a pravilo ostaje celo.
impl<'a> IntoIterator for &'a Repeat {
    type Item = u32;
    type IntoIter = Days<'a>;

    fn into_iter(self) -> Days<'a> {
        self.days()
    }
}

/// Pozivalac: narednih `n` termina počev od dana `from`.
pub fn upcoming(rule: &Repeat, from: u32, n: usize) -> Vec<u32> {
    // Napisan je samo `next`; ostalo dolazi iz biblioteke.
    rule.days().skip_while(|&day| day < from).take(n).collect()
}
