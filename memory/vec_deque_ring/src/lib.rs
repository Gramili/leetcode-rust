//! VecDeque in memory: jedan blok, a sadržaj u njemu u jednom ili dva dela.
//!
//! Isečak preko opsega ne postoji:
//! ```compile_fail,E0308
//! use std::collections::VecDeque;
//! let q = VecDeque::from([1, 2, 3, 4]);
//! let part: &[i32] = &q[1..3];
//! ```

pub mod contiguous;
pub mod front;
pub mod growing;
pub mod ring;

/// Pamti adresu poslednjeg traženog bloka i broji traženja, u svojoj niti.
#[cfg(test)]
mod counting {
    use std::alloc::{GlobalAlloc, Layout, System};
    use std::cell::Cell;

    thread_local!(static SEEN: Cell<(usize, usize)> = const { Cell::new((0, 0)) });

    struct Counting;
    unsafe impl GlobalAlloc for Counting {
        unsafe fn alloc(&self, layout: Layout) -> *mut u8 {
            let p = unsafe { System.alloc(layout) };
            SEEN.set((SEEN.get().0 + 1, p as usize));
            p
        }
        unsafe fn dealloc(&self, ptr: *mut u8, layout: Layout) {
            unsafe { System.dealloc(ptr, layout) }
        }
    }
    #[global_allocator]
    static COUNTING: Counting = Counting;

    /// Broj traženja do sada, i početak poslednjeg bloka.
    pub fn seen() -> (usize, usize) {
        SEEN.get()
    }
}

#[cfg(test)]
mod tests {
    use super::counting::seen;
    use super::*;
    use std::collections::VecDeque;

    /// Pun red kao na slikama: k najstarijih izašlo, k novih ušlo.
    fn wrapped(k: i32) -> (VecDeque<i32>, usize) {
        let mut q = VecDeque::with_capacity(4);
        let (_, base) = seen();
        q.extend([1, 2, 3, 4]);
        for x in 5..5 + k {
            q.pop_front();
            q.push_back(x);
        }
        (q, base)
    }

    /// Na kom mestu bloka počinje prvi, a na kom drugi deo.
    fn places(q: &VecDeque<i32>, base: usize) -> (usize, Option<usize>) {
        let at = |s: &[i32]| (s.as_ptr() as usize - base) / 4;
        let (a, b) = q.as_slices();
        (at(a), (!b.is_empty()).then(|| at(b)))
    }

    #[test]
    fn page_example() {
        assert_eq!(ring::run(2), "[3, 4] [5, 6]");
        assert_eq!(front::run(2), "30 35");
        assert_eq!(contiguous::run(2), "[6, 5, 4, 3]");
        assert_eq!(growing::run(2), "[3, 4] [5, 6, 9]");
        assert_eq!(growing::run(1), "[2, 3, 4, 5, 9] []");
        assert_eq!(growing::run(3), "[4] [5, 6, 7, 9]");
    }

    /// Novi staju na mesta onih koji su izašli, u istom bloku.
    #[test]
    fn two_parts_in_one_block() {
        for k in 1..=3 {
            let (q, base) = wrapped(k);
            assert_eq!(places(&q, base), (k as usize, Some(0)));
            assert_eq!((q.capacity(), seen().1), (4, base));
        }
    }

    /// Prvi dodat ispred ide na poslednje mesto bloka.
    #[test]
    fn push_front_goes_to_the_end_of_the_block() {
        let mut q = VecDeque::with_capacity(4);
        let (_, base) = seen();
        q.push_back(5);
        for (x, place) in [(10, 3), (20, 2), (30, 1)] {
            q.push_front(x);
            assert_eq!(places(&q, base), (place, Some(0)));
        }
    }

    #[test]
    fn make_contiguous_does_not_allocate() {
        for k in 1..=3 {
            let (mut q, base) = wrapped(k);
            let before = seen();
            let want: Vec<i32> = (1 + k..5 + k).collect();
            let asked = seen().0;
            q.make_contiguous();
            assert_eq!(asked, before.0 + 1, "samo `want`");
            assert_eq!(seen().0, asked);
            assert_eq!(places(&q, base), (0, None));
            assert_eq!(q.as_slices().0, want);
            q.make_contiguous().sort_by(|a, b| b.cmp(a));
            assert_eq!(seen().0, asked);
        }
    }

    /// Mesta posle rasta. Nisu obećana, pa ih test čuva.
    #[test]
    fn growth_keeps_two_parts() {
        for (k, want) in [(1, (1, None)), (2, (6, Some(0))), (3, (7, Some(0)))] {
            let (mut q, _) = wrapped(k);
            let (asked, _) = seen();
            q.push_back(9);
            let (now, base) = seen();
            assert_eq!((now, q.capacity()), (asked + 1, 8));
            assert_eq!(places(&q, base), want);
        }
    }

    /// Četiri reči: tri kao kod `Vec`-a, i mesto prvog elementa.
    #[test]
    #[cfg(target_pointer_width = "64")]
    fn four_words_on_the_stack() {
        assert_eq!(size_of::<VecDeque<i32>>(), 32);
        assert_eq!(size_of::<Vec<i32>>(), 24);
    }

    /// Prelaz u `Vec` i nazad ostaje u istom bloku.
    #[test]
    fn to_vec_and_back() {
        let (q, base) = wrapped(2);
        let asked = seen().0;
        let v = Vec::from(q);
        assert_eq!((v.as_ptr() as usize, seen().0), (base, asked));
        assert_eq!(v, [3, 4, 5, 6]);
        let q = VecDeque::from(v);
        assert_eq!((places(&q, base), seen().0), ((0, None), asked));
    }

    /// Kad je dovoljan prolaz, ništa ne mora da se spaja.
    #[test]
    fn range_crosses_the_edge() {
        let (q, _) = wrapped(2);
        assert_eq!(q.range(1..3).sum::<i32>(), 4 + 5);
        assert_eq!((q[0], q[3]), (3, 6));
        let (a, b) = q.as_slices();
        assert_eq!([a, b].concat(), [3, 4, 5, 6]);
    }
}
