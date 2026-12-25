//! Tabela po iznosu: vrednost po vrednost, u istom redu, deo po deo.

/// Najmanji broj kovanica za svaki iznos od 0 do amount.
pub fn coin_change(coins: Vec<i32>, amount: i32) -> i32 {
    // iznos je najviše 10.000, pa svaki broj kovanica staje u i16
    let never = amount as i16 + 1;
    let amount = amount as usize;
    // fewest[s] je odgovor za iznos s; never znači „zasad ne može“
    let mut fewest = vec![never; amount + 1];
    fewest[0] = 0;
    for coin in coins {
        let coin = coin as usize;
        // Deo dug coin čita samo deo ispred sebe, a taj je već gotov i
        // sme da sadrži ovu istu kovanicu. Unutar dela niko ne čeka
        // drugog, pa procesor radi osam iznosa odjednom.
        for start in (coin..=amount).step_by(coin) {
            let (done, rest) = fewest.split_at_mut(start);
            for (now, old) in rest.iter_mut().zip(&done[start - coin..]) {
                // ili bez ove kovanice, ili jedna i najbolje za ostatak
                *now = (*now).min(old + 1);
            }
        }
    }
    // više od amount kovanica nikad ne treba, pa never nije odgovor
    if fewest[amount] == never {
        -1
    } else {
        i32::from(fewest[amount])
    }
}
