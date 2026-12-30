//! LeetCode 458: Poor Pigs.
//! https://leetcode.com/problems/poor-pigs/
//!
//! Tačno jedna od `buckets` kofa je otrovna. Uzorak ubija posle
//! `minutes_to_die` minuta, a za sve ispitivanje ima `minutes_to_test`.
//! Vrati najmanji broj životinja sa kojim se otrovna kofa sigurno nađe.
//! Važi 1 <= buckets <= 1000 i 1 <= die <= test <= 100.

pub mod logarithm;
pub mod multiply;
pub mod table;

pub type Solution = fn(i32, i32, i32) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 3] = [
    ("logarithm", logarithm::poor_pigs),
    ("table", table::poor_pigs),
    ("multiply", multiply::poor_pigs),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(buckets: i32, die: i32, test: i32, expected: i32) {
        for (name, solve) in SOLUTIONS {
            let got = solve(buckets, die, test);
            assert_eq!(got, expected, "{name}: {buckets} {die} {test}");
        }
    }

    /// Po definiciji: najmanji p za koji je (krugova + 1)^p bar n.
    fn by_definition(buckets: i32, die: i32, test: i32) -> i32 {
        let base = (test / die + 1) as i128;
        (0..).find(|&p| base.pow(p) >= i128::from(buckets)).unwrap() as i32
    }

    #[test]
    fn leetcode_examples() {
        check(4, 15, 15, 2);
        check(4, 15, 30, 2);
        check(1000, 15, 60, 5);
    }

    #[test]
    fn edges() {
        check(1, 1, 1, 0); // jedna kofa: zna se i bez ispitivanja
        check(1, 1, 100, 0);
        check(2, 1, 1, 1);
        check(125, 15, 60, 3); // tačan stepen
        check(126, 15, 60, 4);
        check(25, 15, 74, 2); // 74 minuta su i dalje samo četiri kruga
        check(26, 15, 74, 3);
        check(26, 15, 75, 2);
        check(512, 100, 100, 9); // jedan krug, dva ishoda
        check(513, 100, 100, 10);
        check(1000, 1, 100, 2); // 101 na kvadrat
        check(101, 1, 100, 1);
    }

    /// Ceo dozvoljeni ulaz: odgovor zavisi samo od kofa i broja krugova.
    #[test]
    fn every_allowed_input() {
        for rounds in 1..=100 {
            for buckets in 1..=1000 {
                check(buckets, 1, rounds, by_definition(buckets, 1, rounds));
            }
        }
        for die in 1..=100 {
            for test in die..=100 {
                for buckets in [1, 2, 9, 125, 126, 1000] {
                    check(buckets, die, test, by_definition(buckets, die, test));
                }
            }
        }
    }

    /// I preko granice zadatka: najveći i32 ne preliva ni jedan tip.
    #[test]
    fn beyond_the_limit() {
        for rounds in 1..=100 {
            for buckets in [i32::MAX, i32::MAX - 1, 1 << 30, (1 << 30) + 1] {
                let expected = by_definition(buckets, 1, rounds);
                assert_eq!(multiply::poor_pigs(buckets, 1, rounds), expected);
                assert_eq!(table::poor_pigs(buckets, 1, rounds), expected);
            }
        }
    }

    /// Cifre broja kofe u osnovi `base`; prva pripada životinji 0.
    fn digits(mut bucket: usize, base: usize, pigs: usize) -> Vec<usize> {
        let mut code = vec![0; pigs];
        for digit in code.iter_mut().rev() {
            *digit = bucket % base;
            bucket /= base;
        }
        code
    }

    /// Dostižnost: raspored po ciframa se odigra za svaku otrovnu kofu, i
    /// iz ishoda se uvek pročita baš ona.
    #[test]
    fn schedule_finds_every_bucket() {
        for (buckets, rounds) in [(9, 2), (125, 4), (1000, 4), (1000, 1), (1000, 100)] {
            let base = rounds + 1;
            let pigs = multiply::poor_pigs(buckets as i32, 1, rounds as i32) as usize;
            for poisoned in 0..buckets {
                // 0 znači da je životinja preživela
                let mut died_in = vec![0; pigs];
                for round in 1..=rounds {
                    for (pig, died) in died_in.iter_mut().enumerate() {
                        let drinks = |b: usize| digits(b, base, pigs)[pig] == round;
                        if *died == 0 && drinks(poisoned) {
                            *died = round;
                        }
                    }
                }
                let read = died_in.iter().fold(0, |value, d| value * base + d);
                assert_eq!(read, poisoned);
            }
        }
    }

    /// Donja granica proverena bez formule: najbolja moguća podela kofa,
    /// uz pravo da se plan menja posle svakog kruga.
    #[test]
    fn table_equals_power() {
        fn most(pigs: u32, rounds: u32) -> u64 {
            if pigs == 0 || rounds == 0 {
                return 1;
            }
            // svaki skup uginulih je svoja grupa kofa
            (0..1_u32 << pigs)
                .map(|dead| most(pigs - dead.count_ones(), rounds - 1))
                .sum()
        }
        for pigs in 0..=5 {
            for rounds in 0..=4 {
                assert_eq!(most(pigs, rounds), u64::from(rounds + 1).pow(pigs));
            }
        }
    }

    /// Tvrdnje sa stranice o logaritmu bez popravke.
    #[test]
    fn plain_logarithm_is_wrong() {
        let ln = |n: f64, b: f64| n.ln() / b.ln();
        assert_eq!(ln(125.0, 5.0), 3.000_000_000_000_000_4);
        type Power = fn(f64, f64) -> f64;
        let ways: [(&str, Power); 4] = [
            ("ln", |n, b| n.ln() / b.ln()),
            ("log2", |n, b| n.log2() / b.log2()),
            ("log10", |n, b| n.log10() / b.log10()),
            ("log", |n, b| n.log(b)),
        ];
        for (name, power) in ways {
            let mut wrong = Vec::new();
            for rounds in 1..=100 {
                for buckets in 1..=1000 {
                    let got = power(buckets.into(), f64::from(rounds + 1)).ceil() as i32;
                    if got != by_definition(buckets, 1, rounds) {
                        wrong.push((buckets, rounds + 1, got));
                    }
                }
            }
            println!("{name}: {} pogrešnih, {wrong:?}", wrong.len());
        }
        // Koliko je pravi razlomak najbliži celom broju odozgo.
        let mut least = f64::MAX;
        for base in 2..=101_i32 {
            let mut full = 1;
            while full < 1000 {
                least =
                    least.min(ln(f64::from(full + 1), base.into()) - ln(full.into(), base.into()));
                full *= base;
            }
        }
        println!("najmanji razmak: {least}");
        assert!(least > 0.0003);
    }

    /// Pravilo sa stranice: u jednom krugu sme da ugine najviše jedna.
    #[test]
    fn at_most_one_dies_per_round() {
        fn most(pigs: u64, rounds: u64) -> u64 {
            if pigs == 0 || rounds == 0 {
                return 1;
            }
            most(pigs, rounds - 1) + pigs * most(pigs - 1, rounds - 1)
        }
        assert_eq!(most(3, 4), 73); // umesto 125
        assert_eq!(most(2, 2), 7); // umesto 9
    }
}
