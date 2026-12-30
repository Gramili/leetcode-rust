//! Cela grupa odjednom: vodeće jedinice kažu dužinu, pa se isečak proveri.

/// Prvi bajt grupe sam kaže koliko ih je, pa se odmah skače na sledeću.
pub fn valid_utf8(data: Vec<i32>) -> bool {
    let mut rest = data.as_slice();
    while let Some(&first) = rest.first() {
        // koliko jedinica stoji ispred prve nule, u najnižih 8 bita
        let len = match (first as u8).leading_ones() {
            0 => 1,
            ones @ 2..=4 => ones as usize,
            // jedna je usamljen nastavak, a pet i više ne postoji
            _ => return false,
        };
        // `get` vraća None kad je grupa prekinuta krajem niza
        let Some(tail) = rest.get(1..len) else {
            return false;
        };
        if tail.iter().any(|x| x & 0b1100_0000 != 0b1000_0000) {
            return false;
        }
        rest = &rest[len..];
    }
    true
}
