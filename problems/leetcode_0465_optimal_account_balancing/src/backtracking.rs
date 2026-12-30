//! Vraćanje unazad: prvi neizravnat saldo ide nekome suprotnog znaka.
//! Vreme O(n!), memorija O(n); n je broj ljudi sa saldom koji nije nula.

/// Najmanje plaćanja posle kojih niko nikome ne duguje.
pub fn min_transfers(transactions: Vec<Vec<i32>>) -> i32 {
    /// Najmanje plaćanja za ljude od `from` nadalje; svi pre su na nuli.
    fn settle(balances: &mut [i32], from: usize) -> i32 {
        let open = balances[from..].iter().position(|b| *b != 0);
        let Some(skip) = open else {
            return 0; // svi su izravnati
        };
        let first = from + skip;
        let amount = balances[first];
        let rest = first + 1..balances.len();
        // Tačno suprotan saldo: jedno plaćanje izravna dvoje, i to je
        // uvek bar jednako dobro kao svaki drugi izbor.
        if let Some(j) = rest.clone().find(|&j| balances[j] == -amount) {
            balances[j] = 0;
            let count = 1 + settle(balances, first + 1);
            balances[j] = -amount;
            return count;
        }
        let mut best = i32::MAX;
        for j in rest {
            let other = balances[j];
            // isti znak ne pomaže, a jednak saldo je već isproban
            let repeated = balances[first + 1..j].contains(&other);
            if amount.signum() * other.signum() >= 0 || repeated {
                continue;
            }
            // ceo saldo prelazi na j, pa je `first` završen
            balances[j] += amount;
            best = best.min(1 + settle(balances, first + 1));
            balances[j] = other; // povuci izbor
        }
        best
    }

    // od svih plaćanja je važan samo saldo svakog čoveka
    let mut balances = [0; 12];
    for t in &transactions {
        balances[t[0] as usize] += t[2]; // dao je, pa mu se duguje
        balances[t[1] as usize] -= t[2];
    }
    settle(&mut balances, 0)
}
