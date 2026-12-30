//! LeetCode 342: Power of Four.
//! https://leetcode.com/problems/power-of-four/
//!
//! Da li je ceo broj n stepen četvorke, to jest da li postoji ceo broj x za
//! koji je n = 4^x. Dozvoljen je svaki i32, i nula i negativni.

pub mod dividing;
pub mod even_place;
pub mod remainder;

pub type Solver = fn(i32) -> bool;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 3] = [
    ("dividing", dividing::is_power_of_four),
    ("remainder", remainder::is_power_of_four),
    ("even_place", even_place::is_power_of_four),
];

#[cfg(test)]
mod tests {
    use super::*;

    /// Svih 16 stepena koji staju u i32, izračunato množenjem u širem tipu.
    fn powers() -> Vec<i32> {
        let all = std::iter::successors(Some(1_i64), |p| Some(p * 4));
        all.map_while(|p| i32::try_from(p).ok()).collect()
    }

    fn check(n: i32) {
        // isto što i powers(), bez zauzimanja memorije za svaki broj
        let expected = (0..16).any(|x| i64::from(n) == 4_i64.pow(x));
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(n), expected, "{name}: {n}");
        }
    }

    #[test]
    fn leetcode_examples() {
        for (name, solve) in SOLUTIONS {
            assert!(solve(16), "{name}");
            assert!(!solve(5), "{name}");
            assert!(solve(1), "{name}");
        }
    }

    #[test]
    fn borders() {
        assert_eq!(powers().len(), 16);
        assert_eq!(powers().last(), Some(&(1 << 30)));
        for n in [
            0,
            -1,
            -4,
            i32::MIN,
            i32::MIN + 1,
            i32::MAX,
            1 << 30,
            1 << 29,
        ] {
            check(n);
        }
    }

    /// Svaki broj sa najviše dve jedinice, njegovi susedi, i sve sa minusom.
    #[test]
    fn two_bits_and_neighbours() {
        for a in 0..32 {
            for b in 0..32 {
                let n = (1_u32 << a | 1 << b) as i32;
                for near in -3..=3 {
                    check(n.wrapping_add(near));
                    check(n.wrapping_neg().wrapping_add(near));
                }
            }
        }
    }

    #[test]
    fn small_and_random() {
        (-10_000..100_000).for_each(check);
        let mut state = 0x9E37_79B9_7F4A_7C15_u64;
        for _ in 0..200_000 {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            check((state >> 16) as i32);
        }
    }

    /// Tvrdnje iz teksta: šta svaki uslov sam propušta.
    #[test]
    fn why_every_condition_is_needed() {
        // ostatak 1 pri deljenju sa 3 ima i mnogo brojeva koji nisu stepeni
        assert_eq!((1..=100).filter(|n| n % 3 == 1).count(), 34);
        assert_eq!(
            (1..=100).filter(|n| n % 3 == 1 && n & (n - 1) == 0).count(),
            4
        );
        // među stepenima dvojke su ostaci naizmenično 1 i 2
        for x in 0..31 {
            assert_eq!((1_i32 << x) % 3, 1 + x % 2, "{x}");
            assert_eq!((1_i32 << x) & 0x5555_5555 != 0, x % 2 == 0, "{x}");
        }
        // najveći stepen četvorke deli i dvojka, pa deljivost ne odlučuje
        assert_eq!((1_i32 << 30) % 2, 0);
        // zabranjena mesta su bitovi 1, 3, 5, ... 31
        let odd = !0x5555_5555_i32;
        assert!((0..32).all(|x| (odd >> x & 1) == x % 2));
        // bez n > 0 bi izabrano rešenje pogrešilo samo za nulu; i32::MIN
        // odbije neparno mesto 31, ali oduzimanje izlazi iz tipa
        let joined = |n: i32| n & (n.wrapping_sub(1) | odd) == 0;
        assert!(joined(0) && !joined(i32::MIN));
        assert!((i32::MIN..0).step_by(997).all(|n| !joined(n)));
        assert_eq!(i32::MIN.checked_sub(1), None);
        assert_eq!(i32::MIN % 3, -2);
        // samo parna mesta, a dve jedinice: maska bez prvog uslova greši
        assert_ne!(20 & 0x5555_5555, 0);
        assert_eq!(0x5555_5555, (0..16).map(|x| 4_i32.pow(x)).sum::<i32>());
    }

    /// Broj krugova prvog rešenja, naveden na stranici.
    #[test]
    fn rounds_of_dividing() {
        let rounds = |mut n: i32| {
            let mut count = 0;
            while n % 4 == 0 {
                n /= 4;
                count += 1;
            }
            count
        };
        assert_eq!(rounds(1 << 30), 15);
        assert_eq!(rounds(128), 3);
        assert_eq!(rounds(512), 4);
    }
}
