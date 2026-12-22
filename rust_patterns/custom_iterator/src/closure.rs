use std::iter::from_fn;
use std::num::NonZeroU32;

/// Pravilo ponavljanja: prvi dan, razmaci ukrug i dani bez termina.
pub struct Repeat {
    pub start: u32,
    pub gaps: Vec<NonZeroU32>,
    pub skip: Vec<u32>,
}

/// Termini jedan po jedan. `'_` kaže: pravilo je samo pozajmljeno.
pub fn days(rule: &Repeat) -> impl Iterator<Item = u32> + '_ {
    // Ove dve promenljive su isto što i polja strukture.
    let mut next = Some(rule.start);
    let mut gaps = rule.gaps.iter().cycle();
    from_fn(move || {
        let day = next?;
        // Prazan `cycle` odmah daje `None`: termin je jednokratan.
        next = gaps.next().and_then(|gap| day.checked_add(gap.get()));
        Some(day)
    })
    .filter(|day| !rule.skip.contains(day))
}

/// Pozivalac: narednih `n` termina počev od dana `from`.
pub fn upcoming(rule: &Repeat, from: u32, n: usize) -> Vec<u32> {
    days(rule).skip_while(|&day| day < from).take(n).collect()
}
