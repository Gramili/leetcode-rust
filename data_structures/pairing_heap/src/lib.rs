//! Red po važnosti koji ume da se spoji sa drugim redom, na tri načina:
//! gomila iz biblioteke, leftist heap i pairing heap. Najmanji izlazi prvi.

pub mod binary;
pub mod leftist;
pub mod pairing;

/// Zajednički oblik, za testove i merenje.
pub trait MergeQueue<T: Ord>: Default {
    fn push(&mut self, item: T);
    fn pop(&mut self) -> Option<T>;
    fn peek(&self) -> Option<&T>;
    fn append(&mut self, other: &mut Self);
}

macro_rules! merge_queue {
    ($($name:ident :: $kind:ident),*) => {$(
        impl<T: Ord> MergeQueue<T> for $name::$kind<T> {
            fn push(&mut self, item: T) {
                self.push(item);
            }
            fn pop(&mut self) -> Option<T> {
                self.pop()
            }
            fn peek(&self) -> Option<&T> {
                self.peek()
            }
            fn append(&mut self, other: &mut Self) {
                self.append(other);
            }
        }
    )*};
}
merge_queue!(binary::Binary, leftist::LeftistHeap, pairing::PairingHeap);

#[cfg(test)]
mod tests {
    use super::{MergeQueue, binary::Binary, leftist::LeftistHeap, pairing::PairingHeap};
    use std::cell::Cell;
    use std::rc::Rc;

    struct Random(u64);

    impl Random {
        fn below(&mut self, n: u64) -> u64 {
            self.0 ^= self.0 << 13;
            self.0 ^= self.0 >> 7;
            self.0 ^= self.0 << 17;
            (self.0 >> 20) % n
        }
    }

    /// Četiri reda se pune, prazne i prelivaju jedan u drugi. Merilo je
    /// običan spisak koji se svaki put uredi.
    fn against_lists<Q: MergeQueue<u64>>(seed: u64, range: u64) {
        let mut random = Random(seed);
        let mut mine: Vec<Q> = (0..4).map(|_| Q::default()).collect();
        let mut plain: Vec<Vec<u64>> = vec![Vec::new(); 4];
        for _ in 0..3_000 {
            let i = random.below(4) as usize;
            match random.below(20) {
                0..11 => {
                    let item = random.below(range);
                    mine[i].push(item);
                    plain[i].push(item);
                    // Opadajuće, da najmanji bude na kraju.
                    plain[i].sort_unstable_by(|a, b| b.cmp(a));
                }
                11..19 => assert_eq!(mine[i].pop(), plain[i].pop()),
                _ => {
                    let j = (i + 1 + random.below(3) as usize) % 4;
                    let mut other = std::mem::take(&mut mine[j]);
                    mine[i].append(&mut other);
                    assert_eq!(other.pop(), None);
                    let moved = std::mem::take(&mut plain[j]);
                    plain[i].extend(moved);
                    plain[i].sort_unstable_by(|a, b| b.cmp(a));
                }
            }
            assert_eq!(mine[i].peek(), plain[i].last());
        }
        for (mut mine, mut plain) in mine.into_iter().zip(plain) {
            while let Some(item) = plain.pop() {
                assert_eq!(mine.pop(), Some(item));
            }
            assert_eq!(mine.pop(), None);
        }
    }

    #[test]
    fn same_as_lists() {
        for seed in 1..=15 {
            for range in [1, 3, 100, 1 << 40] {
                against_lists::<Binary<u64>>(seed, range);
                against_lists::<LeftistHeap<u64>>(seed, range);
                against_lists::<PairingHeap<u64>>(seed, range);
            }
        }
    }

    #[test]
    fn empty_queues() {
        fn check<Q: MergeQueue<u64>>() {
            let (mut a, mut b) = (Q::default(), Q::default());
            a.append(&mut b);
            assert_eq!(a.peek(), None);
            assert_eq!(a.pop(), None);
            b.push(5);
            a.append(&mut b);
            a.append(&mut b);
            assert_eq!((a.pop(), a.pop(), b.pop()), (Some(5), None, None));
        }
        check::<Binary<u64>>();
        check::<LeftistHeap<u64>>();
        check::<PairingHeap<u64>>();
    }

    /// Silazni redosled pravi lanac dubok milion čvorova. Oslobađanje ne sme
    /// da bude rekurzivno, i mora da oslobodi svaki tačno jednom.
    #[test]
    fn deep_trees_are_freed_without_recursion() {
        struct Counted(u32, Rc<Cell<u32>>);
        impl Drop for Counted {
            fn drop(&mut self) {
                self.1.set(self.1.get() + 1);
            }
        }
        impl PartialEq for Counted {
            fn eq(&self, other: &Self) -> bool {
                self.0 == other.0
            }
        }
        impl Eq for Counted {}
        impl PartialOrd for Counted {
            fn partial_cmp(&self, other: &Self) -> Option<std::cmp::Ordering> {
                Some(self.cmp(other))
            }
        }
        impl Ord for Counted {
            fn cmp(&self, other: &Self) -> std::cmp::Ordering {
                self.0.cmp(&other.0)
            }
        }
        fn check<Q: MergeQueue<Counted>>(descending: bool) {
            let (n, freed) = (1_000_000, Rc::new(Cell::new(0)));
            let mut queue = Q::default();
            for i in 0..n {
                let item = if descending { n - i } else { i };
                queue.push(Counted(item, freed.clone()));
            }
            assert_eq!(freed.get(), 0);
            drop(queue);
            assert_eq!(freed.get(), n);
        }
        for descending in [true, false] {
            check::<LeftistHeap<Counted>>(descending);
            check::<PairingHeap<Counted>>(descending);
        }
    }

    thread_local!(static COMPARED: Cell<u64> = const { Cell::new(0) });

    /// Broj koji pamti koliko je puta poređen.
    #[derive(PartialEq, Eq)]
    struct Tracked(u64);

    impl PartialOrd for Tracked {
        fn partial_cmp(&self, other: &Self) -> Option<std::cmp::Ordering> {
            Some(self.cmp(other))
        }
    }

    impl Ord for Tracked {
        fn cmp(&self, other: &Self) -> std::cmp::Ordering {
            COMPARED.set(COMPARED.get() + 1);
            self.0.cmp(&other.0)
        }
    }

    fn compared(work: impl FnOnce()) -> u64 {
        let before = COMPARED.get();
        work();
        COMPARED.get() - before
    }

    /// Spajanje dva reda od po 50.000: jedno poređenje, najviše 2 · 16, i
    /// srazmerno broju elemenata.
    #[test]
    fn comparisons_when_joining() {
        fn join<Q: MergeQueue<Tracked>>() -> u64 {
            let mut random = Random(4);
            let (mut a, mut b) = (Q::default(), Q::default());
            for _ in 0..50_000 {
                a.push(Tracked(random.below(1 << 40)));
                b.push(Tracked(random.below(1 << 40)));
            }
            compared(|| a.append(&mut b))
        }
        assert_eq!(join::<PairingHeap<Tracked>>(), 1);
        let leftist = join::<LeftistHeap<Tracked>>();
        assert!((1..=32).contains(&leftist), "{leftist}");
        let binary = join::<Binary<Tracked>>();
        assert!((50_000..=200_000).contains(&binary), "{binary}");
    }

    /// Prvo vađenje posle n ubacivanja uzlaznim redom plaća sve odjednom:
    /// koren ima n − 1 dete. Drugo ih ima upola manje.
    #[test]
    fn first_pop_pays_for_the_pushes() {
        let mut queue = PairingHeap::new();
        let pushes = compared(|| (0..1_000).for_each(|i| queue.push(Tracked(i))));
        assert_eq!(pushes, 999);
        let mut pop = || compared(|| assert!(queue.pop().is_some()));
        assert_eq!(pop(), 998);
        assert!(pop() <= 500);
        // Sve zajedno ostaje oko n log n.
        let rest = compared(|| while queue.pop().is_some() {});
        assert!(rest < 12_000, "{rest}");
    }

    /// Početni primer sa stranice.
    #[test]
    fn page_example() {
        fn run<Q: MergeQueue<u64>>() -> Vec<u64> {
            let (mut a, mut b) = (Q::default(), Q::default());
            for item in [50, 60, 20, 30] {
                a.push(item);
            }
            for item in [10, 45, 80, 25, 90] {
                b.push(item);
            }
            a.append(&mut b);
            (0..3).filter_map(|_| a.pop()).collect()
        }
        for out in [
            run::<Binary<u64>>(),
            run::<LeftistHeap<u64>>(),
            run::<PairingHeap<u64>>(),
        ] {
            assert_eq!(out, [10, 20, 25]);
        }
    }
}
