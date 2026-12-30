//! Redom svaka osnova od 2: broj se u njoj zapisuje dok su cifre jedinice.

/// Prva osnova koja prođe je i najmanja.
pub fn smallest_good_base(n: String) -> String {
    let n: u64 = n.parse().unwrap();
    // ostatak je poslednja cifra, a količnik broj bez nje
    let only_ones = |base: u64| {
        let mut rest = n;
        while rest % base == 1 {
            rest /= base;
        }
        // sve cifre su skinute, i svaka je bila jedinica
        rest == 0
    };
    // petlja sigurno staje: u osnovi n - 1 je zapis uvek „11“
    let mut base = 2;
    while !only_ones(base) {
        base += 1;
    }
    base.to_string()
}
