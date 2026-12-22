//! Prvih k od svega, jedan k-ti, ili percentil: deset najsporijih zahteva,
//! sto najskupljih porudžbina, medijana, 95. percentil trajanja.
//!
//! „Rang“ je ono po čemu se bira; veći je bolji. Za najmanje prosledi
//! `std::cmp::Reverse`. Jednaki se broje svaki posebno.

use std::cmp::{Ordering, Reverse};
use std::collections::BinaryHeap;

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

/// Najboljih k, od najboljeg. Ulaz se čita jednom i može da bude tok: u
/// memoriji je najviše k zapisa. O(n log k). Kod jednakih prednost ima zapis
/// koji je ranije u ulazu. Ako ih ima manje od k, vraća sve.
///
/// ```
/// use methods::top_k::top_k;
///
/// let requests = [("/cart", 120), ("/home", 35), ("/search", 480), ("/login", 120)];
/// let slowest = top_k(requests, 2, |r| r.1);
/// assert_eq!(slowest, [("/search", 480), ("/cart", 120)]);
/// ```
pub fn top_k<T, R: Ord>(
    items: impl IntoIterator<Item = T>,
    k: usize,
    rank: impl Fn(&T) -> R,
) -> Vec<T> {
    if k == 0 {
        return Vec::new();
    }
    // Na vrhu je najslabiji od zadržanih. Veličina se ne rezerviše unapred,
    // jer k ume da bude mnogo veće od ulaza.
    let mut kept: BinaryHeap<Reverse<Ranked<T, R>>> = BinaryHeap::new();
    for (i, item) in items.into_iter().enumerate() {
        let new = Ranked {
            rank: rank(&item),
            place: Reverse(i),
            item,
        };
        if kept.len() < k {
            kept.push(Reverse(new));
        } else if let Some(mut weakest) = kept.peek_mut()
            && new > weakest.0
        {
            // Gomila se sama popravi kad `weakest` nestane.
            *weakest = Reverse(new);
        }
    }
    // Uređeno po Reverse znači od najboljeg ka najslabijem.
    let sorted = kept.into_sorted_vec();
    sorted.into_iter().map(|r| r.0.item).collect()
}

/// Najboljih k, od najboljeg, kad je sve u memoriji i sme da se preuredi.
/// O(n + k log k), bez dodatne memorije. Ko od jednakih uđe na poslednje
/// mesto nije određeno.
pub fn top_k_in_place<T, R: Ord>(items: &mut [T], k: usize, rank: impl Fn(&T) -> R) -> &mut [T] {
    let better_first = |a: &T, b: &T| rank(b).cmp(&rank(a));
    let k = k.min(items.len());
    // Mesto k mora da postoji. Kad se traže svi, nema šta da se deli.
    if k < items.len() {
        items.select_nth_unstable_by(k, better_first);
    }
    let best = &mut items[..k];
    best.sort_unstable_by(better_first);
    best
}

/// Samo k-ti najbolji; k = 1 je najbolji od svih. O(n), bez dodatne
/// memorije, ali preuredi `items`. `None` kad je k nula ili ih nema toliko.
pub fn kth_best<T, R: Ord>(items: &mut [T], k: usize, rank: impl Fn(&T) -> R) -> Option<&T> {
    if k == 0 || k > items.len() {
        return None;
    }
    let (_, kth, _) = items.select_nth_unstable_by(k - 1, |a, b| rank(b).cmp(&rank(a)));
    Some(kth)
}

/// Percentil u hiljaditim delovima: medijana je 500, p95 je 950, p99,9 je
/// 999. Vraća najmanji zapis od kog bar toliki deo svih nije veći. To je uvek
/// postojeći zapis, kao `percentile_disc` u SQL-u, a ne prosek dva susedna.
/// O(n), preuredi `items`. `None` samo za prazan ulaz.
///
/// ```
/// use methods::top_k::percentile;
///
/// let mut took = [12, 15, 11, 900, 14, 13, 16, 18, 17, 19];
/// assert_eq!(percentile(&mut took, 500, |t| *t), Some(&15));
/// assert_eq!(percentile(&mut took, 950, |t| *t), Some(&900));
/// ```
pub fn percentile<T, R: Ord>(
    items: &mut [T],
    per_mille: usize,
    rank: impl Fn(&T) -> R,
) -> Option<&T> {
    assert!(per_mille <= 1000, "percentil je od 0 do 1000 hiljaditih");
    if items.is_empty() {
        return None;
    }
    // Celi brojevi: 0,07 · 100 je kao f64 malo više od 7, pa bi dalo 8. mesto.
    let at_least = (items.len() * per_mille).div_ceil(1000).max(1);
    let (_, found, _) = items.select_nth_unstable_by_key(at_least - 1, rank);
    Some(found)
}

/// Samo za poređenje: uredi sve, pa zadrži prvih k. O(n log n). Dovoljno
/// dobro za kratke spiskove, ili kad ostatak ionako treba uređen.
pub fn sort_all<T, R: Ord>(mut items: Vec<T>, k: usize, rank: impl Fn(&T) -> R) -> Vec<T> {
    // Stabilno, da kod jednakih ostane red iz ulaza.
    items.sort_by_key(|item| Reverse(rank(item)));
    items.truncate(k);
    items
}

#[cfg(test)]
mod tests {
    use super::*;

    /// (vrednost, mesto u ulazu), sa mnogo jednakih vrednosti.
    fn rows(seed: u64, n: usize) -> Vec<(i32, usize)> {
        let mut state = seed.wrapping_mul(0x9E37_79B9_7F4A_7C15) | 1;
        (0..n)
            .map(|i| {
                state ^= state << 13;
                state ^= state >> 7;
                state ^= state << 17;
                ((state >> 20) as i32 % 9 - 4, i)
            })
            .collect()
    }

    #[test]
    fn agree_with_sorting() {
        for seed in 0..300 {
            let items = rows(seed, seed as usize % 23);
            for k in 0..=items.len() + 2 {
                let want = sort_all(items.clone(), k, |x| x.0);
                assert_eq!(top_k(items.clone(), k, |x| x.0), want, "{items:?} {k}");

                let mut copy = items.clone();
                let got = top_k_in_place(&mut copy, k, |x| x.0);
                // Jednaki smeju da budu zamenjeni, pa se porede vrednosti.
                assert!(
                    got.iter().map(|x| x.0).eq(want.iter().map(|x| x.0)),
                    "{items:?} {k}"
                );
                // Ništa nije izgubljeno ni udvojeno.
                copy.sort_by_key(|x| x.1);
                assert_eq!(copy, items);

                let kth = kth_best(&mut copy, k, |x| x.0).map(|x| x.0);
                let last = (1..=items.len()).contains(&k).then(|| want[k - 1].0);
                assert_eq!(kth, last, "{items:?} {k}");
            }
        }
    }

    /// Po definiciji: prvi po veličini od kog bar `p` hiljaditih nije veće.
    #[test]
    fn percentile_by_definition() {
        for seed in 0..60 {
            let items = rows(seed, 1 + seed as usize % 40);
            let mut sorted: Vec<i32> = items.iter().map(|x| x.0).collect();
            sorted.sort_unstable();
            for p in [0, 1, 250, 500, 900, 950, 999, 1000] {
                let covers = |v: i32| items.iter().filter(|x| x.0 <= v).count() * 1000;
                let want = sorted.iter().find(|&&v| covers(v) >= p * items.len());
                let got = percentile(&mut items.clone(), p, |x| x.0).map(|x| x.0);
                assert_eq!(got.as_ref(), want, "{items:?} {p}");
            }
        }
        // 95 % od 20 je tačno 19, pa se najsporiji ne uzima.
        let mut twenty: Vec<i32> = (1..=20).collect();
        assert_eq!(percentile(&mut twenty, 950, |x| *x), Some(&19));
        assert_eq!(percentile(&mut [0; 0], 500, |x| *x), None);
    }

    #[test]
    fn smallest_and_huge_k() {
        let items = [5, 1, 4, 1];
        assert_eq!(top_k(items, 2, |&x| Reverse(x)), [1, 1]);
        assert_eq!(top_k(items, usize::MAX, |&x| x), [5, 4, 1, 1]);
        assert_eq!(
            top_k_in_place(&mut items.clone(), usize::MAX, |&x| x),
            [5, 4, 1, 1]
        );
    }

    #[test]
    fn items_need_no_order_and_no_clone() {
        struct Request {
            path: String,
            took: f64,
        }
        let log = [("/a", 0.5), ("/b", 2.5), ("/c", 1.5)].map(|(path, took)| Request {
            path: path.into(),
            took,
        });
        // f64 nema Ord. Za vremena koja nisu negativna isti red daju bitovi.
        let slowest = top_k(log, 2, |r| r.took.to_bits());
        let paths: Vec<&str> = slowest.iter().map(|r| r.path.as_str()).collect();
        assert_eq!(paths, ["/b", "/c"]);
    }
}
