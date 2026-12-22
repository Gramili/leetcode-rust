//! Stanja: posle svake kupovine i svake prodaje, najviše novca do sada.

/// Vreme O(n · min(k, n/2)), dodatna memorija O(min(k, n/2)).
pub fn max_profit(k: i32, prices: Vec<i32>) -> i32 {
    // svaka trgovina troši bar dva dana, pa više od n/2 ne treba
    let trades = (k as usize).min(prices.len() / 2);
    // hold[t]: kupljeno t + 1 put, a prodato t puta; pre prvog dana
    // je to nemoguće, i svaka prava vrednost će biti veća
    let mut hold = vec![i32::MIN / 2; trades];
    // free[t]: završeno je najviše t trgovina; bez trgovine ima 0
    let mut free = vec![0; trades + 1];
    for price in prices {
        // prodaja zatvara trgovinu t i prelazi u free[t + 1]
        for (cash, &held) in free[1..].iter_mut().zip(&hold) {
            *cash = (*cash).max(held + price);
        }
        // kupovina otvara trgovinu t novcem koji je ostao posle t njih
        for (held, &cash) in hold.iter_mut().zip(&free) {
            *held = (*held).max(cash - price);
        }
    }
    free[trades]
}
