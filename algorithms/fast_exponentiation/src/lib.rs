//! Stepen po modulu: množenje redom, i brzo stepenovanje u oba smera.

pub mod high_bit;
pub mod low_bit;
pub mod one_by_one;

pub type PowerMod = fn(u64, u64, u64) -> u64;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, PowerMod); 3] = [
    ("one_by_one", one_by_one::power_mod),
    ("low_bit", low_bit::power_mod),
    ("high_bit", high_bit::power_mod),
];

#[cfg(test)]
mod tests {
    use super::*;

    const PRIME: u64 = 1_000_000_007;
    /// Najveći prost broj u `u64`: 2⁶⁴ − 59.
    const BIG_PRIME: u64 = u64::MAX - 58;

    fn check(base: u64, exponent: u64, modulus: u64, expected: u64) {
        for (name, power) in SOLUTIONS {
            let got = power(base, exponent, modulus);
            assert_eq!(got, expected, "{name}: {base}^{exponent} mod {modulus}");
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

    #[test]
    fn examples() {
        check(7, 13, 250, 157); // početni primer stranice
        assert_eq!(7u64.pow(13) % 250, 157);
        check(3, 5, 100, 43);
        check(2, 63, u64::MAX, 1 << 63);
    }

    #[test]
    fn zeros_and_ones() {
        check(5, 0, 7, 1);
        check(0, 0, 7, 1);
        check(0, 9, 7, 0);
        check(14, 3, 7, 0);
        check(5, 0, 1, 0); // po modulu 1 je svaki ostatak nula
        check(5, 12, 1, 0);
        check(9, 1, 5, 4);
    }

    /// Svi mali ulazi, prema tačnom stepenu bez modula.
    #[test]
    fn all_small_inputs() {
        for base in 0..=12u64 {
            for exponent in 0..=17u32 {
                let exact = base.pow(exponent);
                for modulus in 1..=40 {
                    check(base, u64::from(exponent), modulus, exact % modulus);
                }
            }
        }
    }

    /// Oba brza oblika na punom opsegu, uz pravilo o sabiranju izložilaca.
    #[test]
    fn full_range() {
        let mut next = random(0x9E37_79B9_7F4A_7C15);
        for _ in 0..3_000 {
            let (base, m) = (next(), next() | 1 << 63);
            let (x, y) = (next() >> 1, next() >> 1);
            let whole = low_bit::power_mod(base, x + y, m);
            assert_eq!(high_bit::power_mod(base, x + y, m), whole);
            let parts = u128::from(low_bit::power_mod(base, x, m))
                * u128::from(high_bit::power_mod(base, y, m));
            assert_eq!((parts % u128::from(m)) as u64, whole);
        }
        // Mala Fermaova teorema, sa najvećim prostim modulom.
        for power in [low_bit::power_mod, high_bit::power_mod] {
            assert_eq!(power(2, BIG_PRIME - 1, BIG_PRIME), 1);
            assert_eq!(power(u64::MAX, u64::MAX, u64::MAX), 0);
            assert_eq!(power(u64::MAX - 1, u64::MAX, u64::MAX), u64::MAX - 1);
        }
    }

    /// Bez `u128` međurezultat se prelije i odgovor je pogrešan.
    #[test]
    fn product_needs_the_wider_type() {
        let narrow = |a: u64, b: u64, m: u64| a.wrapping_mul(b) % m;
        let (a, m) = (6_000_000_000u64, 10_000_000_019u64);
        assert_eq!(a.checked_mul(a), None);
        let right = low_bit::power_mod(a, 2, m);
        assert_ne!(narrow(a, a, m), right);
        // Do 2³² proizvod dva ostatka uvek staje u `u64`.
        assert!(
            (u64::from(u32::MAX))
                .checked_mul(u64::from(u32::MAX))
                .is_some()
        );
    }

    /// Koliko množenja: po jedno kvadriranje za svaki bit iza prvog, i po
    /// jedno za svaku jedinicu.
    #[test]
    fn multiplication_counts() {
        let count = |e: u64| u64::BITS - 1 - e.leading_zeros() + e.count_ones();
        assert_eq!(count(13), 3 + 3);
        assert_eq!(count(1 << 63), 64);
        assert_eq!(count(u64::MAX), 63 + 64);
        assert_eq!(count(1_000_000_006), 29 + 15);
    }

    // ---------- tvrdnje iz taba „Dublje“ ----------

    /// Isti postupak za bilo šta što se množi, samo je jedinica zadata.
    fn power<T: Clone>(base: &T, exponent: u64, one: T, multiply: impl Fn(&T, &T) -> T) -> T {
        let mut result = one;
        for place in (0..u64::BITS - exponent.leading_zeros()).rev() {
            result = multiply(&result, &result);
            if exponent >> place & 1 == 1 {
                result = multiply(&result, base);
            }
        }
        result
    }

    #[test]
    fn anything_associative() {
        type M = [[u64; 2]; 2];
        let product = |a: &M, b: &M| -> M {
            let cell = |r: usize, c: usize| a[r][0] * b[0][c] + a[r][1] * b[1][c];
            [[cell(0, 0), cell(0, 1)], [cell(1, 0), cell(1, 1)]]
        };
        let one = [[1, 0], [0, 1]];
        let step = [[1, 1], [1, 0]];
        assert_eq!(power(&step, 3, one, product), [[3, 2], [2, 1]]);
        assert_eq!(power(&step, 6, one, product), [[13, 8], [8, 5]]);
        assert_eq!(power(&step, 13, one, product), [[377, 233], [233, 144]]);
        let text = power(&"ab".to_string(), 5, String::new(), |a, b| {
            format!("{a}{b}")
        });
        assert_eq!(text, "ab".repeat(5));
        // Oduzimanje nije asocijativno, pa redosled daje drugi broj.
        assert_eq!(power(&1i64, 3, 0, |a, b| a - b), -1);
        assert_eq!((0..3).fold(0, |r, _| r - 1), -3);
    }

    /// Lestvica: u svakom koraku i množenje i kvadriranje.
    fn ladder(base: u64, exponent: u64, modulus: u64) -> u64 {
        let m = u128::from(modulus);
        let mut pair = [1 % m, u128::from(base) % m];
        for place in (0..u64::BITS).rev() {
            let bit = (exponent >> place & 1) as usize;
            let product = pair[0] * pair[1] % m;
            pair[bit] = pair[bit] * pair[bit] % m;
            pair[1 - bit] = product;
        }
        pair[0] as u64
    }

    #[test]
    fn ladder_gives_the_same() {
        let mut next = random(5);
        for _ in 0..2_000 {
            let (b, e, m) = (next(), next() >> (next() % 60), next() | 1);
            assert_eq!(ladder(b, e, m), low_bit::power_mod(b, e, m));
        }
    }

    /// Miler-Rabin nad `u64`, sa prvih dvanaest prostih osnova.
    fn is_prime(n: u64) -> bool {
        const BASES: [u64; 12] = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37];
        if n < 2 || BASES.iter().any(|&p| n.is_multiple_of(p)) {
            return BASES.contains(&n);
        }
        let twos = (n - 1).trailing_zeros();
        BASES.iter().all(|&a| {
            let mut x = high_bit::power_mod(a, (n - 1) >> twos, n);
            if x == 1 || x == n - 1 {
                return true;
            }
            (1..twos).any(|_| {
                x = high_bit::power_mod(x, 2, n);
                x == n - 1
            })
        })
    }

    #[test]
    fn primality() {
        // 561 vara Fermaovu proveru za svaku osnovu bez zajedničkog činioca.
        assert_eq!(high_bit::power_mod(2, 560, 561), 1);
        assert_eq!(high_bit::power_mod(5, 560, 561), 1);
        assert_eq!(561, 3 * 11 * 17);
        assert!(!is_prime(561));
        for n in 0..20_000u64 {
            let slow = n > 1
                && (2..)
                    .take_while(|d| d * d <= n)
                    .all(|d| !n.is_multiple_of(d));
            assert_eq!(is_prime(n), slow, "{n}");
        }
        assert!(is_prime(PRIME) && is_prime(BIG_PRIME));
        assert!((BIG_PRIME + 1..=u64::MAX).all(|n| !is_prime(n)));
        assert!(!is_prime(PRIME * 998_244_353));
    }

    #[test]
    fn inverse_from_fermat() {
        let inverse = high_bit::power_mod(7, PRIME - 2, PRIME);
        assert_eq!(7 * inverse % PRIME, 1);
    }

    /// Za 15 binarni postupak nije najkraći: 6 množenja prema 5.
    #[test]
    fn shorter_chain_for_fifteen() {
        let x = 3u64;
        let x2 = x * x;
        let x3 = x2 * x;
        let x6 = x3 * x3;
        let x12 = x6 * x6;
        assert_eq!(x12 * x3, x.pow(15));
    }
}
