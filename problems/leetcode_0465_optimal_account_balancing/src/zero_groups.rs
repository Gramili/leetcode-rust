//! Deli ljude u što više grupa sa zbirom nula, grupu po grupu.
//! Vreme O(3ⁿ), memorija O(2ⁿ); n je broj ljudi sa saldom koji nije nula.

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
    let n = balances.len();

    // sums[set]: zbir salda u skupu
    let mut sums = vec![0; 1 << n];
    // groups[set]: najviše grupa na koje se deli skup sa zbirom nula
    let mut groups = vec![0; 1 << n];
    for set in 1..1_usize << n {
        let rest = set & (set - 1); // skup bez najnižeg čoveka
        sums[set] = sums[rest] + balances[set.trailing_zeros() as usize];
        if sums[set] != 0 {
            continue; // takav skup ne može da se izravna sam
        }
        // Najniži čovek je u nekoj grupi; `others` su ostali iz nje.
        let lowest = set ^ rest;
        let mut others = rest;
        while others != 0 {
            let group = lowest | others;
            if sums[group] == 0 {
                // ostatak skupa je manji broj, pa je već rešen
                groups[set] = groups[set].max(1 + groups[set ^ group]);
            }
            others = (others - 1) & rest; // sledeći podskup
        }
    }
    // grupa od k ljudi se izravna sa k − 1 plaćanja
    payments + n as i32 - groups[(1 << n) - 1]
}
