//! Najveći zajednički delilac: oduzimanje, ostatak i binarni postupak.

pub mod binary;
pub mod remainder;
pub mod subtract;

pub type Gcd = fn(u64, u64) -> u64;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Gcd); 3] = [
    ("subtract", subtract::gcd),
    ("remainder", remainder::gcd),
    ("binary", binary::gcd),
];

#[cfg(test)]
mod tests {
    use super::*;

    /// Po definiciji: najveći broj koji deli oba. Nula je deljiva svakim.
    fn by_definition(a: u64, b: u64) -> u64 {
        (1..=a.max(b))
            .rev()
            .find(|d| a.is_multiple_of(*d) && b.is_multiple_of(*d))
            .unwrap_or(0)
    }

    fn check(a: u64, b: u64, expected: u64) {
        for (name, gcd) in SOLUTIONS {
            assert_eq!(gcd(a, b), expected, "{name}: {a}, {b}");
            assert_eq!(gcd(b, a), expected, "{name}: {b}, {a}");
        }
    }

    fn random(mut seed: u64) -> impl FnMut() -> u64 {
        move || {
            seed ^= seed << 13;
            seed ^= seed >> 7;
            seed ^= seed << 17;
            seed
        }
    }

    /// Fibonačijevi brojevi koji staju u `u64`: 1, 2, 3, 5, 8...
    fn fibonacci() -> Vec<u64> {
        let mut f = vec![1u64, 2];
        while let Some(next) = f[f.len() - 1].checked_add(f[f.len() - 2]) {
            f.push(next);
        }
        f
    }

    fn divisions(mut a: u64, mut b: u64) -> u32 {
        let mut count = 0;
        while b != 0 {
            (a, b) = (b, a % b);
            count += 1;
        }
        count
    }

    fn subtractions(mut a: u64, mut b: u64) -> u64 {
        let mut count = 0;
        while a != b {
            if a > b {
                a -= b
            } else {
                b -= a
            }
            count += 1;
        }
        count
    }

    fn rounds(mut a: u64, mut b: u64) -> u32 {
        a >>= a.trailing_zeros();
        b >>= b.trailing_zeros();
        let mut count = 0;
        while a != b {
            let diff = a.abs_diff(b);
            a = a.min(b);
            b = diff >> diff.trailing_zeros();
            count += 1;
        }
        count
    }

    #[test]
    fn examples() {
        check(84, 30, 6); // početni primer stranice
        check(1920, 1080, 120);
        check(17, 5, 1);
        check(7, 7, 7);
        check(1 << 40, 3 << 38, 1 << 38);
    }

    #[test]
    fn zeros_and_ones() {
        check(0, 0, 0);
        check(0, 12, 12);
        check(1, 1, 1);
        check(1, 1000, 1);
        check(0, u64::MAX, u64::MAX);
    }

    /// Svi parovi do 100, prema definiciji.
    #[test]
    fn all_small_pairs() {
        for a in 0..=100 {
            for b in 0..=a {
                check(a, b, by_definition(a, b));
            }
        }
    }

    /// Najveće vrednosti: bez prekoračenja, a ostatak i binarni se slažu.
    #[test]
    fn full_range() {
        let mut next = random(0x9E37_79B9_7F4A_7C15);
        for round in 0..20_000 {
            let (mut a, mut b) = (next() >> (round % 60), next() >> (round % 37));
            if round % 3 == 0 {
                // Zajednički činilac koji nije stepen dvojke.
                let d = next() % 1_000_000 + 1;
                (a, b) = (a / d * d, b / d * d);
            }
            let d = remainder::gcd(a, b);
            assert_eq!(binary::gcd(a, b), d, "{a}, {b}");
            if d != 0 {
                assert_eq!((a % d, b % d), (0, 0));
                assert_eq!(remainder::gcd(a / d, b / d), 1);
            }
        }
        for gcd in [remainder::gcd, binary::gcd] {
            assert_eq!(gcd(u64::MAX, u64::MAX - 1), 1);
            assert_eq!(gcd(u64::MAX, u64::MAX), u64::MAX);
            assert_eq!(gcd(1 << 63, 1 << 62), 1 << 62);
        }
    }

    /// Lame: manji par od Fibonačijevog nikad ne traži toliko deljenja.
    #[test]
    fn fibonacci_is_the_worst_pair() {
        let f = fibonacci();
        for steps in 1..=12usize {
            let first = (1..1000u64)
                .flat_map(|a| (1..=a).map(move |b| (a, b)))
                .find(|&(a, b)| divisions(a, b) as usize >= steps);
            assert_eq!(
                first,
                Some((if steps == 1 { 1 } else { f[steps] }, f[steps - 1]))
            );
        }
        // Najveći susedni par u `u64`: 91 deljenje.
        let n = f.len();
        assert_eq!(divisions(f[n - 1], f[n - 2]), 91);
    }

    /// Brojke iz teksta.
    #[test]
    fn step_counts() {
        assert_eq!(
            (subtractions(84, 30), divisions(84, 30), rounds(84, 30)),
            (6, 3, 2)
        );
        assert_eq!(
            (subtractions(1_000_000, 1), divisions(1_000_000, 1)),
            (999_999, 1)
        );
        // Binarni: u svakom krugu bar jedan bit manje u zbiru dužina.
        let mut next = random(77);
        for _ in 0..50_000 {
            let (a, b) = (next() | 1, next() | 1);
            assert!(rounds(a, b) <= 126);
        }
    }

    /// Zaboravljene zajedničke dvojke daju premali odgovor.
    #[test]
    fn forgetting_the_shared_twos() {
        let wrong = |a: u64, b: u64| binary::gcd(a >> a.trailing_zeros(), b >> b.trailing_zeros());
        assert_eq!(wrong(84, 30), 3);
        assert_eq!(binary::gcd(84, 30), 6);
    }

    /// Prošireni oblik i inverz iz taba „Dublje“.
    #[test]
    fn extended_form() {
        fn extended(a: i64, b: i64) -> (i64, i64, i64) {
            let (mut r, mut p, mut q) = ((a, b), (1, 0), (0, 1));
            while r.1 != 0 {
                let k = r.0 / r.1;
                r = (r.1, r.0 - k * r.1);
                p = (p.1, p.0 - k * p.1);
                q = (q.1, q.0 - k * q.1);
            }
            (r.0, p.0, q.0)
        }
        assert_eq!(extended(84, 30), (6, -1, 3));
        for a in 0..=150 {
            for b in 0..=150 {
                let (d, p, q) = extended(a, b);
                assert_eq!(p * a + q * b, d);
                assert_eq!(d as u64, remainder::gcd(a as u64, b as u64));
                if d == 1 && b > 1 {
                    assert_eq!(p.rem_euclid(b) * a % b, 1);
                }
            }
        }
        assert_eq!(extended(7, 40).1.rem_euclid(40), 23);
    }

    /// Redosled računanja odlučuje da li najmanji zajednički sadržalac staje.
    #[test]
    fn lcm_order_matters() {
        let (a, b) = (6_000_000_000u64, 4_000_000_000u64);
        assert_eq!(a.checked_mul(b), None);
        assert_eq!(a / remainder::gcd(a, b) * b, 12_000_000_000);
    }
}
