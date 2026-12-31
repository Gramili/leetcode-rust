//! Function calls and stack frames: gde stoje argumenti, lokalne promenljive i rezultat poziva.
//!
//! U novom okviru može da stoji ono što je ostalo od prethodnog poziva, pa Rust ne da da se
//! promenljiva pročita pre prvog upisa:
//! ```compile_fail,E0381
//! let sum: i32;
//! println!("{sum}");
//! ```
//!
//! Zatvorenje vidi promenljive funkcije u kojoj je napisano, a unutrašnji `fn` ih dobija kao
//! argumente:
//! ```
//! let price = 30;
//! let cost = |count: i32| count * price;
//! fn cost_of(count: i32, price: i32) -> i32 {
//!     count * price
//! }
//! assert_eq!(cost(3), cost_of(3, price));
//! ```

pub mod handed_over;
pub mod lost;
pub mod passed_down;
pub mod two_calls;

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn page_example() {
        for n in 1..=9 {
            assert_eq!(lost::run(n), n);
            assert_eq!(two_calls::run(n), 20 * n);
            assert_eq!(passed_down::run(n), 10 * n + 5);
            assert_eq!(handed_over::run(n), n * (n + 1));
        }
    }

    /// Adresa lokalne promenljive, kao broj. Pokazivač se ne koristi posle povratka.
    #[inline(never)]
    fn place(n: i32) -> usize {
        let x = n;
        std::hint::black_box(&x) as *const i32 as usize
    }

    #[inline(never)]
    fn place_and_deeper(n: i32) -> (usize, usize) {
        let x = n;
        let here = std::hint::black_box(&x) as *const i32 as usize;
        (here, place(n))
    }

    /// Dva poziva zaredom dobiju isto mesto, a poziv iz poziva dobije nižu adresu.
    /// Jezik to ne obećava; ovo čuva tvrdnje sa stranice za ovaj računar.
    #[test]
    #[cfg(all(target_arch = "x86_64", target_os = "linux"))]
    fn the_same_place_twice() {
        let (first, second) = (place(1), place(2));
        assert_eq!(first, second);
        let (outer, inner) = place_and_deeper(3);
        assert!(inner < outer);
    }

    /// Niz prođe kroz tuđ okvir i nazad, a blok na heap-u ostane na istom mestu.
    #[test]
    fn the_block_stays_when_the_owner_travels() {
        fn through(items: Vec<i32>) -> (Vec<i32>, *const i32) {
            let at = items.as_ptr();
            (items, at)
        }
        let list = vec![1, 2, 3];
        let before = list.as_ptr();
        let (back, inside) = through(list);
        assert_eq!((inside, back.as_ptr()), (before, before));
    }
}
