//! LeetCode 343: Integer Break.
//! https://leetcode.com/problems/integer-break/
//!
//! Broj n podeli na bar dva pozitivna cela sabirka tako da njihov proizvod
//! bude što veći, i vrati taj proizvod. Važi 2 <= n <= 58.

pub mod equal_parts;
pub mod table;
pub mod threes;

pub type Solution = fn(i32) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 3] = [
    ("table", table::integer_break),
    ("equal_parts", equal_parts::integer_break),
    ("threes", threes::integer_break),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(n: i32, expected: i64) {
        for (name, solve) in SOLUTIONS {
            assert_eq!(i64::from(solve(n)), expected, "{name}: {n}");
        }
    }

    /// Uzor: prođe kroz sve podele, sa delovima od najvećeg ka manjim.
    /// Vraća najveći proizvod i broj podela.
    fn all_splits(left: i64, largest: i64, product: i64) -> (i64, u64) {
        if left == 0 {
            return (product, 1);
        }
        (1..=left.min(largest))
            .map(|part| all_splits(left - part, part, product * part))
            .fold((0, 0), |(best, count), (p, c)| (best.max(p), count + c))
    }

    #[test]
    fn leetcode_examples() {
        check(2, 1);
        check(10, 36);
    }

    /// Broj iz zadatka ne sme da ostane ceo: tu se 2 i 3 razlikuju od ostalih.
    #[test]
    fn small() {
        let expected = [1, 2, 4, 6, 9, 12, 18, 27, 36, 54, 81, 108];
        for (n, product) in (2..).zip(expected) {
            check(n, product);
        }
    }

    /// Ceo dozvoljeni opseg, prema isprobavanju svih podela.
    #[test]
    fn every_split_up_to_40() {
        for n in 2..=40 {
            check(n, all_splits(n.into(), i64::from(n) - 1, 1).0);
        }
        // sa delom od n i samo n podela je za jednu više
        assert_eq!(all_splits(10, 9, 1).1, 41);
        assert_eq!(all_splits(40, 39, 1).1, 37_337);
    }

    /// Za ostatak opsega svih podela ima previše; ista tabela u 64 bita, i
    /// sva rešenja jednako. Najveći odgovor još staje u i32, a sledeći ne.
    #[test]
    fn whole_range() {
        let mut best = vec![0_i64; 60];
        for i in 2..60 {
            let products = (1..i).map(|part| part as i64 * best[i - part].max((i - part) as i64));
            best[i] = products.max().unwrap();
        }
        for n in 2..=58 {
            check(n, best[n as usize]);
        }
        assert_eq!(best[58], 1_549_681_956);
        assert_eq!(best[58], 3_i64.pow(18) * 4);
        assert_eq!(best[59], 2_324_522_934);
        assert!(best[59] > i32::MAX.into());
    }

    /// Tri tvrdnje iz dokaza na stranici.
    #[test]
    fn why_threes() {
        // deo od 5 naviše se isplati seći na 3 i ostatak
        for part in 1_i32..=58 {
            assert_eq!(3 * (part - 3) > part, part >= 5, "{part}");
        }
        // četvorka je isto što i dve dvojke, a tri dvojke gube od dve trojke
        let power = |base: i32, times: u32| base.pow(times);
        assert_eq!(power(2, 2), 4);
        assert!(power(2, 3) < power(3, 2));
        // posle sečenja trojki ostaje 2, 3 ili 4, nikad 1
        assert!((4..=58).all(|n| (2..=4).contains(&(n - 3 * ((n - 2) / 3)))));
        // jedinica uvek gubi: bolje ju je dodati nekom drugom delu
        assert!((1_i32..=57).all(|part| part + 1 > part));
    }

    /// Koliko puta unutrašnja petlja tabele prođe za najveće n.
    #[test]
    fn work_of_the_table() {
        assert_eq!((2..=58).map(|i| i - 1).sum::<i32>(), 1_653);
    }

    /// Najbolji broj delova je broj trojki, uz jednu dvojku ili četvorku.
    #[test]
    fn best_number_of_parts() {
        let product = |n: i64, parts: i64| {
            let (small, extra) = (n / parts, n % parts);
            (small + 1).pow(extra as u32) * small.pow((parts - extra) as u32)
        };
        assert_eq!(
            (2..=5).map(|k| product(10, k)).collect::<Vec<_>>(),
            [25, 36, 36, 32]
        );
        assert_eq!(
            (2..=4).map(|k| product(8, k)).collect::<Vec<_>>(),
            [16, 18, 16]
        );
    }
}
