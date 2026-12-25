//! Isprobavanje: najkrupnije prvo, a grana se napušta kad više ne može bolje.

/// Svaki izbor kovanica, uz odsecanje po najboljem nađenom broju kovanica.
pub fn coin_change(coins: Vec<i32>, amount: i32) -> i32 {
    /// `coins` su vrednosti koje još smeju da se uzmu, od najveće.
    fn pay(coins: &[i32], rest: i32, used: i32, best: &mut i32) {
        if rest == 0 {
            // dovde se stiže samo ako je izbor bolji od dosadašnjeg
            *best = used;
            return;
        }
        let Some((&coin, smaller)) = coins.split_first() else {
            return; // nešto je ostalo, a vrednosti više nema
        };
        // najviše kovanica ove vrednosti, pa jedna manje, sve do nijedne
        for take in (0..=rest / coin).rev() {
            let left = rest - take * coin;
            // ostatak traži bar još jednu; a ko uzme manje ovih, mora da
            // doda bar toliko sitnijih, pa se petlja prekida
            if used + take + i32::from(left > 0) >= *best {
                break;
            }
            pay(smaller, left, used + take, best);
        }
    }

    let mut coins = coins;
    coins.sort_unstable_by(|a, b| b.cmp(a));
    // više od amount kovanica nikad ne treba, pa ovo znači „još ništa“
    let mut best = amount + 1;
    pay(&coins, amount, 0, &mut best);
    if best > amount { -1 } else { best }
}
