//! Bounds on impl, not on struct: kasa pamti cene po ključu. Uslov
//! `K: Hash + Eq` na strukturi, na jednom `impl` bloku za sve metode, i
//! samo na metodama koje ključ traže u mapi.
//!
//! Uslov sa strukture mora da se ponovi u svakom potpisu koji je pominje:
//!
//! ```compile_fail,E0277
//! use pat_bounds_on_impl::on_struct::Till;
//! fn title<K, V>(till: &Till<K, V>) -> &str { "kasa" }
//! ```
//!
//! ```compile_fail,E0277
//! use pat_bounds_on_impl::on_struct::Till;
//! struct Shop<K, V> { tills: Vec<Till<K, V>> }
//! ```
//!
//! ```
//! use pat_bounds_on_impl::on_methods::Till;
//! struct Shop<K, V> { tills: Vec<Till<K, V>> }
//! fn title<K, V>(till: &Till<K, V>) -> &str { "kasa" }
//! assert_eq!(title::<f64, u32>(&Till::new(1)), "kasa");
//! ```
//!
//! Struktura bez uslova, ali jedan `impl` sa uslovom za sve metode:
//!
//! ```compile_fail,E0599
//! use pat_bounds_on_impl::one_impl::Cache;
//! fn hits<K, V>(cache: &Cache<K, V>) -> u32 { cache.counts().0 }
//! ```
//!
//! ```
//! use pat_bounds_on_impl::on_methods::Cache;
//! fn hits<K, V>(cache: &Cache<K, V>) -> u32 { cache.counts().0 }
//! assert_eq!(hits(&Cache::<f64, u32>::empty()), 0);
//! ```
//!
//! Ključ koji nema `Hash`: uz uslov na strukturi greška je već u tipu
//! polja, a bez njega tek na pozivu koji traži.
//!
//! ```compile_fail,E0277
//! use pat_bounds_on_impl::on_struct::Cache;
//! struct Scale { cache: Cache<f64, u32> }
//! ```
//!
//! ```compile_fail,E0599
//! use pat_bounds_on_impl::on_methods::Cache;
//! struct Scale { cache: Cache<f64, u32> }
//! let mut scale = Scale { cache: Cache::empty() };
//! scale.cache.get_or_ask(1.5, |_| 200);
//! ```
//!
//! I opšta funkcija koja traži u mapi mora da kaže uslov:
//!
//! ```compile_fail,E0599
//! use pat_bounds_on_impl::on_methods::Cache;
//! fn warm<K, V: Default>(cache: &mut Cache<K, V>, key: K) {
//!     cache.get_or_ask(key, |_| V::default());
//! }
//! ```
//!
//! Izuzetak: `Drop` ne sme da traži više nego sama struktura.
//!
//! ```compile_fail,E0367
//! use std::fmt::Display;
//! struct Log<K> { last: K }
//! impl<K: Display> Drop for Log<K> {
//!     fn drop(&mut self) { println!("{}", self.last); }
//! }
//! ```
//!
//! Izuzetak: polje koje pominje pridruženi tip.
//!
//! ```compile_fail,E0220
//! struct Peek<I> { items: I, next: Option<I::Item> }
//! ```
//!
//! ```
//! struct Peek<I: Iterator> { items: I, next: Option<I::Item> }
//! ```
//!
//! Izuzetak: `?Sized` se piše na strukturi, jer uklanja uslov koji je tu.
//!
//! ```compile_fail,E0277
//! struct Shared<T> { inner: std::sync::Arc<T> }
//! fn run(job: Shared<dyn Fn()>) {}
//! ```
//!
//! ```
//! struct Shared<T: ?Sized> { inner: std::sync::Arc<T> }
//! fn run(job: Shared<dyn Fn()>) {}
//! ```
//!
//! Standardna biblioteka: `HashMap` je bez uslova, a `Peekable` i
//! `BufWriter` ga imaju.
//!
//! ```
//! use std::collections::{BTreeMap, HashMap};
//! struct Both<K, V> { hashed: HashMap<K, V>, ordered: BTreeMap<K, V> }
//! let both = Both::<f64, u32> {
//!     hashed: HashMap::new(),
//!     ordered: BTreeMap::new(),
//! };
//! assert_eq!(both.hashed.len() + both.ordered.len(), 0);
//! ```
//!
//! ```compile_fail,E0277
//! struct Lexer<I> { items: std::iter::Peekable<I> }
//! ```
//!
//! ```compile_fail,E0277
//! struct Report<W> { out: std::io::BufWriter<W> }
//! ```

pub mod on_methods;
pub mod on_struct;
pub mod one_impl;

#[cfg(test)]
mod tests {
    use super::{on_methods, on_struct, one_impl};
    use std::cell::Cell;
    use std::fmt::Display;

    fn all(number: u32, requests: &[&str]) -> [String; 3] {
        [
            on_struct::run(number, requests),
            one_impl::run(number, requests),
            on_methods::run(number, requests),
        ]
    }

    /// Kasa 2, pet traženja, tri različita artikla.
    #[test]
    fn page_example() {
        let want = "485 din; kasa 2: iz pamćenja 2 od 5";
        let day = ["hleb", "mleko", "hleb", "so", "hleb"];
        assert!(all(2, &day).iter().all(|got| got == want));
    }

    /// Ishod je isti za svaki kratak dan; razlika je samo u potpisima.
    #[test]
    fn every_short_day() {
        let names = ["so", "hleb", "mleko"];
        for code in 0..3usize.pow(5) {
            let day: Vec<&str> = (0..5).map(|k| names[code / 3usize.pow(k) % 3]).collect();
            let mut kinds = day.clone();
            kinds.sort();
            kinds.dedup();
            let [a, b, c] = all(1, &day);
            assert!(a == b && b == c);
            assert!(c.ends_with(&format!("iz pamćenja {} od 5", 5 - kinds.len())));
        }
        assert_eq!(all(7, &[])[2], "0 din; kasa 7: iz pamćenja 0 od 0");
    }

    /// Koliko potpisa u svakom fajlu nosi uslov: 5, 3 i 2.
    #[test]
    fn signatures_with_the_bound() {
        let count = |text: &str| text.matches("K: Hash + Eq").count();
        assert_eq!(count(include_str!("on_struct.rs")), 5);
        assert_eq!(count(include_str!("one_impl.rs")), 3);
        assert_eq!(count(include_str!("on_methods.rs")), 2);
    }

    /// Kasa i izveštaj rade i za ključ koji ne ume ništa.
    #[test]
    fn report_needs_nothing_from_the_key() {
        struct Weight;
        let till = on_methods::Till::<Weight, u32>::new(4);
        assert_eq!(on_methods::report(&till), "kasa 4: iz pamćenja 0 od 0");
    }

    /// `Drop` sa uslovom radi kad isti uslov stoji i na strukturi.
    #[test]
    fn drop_with_the_bound_on_the_struct() {
        struct Log<'a, K: Display> {
            last: K,
            seen: &'a Cell<usize>,
        }
        impl<K: Display> Drop for Log<'_, K> {
            fn drop(&mut self) {
                self.seen.set(self.last.to_string().len());
            }
        }
        let seen = Cell::new(0);
        drop(Log {
            last: "hleb",
            seen: &seen,
        });
        assert_eq!(seen.get(), 4);
    }
}
