//! Prvih k po grupi: poslednja porudžbina svakog kupca, tri najprodavanija
//! proizvoda po kategoriji, deset najsporijih zahteva po servisu.
//!
//! „Rang“ je ono po čemu se bira; veći je bolji. Za najmanje prosledi
//! `std::cmp::Reverse`. Kad su dva ranga jednaka, prednost ima zapis koji je
//! ranije u ulazu, pa je ishod uvek isti.

use std::cmp::{Ordering, Reverse};
use std::collections::hash_map::Entry;
use std::collections::{BinaryHeap, HashMap};
use std::hash::Hash;

/// Samo najbolji zapis svake grupe (k = 1). Jedan prolaz, O(n) vremena, a u
/// memoriji je po jedan zapis za svaku grupu. Radi i nad tokom.
pub fn best_per_group<T, K: Hash + Eq, R: Ord>(
    items: impl IntoIterator<Item = T>,
    key: impl Fn(&T) -> K,
    rank: impl Fn(&T) -> R,
) -> HashMap<K, T> {
    let mut best: HashMap<K, T> = HashMap::new();
    for item in items {
        match best.entry(key(&item)) {
            // Strogo veće: kod jednakih ostaje onaj koji je prvi stigao.
            Entry::Occupied(mut kept) => {
                if rank(&item) > rank(kept.get()) {
                    kept.insert(item);
                }
            }
            Entry::Vacant(free) => {
                free.insert(item);
            }
        }
    }
    best
}

/// Zapis u gomili. Poredi se samo rang, pa mesto u ulazu; sam zapis ne mora
/// da ume da se poredi.
struct Ranked<T, R> {
    rank: R,
    // Raniji zapis je bolji, zato obrnuto.
    place: Reverse<usize>,
    item: T,
}
impl<T, R: Ord> Ord for Ranked<T, R> {
    fn cmp(&self, other: &Self) -> Ordering {
        (&self.rank, self.place).cmp(&(&other.rank, other.place))
    }
}
impl<T, R: Ord> PartialOrd for Ranked<T, R> {
    fn partial_cmp(&self, other: &Self) -> Option<Ordering> {
        Some(self.cmp(other))
    }
}
impl<T, R: Ord> PartialEq for Ranked<T, R> {
    fn eq(&self, other: &Self) -> bool {
        self.cmp(other).is_eq()
    }
}
impl<T, R: Ord> Eq for Ranked<T, R> {}

/// Tačno k najboljih po grupi (ili manje, ako ih grupa nema toliko), od
/// najboljeg. Za svaku grupu gomila od k: O(n log k) vremena, a memorija je
/// najviše k zapisa po grupi. Radi i nad tokom.
pub fn top_per_group<T, K: Hash + Eq, R: Ord>(
    items: impl IntoIterator<Item = T>,
    k: usize,
    key: impl Fn(&T) -> K,
    rank: impl Fn(&T) -> R,
) -> HashMap<K, Vec<T>> {
    let mut heaps: HashMap<K, BinaryHeap<Reverse<Ranked<T, R>>>> = HashMap::new();
    if k == 0 {
        return HashMap::new();
    }
    for (i, item) in items.into_iter().enumerate() {
        let heap = heaps.entry(key(&item)).or_default();
        let new = Ranked {
            rank: rank(&item),
            place: Reverse(i),
            item,
        };
        if heap.len() < k {
            heap.push(Reverse(new));
        } else if let Some(mut worst) = heap.peek_mut()
            && new > worst.0
        {
            // Najslabiji od zadržanih ustupa mesto. Gomila se sama popravi
            // kad `worst` nestane.
            *worst = Reverse(new);
        }
    }
    heaps
        .into_iter()
        .map(|(key, heap)| {
            // Obrnut redosled od Reverse: od najboljeg ka najslabijem.
            let sorted = heap.into_sorted_vec();
            (key, sorted.into_iter().map(|r| r.0.item).collect())
        })
        .collect()
}

/// Isto, kad su svi zapisi u memoriji i smeju da se preurede: uredi po grupi
/// i rangu, pa od svake grupe uzmi početak. O(n log n). Grupe izlaze uređene
/// po ključu, a zapisi se ne kopiraju.
pub fn top_in_place<T, K: Ord, R: Ord>(
    items: &mut [T],
    k: usize,
    key: impl Fn(&T) -> K,
    rank: impl Fn(&T) -> R,
) -> impl Iterator<Item = &[T]> {
    // Stabilno, da kod jednakih ostane red iz ulaza.
    items.sort_by(|a, b| (key(a), rank(b)).cmp(&(key(b), rank(a))));
    items
        .chunk_by(move |a, b| key(a) == key(b))
        .map(move |group| &group[..k.min(group.len())])
        .filter(|group| !group.is_empty())
}

/// Svi čiji je rang među k najvećih **različitih** rangova grupe (u SQL-u
/// `DENSE_RANK() <= k`). Grupa zato ume da vrati i više od k zapisa.
pub fn top_distinct_in_place<T, K: Ord, R: Ord>(
    items: &mut [T],
    k: usize,
    key: impl Fn(&T) -> K,
    rank: impl Fn(&T) -> R,
) -> impl Iterator<Item = &[T]> {
    items.sort_by(|a, b| (key(a), rank(b)).cmp(&(key(b), rank(a))));
    items
        .chunk_by(move |a, b| key(a) == key(b))
        .map(move |group| {
            // Dužina prvih k nizova jednakih rangova.
            let len = group
                .chunk_by(|a, b| rank(a) == rank(b))
                .take(k)
                .map(<[T]>::len)
                .sum();
            &group[..len]
        })
        .filter(|group| !group.is_empty())
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::collections::BTreeMap;

    type Row = (u8, i32, usize);

    /// (grupa, vrednost, mesto u ulazu), sa mnogo jednakih vrednosti.
    fn rows(seed: u64, n: usize) -> Vec<Row> {
        let mut s = seed | 1;
        (0..n)
            .map(|i| {
                s ^= s << 13;
                s ^= s >> 7;
                s ^= s << 17;
                ((s % 4) as u8, (s / 7 % 6) as i32, i)
            })
            .collect()
    }

    /// Najprostiji oblik, po definiciji: koliko ih je u grupi ispred mene.
    fn slow(all: &[Row], keep: impl Fn(&Row) -> bool) -> BTreeMap<u8, Vec<Row>> {
        let mut out: BTreeMap<u8, Vec<Row>> = BTreeMap::new();
        for row in all.iter().filter(|r| keep(r)) {
            out.entry(row.0).or_default().push(*row);
        }
        for group in out.values_mut() {
            group.sort_by_key(|r| (Reverse(r.1), r.2));
        }
        out
    }

    #[test]
    fn agree_with_definition() {
        for seed in 1..200 {
            let all = rows(seed, seed as usize % 37);
            for k in 0..6 {
                let want = slow(&all, |r| {
                    let ahead = |o: &&Row| o.0 == r.0 && (o.1, Reverse(o.2)) > (r.1, Reverse(r.2));
                    all.iter().filter(ahead).count() < k
                });
                let heap = top_per_group(all.clone(), k, |r| r.0, |r| r.1);
                assert_eq!(BTreeMap::from_iter(heap), want, "{all:?} k={k}");
                let mut copy = all.clone();
                let sorted = top_in_place(&mut copy, k, |r| r.0, |r| r.1);
                let sorted: BTreeMap<_, _> = sorted.map(|g| (g[0].0, g.to_vec())).collect();
                assert_eq!(sorted, want, "{all:?} k={k}");

                let dense = slow(&all, |r| {
                    let bigger = all.iter().filter(|o| o.0 == r.0 && o.1 > r.1);
                    let values: std::collections::HashSet<i32> = bigger.map(|o| o.1).collect();
                    values.len() < k
                });
                let mut copy = all.clone();
                let got = top_distinct_in_place(&mut copy, k, |r| r.0, |r| r.1);
                let got: BTreeMap<_, _> = got.map(|g| (g[0].0, g.to_vec())).collect();
                assert_eq!(got, dense, "{all:?} k={k}");
            }
            let one = best_per_group(all.clone(), |r| r.0, |r| r.1);
            let top = top_per_group(all.clone(), 1, |r| r.0, |r| r.1);
            assert_eq!(one.len(), top.len());
            assert!(one.iter().all(|(key, row)| top[key] == [*row]));
        }
    }

    #[test]
    fn three_rows_or_three_values() {
        // Zadatak 185: 90, 85, 85, 70, 69.
        let mut all = [("IT", 85), ("IT", 90), ("IT", 69), ("IT", 85), ("IT", 70)];
        let rows = top_per_group(all, 3, |r| r.0, |r| r.1);
        assert_eq!(rows["IT"], [("IT", 90), ("IT", 85), ("IT", 85)]);
        let values = top_distinct_in_place(&mut all, 3, |r| r.0, |r| r.1).next();
        assert_eq!(values.map(<[_]>::len), Some(4));
    }

    #[test]
    fn smallest_with_reverse() {
        let all = [("a", 3), ("a", 1), ("b", 5), ("a", 2)];
        let first = best_per_group(all, |r| r.0, |r| Reverse(r.1));
        assert_eq!((first["a"], first["b"]), (("a", 1), ("b", 5)));
    }
}
