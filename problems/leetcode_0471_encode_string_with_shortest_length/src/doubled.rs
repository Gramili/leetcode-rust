//! DP po intervalima; najmanja jedinica se nalazi u udvojenom delu.
//! Vreme O(n³), memorija O(n³) jer tabela čuva gotove zapise.

pub fn encode(s: String) -> String {
    let n = s.len();
    // best[from][to]: najkraći zapis dela s[from..to].
    let mut best = vec![vec![String::new(); n + 1]; n];
    for len in 1..=n {
        for from in 0..=n - len {
            let to = from + len;
            let part = &s[from..to];
            let mut shortest = part.to_string();
            // Deo do četiri slova ne može da se skrati.
            if len > 4 {
                let left = |cut: usize| &best[from][cut];
                let right = |cut: usize| &best[cut][to];
                let size = |&cut: &usize| left(cut).len() + right(cut).len();
                let cut = (from + 1..to).min_by_key(size).unwrap();
                if size(&cut) < len {
                    shortest = format!("{}{}", left(cut), right(cut));
                }
                // Prvi pogodak posle mesta 0 je najmanja jedinica. Ako
                // ponavljanja nema, prvi pogodak je tek na mestu len.
                let twice = part.repeat(2);
                let least = 1 + twice[1..].find(part).unwrap();
                // Sve ostale jedinice su njeni umnošci koji dele len.
                for unit in (least..=len / 2).step_by(least) {
                    if len.is_multiple_of(unit) {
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
