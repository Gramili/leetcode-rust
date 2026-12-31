//! What the allocator does: spisak slobodnih delova nad 16 bajtova, i šta sa njim pođe naopako.

pub mod fragmented;
pub mod merged;
pub mod reused;
pub mod unmerged;

/// Pamti šta je ova nit tražila i vratila od pravog alokatora.
#[cfg(test)]
mod heap {
    use std::alloc::{GlobalAlloc, Layout, System};
    use std::cell::Cell;

    /// Broj traženja, broj vraćanja, i poslednji `Layout` za svako.
    type Seen = (usize, usize, Option<Layout>, Option<Layout>);
    thread_local!(static SEEN: Cell<Seen> = const { Cell::new((0, 0, None, None)) });

    struct Watching;
    unsafe impl GlobalAlloc for Watching {
        unsafe fn alloc(&self, layout: Layout) -> *mut u8 {
            SEEN.with(|s| s.update(|(a, f, _, out)| (a + 1, f, Some(layout), out)));
            unsafe { System.alloc(layout) }
        }
        unsafe fn dealloc(&self, ptr: *mut u8, layout: Layout) {
            SEEN.with(|s| s.update(|(a, f, got, _)| (a, f + 1, got, Some(layout))));
            unsafe { System.dealloc(ptr, layout) }
        }
    }
    #[global_allocator]
    static WATCHING: Watching = Watching;

    /// Izvrši posao i vrati rezultat i ono što je za to vreme viđeno.
    pub fn watch<T>(work: impl FnOnce() -> T) -> (T, Seen) {
        SEEN.set((0, 0, None, None));
        let out = work();
        (out, SEEN.get())
    }
}

#[cfg(test)]
mod tests {
    use super::heap::watch;
    use super::*;

    #[test]
    fn page_example() {
        for n in 1..=8 {
            let small = n <= 4;
            assert_eq!(reused::run(n), "Some(2), b: d");
            assert_eq!(unmerged::run(n), if small { "Some(4)" } else { "None" });
            assert_eq!(merged::run(n), "Some(4)");
            assert_eq!(fragmented::run(n), if small { "Some(0)" } else { "None" });
        }
    }

    /// Naš prostor od pravog alokatora traži dva bloka, ma šta se u njemu dešavalo.
    #[test]
    fn two_real_blocks() {
        let (_, (asked, freed, ..)) = watch(|| {
            let mut pool = merged::Pool::empty();
            for _ in 0..100 {
                let at = pool.alloc(5, b'x').unwrap();
                pool.dealloc(at, 5);
            }
        });
        assert_eq!((asked, freed), (2, 2));
    }

    /// Pri oslobađanju `Vec` i `Box` ponove veličinu i poravnanje sa kojima su tražili.
    #[test]
    fn the_owner_says_the_size_again() {
        let (_, (.., got, back)) = watch(|| drop(Vec::<u32>::with_capacity(3)));
        assert_eq!(got.map(|l| (l.size(), l.align())), Some((12, 4)));
        assert_eq!(got, back);
        let (_, (.., got, back)) = watch(|| drop(Box::new(7u64)));
        assert_eq!(got.map(|l| (l.size(), l.align())), Some((8, 8)));
        assert_eq!(got, back);
    }

    /// Dugačak niz slučajnih traženja: zauzeti delovi se ne preklapaju, slobodni su uređeni
    /// i nikad se ne dodiruju, i zajedno uvek daju 16. Na kraju ostane jedan deo.
    #[test]
    fn nothing_overlaps_and_nothing_is_lost() {
        let mut seed = 7u64;
        let mut next = |n: u64| {
            seed = seed * 48271 % 2147483647;
            (seed % n) as usize
        };
        let mut pool = merged::Pool::empty();
        let mut live: Vec<(usize, usize, u8)> = Vec::new();
        for step in 0..20_000 {
            let name = b'a' + (step % 26) as u8;
            if live.is_empty() || next(2) == 0 {
                let size = 1 + next(8);
                match pool.alloc(size, name) {
                    Some(at) => live.push((at, size, name)),
                    // Odbije samo kad nijedan slobodan deo nije dovoljan.
                    None => assert!(pool.free.iter().all(|hole| hole.1 < size)),
                }
            } else {
                let (at, size, name) = live.swap_remove(next(live.len() as u64));
                assert!(pool.bytes[at..at + size].iter().all(|&b| b == name));
                pool.dealloc(at, size);
            }
            let used: usize = live.iter().map(|b| b.1).sum();
            let free: usize = pool.free.iter().map(|hole| hole.1).sum();
            assert_eq!(used + free, 16);
            assert!(pool.free.windows(2).all(|w| w[0].0 + w[0].1 < w[1].0));
        }
        for (at, size, _) in live {
            pool.dealloc(at, size);
        }
        assert_eq!(pool.free, [(0, 16)]);
    }

    /// Delovi iste veličine: dok ima slobodnih bajtova, ima i mesta za sledeći.
    #[test]
    fn equal_sizes_do_not_fragment() {
        for freed in 1..16u32 {
            let mut pool = merged::Pool::empty();
            for name in *b"abcd" {
                pool.alloc(4, name);
            }
            for k in (0..4).filter(|k| freed >> k & 1 == 1) {
                pool.dealloc(4 * k, 4);
            }
            for _ in 0..freed.count_ones() {
                assert!(pool.alloc(4, b'x').is_some());
            }
            assert!(pool.free.is_empty());
        }
    }

    /// Prvi dovoljan ili najmanji dovoljan: za svaki postoji redosled u kome gubi.
    #[test]
    fn neither_choice_always_wins() {
        fn fits(mut holes: Vec<usize>, sizes: &[usize], smallest: bool) -> bool {
            sizes.iter().all(|&size| {
                let mut good = (0..holes.len()).filter(|&i| holes[i] >= size);
                let i = if smallest {
                    good.min_by_key(|&i| holes[i])
                } else {
                    good.next()
                };
                i.map(|i| holes[i] -= size).is_some()
            })
        }
        assert!(!fits(vec![6, 4], &[4, 6], false));
        assert!(fits(vec![6, 4], &[4, 6], true));
        assert!(fits(vec![6, 5], &[4, 2, 5], false));
        assert!(!fits(vec![6, 5], &[4, 2, 5], true));
    }
}
