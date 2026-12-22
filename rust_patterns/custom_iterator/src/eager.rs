use std::num::NonZeroU32;

/// Pravilo ponavljanja: prvi dan, razmaci ukrug i dani bez termina.
pub struct Repeat {
    pub start: u32,
    pub gaps: Vec<NonZeroU32>,
    pub skip: Vec<u32>,
}

/// Pravilo nema kraj, a niz mora da ga ima. Zato rok, i to procena.
const HORIZON: u32 = 30;

/// Svi termini do roka, uključujući i njega, u jednom nizu.
pub fn days(rule: &Repeat, until: u32) -> Vec<u32> {
    let mut all = Vec::new();
    let mut gaps = rule.gaps.iter().cycle();
    let mut next = Some(rule.start);
    while let Some(day) = next.filter(|&day| day <= until) {
        if !rule.skip.contains(&day) {
            all.push(day);
        }
        // Bez razmaka je termin jednokratan, pa sledećeg nema.
        next = gaps.next().and_then(|gap| day.checked_add(gap.get()));
    }
    all
}

/// Pozivalac: narednih `n` termina počev od dana `from`.
pub fn upcoming(rule: &Repeat, from: u32, n: usize) -> Vec<u32> {
    let all = days(rule, HORIZON);
    // Tek ovde se vidi koliko je od izračunatog zaista trebalo.
    all.into_iter()
        .skip_while(|&day| day < from)
        .take(n)
        .collect()
}
