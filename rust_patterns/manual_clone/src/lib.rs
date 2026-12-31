//! Manual Clone instead of derive: kase dele jedan brojač računa preko
//! ručke `Shared<T>`. Izveden `Clone` (`fail/derived.rs`, E0599), `Clone`
//! dodat na sadržaj, i ručni `impl` bez uslova.
//!
//! Izveden `Clone` traži `T: Clone`, iako je unutra samo `Arc<T>`:
//!
//! ```compile_fail,E0599
//! use std::sync::{Arc, atomic::AtomicU32};
//! struct Numbers { next: AtomicU32 }
//! #[derive(Clone)]
//! struct Shared<T> { inner: Arc<T> }
//! let shared = Shared { inner: Arc::new(Numbers { next: 101.into() }) };
//! let second = shared.clone();
//! ```
//!
//! Kad je u promenljivoj već pozajmica, kopira se pozajmica:
//!
//! ```compile_fail,E0308
//! #[derive(Clone)]
//! struct Shared<T> { inner: std::sync::Arc<T> }
//! fn second<T>(shared: &Shared<T>) -> Shared<T> { shared.clone() }
//! ```
//!
//! ```compile_fail,E0521
//! #[derive(Clone)]
//! struct Shared<T> { inner: std::sync::Arc<T> }
//! struct Numbers;
//! fn start(shared: &Shared<Numbers>) {
//!     let mine = shared.clone();
//!     std::thread::spawn(move || { let _all = &mine; });
//! }
//! ```
//!
//! Kad se rezultat ne koristi kao vrednost, ostaje samo upozorenje:
//!
//! ```compile_fail
//! #![deny(noop_method_call)]
//! #[derive(Clone)]
//! struct Shared<T> { inner: std::sync::Arc<T> }
//! fn look<T>(shared: &Shared<T>) { let _mine = shared.clone(); }
//! ```
//!
//! ```
//! #[derive(Clone)]
//! struct Shared<T> { inner: std::sync::Arc<T> }
//! fn look<T>(shared: &Shared<T>) { let _mine = shared.clone(); }
//! ```
//!
//! Savet prevodioca, `derive` na sadržaju, ovde ne prolazi:
//!
//! ```compile_fail,E0277
//! #[derive(Clone)]
//! struct Numbers { next: std::sync::atomic::AtomicU32 }
//! ```
//!
//! Bez `Clone` na brojaču, kasa koja ima samo `&Numbers` ne može da
//! napravi svoj:
//!
//! ```compile_fail,E0308
//! use pat_manual_clone::manual::{Numbers, Shared};
//! fn extra_register(numbers: &Numbers) -> Shared<Numbers> {
//!     Shared::new(numbers.clone())
//! }
//! ```
//!
//! Izveden i ručni zajedno, i ručni u kome je zaboravljeno novo polje:
//!
//! ```compile_fail,E0119
//! use std::sync::Arc;
//! #[derive(Clone)]
//! struct Shared<T> { inner: Arc<T> }
//! impl<T> Clone for Shared<T> {
//!     fn clone(&self) -> Self { Shared { inner: self.inner.clone() } }
//! }
//! ```
//!
//! ```compile_fail,E0063
//! use std::sync::Arc;
//! struct Shared<T> { inner: Arc<T>, name: String }
//! impl<T> Clone for Shared<T> {
//!     fn clone(&self) -> Self { Shared { inner: self.inner.clone() } }
//! }
//! ```
//!
//! `derive` uz `dyn`: uslov `dyn Fn(): Clone` ne može da se ispuni.
//!
//! ```compile_fail,E0599
//! use std::sync::Arc;
//! #[derive(Clone)]
//! struct Shared<T: ?Sized> { inner: Arc<T> }
//! let job: Arc<dyn Fn()> = Arc::new(|| ());
//! let again = Shared { inner: job }.clone();
//! ```
//!
//! Isti uslov kod drugih trait-ova: broj sa oznakom vrste.
//!
//! ```compile_fail,E0382
//! use std::marker::PhantomData;
//! struct User;
//! #[derive(Clone, Copy)]
//! struct Id<T> { raw: u32, of: PhantomData<T> }
//! let id: Id<User> = Id { raw: 7, of: PhantomData };
//! let first = id;
//! let second = id;
//! ```
//!
//! ```compile_fail,E0369
//! use std::marker::PhantomData;
//! struct User;
//! #[derive(PartialEq)]
//! struct Id<T> { raw: u32, of: PhantomData<T> }
//! let id: Id<User> = Id { raw: 7, of: PhantomData };
//! assert!(id == id);
//! ```

pub mod clone_on_content;
pub mod manual;

#[cfg(test)]
mod tests {
    use super::{clone_on_content, manual};
    use std::marker::PhantomData;
    use std::sync::{Arc, Mutex, mpsc};

    /// Tri kase, pet računa, prvi broj 101.
    #[test]
    fn page_example() {
        let sales = [0, 2, 1, 2, 0];
        assert_eq!(
            clone_on_content::run(101, 3, &sales),
            [101, 101, 102, 102, 103]
        );
        assert_eq!(manual::run(101, 3, &sales), [101, 102, 103, 104, 105]);
    }

    /// Ručni oblik izda uzastopne brojeve za svaki raspored kucanja; uz
    /// kopiran brojač se ponovi čim kucaju i poslednja kasa i neka druga.
    #[test]
    fn every_short_schedule() {
        for registers in 1..=3 {
            for code in 0..3usize.pow(6) {
                let sales: Vec<usize> = (0..6)
                    .map(|k| code / 3usize.pow(k) % 3 % registers)
                    .collect();
                let good: Vec<u32> = (7..13).collect();
                assert_eq!(manual::run(7, registers, &sales), good);
                let mut got = clone_on_content::run(7, registers, &sales);
                got.sort();
                got.dedup();
                let last = sales.iter().filter(|&&r| r + 1 == registers).count();
                let repeats = last > 0 && last < sales.len();
                assert_eq!(got.len() < sales.len(), repeats);
            }
        }
    }

    /// Kopija ručke gleda u isti podatak, i za sadržaj bez `Clone`.
    #[test]
    fn handle_copy_shares_the_content() {
        let first = manual::Shared::new(Mutex::new(vec![1]));
        let second = first.clone();
        second.get().lock().unwrap().push(2);
        assert_eq!(*first.get().lock().unwrap(), [1, 2]);
        assert!(std::ptr::eq(first.get(), second.get()));
    }

    /// Ručni `impl` pokriva i `dyn`, uz `?Sized` na oba mesta.
    #[test]
    fn unsized_content() {
        struct Shared<T: ?Sized> {
            inner: Arc<T>,
        }
        impl<T: ?Sized> Clone for Shared<T> {
            fn clone(&self) -> Self {
                Shared {
                    inner: Arc::clone(&self.inner),
                }
            }
        }
        let inner: Arc<dyn Fn() -> u32> = Arc::new(|| 5);
        let job = Shared { inner };
        assert_eq!((job.clone().inner)(), 5);
        assert_eq!(Arc::strong_count(&job.inner), 1);
    }

    /// Broj sa oznakom vrste: ručni `impl`-ovi bez uslova na `T`.
    #[test]
    fn typed_id_without_bounds() {
        struct User;
        struct Id<T> {
            raw: u32,
            of: PhantomData<T>,
        }
        impl<T> Clone for Id<T> {
            fn clone(&self) -> Self {
                *self
            }
        }
        impl<T> Copy for Id<T> {}
        impl<T> PartialEq for Id<T> {
            fn eq(&self, other: &Self) -> bool {
                self.raw == other.raw
            }
        }
        let id: Id<User> = Id {
            raw: 7,
            of: PhantomData,
        };
        let (first, second) = (id, id);
        assert!(first == second && second.of == PhantomData);
    }

    /// Isti izbor u std: ručka se kopira i kad sadržaj ne može.
    #[test]
    fn standard_library_handles() {
        struct Ticket(u32);
        let (tx, rx) = mpsc::channel();
        let second = tx.clone();
        tx.send(Ticket(1)).unwrap();
        second.send(Ticket(2)).unwrap();
        assert_eq!(rx.recv().unwrap().0 + rx.recv().unwrap().0, 3);
        let shared = Arc::new(Ticket(9));
        assert_eq!(Arc::clone(&shared).0, 9);
    }

    /// Kad je `T` stvarno unutra, uslov iz `derive` je tačan.
    #[test]
    fn derive_is_right_for_owned_content() {
        #[derive(Clone, Debug, PartialEq)]
        struct Pair<T> {
            left: T,
            right: T,
        }
        let pair = Pair {
            left: String::from("a"),
            right: String::from("b"),
        };
        assert_eq!(pair.clone(), pair);
    }
}
