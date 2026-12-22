//! Explicit overflow handling: stanje na računu u `u32`. Običan `-` puca u
//! debug izdanju, a u release se ćutke premota; `saturating_` stane na
//! granici, a `checked_` odbije promenu.
//!
//! Testovi se puštaju u oba izdanja, `cargo test` i `cargo test --release`,
//! jer se ponašanje običnih znakova razlikuje.
//!
//! `checked_sub` ne daje broj nego `Option`, pa provera ne može da se
//! zaboravi:
//!
//! ```compile_fail,E0308
//! let balance: u32 = 200_u32.checked_sub(250);
//! ```
//!
//! `Wrapping` ne može slučajno da se pomeša sa običnim brojem:
//!
//! ```compile_fail,E0277
//! let sum = std::num::Wrapping(200_u8) + 100_u8;
//! ```

pub mod checked;
pub mod plain;
pub mod saturating;

#[cfg(test)]
mod tests {
    use super::{checked, plain, saturating};
    use std::fmt::Debug;
    use std::hint::black_box;
    use std::num::{Saturating, Wrapping};
    use std::panic::{UnwindSafe, catch_unwind};
    use std::time::{Duration, Instant};

    /// Pozitivan broj je uplata, negativan isplata.
    macro_rules! changes {
        ($module:ident, $list:expr) => {
            $list
                .iter()
                .map(|&n: &i64| {
                    let amount = u32::try_from(n.unsigned_abs()).unwrap();
                    if n < 0 {
                        $module::Change::Out(amount)
                    } else {
                        $module::Change::In(amount)
                    }
                })
                .collect::<Vec<_>>()
        };
    }

    /// Običan znak: u debug izdanju pad, u release premotan broj.
    fn both<T: Debug + PartialEq>(run: impl FnOnce() -> T + UnwindSafe, message: &str, wrapped: T) {
        match catch_unwind(run) {
            Ok(value) => {
                assert!(!cfg!(debug_assertions), "debug je dao {value:?}");
                assert_eq!(value, wrapped);
            }
            Err(panic) => {
                assert!(cfg!(debug_assertions), "release je pao");
                assert_eq!(panic.downcast_ref::<&str>(), Some(&message));
            }
        }
    }

    #[test]
    fn page_example() {
        let list = [-300, -250, -100];
        let changes = changes!(plain, list);
        both(
            move || plain::settle(500, &changes),
            "attempt to subtract with overflow",
            4_294_967_146,
        );
        assert_eq!(saturating::settle(500, &changes!(saturating, list)), 0);
        assert_eq!(
            checked::settle(500, &changes!(checked, list)),
            (100, vec![1])
        );
    }

    #[test]
    fn deposit_over_the_top() {
        let list = [300, -50];
        let changes = changes!(plain, list);
        let start = 4_294_967_000;
        both(
            move || plain::settle(start, &changes),
            "attempt to add with overflow",
            4_294_967_250,
        );
        assert_eq!(
            saturating::settle(start, &changes!(saturating, list)),
            u32::MAX - 50
        );
        assert_eq!(
            checked::settle(start, &changes!(checked, list)),
            (start - 50, vec![0])
        );
    }

    /// Premotano pa vraćeno: krajnji zbir je tačan, međustanje nije.
    #[test]
    fn wraps_and_comes_back() {
        let list = [-300, 250];
        let changes = changes!(plain, list);
        both(
            move || plain::settle(100, &changes),
            "attempt to subtract with overflow",
            50,
        );
        assert_eq!(saturating::settle(100, &changes!(saturating, list)), 250);
        assert_eq!(
            checked::settle(100, &changes!(checked, list)),
            (350, vec![0])
        );
    }

    /// Dok sve staje, sva tri daju isto kao račun u i64.
    #[test]
    fn same_while_everything_fits() {
        let mut seed = 1_u64;
        let mut next = |n: u64| {
            seed = seed * 48_271 % 2_147_483_647;
            seed % n
        };
        for _ in 0..500 {
            let start = next(2_000);
            let list: Vec<i64> = (0..4).map(|_| next(2_000) as i64 - 1_000).collect();
            let mut sum = start as i64;
            let fits = list.iter().all(|n| {
                sum += n;
                sum >= 0
            });
            let start = start as u32;
            let (end, refused) = checked::settle(start, &changes!(checked, list));
            assert_eq!(refused.is_empty(), fits);
            if fits {
                assert_eq!(i64::from(end), sum);
                assert_eq!(plain::settle(start, &changes!(plain, list)), end);
                assert_eq!(saturating::settle(start, &changes!(saturating, list)), end);
            }
        }
    }

    /// Prazan spisak: dužina nula, pa manje jedan.
    #[test]
    fn length_minus_one() {
        let empty: Vec<i32> = black_box(Vec::new());
        let len = empty.len();
        both(
            move || len - 1,
            "attempt to subtract with overflow",
            usize::MAX,
        );
        assert_eq!(empty.len().checked_sub(1), None);
        assert_eq!(empty.windows(2).count(), 0);
        assert_eq!(empty.last(), None);
    }

    /// Provera posle oduzimanja je uvek tačna, pa ne štiti ni od čega.
    #[test]
    #[allow(unused_comparisons, clippy::absurd_extreme_comparisons)]
    fn check_after_subtraction_is_useless() {
        let (balance, amount) = (black_box(200_u32), black_box(250_u32));
        both(
            move || balance - amount >= 0,
            "attempt to subtract with overflow",
            true,
        );
        // Ispravno: poređenje pre oduzimanja.
        assert!(balance < amount);
    }

    #[test]
    fn middle_of_two_numbers() {
        let (low, high) = (black_box(200_u8), black_box(250_u8));
        both(move || (low + high) / 2, "attempt to add with overflow", 97);
        assert_eq!(low + (high - low) / 2, 225);
        assert_eq!(low.midpoint(high), 225);
        // Sa znakom i razlika može da se prelije.
        let (low, high) = (black_box(-100_i8), black_box(100_i8));
        both(
            move || low + (high - low) / 2,
            "attempt to subtract with overflow",
            -128,
        );
        assert_eq!(low.midpoint(high), 0);
    }

    #[test]
    fn four_families() {
        assert_eq!(200_u8.checked_add(100), None);
        assert_eq!(200_u8.saturating_add(100), 255);
        assert_eq!(200_u8.wrapping_add(100), 44);
        assert_eq!(200_u8.overflowing_add(100), (44, true));
        assert_eq!(200_u8.overflowing_add(50), (250, false));
        assert_eq!(Wrapping(200_u8) + Wrapping(100), Wrapping(44));
        assert_eq!(Saturating(200_u8) + Saturating(100), Saturating(255));
        // Zbir niza: None čim jedan korak ne stane.
        let add = |sum: u8, &n: &u8| sum.checked_add(n);
        assert_eq!([200, 100].iter().try_fold(0, add), None);
        assert_eq!([200, 50].iter().try_fold(0, add), Some(250));
    }

    /// Deljenje se proverava uvek, u oba izdanja.
    #[test]
    fn division_always_panics() {
        let run = || black_box(i32::MIN) / black_box(-1);
        assert!(catch_unwind(run).is_err());
        assert!(catch_unwind(|| black_box(1) / black_box(0)).is_err());
        assert_eq!(i32::MIN.checked_div(-1), None);
        both(
            || black_box(1_u32) << black_box(32),
            "attempt to shift left with overflow",
            1,
        );
        both(
            || -black_box(i32::MIN),
            "attempt to negate with overflow",
            i32::MIN,
        );
    }

    /// Duration puca u oba izdanja, a Instant stane na nuli.
    #[test]
    fn time() {
        let (one, two) = (Duration::from_secs(1), Duration::from_secs(2));
        assert!(catch_unwind(|| black_box(one) - black_box(two)).is_err());
        assert_eq!(one.saturating_sub(two), Duration::ZERO);
        assert_eq!(one.checked_sub(two), None);
        let now = Instant::now();
        let later = now + two;
        assert_eq!(now - later, Duration::ZERO);
        assert_eq!(now.checked_duration_since(later), None);
    }

    /// Brojač od 32 bita koji se okrene: razlika i dalje ispada tačna.
    #[test]
    fn wrapping_ticks() {
        let (before, after) = (u32::MAX - 5, 10_u32);
        assert_eq!(after.wrapping_sub(before), 16);
        assert!(after < before);
    }
}
