//! Skokovi 1, 2, 4, 8... do prve neispravne, pa polovljenje poslednjeg
//! skoka. Cena zavisi od mesta greške, a ne od broja verzija.

/// Oko 2 · log2(k) poziva, gde je k prva neispravna verzija.
pub fn first_bad_version(n: i32, is_bad_version: impl Fn(i32) -> bool) -> i32 {
    let (mut low, mut high) = (1, 1);
    while high < n && !is_bad_version(high) {
        // Ispravna je i ova i sve pre nje.
        low = high + 1;
        // Dvostruko više može da pređe i32; tada je granica ionako n.
        high = high.saturating_mul(2).min(n);
    }

    // Greška je u poslednjem skoku, a on nije duži od svega pre njega.
    while low < high {
        let middle = low + (high - low) / 2;
        if is_bad_version(middle) {
            high = middle;
        } else {
            low = middle + 1;
        }
    }
    low
}
