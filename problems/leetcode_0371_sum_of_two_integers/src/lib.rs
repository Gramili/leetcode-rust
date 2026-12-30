//! LeetCode 371: Sum of Two Integers.
//! https://leetcode.com/problems/sum-of-two-integers/
//!
//! Saberi dva cela broja, a da u kodu nema ni znaka `+` ni znaka `-`.

pub mod bit_by_bit;
pub mod carry_lookahead;
pub mod xor_carry;

pub type Solver = fn(i32, i32) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 3] = [
    ("bit_by_bit", bit_by_bit::get_sum),
    ("xor_carry", xor_carry::get_sum),
    ("carry_lookahead", carry_lookahead::get_sum),
];

#[cfg(test)]
mod tests {
    use super::*;

    /// Zbir koji izađe iz tipa se vraća ukrug, kao kod `wrapping_add`.
    fn check(a: i32, b: i32) {
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(a, b), a.wrapping_add(b), "{name}: {a} i {b}");
        }
    }

    #[test]
    fn leetcode_examples() {
        for (_, solve) in SOLUTIONS {
            assert_eq!(solve(1, 2), 3);
            assert_eq!(solve(2, 3), 5);
        }
    }

    /// Ceo opseg iz zadatka je od -1000 do 1000: svi parovi, bez izuzetka.
    #[test]
    fn every_allowed_pair() {
        for a in -1000..=1000 {
            for b in -1000..=1000 {
                for (name, solve) in SOLUTIONS {
                    assert_eq!(solve(a, b), a + b, "{name}: {a} i {b}");
                }
            }
        }
    }

    #[test]
    fn edges_of_the_type() {
        let edges = [0, 1, -1, 2, -2, i32::MAX, i32::MIN, i32::MAX - 1];
        for a in edges {
            for b in edges {
                check(a, b);
            }
        }
        for p in 0..32 {
            let bit = 1 << p;
            for other in [bit, !bit, -1, 1, i32::MIN, i32::MAX] {
                check(bit, other);
                check(other, bit);
            }
        }
    }

    /// Koliko krugova napravi petlja sa XOR-om; ista petlja kao u rešenju.
    fn rounds(a: i32, b: i32) -> u32 {
        let (mut sum, mut carry, mut count) = (a, b, 0);
        while carry != 0 {
            (sum, carry) = (sum ^ carry, (sum & carry) << 1);
            count += 1;
            // posle k kruga je k najnižih mesta prenosa prazno
            assert!(carry == 0 || carry.trailing_zeros() >= count);
        }
        count
    }

    /// Brojke koje piše stranica: najviše 32 kruga, i to se dostiže.
    #[test]
    fn number_of_rounds() {
        assert_eq!(rounds(-1, 1), 32);
        assert_eq!(rounds(13, -5), 29);
        assert_eq!(rounds(5, 0), 0);
        assert_eq!(rounds(5, 10), 1);
        let mut state = 0x9E37_79B9_7F4A_7C15_u64;
        for _ in 0..100_000 {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            assert!(rounds(state as i32, (state >> 32) as i32) <= 32);
        }
    }

    /// Tabela sa stranice: krugovi za sve parove iz opsega zadatka.
    #[test]
    fn rounds_in_the_allowed_range() {
        // oba nenegativna, oba negativna, zbir negativan, zbir nije negativan
        let mut groups = [(0, 0, 99, 0); 4];
        for a in -1000..=1000 {
            for b in -1000..=1000 {
                let group = match (a >= 0, b >= 0) {
                    (true, true) => 0,
                    (false, false) => 1,
                    _ => 2 + usize::from(a + b >= 0),
                };
                let (count, total, least, most) = &mut groups[group];
                let now = rounds(a, b);
                *count += 1;
                *total += now;
                *least = now.min(*least);
                *most = now.max(*most);
            }
        }
        let tenths = groups.map(|(count, total, ..)| (total * 10 + count / 2) / count);
        assert_eq!(tenths, [35, 36, 32, 240]);
        assert_eq!(groups.map(|g| g.3), [11, 11, 10, 32]);
        assert_eq!(groups[3].2, 23);
    }

    #[test]
    fn random_pairs() {
        let mut state = 0x2545_F491_4F6C_DD1D_u64;
        for _ in 0..200_000 {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            // pomeranje daje i kratke brojeve, pozitivne i negativne
            let (a, b) = (state as i32, (state >> 32) as i32);
            let (p, q) = (state >> 11 & 31, state >> 37 & 31);
            check(a >> p, b >> q);
        }
    }
}
