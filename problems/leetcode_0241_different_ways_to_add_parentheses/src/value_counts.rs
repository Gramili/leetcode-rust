//! Tabela po delovima, ali se jednake vrednosti čuvaju jednom, sa brojem.

/// Umesto spiska vrednosti, spisak (vrednost, na koliko načina).
pub fn diff_ways_to_compute(expression: String) -> Vec<i32> {
    type Counted = Vec<(i32, u32)>;

    /// Iste vrednosti dovede jednu do druge, pa im sabere brojeve.
    fn merge_equal(mut all: Counted) -> Counted {
        all.sort_unstable_by_key(|&(value, _)| value);
        all.dedup_by(|next, kept| {
            let same = next.0 == kept.0;
            if same {
                kept.1 += next.1;
            }
            same
        });
        all
    }

    let signs = expression.bytes().filter(|b| !b.is_ascii_digit());
    let signs: Vec<u8> = signs.collect();
    let numbers = expression.split(['+', '-', '*']);
    let single = numbers.map(|n| vec![(n.parse().unwrap(), 1)]).collect();
    let n = signs.len() + 1;
    let mut known: Vec<Vec<Counted>> = vec![Vec::new(), single];
    for len in 2..=n {
        let mut row = Vec::with_capacity(n + 1 - len);
        for low in 0..=n - len {
            let mut all = Counted::new();
            for k in 1..len {
                let sign = signs[low + k - 1];
                for &(a, ways_a) in &known[k][low] {
                    for &(b, ways_b) in &known[len - k][low + k] {
                        let value = match sign {
                            b'+' => a.wrapping_add(b),
                            b'-' => a.wrapping_sub(b),
                            _ => a.wrapping_mul(b),
                        };
                        // svaki način levo ide uz svaki način desno
                        all.push((value, ways_a * ways_b));
                    }
                }
            }
            row.push(merge_equal(all));
        }
        known.push(row);
    }
    // zadatak traži svaki način posebno, pa se brojevi razviju
    let mut answer = Vec::new();
    for &(value, ways) in &known[n][0] {
        answer.resize(answer.len() + ways as usize, value);
    }
    answer
}
