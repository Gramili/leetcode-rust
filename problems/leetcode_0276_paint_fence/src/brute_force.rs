//! Gruba sila: sva dozvoljena bojenja, stub po stub.

/// Svaki stub proba svaku boju, osim one koja bi bila treća zaredom.
pub fn num_ways(n: i32, k: i32) -> i32 {
    /// Broj načina da se oboji još `left` stubova, kad su poslednja dva
    /// redom boje `a` i `b`.
    fn paint(left: i32, a: i32, b: i32, k: i32) -> i32 {
        if left == 0 {
            // ograda je cela: ovo je jedan ispravan raspored
            return 1;
        }
        // zabranjena je samo boja koju imaju oba prethodna stuba
        (0..k)
            .filter(|&color| !(color == a && color == b))
            .map(|color| paint(left - 1, b, color, k))
            .sum()
    }

    // boja -1 ne postoji, pa prva dva stuba smeju da budu bilo koja
    paint(n, -1, -1, k)
}
