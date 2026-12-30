//! Tabela po delovima opsega: svaki deo se računa jednom.

/// `cost[low][high]` je novac koji je dovoljan za brojeve od low do high.
pub fn get_money_amount(n: i32) -> i32 {
    let n = n as usize;
    // Jedan broj i prazan deo ne koštaju ništa, i tu već stoji nula.
    let mut cost = vec![vec![0; n + 2]; n + 2];
    // Unazad po početku: sve što počinje desno od low je tada gotovo.
    for low in (1..n).rev() {
        for high in low + 1..=n {
            let mut best = i32::MAX;
            for x in low..=high {
                // Protivnik bira stranu, pa se računa skuplja od dve.
                let rest = cost[low][x - 1].max(cost[x + 1][high]);
                best = best.min(x as i32 + rest);
            }
            cost[low][high] = best;
        }
    }
    cost[1][n]
}
