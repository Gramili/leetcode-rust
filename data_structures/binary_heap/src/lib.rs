//! Red po važnosti, napravljen od nule na tri načina: neuređen niz, uređen
//! niz i binarna gomila. `wide` je ista gomila sa više dece, za merenje.

pub mod heap;
pub mod sorted;
pub mod unsorted;

/// Gomila sa `D` dece po čvoru: niža je, ali je na svakom nivou više poređenja.
pub mod wide {
    pub struct Heap<T, const D: usize> {
        items: Vec<T>,
    }

    impl<T: Ord, const D: usize> Heap<T, D> {
        pub fn push(&mut self, item: T) {
            self.items.push(item);
            let mut at = self.items.len() - 1;
            while at > 0 {
                let up = (at - 1) / D;
                if self.items[at] <= self.items[up] {
                    break;
                }
                self.items.swap(at, up);
                at = up;
            }
        }

        pub fn pop(&mut self) -> Option<T> {
            if self.items.is_empty() {
                return None;
            }
            let top = self.items.swap_remove(0);
            self.sink(0);
            Some(top)
        }

        fn sink(&mut self, mut at: usize) {
            loop {
                let first = D * at + 1;
                let end = (first + D).min(self.items.len());
                if first >= end {
                    break;
                }
                let mut child = first;
                for other in first + 1..end {
                    if self.items[other] > self.items[child] {
                        child = other;
                    }
                }
                if self.items[child] <= self.items[at] {
                    break;
                }
                self.items.swap(at, child);
                at = child;
            }
        }
    }

    impl<T: Ord, const D: usize> From<Vec<T>> for Heap<T, D> {
        fn from(items: Vec<T>) -> Self {
            let mut heap = Self { items };
            for at in (0..heap.items.len().div_ceil(D)).rev() {
                heap.sink(at);
            }
            heap
        }
    }
}

/// Zajednički oblik, za testove i merenje.
pub trait Priority<T>: From<Vec<T>> {
    fn put(&mut self, item: T);
    fn take(&mut self) -> Option<T>;
}

macro_rules! priority {
    ($($queue:ty),*) => {$(
        impl<T: Ord> Priority<T> for $queue {
            fn put(&mut self, item: T) {
                self.push(item);
            }
            fn take(&mut self) -> Option<T> {
                self.pop()
            }
        }
    )*};
}
priority!(
    unsorted::Bag<T>,
    sorted::Line<T>,
    heap::Heap<T>,
    wide::Heap<T, 4>,
    wide::Heap<T, 3>,
    // Merilo: gomila iz standardne biblioteke.
    std::collections::BinaryHeap<T>
);

#[cfg(test)]
mod tests {
    use super::{Priority, heap::Heap, sorted::Line, unsorted::Bag, wide};
    use std::cell::Cell;
    use std::cmp::Ordering;
    use std::collections::BinaryHeap;

    struct Random(u64);

    impl Random {
        fn below(&mut self, n: u64) -> i64 {
            self.0 ^= self.0 << 13;
            self.0 ^= self.0 >> 7;
            self.0 ^= self.0 << 17;
            ((self.0 >> 20) % n) as i64
        }
    }

    /// Nekoliko hiljada mešanih ubacivanja i vađenja, sa sve većom pa sve
    /// manjom gomilom, i na kraju vađenje do praznog.
    fn against_std<Q: Priority<i64>>(seed: u64, values: u64) {
        let mut random = Random(seed);
        let start: Vec<i64> = (0..random.below(40))
            .map(|_| random.below(values))
            .collect();
        let mut mine = Q::from(start.clone());
        let mut std = BinaryHeap::from(start);
        for step in 0..3_000 {
            // U prvoj polovini se češće ubacuje, a u drugoj češće vadi.
            let pushes = if step < 1_500 { 65 } else { 35 };
            if random.below(100) < pushes {
                let item = random.below(values) - (values / 2) as i64;
                mine.put(item);
                std.push(item);
            } else {
                assert_eq!(mine.take(), std.pop());
            }
        }
        while let Some(item) = std.pop() {
            assert_eq!(mine.take(), Some(item));
        }
        assert_eq!(mine.take(), None);
    }

    #[test]
    fn same_as_std() {
        for seed in 1..=30 {
            for values in [1, 4, 50, 1 << 40] {
                against_std::<Bag<i64>>(seed, values);
                against_std::<Line<i64>>(seed, values);
                against_std::<Heap<i64>>(seed, values);
                against_std::<wide::Heap<i64, 3>>(seed, values);
                against_std::<wide::Heap<i64, 4>>(seed, values);
            }
        }
    }

    /// Posle svake operacije vrh je najveći; `peek` ništa ne menja.
    #[test]
    fn peek_is_the_next_pop() {
        let (mut heap, mut random) = (Heap::new(), Random(5));
        assert_eq!(heap.peek(), None);
        for _ in 0..5_000 {
            if random.below(10) < 6 {
                heap.push(random.below(100));
            } else {
                let top = heap.peek().copied();
                assert_eq!(heap.pop(), top);
            }
        }
    }

    /// Broji poređenja, da tvrdnje sa stranice ne budu samo tvrdnje.
    struct Counted<'a>(i64, &'a Cell<usize>);
    impl Ord for Counted<'_> {
        fn cmp(&self, other: &Self) -> Ordering {
            self.1.set(self.1.get() + 1);
            self.0.cmp(&other.0)
        }
    }
    impl PartialOrd for Counted<'_> {
        fn partial_cmp(&self, other: &Self) -> Option<Ordering> {
            Some(self.cmp(other))
        }
    }
    impl PartialEq for Counted<'_> {
        fn eq(&self, other: &Self) -> bool {
            self.0 == other.0
        }
    }
    impl Eq for Counted<'_> {}

    #[test]
    fn number_of_comparisons() {
        let count = Cell::new(0);
        let n = 1 << 16;
        // Uzlazno je najgore za ubacivanje: svaki novi ide do vrha.
        let rising = || (0..n).map(|v| Counted(v, &count));
        // Pravljenje odjednom: najviše 2n poređenja, za svaki raspored.
        let mut heap = Heap::from(rising().collect::<Vec<_>>());
        assert!(count.replace(0) < 2 * n as usize);
        // Vađenje: najviše dva poređenja po nivou, a nivoa ispod vrha je 16.
        for expected in (0..n).rev() {
            assert_eq!(heap.pop().map(|item| item.0), Some(expected));
            assert!(count.replace(0) <= 32);
        }
        // Jedan po jedan: najviše jedno po nivou, a ukupno skoro n · log n.
        for item in rising() {
            heap.push(item);
            assert!(count.get() <= 16 * n as usize);
        }
        assert!(count.get() > 14 * n as usize);
    }

    /// Nasumičan red: ubacivanje u proseku pređe oko jedan nivo i po.
    #[test]
    fn random_push_is_constant_on_average() {
        let (count, mut random) = (Cell::new(0), Random(11));
        let mut heap = Heap::new();
        for _ in 0..100_000 {
            heap.push(Counted(random.below(1 << 40), &count));
        }
        let average = count.get() as f64 / 100_000.0;
        assert!((2.0..2.5).contains(&average), "{average}");
    }

    /// Početni primer sa stranice.
    #[test]
    fn page_example() {
        fn run<Q: Priority<i64>>() -> Vec<i64> {
            let (mut queue, mut out) = (Q::from(Vec::new()), Vec::new());
            for item in [40, 70, 20, 55, 90, 10, 0, 60, 0, 85, 0] {
                match item {
                    0 => out.extend(queue.take()),
                    _ => queue.put(item),
                }
            }
            out
        }
        for out in [run::<Bag<_>>(), run::<Line<_>>(), run::<Heap<_>>()] {
            assert_eq!(out, [90, 70, 85]);
        }
    }
}
