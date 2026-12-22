//! Tri dužine: prve tri petlje biraju dužine, a četvrta je ono što ostane.
//! Vreme O(1), dodatna memorija O(1): najviše 19 podela.

use std::ops::RangeInclusive;

pub fn restore_ip_addresses(s: String) -> Vec<String> {
    /// Ceo broj od 0 do 255, bez suvišne nule na početku.
    fn valid(part: &str) -> bool {
        match part.len() {
            1 => true,
            2 => !part.starts_with('0'),
            // Tekstovi iste dužine se porede znak po znak, a kod cifara je
            // to isti redosled kao kod brojeva.
            _ => !part.starts_with('0') && part <= "255",
        }
    }

    /// Dozvoljene dužine sledećeg dela, kad je ostalo `digits` cifara, a
    /// posle njega dolazi još `later` delova. Njima mora da ostane bar po
    /// jedna cifra, a najviše po tri.
    fn lengths(digits: usize, later: usize) -> RangeInclusive<usize> {
        let least = digits.saturating_sub(3 * later).max(1);
        let most = digits.saturating_sub(later).min(3);
        // Ako je least veće od most, opseg je prazan i petlja se preskače.
        least..=most
    }

    let mut found = Vec::new();
    for a in lengths(s.len(), 3) {
        let (first, rest) = s.split_at(a);
        // Duži deo sa istim početkom takođe ne može da bude ispravan.
        if !valid(first) {
            break;
        }
        for b in lengths(rest.len(), 2) {
            let (second, rest) = rest.split_at(b);
            if !valid(second) {
                break;
            }
            for c in lengths(rest.len(), 1) {
                let (third, fourth) = rest.split_at(c);
                if !valid(third) {
                    break;
                }
                // Dužina četvrtog je već između jedan i tri.
                if valid(fourth) {
                    found.push([first, second, third, fourth].join("."));
                }
            }
        }
    }
    found
}
