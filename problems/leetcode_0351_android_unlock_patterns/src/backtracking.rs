//! Vraćanje unazad: svaki uzorak se nacrta tačku po tačku i prebroji.
//! Za k tačaka vreme O(k · k!), dodatna memorija O(k).

pub fn number_of_patterns(m: i32, n: i32) -> i32 {
    /// Tačka preko koje linija od `a` do `b` prelazi, ako postoji.
    /// Tačke su 0 do 8, red po red.
    fn between(a: usize, b: usize) -> Option<usize> {
        let same_row_parity = (a / 3) % 2 == (b / 3) % 2;
        let same_col_parity = (a % 3) % 2 == (b % 3) % 2;
        // sredina duži je tačka samo kad su oba zbira parna
        (same_row_parity && same_col_parity).then_some((a + b) / 2)
    }

    /// Koliko ispravnih uzoraka počinje onim što je već nacrtano.
    fn count(
        last: usize,
        length: i32, // koliko je tačaka već spojeno
        m: i32,
        n: i32,
        used: &mut [bool; 9],
    ) -> i32 {
        // i ovo što je nacrtano je uzorak, ako nije prekratko
        let mut total = i32::from(length >= m);
        if length == n {
            return total;
        }
        for next in 0..9 {
            if used[next] {
                continue;
            }
            if between(last, next).is_some_and(|dot| !used[dot]) {
                continue; // preskočila bi slobodnu tačku
            }
            used[next] = true;
            total += count(next, length + 1, m, n, used);
            used[next] = false; // slobodna je za druge uzorke
        }
        total
    }

    let mut total = 0;
    for first in 0..9 {
        let mut used = [false; 9];
        used[first] = true;
        total += count(first, 1, m, n, &mut used);
    }
    total
}
