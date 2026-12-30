//! Za svaku dužinu zapisa polovljenjem traži osnovu.

/// Za istu dužinu veća osnova znači veći broj, pa sme da se polovi.
pub fn smallest_good_base(n: String) -> String {
    let n: u64 = n.parse().unwrap();
    // vrednost zapisa od power + 1 jedinica; ako je ogromna, staje na MAX
    let ones = |base: u64, power: u32| {
        (0..power).fold(1_u64, |sum, _| sum.saturating_mul(base).saturating_add(1))
    };
    let bits = n.ilog2() + 1;
    // više cifara znači manja osnova, zato od najduže dužine
    for power in (2..bits).rev() {
        // low je sigurno dovoljno mala, a high sigurno prevelika osnova
        let (mut low, mut high) = (1, 1_u64 << bits.div_ceil(power));
        while high - low > 1 {
            let middle = (low + high) / 2;
            if ones(middle, power) <= n {
                low = middle;
            } else {
                high = middle;
            }
        }
        // najveća osnova koja ne prelazi n mora da ga pogodi tačno
        if low > 1 && ones(low, power) == n {
            return low.to_string();
        }
    }
    // dve jedinice: osnova n - 1 uvek važi
    (n - 1).to_string()
}
