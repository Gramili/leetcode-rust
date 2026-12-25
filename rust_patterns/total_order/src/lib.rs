//! Total order for floats: uređivanje merenja među kojima je i vrednost
//! koja nije broj. Pad, tiho pogrešan redosled, `total_cmp` i omotač.
//!
//! `sort` traži `Ord`, a `f64` ga nema:
//!
//! ```compile_fail,E0277
//! let mut all = vec![21.5, 19.0];
//! all.sort();
//! ```
//!
//! Ni gomila ni ključ mape ne primaju goli `f64`:
//!
//! ```compile_fail,E0277
//! let heap = std::collections::BinaryHeap::from([21.5, 19.0]);
//! ```
//!
//! Izveden `Ord` ne pomaže, jer ga polje nema:
//!
//! ```compile_fail,E0277
//! #[derive(PartialEq, PartialOrd, Eq, Ord)]
//! struct Total(f64);
//! ```

pub mod as_equal;
pub mod total;
pub mod with_unwrap;
pub mod wrapper;

#[cfg(test)]
mod tests {
    use super::wrapper::Total;
    use super::{as_equal, total, with_unwrap, wrapper};
    use std::cmp::Reverse;
    use std::collections::BinaryHeap;
    use std::panic::catch_unwind;

    const NAN: f64 = f64::NAN;

    /// Poređenje po bitovima: samo tako je NaN jednak sebi, a 0.0 nije -0.0.
    fn bits(values: &[f64]) -> Vec<u64> {
        values.iter().map(|v| v.to_bits()).collect()
    }

    fn random(seed: &mut u64) -> usize {
        *seed = seed.wrapping_mul(6364136223846793005).wrapping_add(1);
        (*seed >> 33) as usize
    }

    #[test]
    fn page_example() {
        // Znak konstante NAN nije propisan, pa se ovde zadaje.
        let nan = NAN.copysign(1.0);
        let input = [21.5, 19.0, nan, 23.0, 18.0];
        assert!(catch_unwind(|| with_unwrap::sorted(&input)).is_err());
        let want = [18.0, 19.0, 21.5, 23.0, nan];
        assert_eq!(bits(&total::sorted(&input)), bits(&want));
        assert_eq!(bits(&wrapper::sorted(&input)), bits(&want));
        // Ovaj redosled nije propisan: takav je sa rustc 1.91. Ako se
        // promeni, treba promeniti i sliku na stranici.
        let wrong = as_equal::sorted(&input);
        assert_eq!(bits(&wrong), bits(&[19.0, 21.5, nan, 18.0, 23.0]));
    }

    /// Bez NaN i bez dve nule sva četiri daju isto.
    #[test]
    fn all_agree_on_plain_numbers() {
        let mut seed = 1;
        for len in 0..60 {
            let input: Vec<f64> = (0..len)
                .map(|_| random(&mut seed) as f64 / 7.0 - 1e8)
                .collect();
            let want = total::sorted(&input);
            assert!(want.is_sorted());
            assert_eq!(with_unwrap::sorted(&input), want);
            assert_eq!(as_equal::sorted(&input), want);
            assert_eq!(wrapper::sorted(&input), want);
        }
    }

    /// Kod dužih nizova `sort_by` ume da primeti da poredak nije poredak.
    #[test]
    fn longer_input_may_panic() {
        let (mut seed, mut panics) = (7, 0);
        for _ in 0..300 {
            let mut one = || match random(&mut seed) % 1000 {
                n if n % 10 == 0 => NAN,
                n => n as f64,
            };
            let input: Vec<f64> = (0..50).map(|_| one()).collect();
            panics += usize::from(catch_unwind(|| as_equal::sorted(&input)).is_err());
            // Potpun poredak radi na istom ulazu.
            let good = total::sorted(&input);
            assert!(good.is_sorted_by(|a, b| a.total_cmp(b).is_le()));
        }
        assert!(panics > 0);
    }

    #[test]
    fn the_whole_line() {
        let nan = NAN.copysign(1.0);
        let inf = f64::INFINITY;
        let want = [-nan, -inf, -2.5, -0.0, 0.0, 2.5, inf, nan];
        let mut input = want;
        input.reverse();
        assert_eq!(bits(&total::sorted(&input)), bits(&want));
        assert_eq!(bits(&wrapper::sorted(&input)), bits(&want));
    }

    /// Dve nule: `==` ih izjednačava, `total_cmp` ne.
    #[test]
    fn two_zeros() {
        assert_eq!(0.0, -0.0);
        assert!(Total(0.0) != Total(-0.0));
        assert_eq!(wrapper::counted(&[0.0, -0.0, 0.0]).len(), 2);
        // Sabiranje sa 0.0 od -0.0 napravi običnu nulu.
        let fixed: Vec<f64> = [0.0, -0.0].iter().map(|v| v + 0.0).collect();
        assert_eq!(wrapper::counted(&fixed).len(), 1);
    }

    #[test]
    fn works_as_key_and_in_a_heap() {
        let nan = NAN.copysign(1.0);
        assert_eq!(Total(nan), Total(nan));
        let mut warmest = BinaryHeap::from([19.0, 23.0, 21.5].map(Total));
        assert_eq!(warmest.pop(), Some(Total(23.0)));
        let mut coldest = BinaryHeap::from([19.0, 23.0].map(|v| Reverse(Total(v))));
        assert_eq!(coldest.pop(), Some(Reverse(Total(19.0))));
        // NaN je iznad svih brojeva, pa prvi izađe iz gomile.
        let mut heap = BinaryHeap::from([19.0, nan].map(Total));
        assert!(heap.pop().unwrap().0.is_nan());
    }

    /// Najmanja i najveća vrednost: tri načina, tri odgovora na NaN.
    #[test]
    fn extremes() {
        let nan = NAN.copysign(1.0);
        let input = [21.5, nan, 18.0];
        let top = input.iter().copied().max_by(f64::total_cmp).unwrap();
        assert!(top.is_nan());
        assert_eq!(input.iter().copied().fold(NAN, f64::max), 21.5);
        let numbers = input.iter().copied().filter(|v| !v.is_nan());
        assert_eq!(numbers.max_by(f64::total_cmp), Some(21.5));
        // Sa minusom je na početku.
        let bottom = [21.5, -nan].into_iter().min_by(f64::total_cmp);
        assert!(bottom.unwrap().is_nan());
    }

    #[test]
    fn nan_comes_from_ordinary_division() {
        let empty: [f64; 0] = [];
        let mean = empty.iter().sum::<f64>() / empty.len() as f64;
        assert!(mean.is_nan());
    }
}
