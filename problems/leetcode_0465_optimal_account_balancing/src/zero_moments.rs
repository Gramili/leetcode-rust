//! Ljudi ulaze jedan po jedan; broji se koliko puta je zbir salda nula.
//! Vreme O(n · 2ⁿ), memorija O(2ⁿ); n je broj ljudi sa saldom ≠ 0.

/// Najmanje plaćanja posle kojih niko nikome ne duguje.
pub fn min_transfers(transactions: Vec<Vec<i32>>) -> i32 {
    // od svih plaćanja je važan samo saldo svakog čoveka
    let mut all = [0; 12];
    for t in &transactions {
        all[t[0] as usize] += t[2]; // dao je, pa mu se duguje
        all[t[1] as usize] -= t[2];
    }
    // Dvoje sa tačno suprotnim saldom se izravnaju odmah.
    let mut payments = 0;
    let mut balances: Vec<i32> = Vec::with_capacity(12);
    for balance in all.into_iter().filter(|b| *b != 0) {
        match balances.iter().position(|b| *b == -balance) {
            Some(i) => {
                balances.swap_remove(i);
                payments += 1;
            }
            None => balances.push(balance),
        }
    }
    // Poslednji uvek ulazi na kraju, pa ne mora da bude u tabeli.
    if balances.pop().is_none() {
        return payments;
    }
    let n = balances.len();

    // sums[set]: zbir salda u skupu
    let mut sums = vec![0; 1 << n];
    // zeros[set]: najviše puta da je zbir bio nula, po svim redosledima
    // kojim su ljudi iz skupa mogli da uđu
    let mut zeros = vec![0; 1 << n];
    for set in 1..1_usize << n {
        let mut best = 0;
        let mut left = set;
        while left != 0 {
            let last = 1 << left.trailing_zeros(); // ušao je poslednji
            best = best.max(zeros[set ^ last]);
            left &= left - 1;
        }
        let lowest = set.trailing_zeros() as usize;
        sums[set] = sums[set & (set - 1)] + balances[lowest];
        zeros[set] = best + i32::from(sums[set] == 0);
    }
    // n + 1 ljudi u redu ima n plaćanja, a svaka nula štedi jedno
    payments + n as i32 - zeros[(1 << n) - 1]
}
