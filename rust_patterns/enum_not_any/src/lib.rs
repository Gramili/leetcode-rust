//! Enum instead of Any: stanje robe iz spiska događaja. Kutije `dyn Any` i
//! pitanje za tip, trait sa metodom, i enum sa potpunim `match`.
//!
//! Enum traži odgovor za novu vrstu:
//!
//! ```compile_fail,E0004
//! enum Event { Received(i32), Shipped(i32), Counted(i32) }
//! fn apply(event: Event, stock: i32) -> i32 {
//!     match event {
//!         Event::Received(n) => stock + n,
//!         Event::Shipped(n) => stock - n,
//!     }
//! }
//! ```
//!
//! Trait takođe: tip bez `impl` ne može u spisak.
//!
//! ```compile_fail,E0277
//! use pat_enum_not_any::methods::Event;
//! struct Moved(i32);
//! let events: Vec<Box<dyn Event>> = vec![Box::new(Moved(3))];
//! ```
//!
//! Ni `impl` bez metode ne prolazi:
//!
//! ```compile_fail,E0046
//! use pat_enum_not_any::methods::Event;
//! struct Moved(i32);
//! impl Event for Moved {}
//! ```
//!
//! U `Any` isti taj tip uđe bez primedbe, a `stock` ga preskoči:
//!
//! ```
//! use std::any::Any;
//! struct Moved(i32);
//! let events: Vec<Box<dyn Any>> = vec![Box::new(Moved(3))];
//! assert_eq!(pat_enum_not_any::any::stock(&events), 0);
//! ```
//!
//! `Any` prima samo tipove bez pozajmica (`'static`). Greška nema kod:
//!
//! ```compile_fail
//! use std::any::Any;
//! fn boxed(name: &str) -> Box<dyn Any> {
//!     Box::new(name)
//! }
//! ```

pub mod any;
pub mod closed;
pub mod methods;

#[cfg(test)]
mod tests {
    use super::{any, closed, methods};
    use std::any::{Any, TypeId};
    use std::collections::HashMap;
    use std::panic::catch_unwind;

    /// Vrsta (0 stiglo, 1 izdato, 2 popis) i broj komada.
    type Row = (u8, i32);

    const PAGE: [Row; 4] = [(0, 40), (1, 15), (2, 22), (1, 5)];

    fn by_any(rows: &[Row]) -> i32 {
        let one = |&(kind, n): &Row| -> Box<dyn Any> {
            match kind {
                0 => Box::new(any::Received(n)),
                1 => Box::new(any::Shipped(n)),
                _ => Box::new(any::Counted(n)),
            }
        };
        any::stock(&rows.iter().map(one).collect::<Vec<_>>())
    }

    fn by_methods(rows: &[Row]) -> i32 {
        let one = |&(kind, n): &Row| -> Box<dyn methods::Event> {
            match kind {
                0 => Box::new(methods::Received(n)),
                1 => Box::new(methods::Shipped(n)),
                _ => Box::new(methods::Counted(n)),
            }
        };
        methods::stock(&rows.iter().map(one).collect::<Vec<_>>())
    }

    fn by_enum(rows: &[Row]) -> i32 {
        let one = |&(kind, n): &Row| match kind {
            0 => closed::Event::Received(n),
            1 => closed::Event::Shipped(n),
            _ => closed::Event::Counted(n),
        };
        closed::stock(&rows.iter().map(one).collect::<Vec<_>>())
    }

    #[test]
    fn page_example() {
        assert_eq!(by_any(&PAGE), 20);
        assert_eq!(by_methods(&PAGE), 17);
        assert_eq!(by_enum(&PAGE), 17);
    }

    /// Dok popisa nema, sva tri se slažu. Zato stari testovi prolaze.
    #[test]
    fn all_agree_without_the_new_kind() {
        let mut seed = 1_u64;
        for len in 0..200 {
            let mut next = |n: u64| {
                seed = seed.wrapping_mul(6364136223846793005).wrapping_add(1);
                (seed >> 33) % n
            };
            let rows: Vec<Row> = (0..len % 12)
                .map(|_| (next(3) as u8, next(100) as i32))
                .collect();
            assert_eq!(by_methods(&rows), by_enum(&rows));
            let old: Vec<Row> = rows.iter().copied().filter(|r| r.0 < 2).collect();
            assert_eq!(by_any(&old), by_enum(&old));
            // Any računa kao da popisa nije ni bilo.
            assert_eq!(by_any(&rows), by_any(&old));
        }
    }

    /// Slika „Struktura“: tip mora da bude potpuno isti.
    #[test]
    fn any_compares_exact_types() {
        let count: Box<dyn Any> = Box::new(40_i64);
        assert_eq!(count.downcast_ref::<i64>(), Some(&40));
        assert_eq!(count.downcast_ref::<i32>(), None);

        let name: Box<dyn Any> = Box::new("disk");
        assert_eq!(name.downcast_ref::<String>(), None);
        assert_eq!(name.downcast_ref::<&str>(), Some(&"disk"));

        // Pogled na kutiju, a ne na ono u njoj: tip je Box<dyn Any>.
        let outside: &dyn Any = &count;
        assert_eq!(outside.downcast_ref::<i64>(), None);
        assert!(outside.is::<Box<dyn Any>>());
        let inside: &dyn Any = &*count;
        assert_eq!(inside.downcast_ref::<i64>(), Some(&40));
    }

    /// Slika „Kad se primenjuje“: ključ je tip, pa pitanje ne promaši.
    #[derive(Default)]
    struct Settings(HashMap<TypeId, Box<dyn Any>>);

    impl Settings {
        fn set<T: Any>(&mut self, value: T) {
            self.0.insert(TypeId::of::<T>(), Box::new(value));
        }
        fn get<T: Any>(&self) -> Option<&T> {
            self.0.get(&TypeId::of::<T>())?.downcast_ref()
        }
    }

    #[test]
    fn one_value_per_type() {
        #[derive(Debug, PartialEq)]
        struct PdfMargins(u8);
        #[derive(Debug, PartialEq)]
        struct MailSender(&'static str);

        let mut settings = Settings::default();
        settings.set(PdfMargins(12));
        assert_eq!(settings.get::<MailSender>(), None);
        settings.set(MailSender("magacin"));
        assert_eq!(settings.get(), Some(&PdfMargins(12)));
        assert_eq!(settings.get(), Some(&MailSender("magacin")));
        // Drugi upis istog tipa zamenjuje prvi.
        settings.set(PdfMargins(20));
        assert_eq!(settings.get(), Some(&PdfMargins(20)));
        assert_eq!(settings.0.len(), 2);
    }

    /// Teret panike je `Box<dyn Any + Send>`: nekad `&str`, nekad `String`.
    #[test]
    fn panic_payload_is_any() {
        let fixed = catch_unwind(|| panic!("prazna polica")).unwrap_err();
        assert_eq!(fixed.downcast_ref::<&str>(), Some(&"prazna polica"));
        assert!(!fixed.is::<String>());

        let shelf = std::hint::black_box(7);
        let built = catch_unwind(|| panic!("prazna polica {shelf}"));
        let built = built.unwrap_err();
        assert!(!built.is::<&str>());
        assert_eq!(built.downcast_ref::<String>().unwrap(), "prazna polica 7");
    }

    /// Vrednost enuma stoji u nizu; kutija je pokazivač od dva dela.
    #[test]
    fn sizes() {
        assert_eq!(size_of::<closed::Event>(), 8);
        assert_eq!(size_of::<Box<dyn Any>>(), 2 * size_of::<usize>());
    }

    #[test]
    fn empty() {
        assert_eq!((by_any(&[]), by_methods(&[]), by_enum(&[])), (0, 0, 0));
    }
}
