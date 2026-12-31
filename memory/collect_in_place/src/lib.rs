//! Collect in place: kada rezultat dobije blok niza iz koga nastaje.
//!
//! Pogled na stari niz ne preživi `into_iter`:
//! ```compile_fail,E0505
//! let v = vec![3, 8];
//! let first = &v[0];
//! let out: Vec<i32> = v.into_iter().map(|x| x * 10).collect();
//! assert_eq!(*first + out[0], 33);
//! ```
//! ```
//! let v = vec![3, 8];
//! let first = v[0];
//! let out: Vec<i32> = v.into_iter().map(|x| x * 10).collect();
//! assert_eq!(first + out[0], 33);
//! ```

pub mod alignment;
pub mod narrower;
pub mod same_size;
pub mod wider;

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

    /// Koliko je do sada traženo.
    pub fn asked() -> usize {
        SEEN.get().0
    }

    /// Izvrši posao i vrati rezultat i ono što je za to vreme brojano.
    pub fn count<T>(work: impl FnOnce() -> T) -> (T, Seen) {
        SEEN.set((0, 0, 0));
        let out = work();
        (out, SEEN.get())
    }
}

#[cfg(test)]
mod tests {
    use super::heap::{asked, count};
    use super::*;

    /// Isti blok, kapacitet posle i zahtevi, za lanac nad datim nizom.
    fn chain<A, B>(v: Vec<A>, work: impl FnOnce(Vec<A>) -> Vec<B>) -> (bool, usize, usize) {
        let before = v.as_ptr().addr();
        let (out, (allocs, reallocs, _)) = count(|| work(v));
        let same = out.as_ptr().addr() == before;
        (same, out.capacity(), allocs + reallocs)
    }
    fn nums(n: u32) -> Vec<u32> {
        let v: Vec<u32> = (1..=n).collect();
        assert_eq!(v.capacity(), n as usize);
        v
    }

    #[test]
    fn page_example() {
        let a = [3, 8, 5, 9];
        assert_eq!(same_size::run(&a), "4 true");
        assert_eq!(wider::run(&a), "4 false");
        assert_eq!(narrower::run(&a), "8 true");
        assert_eq!(alignment::run(&a), "4 false");
    }

    /// Veličine i poravnanja iz teksta.
    #[test]
    fn sizes() {
        assert_eq!((size_of::<f32>(), align_of::<f32>()), (4, 4));
        assert_eq!((size_of::<u32>(), align_of::<u32>()), (4, 4));
        assert_eq!((size_of::<[u32; 2]>(), align_of::<[u32; 2]>()), (8, 4));
        assert_eq!((size_of::<[u8; 4]>(), align_of::<[u8; 4]>()), (4, 1));
        assert_eq!((size_of::<u64>(), align_of::<u64>()), (8, 8));
    }

    /// Četiri lanca sa slika, za više dužina.
    #[test]
    fn the_four_chains() {
        for n in 1..=100 {
            let len = n as usize;
            let v = nums(n);
            let f = chain(v, |v| v.into_iter().map(|x| x as f32 / 2.0).collect());
            assert_eq!(f, (true, len, 0));
            let f = chain(nums(n), |v| v.into_iter().map(u64::from).collect());
            assert_eq!(f, (false, len, 1));
            let v: Vec<[u32; 2]> = nums(n).into_iter().map(|x| [x, 3]).collect();
            assert_eq!(v.capacity(), len);
            let f = chain(v, |v| v.into_iter().map(|[p, q]| p * q).collect());
            assert_eq!(f, (true, 2 * len, 0));
            let f = chain(nums(n), |v| {
                v.into_iter().map(|x| x.to_le_bytes()).collect()
            });
            assert_eq!(f, (false, len, 1));
        }
    }

    /// Nov blok je tražen pre prvog elementa, dakle oba postoje uporedo.
    #[test]
    fn the_new_block_comes_first() {
        let mut seen = Vec::with_capacity(8);
        count(|| {
            let work = |x: u32| {
                seen.push(asked());
                u64::from(x)
            };
            nums(3).into_iter().map(work).collect::<Vec<u64>>()
        });
        // Jedan zahtev je `nums`, drugi je rezultat.
        assert_eq!(seen, [2, 2, 2]);
    }

    /// Prvi u64 upisan preko pokrio bi dva u32, od kojih drugi nije pročitan.
    #[test]
    fn a_wide_write_covers_two() {
        let mut bytes: Vec<u8> = [3u32, 8].iter().flat_map(|x| x.to_le_bytes()).collect();
        bytes.copy_from_slice(&30u64.to_le_bytes());
        let second = u32::from_le_bytes(bytes[4..].try_into().unwrap());
        assert_eq!(second, 0);
    }

    /// Manji tip kod drugačijeg poravnanja takođe dobija nov blok.
    #[test]
    fn another_alignment_is_another_block() {
        let f = chain(nums(9), |v| v.into_iter().map(|x| x as u16).collect());
        assert_eq!(f, (false, 9, 1));
        let v: Vec<u64> = (1..=9).collect();
        let f = chain(v, |v| v.into_iter().map(|x| x as u32).collect());
        assert_eq!(f, (false, 9, 1));
        let v: Vec<[u8; 4]> = vec![[1; 4]; 9];
        let f = chain(v, |v| v.into_iter().map(u32::from_le_bytes).collect());
        assert_eq!(f, (false, 9, 1));
    }

    /// Kad se bajtovi ne podele tačno, blok se na kraju malo skrati.
    #[test]
    fn a_remainder_is_cut_off() {
        let v = vec![[7u32; 3]; 3];
        let (out, seen) = count(|| {
            let half: Vec<[u32; 2]> = v.into_iter().map(|[a, b, _]| [a, b]).collect();
            half
        });
        // Od 36 bajtova iskoristivo je 32: četiri para.
        assert_eq!((out.len(), out.capacity(), seen), (3, 4, (0, 1, 0)));
    }

    /// Od tekstova do dužina: slova odu, a tabela ostane, tri puta prevelika.
    #[test]
    fn lengths_keep_the_table() {
        let v: Vec<String> = (1..=100).map(|i| format!("r{i}")).collect();
        let before = v.as_ptr().addr();
        let mut out: Vec<usize> = v.into_iter().map(|s| s.len()).collect();
        assert_eq!((out.len(), out.capacity()), (100, 300));
        assert_eq!(out.as_ptr().addr(), before);
        out.shrink_to_fit();
        assert_eq!(out.capacity(), 100);
    }

    /// Metode uz koje blok ostaje isti.
    #[test]
    fn steps_that_keep_it() {
        let n = 8;
        let same = (true, 8, 0);
        assert_eq!(
            chain(nums(n), |v| v.into_iter().filter(|x| *x > 6).collect()),
            same
        );
        let f = chain(nums(n), |v| {
            v.into_iter().filter_map(|x| x.checked_sub(3)).collect()
        });
        assert_eq!(f, same);
        let f = chain(nums(n), |v| {
            v.into_iter()
                .enumerate()
                .map(|(i, x)| x + i as u32)
                .collect()
        });
        assert_eq!(f, same);
        let f = chain(nums(n), |v| {
            v.into_iter()
                .zip(1..)
                .map(|(x, y): (u32, u32)| x * y)
                .collect()
        });
        assert_eq!(f, same);
        assert_eq!(chain(nums(n), |v| v.into_iter().skip(1).collect()), same);
        assert_eq!(chain(nums(n), |v| v.into_iter().take(2).collect()), same);
        let f = chain(nums(n), |v| {
            let all: Result<Vec<u32>, ()> = v.into_iter().map(Ok).collect();
            all.unwrap()
        });
        assert_eq!(f, same);
    }

    /// Metode posle kojih se traži nov blok, iako je tip isti.
    #[test]
    fn steps_that_lose_it() {
        let n = 8;
        let lost = |f: (bool, usize, usize)| !f.0 && f.2 > 0;
        assert!(lost(chain(nums(n), |v| v.into_iter().rev().collect())));
        assert!(lost(chain(nums(n), |v| v.into_iter().chain([7]).collect())));
        assert!(lost(chain(nums(n), |v| v.into_iter().step_by(2).collect())));
        assert!(lost(chain(nums(n), |v| {
            v.into_iter().flat_map(|x| [x, x]).collect()
        })));
        assert!(lost(chain(nums(n), |mut v| {
            v.drain(..).map(|x| x + 1).collect()
        })));
        assert!(lost(chain(nums(n), |v| v.iter().map(|x| x + 1).collect())));
        assert!(lost(chain(nums(n), |v| {
            let it: Box<dyn Iterator<Item = u32>> = Box::new(v.into_iter());
            it.collect()
        })));
    }

    /// Bez ijednog koraka između, odlučuje koliko je već potrošeno.
    #[test]
    fn a_started_iterator() {
        for (taken, same, cap) in [(0, true, 8), (4, true, 8), (5, false, 4)] {
            let v = nums(8);
            let before = v.as_ptr().addr();
            let mut it = v.into_iter();
            it.by_ref().take(taken).for_each(drop);
            let out: Vec<u32> = it.collect();
            assert_eq!((out.as_ptr().addr() == before, out.capacity()), (same, cap));
        }
    }

    /// `Box<[T]>` nema kapacitet, pa višak otpada sam.
    #[test]
    fn a_boxed_slice_has_no_spare_room() {
        let f = chain(nums(8), |v| {
            let few: Box<[u32]> = v.into_iter().filter(|x| *x > 6).collect();
            few.into_vec()
        });
        assert_eq!((f.1, f.2), (2, 1));
    }

    /// Za čitanje bajt po bajt nov niz ne treba.
    #[test]
    fn bytes_without_a_new_block() {
        let v = [3u32, 8];
        let bytes = || v.iter().flat_map(|x| x.to_le_bytes());
        let (sum, seen) = count(|| bytes().map(u32::from).sum::<u32>());
        assert_eq!((sum, bytes().count(), seen), (11, 8, (0, 0, 0)));
    }

    /// Oblik koji ne zavisi od izdanja: izmena kroz `&mut`.
    #[test]
    fn iter_mut_never_moves() {
        let mut v = nums(8);
        let before = v.as_ptr();
        let (_, seen) = count(|| v.iter_mut().for_each(|x| *x *= 10));
        assert_eq!((v.as_ptr(), seen), (before, (0, 0, 0)));
    }
}
