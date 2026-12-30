//! DP po intervalima; za svaki deo se proba svaka dužina jedinice.
//! Vreme O(n³ log n), memorija O(n³) jer tabela čuva gotove zapise.

pub fn encode(s: String) -> String {
    let n = s.len();
    // best[from][to]: najkraći zapis dela s[from..to].
    let mut best = vec![vec![String::new(); n + 1]; n];
    for len in 1..=n {
        for from in 0..=n - len {
            let to = from + len;
            let part = &s[from..to];
            let mut shortest = part.to_string();
            // Najkraće ponavljanje, 4[a], ima četiri znaka. Zato se deo
            // do četiri slova ne može skratiti.
            if len > 4 {
                // Prvo se porede samo dužine; spaja se jedan, najbolji rez.
                let left = |cut: usize| &best[from][cut];
                let right = |cut: usize| &best[cut][to];
                let size = |&cut: &usize| left(cut).len() + right(cut).len();
                let cut = (from + 1..to).min_by_key(size).unwrap();
                if size(&cut) < len {
                    shortest = format!("{}{}", left(cut), right(cut));
                }
                for unit in 1..=len / 2 {
                    let divides = len.is_multiple_of(unit);
                    if divides && part[unit..] == part[..len - unit] {
                        // Jedinica je kraći deo, pa je njen zapis gotov.
                        let inner = &best[from][from + unit];
                        let packed = format!("{}[{inner}]", len / unit);
                        if packed.len() < shortest.len() {
                            shortest = packed;
                        }
                    }
                }
            }
            best[from][to] = shortest;
        }
    }
    best[0].pop().unwrap()
}
