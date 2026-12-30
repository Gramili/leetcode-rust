//! LeetCode 470: Implement Rand10() Using Rand7().
//! https://leetcode.com/problems/implement-rand10-using-rand7/
//!
//! Postoji samo `rand7()`, koji daje ceo broj od 1 do 7, svaki sa istom
//! šansom. Napravi `rand10()`, koji isto tako daje broj od 1 do 10. Drugi
//! izvor slučajnosti nije dozvoljen. Dodatno pitanje: koliko je u proseku
//! poziva `rand7()` potrebno, i može li manje?
//!
//! Na LeetCode-u `rand7()` daje sam sajt, a `rand10()` nema parametara.
//! Ovde `rand7` stiže kao zatvorenje, da test zna svako bacanje; telo
//! funkcije je isto. Bacanja daje `Rand7`, koji ih i broji.

pub mod reject_49;
pub mod reuse_rest;
pub mod two_factors;

/// Ravnomerni brojevi od 1 do 7 iz zadatog semena.
pub struct Rand7 {
    state: u64,
    /// Koliko puta je bačeno.
    pub calls: u64,
}

impl Rand7 {
    pub fn with_seed(seed: u64) -> Self {
        Self {
            state: seed,
            calls: 0,
        }
    }

    pub fn roll(&mut self) -> i32 {
        self.calls += 1;
        loop {
            // SplitMix64: brojač sa stalnim korakom, pa tri mešanja.
            self.state = self.state.wrapping_add(0x9E37_79B9_7F4A_7C15);
            let mut z = self.state;
            z = (z ^ (z >> 30)).wrapping_mul(0xBF58_476D_1CE4_E5B9);
            z = (z ^ (z >> 27)).wrapping_mul(0x94D0_49BB_1331_11EB);
            z ^= z >> 31;
            // Gornja 64 bita proizvoda su broj od 0 do 6; višak koji ne
            // može ravno da se podeli na 7 baca se ponovo.
            let wide = u128::from(z) * 7;
            if wide as u64 >= 7_u64.wrapping_neg() % 7 {
                return (wide >> 64) as i32 + 1;
            }
        }
    }
}

/// Jedan `rand10` nad zadatim bacanjima.
pub type Runner = fn(&mut dyn FnMut() -> i32) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Runner); 3] = [
    ("two_factors", |rand7| two_factors::rand10(rand7)),
    ("reject_49", |rand7| reject_49::rand10(rand7)),
    ("reuse_rest", |rand7| reuse_rest::rand10(rand7)),
];

#[cfg(test)]
mod tests {
    use super::*;

    /// Prođe svih 7^depth nizova bacanja. Vraća koliko njih se završi u
    /// najviše `depth` bacanja, posebno za svaki rezultat od 1 do 10.
    fn finished(solve: Runner, depth: u32) -> [u64; 10] {
        let mut times = [0; 10];
        for code in 0..7_u64.pow(depth) {
            let (mut rest, mut used) = (code, 0);
            let got = solve(&mut || {
                used += 1;
                // Posle zadatih bacanja idu jedinice, samo da se završi.
                let roll = rest % 7 + 1;
                rest /= 7;
                roll as i32
            });
            assert!((1..=10).contains(&got));
            if used <= depth {
                times[got as usize - 1] += 1;
            }
        }
        times
    }

    /// Tačno, a ne statistički: posle svakog broja bacanja svih deset
    /// rezultata je dobijeno iz jednako mnogo nizova.
    #[test]
    fn exactly_uniform_at_every_depth() {
        for (name, solve) in SOLUTIONS {
            for depth in 1..=7 {
                let times = finished(solve, depth);
                assert!(times.iter().all(|&t| t == times[0]), "{name}: {times:?}");
            }
        }
    }

    /// Primeri sa stranice; isti generator je u `problem.js`.
    #[test]
    fn page_example() {
        let run = |solve: Runner, seed, n: usize| {
            let mut dice = Rand7::with_seed(seed);
            let got: Vec<i32> = (0..n).map(|_| solve(&mut || dice.roll())).collect();
            (got, dice.calls)
        };
        let want = [(vec![9, 7], 6), (vec![9, 10], 6), (vec![10, 6], 5)];
        for ((name, solve), want) in SOLUTIONS.into_iter().zip(want) {
            assert_eq!(run(solve, 192, 2), want, "{name}");
        }
        // sva tri viška, pa iz početka
        assert_eq!(run(SOLUTIONS[2].1, 4296, 1).1, 6);
    }

    /// Koliko nizova posle 1, 2, 3... bacanja još nije dalo rezultat.
    fn unfinished(solve: Runner, most: u32) -> Vec<u64> {
        (1..=most)
            .map(|depth| 7_u64.pow(depth) - finished(solve, depth).iter().sum::<u64>())
            .collect()
    }

    #[test]
    fn expected_calls() {
        // Očekivan broj bacanja je zbir šansi da posle 0, 1, 2... njih
        // još nije gotovo.
        // Tabela 7 × 7: posle svaka dva ostaje 9 od 49, a jedno ne pomaže.
        assert_eq!(unfinished(SOLUTIONS[1].1, 6), [7, 9, 63, 81, 567, 729]);
        // E = 2 + 9/49 · E, dakle E = 98/40 = 2,45.
        assert_eq!(98 * 49, 40 * (2 * 49) + 9 * 98);

        // Sa viškom: 7, 9, 3, 1, pa isto iz početka. To je 7^d mod 10.
        assert_eq!(unfinished(SOLUTIONS[2].1, 7), [7, 9, 3, 1, 7, 9, 3]);
        // E = 1 + 7/7 + 9/49 + 3/343 + E/2401, dakle E = 329/150. Sve
        // puta 2401 · 150:
        assert_eq!(329 * 2401, 150 * (2401 + 2401 + 9 * 49 + 3 * 7) + 329,);
    }

    /// Posle d bacanja je svaki niz jedan od 7^d jednako verovatnih, a
    /// svaki od deset rezultata sme da ih dobije najviše 7^d / 10. Višak
    /// zato ne može da bude manji od 7^d mod 10, ni u jednom postupku.
    #[test]
    fn reuse_is_optimal() {
        for (name, solve) in SOLUTIONS {
            for (d, left) in unfinished(solve, 7).into_iter().enumerate() {
                let least = 7_u64.pow(d as u32 + 1) % 10;
                assert!(left >= least, "{name}");
                assert!(name != "reuse_rest" || left == least);
            }
        }
    }

    /// Prečice sa stranice: svaka od njih neke rezultate daje češće.
    #[test]
    fn shortcuts_are_not_uniform() {
        let count = |f: fn(i32, i32) -> i32| {
            let mut times = [0; 10];
            for a in 1..=7 {
                for b in 1..=7 {
                    times[f(a, b) as usize - 1] += 1;
                }
            }
            times
        };
        // zbir dva bacanja, pa ostatak
        let sum = count(|a, b| (a + b) % 10 + 1);
        assert_eq!(sum, [5, 4, 4, 4, 4, 4, 5, 6, 7, 6]);
        // svih 49 polja, bez odbacivanja
        let all = count(|a, b| ((a - 1) * 7 + b - 1) % 10 + 1);
        assert_eq!(all, [5, 5, 5, 5, 5, 5, 5, 5, 5, 4]);
        // jedno bacanje rastegnuto na deset
        let stretched = count(|a, _| a * 10 / 7);
        assert_eq!(stretched, [7, 7, 0, 7, 7, 0, 7, 7, 0, 7]);
    }

    /// Hi-kvadrat sa stalnim semenom: za deset ishoda ravnomeran izbor
    /// pređe 27,9 jednom u hiljadu.
    #[test]
    fn long_run() {
        for (name, solve) in SOLUTIONS {
            let mut dice = Rand7::with_seed(2026);
            let (n, mut times) = (1_000_000, [0_i64; 10]);
            for _ in 0..n {
                times[solve(&mut || dice.roll()) as usize - 1] += 1;
            }
            let want = n / 10;
            let chi: f64 = times
                .iter()
                .map(|t| ((t - want) * (t - want)) as f64 / want as f64)
                .sum();
            assert!(chi < 27.9, "{name}: {chi}");
            let calls = dice.calls as f64 / n as f64;
            let expected = match name {
                "two_factors" => 77.0 / 30.0,
                "reject_49" => 2.45,
                _ => 329.0 / 150.0,
            };
            assert!((calls - expected).abs() < 0.01, "{name}: {calls}");
        }
    }

    /// Izvor bacanja je i sam ravnomeran.
    #[test]
    fn source_is_fair() {
        let mut dice = Rand7::with_seed(1);
        let mut times = [0_i64; 7];
        for _ in 0..700_000 {
            times[dice.roll() as usize - 1] += 1;
        }
        let chi: f64 = times
            .iter()
            .map(|t| ((t - 100_000) * (t - 100_000)) as f64 / 1e5)
            .sum();
        // šest stepeni slobode, jednom u hiljadu
        assert!(chi < 22.5, "{chi}");
    }
}
