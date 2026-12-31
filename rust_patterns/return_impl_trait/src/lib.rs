//! impl Trait instead of Box<dyn Iterator>: ponuda sa više polica, od
//! najjeftinijeg ili od najskupljeg. Lanac se vraća u kutiji na heap-u, kao
//! `impl DoubleEndedIterator`, ili u sopstvenom enum-u sa dva oblika.
//!
//! Dva različita lanca u granama ne mogu da budu jedan `impl Iterator`:
//!
//! ```compile_fail,E0308
//! fn cheap(prices: &[u32], down: bool) -> impl Iterator<Item = &u32> {
//!     if down {
//!         prices.iter().rev()
//!     } else {
//!         prices.iter()
//!     }
//! }
//! ```
//!
//! Ni dva zatvorenja sa istim tekstom nemaju isti tip:
//!
//! ```compile_fail,E0308
//! fn cheap(prices: &[u32], strict: bool) -> impl Iterator<Item = &u32> {
//!     if strict {
//!         prices.iter().filter(|p| **p < 100)
//!     } else {
//!         prices.iter().filter(|p| **p < 100)
//!     }
//! }
//! ```
//!
//! Pozivalac sme samo ono što piše u potpisu. Lanac ume unazad, ali to
//! ovde nije obećano:
//!
//! ```compile_fail,E0277
//! fn all(prices: &[u32]) -> impl Iterator<Item = &u32> {
//!     prices.iter()
//! }
//! all(&[60, 90]).rev();
//! ```
//!
//! Isto važi za kutiju; `Box<dyn DoubleEndedIterator>` bi mogao:
//!
//! ```compile_fail,E0277
//! fn all(prices: &[u32]) -> Box<dyn Iterator<Item = &u32> + '_> {
//!     Box::new(prices.iter())
//! }
//! all(&[60, 90]).rev();
//! ```
//!
//! ```
//! fn all(prices: &[u32]) -> Box<dyn DoubleEndedIterator<Item = &u32> + '_> {
//!     Box::new(prices.iter())
//! }
//! assert!(all(&[60, 90]).rev().eq(&[90, 60]));
//! ```
//!
//! Izdanje 2021: vraćeni brojevi ne drže policu, i to se u potpisu ne vidi.
//!
//! ```edition2021
//! fn places(shelf: &[u32]) -> impl Iterator<Item = usize> {
//!     1..=shelf.len()
//! }
//! let mut shelf = vec![60, 90];
//! let numbers = places(&shelf);
//! shelf.push(130);
//! assert_eq!(numbers.count(), 2);
//! ```
//!
//! Izdanje 2024: isti potpis drži policu dok god lanac postoji.
//!
//! ```compile_fail,E0502,edition2024
//! fn places(shelf: &[u32]) -> impl Iterator<Item = usize> {
//!     1..=shelf.len()
//! }
//! let mut shelf = vec![60, 90];
//! let numbers = places(&shelf);
//! shelf.push(130);
//! assert_eq!(numbers.count(), 2);
//! ```
//!
//! `use<>` kaže da ne drži ništa:
//!
//! ```edition2024
//! fn places(shelf: &[u32]) -> impl Iterator<Item = usize> + use<> {
//!     1..=shelf.len()
//! }
//! let mut shelf = vec![60, 90];
//! let numbers = places(&shelf);
//! shelf.push(130);
//! assert_eq!(numbers.count(), 2);
//! ```
//!
//! U izdanju 2021 je greška na drugoj strani, kad lanac zaista drži:
//!
//! ```compile_fail,E0700,edition2021
//! fn prices(shelf: &[u32]) -> impl Iterator<Item = u32> {
//!     shelf.iter().map(|p| p + 1)
//! }
//! ```
//!
//! `Send` se kroz `impl` vidi i kad ne piše, a kroz kutiju ne:
//!
//! ```
//! fn all(prices: Vec<u32>) -> impl Iterator<Item = u32> {
//!     prices.into_iter()
//! }
//! let items = all(vec![60, 90]);
//! let sum = std::thread::spawn(move || items.sum::<u32>());
//! assert_eq!(sum.join().unwrap(), 150);
//! ```
//!
//! ```compile_fail,E0277
//! fn all(prices: Vec<u32>) -> Box<dyn Iterator<Item = u32>> {
//!     Box::new(prices.into_iter())
//! }
//! let items = all(vec![60, 90]);
//! let sum = std::thread::spawn(move || items.sum::<u32>());
//! ```
//!
//! Gde kutija ostaje. Metoda sa `impl` u trait-u ne može kroz `dyn`:
//!
//! ```compile_fail,E0038
//! trait Shelf {
//!     fn prices(&self) -> impl Iterator<Item = u32>;
//! }
//! fn total(shelf: &dyn Shelf) {}
//! ```
//!
//! Funkcija koja u lanac uključuje samu sebe:
//!
//! ```compile_fail,E0720
//! struct Shelf {
//!     prices: Vec<u32>,
//!     inner: Vec<Shelf>,
//! }
//! fn all(shelf: &Shelf) -> impl Iterator<Item = &u32> {
//!     shelf.prices.iter().chain(shelf.inner.iter().flat_map(all))
//! }
//! ```

pub mod boxed;
pub mod either;
pub mod opaque;

#[cfg(test)]
mod tests {
    use super::{boxed, either, opaque};
    use std::alloc::{GlobalAlloc, Layout, System};
    use std::cell::Cell;
    use std::mem::size_of_val;

    thread_local! {
        static ALLOCATIONS: Cell<usize> = const { Cell::new(0) };
    }

    /// Broji alokacije ove niti; posao radi sistemski alokator.
    struct Counting;

    // SAFETY: svaki poziv se samo prosledi, sa istim argumentima.
    unsafe impl GlobalAlloc for Counting {
        unsafe fn alloc(&self, layout: Layout) -> *mut u8 {
            // Kad se nit gasi, brojača više nema; tada se ne broji.
            let _ = ALLOCATIONS.try_with(|n| n.set(n.get() + 1));
            // SAFETY: ugovor za `layout` ispunjava pozivalac.
            unsafe { System.alloc(layout) }
        }
        unsafe fn dealloc(&self, at: *mut u8, layout: Layout) {
            // SAFETY: blok je dao isti `System`, sa istim `layout`.
            unsafe { System.dealloc(at, layout) }
        }
    }

    #[global_allocator]
    static COUNTING: Counting = Counting;

    fn allocations<T>(run: impl FnOnce() -> T) -> (usize, T) {
        let before = ALLOCATIONS.get();
        let value = run();
        (ALLOCATIONS.get() - before, value)
    }

    macro_rules! shelves {
        ($module:ident, $list:expr) => {
            $list
                .iter()
                .map(|shelf| {
                    shelf
                        .iter()
                        .map(|&(name, price): &(&str, u32)| $module::Item {
                            name: name.to_string(),
                            price,
                        })
                        .collect::<Vec<_>>()
                })
                .collect::<Vec<_>>()
        };
    }

    const PAGE: &[&[(&str, u32)]] = &[
        &[("hleb", 60), ("sok", 90), ("mleko", 130), ("sir", 320)],
        &[("čaj", 150), ("med", 480)],
        &[("so", 30), ("ulje", 190), ("kafa", 350)],
    ];

    #[test]
    fn page_example() {
        let down = ["mleko", "sok", "čaj", "ulje", "so"];
        let up = ["hleb", "sok", "čaj", "so", "ulje"];
        let a = shelves!(boxed, PAGE);
        let b = shelves!(opaque, PAGE);
        let c = shelves!(either, PAGE);
        assert_eq!(boxed::offer(&a, 300, true), down);
        assert_eq!(opaque::offer(&b, 300, true), down);
        assert_eq!(either::offer(&c, 300, true), down);
        assert_eq!(boxed::offer(&a, 300, false), up);
        assert_eq!(opaque::offer(&b, 300, false), up);
        assert_eq!(either::offer(&c, 300, false), up);
    }

    /// Jedna kutija po pozivu, a bez kutije nijedna alokacija.
    #[test]
    fn allocations_per_call() {
        let a = shelves!(boxed, PAGE);
        let b = shelves!(opaque, PAGE);
        let c = shelves!(either, PAGE);
        for down in [false, true] {
            let (n, items) = allocations(|| boxed::cheap(&a[0], 300, down));
            assert_eq!(n, 1);
            assert_eq!(allocations(|| items.count()), (0, 3));
            let (n, items) = allocations(|| either::cheap(&c[0], 300, down));
            assert_eq!(n, 0);
            assert_eq!(allocations(|| items.count()), (0, 3));
        }
        assert_eq!(allocations(|| opaque::cheap(&b[0], 300).count()), (0, 3));
        assert_eq!(
            allocations(|| opaque::cheap(&b[0], 300).rev().count()),
            (0, 3)
        );
        // Cela ponuda: razlika je tačno po jedna za svaku policu.
        let (with_box, _) = allocations(|| boxed::offer(&a, 300, true));
        let (without, _) = allocations(|| opaque::offer(&b, 300, true));
        assert_eq!(with_box - without, 3);
    }

    /// Veličine sa slike: na 64 bita.
    #[test]
    #[cfg(target_pointer_width = "64")]
    fn sizes() {
        let a = shelves!(boxed, PAGE);
        let b = shelves!(opaque, PAGE);
        let c = shelves!(either, PAGE);
        let items = boxed::cheap(&a[0], 300, true);
        assert_eq!((size_of_val(&items), size_of_val(&*items)), (16, 24));
        assert_eq!(size_of_val(&opaque::cheap(&b[0], 300)), 24);
        assert_eq!(size_of_val(&opaque::cheap(&b[0], 300).rev()), 24);
        assert_eq!(size_of_val(&either::cheap(&c[0], 300, true)), 32);
    }

    /// Prvo dva pa obrnuto nije isto što i obrnuto pa dva.
    #[test]
    fn direction_comes_before_take() {
        let b = shelves!(opaque, PAGE);
        let names = |items: Vec<&opaque::Item>| -> Vec<String> {
            items.iter().map(|i| i.name.clone()).collect()
        };
        let right = opaque::cheap(&b[0], 300).rev().take(2).collect();
        assert_eq!(names(right), ["mleko", "sok"]);
        let mut wrong: Vec<_> = opaque::cheap(&b[0], 300).take(2).collect();
        wrong.reverse();
        assert_eq!(names(wrong), ["sok", "hleb"]);
    }

    /// Sva tri rešenja se slažu za svaku granicu i oba smera.
    #[test]
    fn all_agree() {
        let a = shelves!(boxed, PAGE);
        let b = shelves!(opaque, PAGE);
        let c = shelves!(either, PAGE);
        for limit in (0..=500).step_by(10) {
            for down in [false, true] {
                let expected = opaque::offer(&b, limit, down);
                assert_eq!(boxed::offer(&a, limit, down), expected);
                assert_eq!(either::offer(&c, limit, down), expected);
            }
        }
        assert!(opaque::offer(&[], 300, true).is_empty());
        assert!(opaque::offer(&[vec![]], 300, false).is_empty());
    }

    /// Rekurzija sa kutijom: police u policama.
    #[test]
    fn recursion_needs_a_box() {
        struct Shelf {
            prices: Vec<u32>,
            inner: Vec<Shelf>,
        }
        fn all(shelf: &Shelf) -> Box<dyn Iterator<Item = u32> + '_> {
            let own = shelf.prices.iter().copied();
            Box::new(own.chain(shelf.inner.iter().flat_map(all)))
        }
        let leaf = |price| Shelf {
            prices: vec![price],
            inner: vec![],
        };
        let shelf = Shelf {
            prices: vec![1],
            inner: vec![leaf(2), leaf(3)],
        };
        assert!(all(&shelf).eq([1, 2, 3]));
    }
}
