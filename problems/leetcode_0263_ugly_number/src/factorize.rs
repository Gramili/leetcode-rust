//! Rastavljanje: nađi sve proste činioce i pogledaj da li je neki veći od 5.

/// Delioci se probaju redom, do korena onoga što je još ostalo.
pub fn is_ugly(n: i32) -> bool {
    if n <= 0 {
        return false; // nula i negativni nisu ružni po definiciji
    }
    let mut rest = n;
    let mut d = 2;
    // isto što i d · d <= rest, ali proizvod ne može da se prelije
    while d <= rest / d {
        while rest % d == 0 {
            if d > 5 {
                return false; // pronađen je nedozvoljen činilac
            }
            rest /= d;
        }
        d += 1;
    }
    // ostatak je 1 ili poslednji prost činilac, najveći od svih
    rest <= 5
}
