//! BinaryHeap in memory: stablo bez ijedne adrese, u običnom nizu.
//!
//! Vrh se kroz `peek` samo gleda, jer bi izmena mogla da pokvari red:
//! ```compile_fail,E0594
//! let mut heap = std::collections::BinaryHeap::from([3, 1, 2]);
//! if let Some(top) = heap.peek() {
//!     *top = 0;
//! }
//! ```
//! Obilazak ide redom kojim brojevi stoje u bloku:
//! ```
//! let heap = std::collections::BinaryHeap::from(vec![20, 70, 10, 60, 90, 40]);
//! let seen: Vec<i32> = heap.iter().copied().collect();
//! assert_eq!(seen, [90, 70, 40, 60, 20, 10]);
//! assert_eq!(heap.into_sorted_vec(), [10, 20, 40, 60, 70, 90]);
//! ```

pub mod change_top;
pub mod children;
pub mod from_vec;
pub mod pushing;
pub mod sorted;

/// Tačan red u nizu dokumentacija ne obećava; testovi čuvaju sliku sa stranice uz Rust 1.91.
#[cfg(test)]
mod tests {
    use super::*;
    use std::collections::BinaryHeap;

    const NUMS: [i32; 6] = [20, 70, 10, 60, 90, 40];

    /// Svaki broj je najviše koliko i onaj na mestu `(i - 1) / 2`.
    fn holds(a: &[i32]) -> bool {
        (1..a.len()).all(|i| a[i] <= a[(i - 1) / 2])
    }

    #[test]
    fn page_example() {
        assert_eq!(from_vec::run(&NUMS), "[90, 70, 40, 60, 20, 10]");
        assert_eq!(children::run(&NUMS), "dno 3, roditelj 1");
        assert_eq!(pushing::run(&NUMS), "[99, 70, 90, 60, 20, 10, 40]");
        assert_eq!(sorted::run(&NUMS), "40, [10, 20, 40, 60, 70, 90]");
        assert_eq!(change_top::run(&NUMS), "[70, 60, 40, 0, 20, 10]");
    }

    /// Od niza do gomile, do uređenog niza i nazad: blok je sve vreme isti.
    #[test]
    fn the_block_never_changes() {
        let list = NUMS.to_vec();
        let place = list.as_ptr();
        let heap = BinaryHeap::from(list);
        assert_eq!(heap.as_slice().as_ptr(), place);
        assert!(holds(heap.as_slice()));
        let list = heap.into_vec();
        assert_eq!(list.as_ptr(), place);
        let sorted = BinaryHeap::from(list).into_sorted_vec();
        assert_eq!(sorted.as_ptr(), place);
        assert_eq!(sorted, [10, 20, 40, 60, 70, 90]);
    }

    /// Na stack-u je isto što i kod niza, a pun blok se udvostruči.
    #[test]
    fn size_and_growth() {
        assert_eq!(size_of::<BinaryHeap<i32>>(), 24);
        assert_eq!(BinaryHeap::<i32>::new().capacity(), 0);
        for n in 5..=7 {
            let mut heap = BinaryHeap::from((1..=n).collect::<Vec<i32>>());
            heap.shrink_to_fit();
            assert_eq!(heap.capacity(), n as usize);
            heap.push(99);
            assert_eq!(heap.capacity(), 2 * n as usize);
            assert_eq!(heap.peek(), Some(&99));
            assert!(holds(heap.as_slice()));
        }
    }

    /// `pop` ne menja kapacitet.
    #[test]
    fn pop_keeps_the_block() {
        let mut heap = BinaryHeap::from(NUMS.to_vec());
        let (place, cap) = (heap.as_slice().as_ptr(), heap.capacity());
        while heap.pop().is_some() {}
        assert_eq!((heap.as_slice().as_ptr(), heap.capacity()), (place, cap));
    }

    /// Popravka stigne tek kad `top` nestane. Ako se on zaboravi, ostaje ispravna, ali kraća gomila.
    #[test]
    fn the_guard_repairs() {
        let mut heap = BinaryHeap::from(NUMS.to_vec());
        if let Some(mut top) = heap.peek_mut() {
            *top = 0;
        }
        assert!(holds(heap.as_slice()));
        assert_eq!(heap.len(), 6);
        if let Some(mut top) = heap.peek_mut() {
            *top = 0;
            std::mem::forget(top);
        }
        assert_eq!(heap.as_slice(), [0]);
    }
}
