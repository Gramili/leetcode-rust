//! Shrinking a Vec: šta niz drži kad se skrati, i šta košta da se to vrati.
//!
//! Smanjivanje traži `&mut`, iako nijedan element ne menja:
//! ```compile_fail,E0502
//! let mut v = vec![1, 2, 3];
//! v.truncate(1);
//! let first = &v[0];
//! v.shrink_to_fit();
//! assert_eq!(*first, 1);
//! ```
//! ```
//! let mut v = vec![1, 2, 3];
//! v.truncate(1);
//! v.shrink_to_fit();
//! let first = &v[0];
//! assert_eq!(*first, 1);
//! ```

pub mod every_round;
pub mod exact;
pub mod spare;
pub mod truncated;

/// Broji šta je ova nit tražila i oslobodila.
#[cfg(test)]
mod heap {
    use std::alloc::{GlobalAlloc, Layout, System};
    use std::cell::Cell;

    /// Traženo, premešteno ili smanjeno (`realloc`), oslobođeno.
    type Seen = (usize, usize, usize);
    thread_local!(static SEEN: Cell<Seen> = const { Cell::new((0, 0, 0)) });

    struct Counting;
    unsafe impl GlobalAlloc for Counting {
        unsafe fn alloc(&self, layout: Layout) -> *mut u8 {
            SEEN.with(|s| s.update(|(a, r, f)| (a + 1, r, f)));
            unsafe { System.alloc(layout) }
        }
        unsafe fn realloc(&self, ptr: *mut u8, layout: Layout, size: usize) -> *mut u8 {
            SEEN.with(|s| s.update(|(a, r, f)| (a, r + 1, f)));
            unsafe { System.realloc(ptr, layout, size) }
        }
        unsafe fn dealloc(&self, ptr: *mut u8, layout: Layout) {
            SEEN.with(|s| s.update(|(a, r, f)| (a, r, f + 1)));
            unsafe { System.dealloc(ptr, layout) }
        }
    }
    #[global_allocator]
    static COUNTING: Counting = Counting;

    /// Izvrši posao i vrati rezultat i ono što je za to vreme brojano.
    pub fn count<T>(work: impl FnOnce() -> T) -> (T, Seen) {
        SEEN.set((0, 0, 0));
        let out = work();
        (out, SEEN.get())
    }
}

#[cfg(test)]
mod tests {
    use super::heap::count;
    use super::*;

    #[test]
    fn page_example() {
        assert_eq!(truncated::run(6), 144);
        assert_eq!(exact::run(6), 6);
        assert_eq!(spare::run(6), 5);
        assert_eq!(every_round::run(6), 4);
    }

    /// Slova izbačenih tekstova se vraćaju, a tabela od po 24 bajta ne.
    #[test]
    fn truncate_frees_the_elements_only() {
        assert_eq!(size_of::<String>(), 24);
        for n in 5..=8 {
            let make = || -> Vec<String> { (1..=n).map(|i| format!("r{i}")).collect() };
            let (mut v, made) = count(make);
            assert_eq!((made, v.capacity()), ((n + 1, 0, 0), n));
            let at = v.as_ptr();
            assert_eq!(count(|| v.truncate(n / 2)).1, (0, 0, n - n / 2));
            assert_eq!((v.len(), v.capacity(), v.as_ptr()), (n / 2, n, at));
            assert_eq!(truncated::run(n), 24 * n);
        }
    }

    /// Kapaciteti i zahtevi sa druge slike, korak po korak.
    #[test]
    fn exact_then_push() {
        for (n, exact, after) in [(5, 2, 4), (6, 3, 6), (7, 3, 6), (8, 4, 8)] {
            let mut v: Vec<usize> = (1..=n).collect();
            v.truncate(n / 2);
            assert_eq!(count(|| v.shrink_to_fit()).1, (0, 1, 0));
            assert_eq!(v.capacity(), exact);
            assert_eq!(count(|| v.push(90)).1, (0, 1, 0));
            assert_eq!(v.capacity(), after);
            assert_eq!(count(|| exact::run(n)), (after, (1, 2, 1)));
        }
    }

    /// Dva mesta u rezervi: ista dva broja, jedan zahtev manje.
    #[test]
    fn spare_room() {
        for n in 5..=8 {
            assert_eq!(count(|| spare::run(n)), (n / 2 + 2, (1, 1, 1)));
        }
    }

    /// Granica ispod dužine ne odseca, a iznad kapaciteta ne povećava.
    #[test]
    fn the_limit_is_only_a_lower_bound() {
        let mut v = Vec::with_capacity(10);
        v.extend([1, 2, 3]);
        assert_eq!(count(|| v.shrink_to(50)).1, (0, 0, 0));
        assert_eq!(v.capacity(), 10);
        v.shrink_to(0);
        assert_eq!((v.capacity(), v), (3, vec![1, 2, 3]));
    }

    /// Četiri kruga: `realloc` u svakom osim u prvom, koji traži blok.
    #[test]
    fn a_request_every_round() {
        for n in 5..=8 {
            assert_eq!(count(|| every_round::run(n)), (4, (1, 3, 1)));
        }
    }

    /// Pravilo iz teksta: smanjuje se tek posle osam malih krugova zaredom.
    fn patient(rounds: &[usize]) -> usize {
        let mut v: Vec<usize> = Vec::new();
        let mut small = 0;
        for &len in rounds {
            v.clear();
            v.extend(1..=len);
            small = if len < v.capacity() / 4 { small + 1 } else { 0 };
            if small == 8 {
                v.shrink_to(2 * len);
                small = 0;
            }
        }
        v.capacity()
    }

    #[test]
    fn patience_pays() {
        let saw = [100, 1].repeat(20);
        assert_eq!(count(|| patient(&saw)), (100, (1, 0, 1)));
        let mut calm = vec![100];
        calm.extend([10; 40]);
        assert_eq!(count(|| patient(&calm)), (20, (1, 1, 1)));
    }

    /// Nijedna od ovih metoda ne vraća mesto.
    #[test]
    fn who_keeps_the_room() {
        let full = || -> Vec<i32> { (1..=8).collect() };
        let kept = |work: fn(&mut Vec<i32>)| {
            let mut v = full();
            let (_, seen) = count(|| work(&mut v));
            (v.capacity(), seen)
        };
        assert_eq!(kept(|v| v.truncate(2)), (8, (0, 0, 0)));
        assert_eq!(kept(|v| v.clear()), (8, (0, 0, 0)));
        assert_eq!(kept(|v| assert_eq!(v.pop(), Some(8))), (8, (0, 0, 0)));
        assert_eq!(kept(|v| v.retain(|x| *x > 7)), (8, (0, 0, 0)));
        assert_eq!(kept(|v| drop(v.drain(1..))), (8, (0, 0, 0)));
        // Odsečeni deo dobija svoj blok, a prvi niz zadrži ceo stari.
        let mut v = full();
        let (tail, seen) = count(|| v.split_off(2));
        assert_eq!((v.capacity(), tail.capacity(), seen), (8, 6, (1, 0, 0)));
    }

    /// Kopija je tesna, ali dok nastaje postoje oba bloka.
    #[test]
    fn a_tight_copy() {
        let mut v: Vec<i32> = (1..=8).collect();
        v.truncate(2);
        v.shrink_to(4);
        assert_eq!(v.capacity(), 4);
        let (copy, seen) = count(|| v.clone());
        assert_eq!((copy.capacity(), seen), (2, (1, 0, 0)));
        let (boxed, seen) = count(|| v.into_boxed_slice());
        assert_eq!((boxed.len(), seen), (2, (0, 1, 0)));
    }

    /// Koliko glibc stvarno drži za blok, u bajtovima.
    #[cfg(all(target_os = "linux", target_env = "gnu", target_pointer_width = "64"))]
    fn held(v: &[u64]) -> usize {
        unsafe extern "C" {
            fn malloc_usable_size(p: *const u8) -> usize;
        }
        // Blok dolazi od `System`, a on ovde koristi `malloc`.
        unsafe { malloc_usable_size(v.as_ptr().cast()) }
    }

    /// Mali višak se ne vrati, a veliki se odseče na mestu.
    #[cfg(all(target_os = "linux", target_env = "gnu", target_pointer_width = "64"))]
    #[test]
    fn what_the_allocator_really_does() {
        let mut v: Vec<u64> = (0..5).collect();
        v.truncate(4);
        let before = held(&v);
        v.shrink_to_fit();
        assert_eq!((v.capacity(), held(&v)), (4, before));
        for n in [100, 100_000] {
            let mut v: Vec<u64> = (0..n).collect();
            v.truncate(n as usize / 2);
            let (at, before) = (v.as_ptr(), held(&v));
            v.shrink_to_fit();
            assert_eq!(v.as_ptr(), at);
            assert!(held(&v) < before * 6 / 10);
        }
    }
}
