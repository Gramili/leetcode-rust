//! Po vodećoj cifri: puni blokovi brojeva, pa ostatak kao manji zadatak.

/// Brojevi do n se podele na blokove po vodećoj cifri broja n.
pub fn count_digit_one(n: i32) -> i32 {
    let mut total = 0;
    let mut rest = n;
    while rest > 0 {
        // koliko cifara ima iza vodeće, i koliko je brojeva u bloku
        let lower = rest.ilog10();
        let block = 10_i32.pow(lower);
        let (lead, tail) = (rest / block, rest % block);
        // svaka od nižih cifara je jedinica u desetini bloka; prvo se
        // deli, jer 9 · 10^9 ne staje u i32
        total += lead * (block / 10 * lower as i32);
        // vodeća jedinica: ceo blok, ili samo brojevi do kraja opsega
        total += if lead == 1 { tail + 1 } else { block };
        // ostatak opsega su isti brojevi kao od 0 do tail
        rest = tail;
    }
    total
}
