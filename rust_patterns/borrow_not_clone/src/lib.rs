//! Borrow instead of clone: funkcija koja samo čita spisak treba da ga
//! pozajmi. Testovi broje alokacije, pa brojevi sa stranice nisu procena.

pub mod by_borrow;
pub mod by_clone;

#[cfg(test)]
mod tests {
    use super::{by_borrow, by_clone};
    use std::alloc::{GlobalAlloc, Layout, System};
    use std::cell::Cell;

    thread_local!(static COUNT: Cell<usize> = const { Cell::new(0) });

    /// Običan alokator koji uz to broji zahteve ove niti.
    struct Counting;

    unsafe impl GlobalAlloc for Counting {
        unsafe fn alloc(&self, layout: Layout) -> *mut u8 {
            let _ = COUNT.try_with(|count| count.set(count.get() + 1));
            unsafe { System.alloc(layout) }
        }

        unsafe fn dealloc(&self, ptr: *mut u8, layout: Layout) {
            unsafe { System.dealloc(ptr, layout) }
        }
    }

    #[global_allocator]
    static ALLOCATOR: Counting = Counting;

    fn allocations<T>(run: impl FnOnce() -> T) -> usize {
        let before = COUNT.get();
        let result = run();
        let spent = COUNT.get() - before;
        drop(result);
        spent
    }

    fn list(names: &[&str]) -> Vec<String> {
        names.iter().map(|name| name.to_string()).collect()
    }

    #[test]
    fn page_example() {
        let names = list(&["Ana", "Marko", "Aleksandra", "Petar"]);
        let expected = "ukupno 4, najduže Aleksandra, na A: 2";
        assert_eq!(by_borrow::report(&names, 'A'), expected);
        assert_eq!(by_clone::report(names, 'A'), expected);
    }

    /// Kopija spiska od k imena je k + 1 alokacija, a pozajmica nijedna.
    #[test]
    fn clone_allocates_for_every_name() {
        let names = list(&["Ana", "Marko", "Aleksandra", "Petar"]);
        assert_eq!(allocations(|| names.clone()), 5);
        assert_eq!(allocations(|| by_borrow::longest(&names).len()), 0);
        assert_eq!(allocations(|| by_borrow::starting(&names, 'A')), 0);
        // Dve kopije su jedina razlika između dva izveštaja.
        let borrowed = allocations(|| by_borrow::report(&names, 'A'));
        let cloned = allocations(|| by_clone::report(names, 'A'));
        assert_eq!(cloned - borrowed, 10);
    }

    #[test]
    fn empty_and_ties() {
        assert_eq!(by_borrow::longest(&[]), "");
        assert_eq!(by_clone::longest(vec![]), "");
        // Od jednako dugih uzima se poslednje.
        assert_eq!(by_borrow::longest(&list(&["Iva", "Eva"])), "Eva");
    }

    #[test]
    fn both_agree() {
        let all = ["Ana", "", "Aca", "Đorđe", "Mina", "Marija", "Žika"];
        for from in 0..all.len() {
            for to in from..=all.len() {
                let names = list(&all[from..to]);
                for first in ['A', 'M', 'Đ', 'x'] {
                    let expected = by_borrow::report(&names, first);
                    assert_eq!(by_clone::report(names.clone(), first), expected);
                }
            }
        }
    }
}
