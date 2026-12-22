//! Tabela: najmanji broj kvadrata za svaki broj od 1 do n, redom.

/// Poslednji sabirak je neki kvadrat, a ostatak je već rešen.
pub fn num_squares(n: i32) -> i32 {
    let n = n as usize;
    // fewest[i] je odgovor za i; zbir nula ne traži nijedan kvadrat
    let mut fewest = vec![0; n + 1];
    for i in 1..=n {
        // svaki kvadrat koji staje u i, i najbolje što ostaje posle njega
        let rests = (1..)
            .map(|root| root * root)
            .take_while(|&square| square <= i)
            .map(|square| fewest[i - square]);
        // jedinica uvek staje, pa spisak nikad nije prazan
        fewest[i] = 1 + rests.min().unwrap_or(0);
    }
    fewest[n]
}
