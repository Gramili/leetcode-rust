//! LinkedList in memory: po jedan blok na heap-u za svaki član, i šta to
//! znači za obilazak, umetanje i spajanje.
//!
//! Do člana po rednom broju se ne može uglastom zagradom:
//! ```compile_fail,E0608
//! let list = std::collections::LinkedList::from([3, 8, 5]);
//! println!("{}", list[1]);
//! ```
//!
//! Čvor se pri dodavanju ne pomera, ali pogled na njega ipak ne sme da
//! dočeka `push_back`. Pravilo gleda potpis funkcije, a ne kako ona radi:
//! ```compile_fail,E0502
//! let mut list = std::collections::LinkedList::from([3, 8, 5]);
//! let first = list.front().unwrap();
//! list.push_back(0);
//! println!("{first}");
//! ```

pub mod contiguous;
pub mod in_order;
pub mod joined;
pub mod middle;

#[cfg(test)]
mod tests {
    use super::*;
    use std::alloc::{GlobalAlloc, Layout, System};
    use std::cell::Cell;
    use std::collections::LinkedList;
    use std::thread;

    thread_local! { static ASKED: Cell<(usize, usize)> = const { Cell::new((0, 0)) }; }

    /// Broji zahteve i bajtove, za svaku nit posebno. `realloc` nije
    /// napisan, pa podrazumevani poziva `alloc` i i on se broji.
    struct Counting;

    // SAFETY: sve radi System; ovde se samo broji.
    unsafe impl GlobalAlloc for Counting {
        unsafe fn alloc(&self, layout: Layout) -> *mut u8 {
            let _ = ASKED.try_with(|a| a.set((a.get().0 + 1, a.get().1 + layout.size())));
            // SAFETY: isti uslovi kao za ovu funkciju.
            unsafe { System.alloc(layout) }
        }
        unsafe fn dealloc(&self, ptr: *mut u8, layout: Layout) {
            // SAFETY: isti uslovi kao za ovu funkciju.
            unsafe { System.dealloc(ptr, layout) }
        }
    }

    #[global_allocator]
    static COUNTING: Counting = Counting;

    /// Koliko je puta tražena memorija, i koliko bajtova ukupno.
    fn asked(work: impl FnOnce()) -> (usize, usize) {
        let before = ASKED.get();
        work();
        let after = ASKED.get();
        (after.0 - before.0, after.1 - before.1)
    }

    fn places(list: &LinkedList<i32>) -> Vec<*const i32> {
        list.iter().map(std::ptr::from_ref).collect()
    }

    #[test]
    fn page_example() {
        assert_eq!(in_order::run(&[3, 8, 5, 6]), 22);
        assert_eq!(contiguous::run(&[3, 8, 5, 6]), 22);
        assert_eq!(middle::run(&[3, 8, 5, 6]), "[3, 8, 0, 5, 6]");
        assert_eq!(joined::run(&[3, 8, 5, 6]), "[8, 6, 3, 5], odd: 0");
    }

    /// Lista sama je tri reči: dve adrese i broj članova.
    #[test]
    #[cfg(target_pointer_width = "64")]
    fn sizes() {
        assert_eq!(size_of::<LinkedList<i32>>(), 24);
        assert_eq!(size_of::<LinkedList<[u8; 100]>>(), 24);
    }

    /// Čvor za `i32` je 24 bajta: dve adrese, broj i četiri prazna.
    /// Za `u64` je isto toliko, samo bez praznine.
    #[test]
    #[cfg(target_pointer_width = "64")]
    fn one_block_per_member() {
        assert_eq!(asked(|| drop(LinkedList::<i32>::new())), (0, 0));
        for n in [1, 4, 1000] {
            let numbers = asked(|| drop((0..n).collect::<LinkedList<i32>>()));
            assert_eq!(numbers, (n as usize, 24 * n as usize));
            let wide = asked(|| drop((0..n as u64).collect::<LinkedList<u64>>()));
            assert_eq!(wide, (n as usize, 24 * n as usize));
            let values: Vec<i32> = (0..n).collect();
            assert_eq!(asked(|| drop(values.to_vec())), (1, 4 * n as usize));
        }
    }

    /// Umetanje traži jedan blok, a stari članovi ostaju gde su bili.
    #[test]
    fn middle_moves_nobody() {
        for n in 2..50 {
            let mut list: LinkedList<i32> = (0..n).collect();
            let before = places(&list);
            let (times, _) = asked(|| {
                let mut rest = list.split_off(n as usize / 2);
                list.push_back(0);
                list.append(&mut rest);
            });
            assert_eq!(times, 1);
            let mut after = places(&list);
            after.remove(n as usize / 2);
            assert_eq!(after, before);
        }
    }

    /// Spajanje ne traži ništa, i opet se niko ne pomera.
    #[test]
    fn append_moves_nobody() {
        let mut a: LinkedList<i32> = (0..500).collect();
        let mut b: LinkedList<i32> = (500..900).collect();
        let before = [places(&a), places(&b)].concat();
        assert_eq!(asked(|| a.append(&mut b)), (0, 0));
        assert_eq!(places(&a), before);
        assert!(b.is_empty());
        assert!(a.iter().copied().eq(0..900));
    }

    /// Oslobađanje ide petljom, pa ni milion čvorova ne puni mali stack.
    #[test]
    fn long_list_drops_on_a_small_stack() {
        let list: LinkedList<i32> = (0..1_000_000).collect();
        let small = thread::Builder::new().stack_size(64 * 1024);
        small.spawn(move || drop(list)).unwrap().join().unwrap();
    }

    #[test]
    fn same_as_vec() {
        for n in 0..40 {
            let values: Vec<i32> = (0..n).map(|i| i * 7 % 10).collect();
            let sum: i32 = values.iter().sum();
            assert_eq!(in_order::run(&values), sum);
            assert_eq!(contiguous::run(&values), sum);
            let mut with_zero = values.clone();
            with_zero.insert(values.len() / 2, 0);
            assert_eq!(middle::run(&values), format!("{with_zero:?}"));
            let mut grouped = values.clone();
            grouped.sort_by_key(|x| x % 2);
            assert_eq!(joined::run(&values), format!("{grouped:?}, odd: 0"));
        }
    }
}
