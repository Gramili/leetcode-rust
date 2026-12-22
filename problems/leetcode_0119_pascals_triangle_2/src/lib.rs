//! LeetCode 119: Pascal's Triangle II.
//! https://leetcode.com/problems/pascals-triangle-ii/
//!
//! Jedan red Paskalovog trougla; indeks reda kreće od nule.

pub mod factorials;
pub mod half_row;
pub mod one_row;
pub mod whole_triangle;

pub type Solver = fn(i32) -> Vec<i32>;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    ("whole_triangle", whole_triangle::get_row),
    ("one_row", one_row::get_row),
    ("factorials", factorials::get_row),
    ("half_row", half_row::get_row),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(index: i32, expected: &[i32]) {
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(index), expected, "{name}: {index}");
        }
    }

    #[test]
    fn leetcode_examples() {
        check(3, &[1, 3, 3, 1]);
        check(0, &[1]);
        check(1, &[1, 1]);
    }

    /// Parno k ima jedan srednji broj, neparno dva jednaka.
    #[test]
    fn middle() {
        check(2, &[1, 2, 1]);
        check(4, &[1, 4, 6, 4, 1]);
        check(5, &[1, 5, 10, 10, 5, 1]);
    }

    /// Najveći ulaz. Testovi se prevode sa proverom prelivanja, pa bi svaki
    /// međurezultat preko svog tipa ovde prekinuo program.
    #[test]
    fn largest_index() {
        for (name, solve) in SOLUTIONS {
            let row = solve(33);
            assert_eq!(row.len(), 34, "{name}");
            assert_eq!(row[15], 1_037_158_320, "{name}");
            assert_eq!(row[16], 1_166_803_110, "{name}");
            assert_eq!(row[17], 1_166_803_110, "{name}");
            assert_eq!(row[33], 1, "{name}");
        }
    }

    /// Zašto u64: proizvod pre deljenja ne staje ni u u32, a već od reda 30
    /// ni u i32. Rezultat pri tome uvek staje.
    #[test]
    fn product_needs_more_than_32_bits() {
        let largest = |k: u64| {
            let mut value = 1;
            (1..=k / 2).fold(0, |top, j| {
                let product = value * (k - j + 1);
                value = product / j;
                top.max(product)
            })
        };
        assert_eq!(largest(33), 18_668_849_760);
        assert!(largest(33) > u64::from(u32::MAX));
        assert!(largest(30) > i32::MAX as u64);
        assert!(largest(29) <= i32::MAX as u64);
    }

    /// Granice faktorijela o kojima govori `factorials`.
    #[test]
    fn factorial_limits() {
        let fits = |n: u128, top: u128| (1..=n).product::<u128>() <= top;
        assert!(fits(12, i32::MAX as u128) && !fits(13, i32::MAX as u128));
        assert!(fits(20, u64::MAX.into()) && !fits(21, u64::MAX.into()));
        let checked = |n: u128| (1..=n).try_fold(1_u128, |f, x| f.checked_mul(x));
        assert_eq!(checked(33).unwrap().to_string().len(), 37);
        assert!(checked(34).is_some() && checked(35).is_none());
    }

    /// Svi dozvoljeni ulazi, prema broju jedinica u binarnom zapisu: C(k, j)
    /// je broj k-bitnih brojeva sa tačno j jedinica. Preko 20 bitova se red
    /// proverava zbirom, ogledalom i pravilom sabiranja.
    #[test]
    fn every_allowed_input() {
        for k in 0..=33 {
            let row = one_row::get_row(k);
            if k <= 20 {
                let mut ones = vec![0; k as usize + 1];
                for bits in 0..1_u32 << k {
                    ones[bits.count_ones() as usize] += 1;
                }
                assert_eq!(row, ones, "{k}");
            } else {
                let above = one_row::get_row(k - 1);
                assert!(
                    above
                        .windows(2)
                        .map(|p| p[0] + p[1])
                        .eq(row[1..k as usize].iter().copied())
                );
            }
            assert_eq!(row.iter().map(|&x| x as u64).sum::<u64>(), 1 << k);
            assert!(row.iter().eq(row.iter().rev()));
            check(k, &row);
        }
    }
}
