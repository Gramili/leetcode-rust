//! LeetCode 276: Paint Fence.
//! https://leetcode.com/problems/paint-fence/
//!
//! Ograda ima n stubova, a boja je k. Tri susedna stuba ne smeju da budu
//! iste boje. Vrati broj načina da se oboji cela ograda. Stubova je od 1 do
//! 50, boja od 1 do 100.000, a odgovor uvek staje u i32.

pub mod brute_force;
pub mod matrix_power;
pub mod two_counters;

pub type Solution = fn(i32, i32) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 3] = [
    ("brute_force", brute_force::num_ways),
    ("two_counters", two_counters::num_ways),
    ("matrix_power", matrix_power::num_ways),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(n: i32, k: i32, expected: i32) {
        for (name, solve) in SOLUTIONS {
            // gruba sila prolazi kroz svaki raspored posebno
            if name == "brute_force" && expected > 200_000 {
                continue;
            }
            assert_eq!(solve(n, k), expected, "{name}: n = {n}, k = {k}");
        }
    }

    /// Nezavisan uzor: svih k^n bojenja, pa odbacivanje neispravnih.
    fn listed(n: i32, k: i32) -> i32 {
        (0..(k as u64).pow(n as u32))
            .filter(|&code| {
                let colors: Vec<u64> = (0..n as u32)
                    .map(|i| code / (k as u64).pow(i) % k as u64)
                    .collect();
                colors.windows(3).all(|w| w[0] != w[1] || w[1] != w[2])
            })
            .count() as i32
    }

    /// Po poslednjoj grupi iste boje: ima jedan stub ili dva. Računa se u
    /// i128, pa se vidi i kada odgovor ne staje u i32.
    fn by_last_group(n: i32, k: i32) -> i128 {
        let k = i128::from(k);
        let mut ways = vec![k, k * k];
        while ways.len() < n as usize {
            let sum: i128 = ways[ways.len() - 2..].iter().sum();
            // dovoljno je da se zna da ne staje
            ways.push((sum * (k - 1)).min(1 << 100));
        }
        ways[n as usize - 1]
    }

    #[test]
    fn leetcode_examples() {
        check(3, 2, 6);
        check(1, 1, 1);
        check(7, 2, 42);
    }

    #[test]
    fn one_color() {
        // jedan ili dva stuba mogu, a treći više nema čime
        check(1, 1, 1);
        check(2, 1, 1);
        for n in 3..=50 {
            check(n, 1, 0);
        }
    }

    #[test]
    fn same_as_listing_every_coloring() {
        for n in 1..=9 {
            for k in 1..=4 {
                check(n, k, listed(n, k));
            }
        }
        check(4, 12, listed(4, 12));
    }

    /// Sva n, i za svako sve boje do 2.000 i one oko granice tipa. Testovi
    /// rade sa proverom prekoračenja, pa se vidi da ni međurezultat ne
    /// izlazi iz i32.
    #[test]
    fn every_length_up_to_the_type_limit() {
        let mut longest = 0;
        for n in 1..=50 {
            for k in (1..=2_000).chain(46_000..=46_340).chain([99_999, 100_000]) {
                if let Ok(expected) = i32::try_from(by_last_group(n, k)) {
                    if k > 1 {
                        longest = n;
                    }
                    check(n, k, expected);
                }
            }
        }
        // sa bar dve boje odgovor staje najviše do 43 stuba
        assert_eq!(longest, 43);
        check(43, 2, 1_402_817_466);
        check(1, 100_000, 100_000);
        check(2, 46_340, 2_147_395_600);
        check(3, 1_290, 2_146_687_710);
    }
}
