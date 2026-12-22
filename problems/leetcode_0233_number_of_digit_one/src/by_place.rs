//! Po mestu: koliko puta je jedinica na jedinicama, pa na deseticama...

/// Brojač od 0 do n: na svakom mestu se cifre vrte u krug.
pub fn count_digit_one(n: i32) -> i32 {
    // i64, jer za n = 10^9 vrednost mesta na kraju postane 10^10
    let mut high = i64::from(n);
    let (mut low, mut place, mut total) = (0, 1, 0);
    while high > 0 {
        // cifra prelazi sa leve strane na mesto koje se gleda
        let digit = high % 10;
        high /= 10;
        // svaki pun krug ima `place` brojeva sa jedinicom na tom mestu
        total += high * place;
        // poslednji krug je stao na cifri `digit`
        total += match digit {
            // do jedinice nije ni stigao
            0 => 0,
            // stao je usred nje: završeci od 0 do low
            1 => low + 1,
            // prošao je celu
            _ => place,
        };
        low += digit * place;
        place *= 10;
    }
    total as i32
}
