//! Atomics and ordering: šta druga nit sme da vidi, i kojim redom.
//!
//! Običan broj ne može da se menja dok ga druga nit gleda, ma šta pisalo
//! u zastavici:
//! ```compile_fail,E0506
//! use std::thread;
//! let mut data = 0;
//! thread::scope(|scope| {
//!     let other = scope.spawn(|| data);
//!     data = 7;
//!     other.join().unwrap()
//! });
//! ```

pub mod counter;
pub mod paired;
pub mod relaxed;
pub mod seq_cst;

/// Mali model po pravilima iz dokumentacije: svaka nit za svako mesto zna
/// najstariji upis koji još sme da pročita. `Release` uz vrednost ostavi to
/// znanje, a `Acquire` ga preuzme. Pravi procesor ne može da se natera na
/// određen raspored, pa se ovde obiđu svi.
#[cfg(test)]
mod model {
    use std::collections::BTreeSet;
    use std::sync::atomic::Ordering::{self, *};

    #[derive(Clone, Copy)]
    pub enum Op {
        Store(usize, u32, Ordering),
        Load(usize, Ordering),
    }

    type View = [usize; 2];

    #[derive(Clone)]
    struct State {
        writes: [Vec<(u32, View)>; 2],
        views: [View; 2],
        // Zajednički red svih SeqCst operacija.
        order: View,
        next: [usize; 2],
        seen: [Vec<u32>; 2],
    }

    fn join(into: &mut View, from: View) {
        for (a, b) in into.iter_mut().zip(from) {
            *a = (*a).max(b);
        }
    }

    /// Svi mogući ishodi: šta je pročitala prva nit, i šta druga.
    pub fn outcomes(program: [&[Op]; 2]) -> BTreeSet<[Vec<u32>; 2]> {
        let start = State {
            writes: [vec![(0, [0; 2])], vec![(0, [0; 2])]],
            views: [[0; 2]; 2],
            order: [0; 2],
            next: [0; 2],
            seen: [vec![], vec![]],
        };
        let mut out = BTreeSet::new();
        explore(program, start, &mut out);
        out
    }

    fn explore(program: [&[Op]; 2], s: State, out: &mut BTreeSet<[Vec<u32>; 2]>) {
        let mut done = true;
        for me in 0..2 {
            let Some(&op) = program[me].get(s.next[me]) else {
                continue;
            };
            done = false;
            let mut s = s.clone();
            s.next[me] += 1;
            match op {
                Op::Store(at, value, order) => {
                    s.views[me][at] = s.writes[at].len();
                    let mut carries = [0; 2];
                    carries[at] = s.writes[at].len();
                    if matches!(order, Release | SeqCst) {
                        carries = s.views[me];
                    }
                    if order == SeqCst {
                        join(&mut s.order, s.views[me]);
                    }
                    s.writes[at].push((value, carries));
                    explore(program, s, out);
                }
                Op::Load(at, order) => {
                    if order == SeqCst {
                        let all = s.order;
                        join(&mut s.views[me], all);
                    }
                    // Sme svaki upis koji nije stariji od već viđenog.
                    for i in s.views[me][at]..s.writes[at].len() {
                        let mut s = s.clone();
                        let (value, carries) = s.writes[at][i];
                        s.views[me][at] = i;
                        if matches!(order, Acquire | SeqCst) {
                            join(&mut s.views[me], carries);
                        }
                        s.seen[me].push(value);
                        explore(program, s, out);
                    }
                }
            }
        }
        if done {
            out.insert(s.seen);
        }
    }
}

#[cfg(test)]
mod tests {
    use super::model::{Op::*, outcomes};
    use super::*;
    use std::sync::OnceLock;
    use std::sync::atomic::Ordering::{self, *};
    use std::sync::atomic::{AtomicBool, AtomicU32};
    use std::thread;

    #[test]
    fn page_example() {
        assert_eq!(paired::run(42), 42);
        assert_eq!(counter::run(42), 84);
        assert_eq!(seq_cst::run(42), 42);
    }

    /// Ovo važi u svakom pokretanju, a ne samo u prvom.
    #[test]
    fn same_every_time() {
        for price in 1..=300 {
            assert_eq!(paired::run(price), price);
            assert_eq!(counter::run(price), 2 * price);
            assert_eq!(seq_cst::run(price), price);
            // Ovde pravila dozvoljavaju oba ishoda.
            assert!([0, price].contains(&relaxed::run(price)));
        }
    }

    /// Mesto 0 je broj, mesto 1 zastavica. Da li druga nit može da vidi
    /// zastavicu, a stari broj?
    fn stale(store: Ordering, load: Ordering) -> bool {
        let all = outcomes([
            &[Store(0, 42, Relaxed), Store(1, 1, store)],
            &[Load(1, load), Load(0, Relaxed)],
        ]);
        // Ishod u kome je sve viđeno mora da postoji uvek.
        assert!(all.contains(&[vec![], vec![1, 42]]));
        all.contains(&[vec![], vec![1, 0]])
    }

    #[test]
    fn both_sides_are_needed() {
        assert!(stale(Relaxed, Relaxed));
        assert!(stale(Release, Relaxed));
        assert!(stale(Relaxed, Acquire));
        assert!(!stale(Release, Acquire));
        assert!(!stale(SeqCst, SeqCst));
    }

    /// Svaka nit upiše svoje, pa pročita tuđe. Mogu li obe da vide nulu?
    fn both_miss(store: Ordering, load: Ordering) -> bool {
        outcomes([
            &[Store(0, 42, store), Load(1, load)],
            &[Store(1, 42, store), Load(0, load)],
        ])
        .contains(&[vec![0], vec![0]])
    }

    #[test]
    fn only_seq_cst_has_one_order() {
        assert!(both_miss(Relaxed, Relaxed));
        assert!(both_miss(Release, Acquire));
        assert!(!both_miss(SeqCst, SeqCst));
    }

    /// Atomski broj je u memoriji isti kao običan.
    #[test]
    fn same_size_as_plain() {
        assert_eq!(size_of::<AtomicU32>(), 4);
        assert_eq!(size_of::<AtomicBool>(), 1);
    }

    /// Gotov oblik iz biblioteke: vrednost i zastavica u jednom.
    #[test]
    fn once_lock_hands_over() {
        let slot = OnceLock::new();
        let seen = thread::scope(|scope| {
            let other = scope.spawn(|| *slot.wait());
            slot.set(42).unwrap();
            other.join().unwrap()
        });
        assert_eq!(seen, 42);
    }
}
