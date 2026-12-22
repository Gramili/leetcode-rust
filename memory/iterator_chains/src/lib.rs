//! Iterator chains: lanac je struktura na stack-u, a heap dira tek onaj ko skuplja rezultat.

pub mod collecting;
pub mod lazy;
pub mod reusing;

#[cfg(test)]
mod tests {
    use super::*;
    use std::alloc::{GlobalAlloc, Layout, System};
    use std::cell::Cell;

    /// Broji koliko je puta ova nit tražila memoriju. Testovi idu uporedo,
    /// pa svaka nit ima svoj brojač.
    struct Counting;

    thread_local!(static ASKED: Cell<usize> = const { Cell::new(0) });

    // SAFETY: sve prosleđuje sistemskom dodeljivaču, samo uz brojanje.
    unsafe impl GlobalAlloc for Counting {
        unsafe fn alloc(&self, layout: Layout) -> *mut u8 {
            ASKED.set(ASKED.get() + 1);
            unsafe { System.alloc(layout) }
        }
        unsafe fn realloc(&self, p: *mut u8, layout: Layout, size: usize) -> *mut u8 {
            ASKED.set(ASKED.get() + 1);
            unsafe { System.realloc(p, layout, size) }
        }
        unsafe fn dealloc(&self, p: *mut u8, layout: Layout) {
            unsafe { System.dealloc(p, layout) }
        }
    }

    #[global_allocator]
    static COUNTING: Counting = Counting;

    /// Rezultat i broj traženja memorije dok je nastajao.
    fn asked<T>(work: impl FnOnce() -> T) -> (T, usize) {
        let before = ASKED.get();
        let made = work();
        (made, ASKED.get() - before)
    }

    #[test]
    fn page_example() {
        let nums = [3, 8, 5, 9, 1];
        assert_eq!(lazy::run(&nums), "Some(16) Some(10)");
        assert_eq!(collecting::run(&nums), "5 4");
        assert_eq!(reusing::run(&nums), "5 true");
        assert_eq!(lazy::run(&[1, 2]), "None None");
    }

    /// `map` pozove funkciju tek kad neko traži, i samo dok se ne nađe prvi
    /// koji prolazi: poslednja dva broja se nikad ne izračunaju.
    #[test]
    fn nothing_runs_before_next() {
        let v = [3, 8, 5, 9, 1];
        let calls = Cell::new(0);
        let mut it = v
            .iter()
            .map(|x| {
                calls.set(calls.get() + 1);
                x * 2
            })
            .filter(|x| *x > 9);
        assert_eq!(calls.get(), 0);
        assert_eq!((it.next(), calls.get()), (Some(16), 2));
        assert_eq!((it.next(), calls.get()), (Some(10), 3));
    }

    /// Pravljenje lanca, `next` i `sum` ne traže memoriju; `collect` traži.
    #[test]
    fn only_collect_asks_for_memory() {
        let v = [3, 8, 5, 9, 1];
        let chain = || v.iter().map(|x| x * 2).filter(|x| *x > 9);
        assert_eq!(asked(|| chain().next()), (Some(16), 0));
        assert_eq!(asked(|| chain().sum::<i32>()), (44, 0));
        assert_eq!(asked(|| chain().collect::<Vec<_>>()).1, 1);
        // Dva lanca sa međurezultatom traže dvaput, jedan lanac jednom.
        let twice = asked(|| {
            let all: Vec<i32> = v.iter().map(|x| x * 2).collect();
            all.iter().copied().filter(|x| *x > 9).collect::<Vec<_>>()
        });
        assert_eq!(twice, (vec![16, 10, 18], 2));
    }

    /// Veličine i delovi sa trake bajtova. Redosled nije obećan: ako test
    /// padne posle nadogradnje, treba ispraviti sliku, a ne kod.
    #[test]
    #[cfg(target_pointer_width = "64")]
    fn a_chain_is_a_struct_in_a_struct() {
        let v = vec![3, 8, 5, 9, 1];
        let limit = 9;
        assert_eq!(size_of_val(&v.iter()), 16);
        assert_eq!(size_of_val(&v.iter().map(|x| x * 2)), 16);
        assert_eq!(size_of_val(&v.iter().map(|x| x * 2).filter(|x| *x > 9)), 16);
        let mut it = v.iter().map(|x| x * 2).filter(|x| *x > limit);
        assert_eq!(size_of_val(&it), 24);
        assert_eq!(size_of_val(&v.clone().into_iter()), 32);

        let start = v.as_ptr() as usize;
        let seen = &raw const limit as usize;
        // SAFETY: lanac su tri adrese od po 8 bajtova.
        let words: [usize; 3] = unsafe { std::mem::transmute_copy(&it) };
        assert_eq!(words, [start, start + 20, seen]);
        it.next();
        let words: [usize; 3] = unsafe { std::mem::transmute_copy(&it) };
        assert_eq!(words, [start + 8, start + 20, seen]);
    }

    #[test]
    fn size_hints() {
        let v = [3, 8, 5, 9, 1];
        assert_eq!(v.iter().map(|x| x * 2).size_hint(), (5, Some(5)));
        assert_eq!(v.iter().filter(|x| **x > 4).size_hint(), (0, Some(5)));
    }

    /// Kapaciteti sa slike: posle `map` tačno, posle `filter` 0, 4, 8.
    #[test]
    fn capacities() {
        for n in 1..=6 {
            let nums = vec![9; n];
            let big = if n > 4 { 8 } else { 4 };
            assert_eq!(collecting::run(&nums), format!("{n} {big}"));
            assert_eq!(collecting::run(&vec![1; n]), format!("{n} 0"));
        }
    }

    /// Isto mesto na heap-u, ma koliko brojeva prošlo. Dokumentacija ovo
    /// dozvoljava, ali ne obećava.
    #[test]
    fn into_iter_reuses_the_place() {
        for n in 1..=6 {
            for x in [1, 9] {
                assert_eq!(reusing::run(&vec![x; n]), format!("{n} true"));
            }
        }
        let v = vec![3, 8, 5, 9, 1];
        let same = asked(|| v.into_iter().filter(|x| *x > 4).collect::<Vec<_>>());
        assert_eq!(same, (vec![8, 5, 9], 0));
        // Box<[T]> odbaci prazna mesta.
        let v = vec![3, 8, 5, 9, 1];
        let b: Box<[i32]> = v.into_iter().filter(|x| *x > 4).collect();
        assert_eq!(b.into_vec().capacity(), 3);
    }

    /// Lanac ne vidi ono što je dodato posle: kraj je zapisan na početku.
    #[test]
    fn collecting_first_frees_the_vec() {
        let mut v = vec![3, 8];
        let sum: i32 = v.iter().map(|x| x * 2).sum();
        v.push(7);
        assert_eq!((sum, v.len()), (22, 3));
    }
}
