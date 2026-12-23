//! Red po roku u kom se rok ključa menja dok ključ čeka, na četiri načina:
//! prolaz kroz niz, lenjo brisanje, uređen skup i gomila sa evidencijom
//! mesta. `tidy` je lenjo brisanje sa povremenim čišćenjem, za merenje.

pub mod indexed;
pub mod lazy;
pub mod scan;
pub mod tree;

/// Lenjo brisanje koje gomilu napravi iznova kad zastareli zapisi pretegnu.
pub mod tidy {
    use std::cmp::Reverse;
    use std::collections::BinaryHeap;

    pub struct Tidy {
        heap: BinaryHeap<Reverse<(u64, usize)>>,
        due: Vec<Option<u64>>,
    }

    impl Tidy {
        pub fn new(keys: usize) -> Self {
            Self {
                heap: BinaryHeap::new(),
                due: vec![None; keys],
            }
        }

        pub fn set(&mut self, key: usize, due: u64) {
            if self.due[key] == Some(due) {
                return;
            }
            self.due[key] = Some(due);
            // Prolaz kroz sve ključeve dolazi tek posle bar toliko izmena.
            if self.heap.len() >= 2 * self.due.len().max(32) {
                let live = self.due.iter().enumerate();
                self.heap = live
                    .filter_map(|(key, due)| Some(Reverse(((*due)?, key))))
                    .collect();
            } else {
                self.heap.push(Reverse((due, key)));
            }
        }

        pub fn remove(&mut self, key: usize) -> Option<u64> {
            self.due[key].take()
        }

        pub fn pop(&mut self) -> Option<(u64, usize)> {
            while let Some(Reverse((due, key))) = self.heap.pop() {
                if self.due[key] == Some(due) {
                    self.due[key] = None;
                    return Some((due, key));
                }
            }
            None
        }

        pub fn records(&self) -> usize {
            self.heap.len()
        }
    }
}

/// Zajednički oblik, za testove i merenje.
pub trait Queue {
    fn make(keys: usize) -> Self;
    fn put(&mut self, key: usize, due: u64);
    fn cancel(&mut self, key: usize) -> Option<u64>;
    fn take(&mut self) -> Option<(u64, usize)>;
}

macro_rules! queue {
    ($($name:ty),*) => {$(
        impl Queue for $name {
            fn make(keys: usize) -> Self {
                Self::new(keys)
            }
            fn put(&mut self, key: usize, due: u64) {
                self.set(key, due);
            }
            fn cancel(&mut self, key: usize) -> Option<u64> {
                self.remove(key)
            }
            fn take(&mut self) -> Option<(u64, usize)> {
                self.pop()
            }
        }
    )*};
}
queue!(
    scan::Scan,
    lazy::Lazy,
    tidy::Tidy,
    tree::Tree,
    indexed::IndexedHeap
);

/// Graf kao spisak suseda u jednom nizu: susedi čvora `v` su
/// `edges[start[v]..start[v + 1]]`, a svaki je par (sused, cena).
pub struct Graph {
    pub start: Vec<usize>,
    pub edges: Vec<(usize, u64)>,
}

/// Dijkstra nad bilo kojim od redova: `put` je i ubacivanje i pojeftinjenje.
pub fn dijkstra<Q: Queue>(graph: &Graph, from: usize) -> Vec<Option<u64>> {
    let nodes = graph.start.len() - 1;
    let mut dist = vec![None; nodes];
    let mut queue = Q::make(nodes);
    dist[from] = Some(0);
    queue.put(from, 0);
    while let Some((d, u)) = queue.take() {
        for &(v, cost) in &graph.edges[graph.start[u]..graph.start[u + 1]] {
            let better = d + cost;
            if dist[v].is_none_or(|old| better < old) {
                dist[v] = Some(better);
                queue.put(v, better);
            }
        }
    }
    dist
}

/// Uobičajen oblik bez posebnog reda: `dist` sam kaže koji je zapis zastareo.
pub fn dijkstra_std(graph: &Graph, from: usize) -> Vec<Option<u64>> {
    use std::{cmp::Reverse, collections::BinaryHeap};
    let mut dist = vec![None; graph.start.len() - 1];
    dist[from] = Some(0);
    let mut heap = BinaryHeap::from([Reverse((0, from))]);
    while let Some(Reverse((d, u))) = heap.pop() {
        if dist[u] != Some(d) {
            continue;
        }
        for &(v, cost) in &graph.edges[graph.start[u]..graph.start[u + 1]] {
            let better = d + cost;
            if dist[v].is_none_or(|old| better < old) {
                dist[v] = Some(better);
                heap.push(Reverse((better, v)));
            }
        }
    }
    dist
}

#[cfg(test)]
mod tests {
    use super::{Graph, Queue, dijkstra, dijkstra_std};
    use super::{indexed::IndexedHeap, lazy::Lazy, scan::Scan, tidy::Tidy, tree::Tree};

    struct Random(u64);

    impl Random {
        fn below(&mut self, n: u64) -> u64 {
            self.0 ^= self.0 << 13;
            self.0 ^= self.0 >> 7;
            self.0 ^= self.0 << 17;
            (self.0 >> 20) % n
        }
    }

    /// Merilo je `Scan`, jer u njemu nema šta da zastari. Mali raspon rokova
    /// pravi mnogo jednakih, i vraćanje na rok koji je ključ već imao.
    fn against_scan<Q: Queue>(seed: u64, keys: usize, values: u64) {
        let mut random = Random(seed);
        let (mut mine, mut plain) = (Q::make(keys), Scan::new(keys));
        for _ in 0..3_000 {
            let key = random.below(keys as u64) as usize;
            match random.below(10) {
                0..6 => {
                    let due = random.below(values);
                    mine.put(key, due);
                    plain.set(key, due);
                }
                6 => assert_eq!(mine.cancel(key), plain.remove(key)),
                _ => assert_eq!(mine.take(), plain.pop()),
            }
        }
        while let Some(first) = plain.pop() {
            assert_eq!(mine.take(), Some(first));
        }
        assert_eq!(mine.take(), None);
    }

    #[test]
    fn same_as_scan() {
        for seed in 1..=20 {
            for keys in [1, 2, 3, 10, 200] {
                for values in [1, 3, 50, 1 << 40] {
                    against_scan::<Lazy>(seed, keys, values);
                    against_scan::<Tidy>(seed, keys, values);
                    against_scan::<Tree>(seed, keys, values);
                    against_scan::<IndexedHeap>(seed, keys, values);
                }
            }
        }
    }

    /// Posle svake operacije: evidencija i gomila se slažu, i nijedno dete
    /// nije manje od roditelja.
    #[test]
    fn places_never_lie() {
        let (keys, mut random) = (60, Random(7));
        let mut heap = IndexedHeap::new(keys);
        let mut due = vec![None; keys];
        for _ in 0..20_000 {
            let key = random.below(keys as u64) as usize;
            match random.below(4) {
                0 => assert_eq!(heap.remove(key), due[key].take()),
                1 => {
                    if let Some((_, first)) = heap.pop() {
                        due[first] = None;
                    }
                }
                _ => {
                    due[key] = Some(random.below(100));
                    heap.set(key, random.below(100));
                    heap.set(key, due[key].unwrap());
                }
            }
            for (key, due) in due.iter().enumerate() {
                assert_eq!(heap.get(key), *due);
            }
            let first = due.iter().enumerate();
            let first = first.filter_map(|(key, due)| Some(((*due)?, key))).min();
            assert_eq!(heap.peek(), first);
        }
    }

    /// Lenjo brisanje pamti svaku izmenu; čišćenje ga drži ispod 2 · ključeva.
    #[test]
    fn stale_records_pile_up() {
        let (keys, mut random) = (1_000, Random(3));
        let (mut lazy, mut tidy) = (Lazy::new(keys), Tidy::new(keys));
        for turn in 0..11 {
            for key in 0..keys {
                // Rokovi su različiti, pa nijedna izmena nije prazna.
                let due = random.below(1 << 40) * 11 + turn;
                lazy.set(key, due);
                tidy.set(key, due);
                assert!(tidy.records() <= 2 * keys);
            }
        }
        assert_eq!(lazy.records(), 11 * keys);
    }

    /// Ključ se vrati na rok koji je već imao: u gomili su dva ista zapisa,
    /// a ključ ipak izađe samo jednom.
    #[test]
    fn back_to_the_same_due() {
        let mut lazy = Lazy::new(1);
        for due in [40, 50, 40] {
            lazy.set(0, due);
        }
        assert_eq!(lazy.records(), 3);
        assert_eq!(lazy.pop(), Some((40, 0)));
        assert_eq!(lazy.pop(), None);
        // Isto i kad ključ posle vađenja ponovo uđe sa istim rokom.
        lazy.set(0, 7);
        assert_eq!(lazy.pop(), Some((7, 0)));
        lazy.set(0, 7);
        assert_eq!(lazy.pop(), Some((7, 0)));
        assert_eq!(lazy.pop(), None);
    }

    #[test]
    fn same_distances() {
        let mut random = Random(5);
        for nodes in [1, 2, 10, 300] {
            let mut graph = Graph {
                start: vec![0],
                edges: Vec::new(),
            };
            for _ in 0..nodes {
                for _ in 0..random.below(6) {
                    let to = random.below(nodes) as usize;
                    graph.edges.push((to, random.below(100)));
                }
                graph.start.push(graph.edges.len());
            }
            let expected = dijkstra::<Scan>(&graph, 0);
            assert_eq!(dijkstra_std(&graph, 0), expected);
            assert_eq!(dijkstra::<Lazy>(&graph, 0), expected);
            assert_eq!(dijkstra::<Tree>(&graph, 0), expected);
            assert_eq!(dijkstra::<IndexedHeap>(&graph, 0), expected);
        }
    }

    /// Početni primer sa stranice: a..f su ključevi 0..5.
    #[test]
    fn page_example() {
        fn run<Q: Queue>() -> Vec<(u64, usize)> {
            let mut queue = Q::make(6);
            let mut out = Vec::new();
            let start = [40, 55, 30, 70, 60, 80];
            for (key, due) in start.into_iter().enumerate() {
                queue.put(key, due);
            }
            queue.put(5, 20);
            out.extend(queue.take());
            queue.put(2, 75);
            out.extend(queue.take());
            queue.cancel(1);
            out.extend(queue.take());
            out
        }
        for out in [
            run::<Scan>(),
            run::<Lazy>(),
            run::<Tree>(),
            run::<IndexedHeap>(),
        ] {
            assert_eq!(out, [(20, 5), (40, 0), (60, 4)]);
        }
    }
}
