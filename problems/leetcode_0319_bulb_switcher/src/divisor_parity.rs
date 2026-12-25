//! Parnost delilaca: za svaku sijalicu posebno, bez niza.

/// Sijalica svetli ako je broj njenih delilaca neparan.
pub fn bulb_switch(n: i32) -> i32 {
    let lit = |bulb: &i32| {
        let mut odd = false;
        let mut d = 1;
        while d * d <= *bulb {
            if bulb % d == 0 {
                // delilac d ima para bulb / d; kad je par isti broj,
                // to je jedan pritisak, a inače su dva i poništavaju se
                odd ^= d == bulb / d;
            }
            d += 1;
        }
        odd
    };
    (1..=n).filter(lit).count() as i32
}
