//! Deljenje opsega na tri dela, sa najviše dva pitanja u krugu.

/// Krugova je manje nego kod polovljenja, ali svaki ume da košta dva poziva.
pub fn guess_number(n: i32, guess: impl Fn(i32) -> i32) -> i32 {
    // Zamišljeni broj je uvek između low i high, uključujući oba kraja.
    let (mut low, mut high) = (1, n);
    while low < high {
        // Dve tačke dele opseg na tri približno jednaka dela.
        let third = (high - low) / 3;
        let (first, second) = (low + third, high - third);
        match guess(first) {
            0 => return first,
            // Broj je u levoj trećini: drugo pitanje nije potrebno.
            -1 => {
                high = first - 1;
                continue;
            }
            _ => low = first + 1,
        }
        // Levo je isključeno; ostaje da se razdvoje sredina i desno.
        match guess(second) {
            0 => return second,
            -1 => high = second - 1,
            _ => low = second + 1,
        }
    }
    low
}
