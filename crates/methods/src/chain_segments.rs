//! Deonice (od, do) koje stižu bez reda, a treba ih nadovezati.

use std::collections::HashMap;
use std::hash::Hash;

/// Redosled u kom se **sve** deonice nadovezuju u jedan put, svaka tačno jednom.
/// Vraća mesta deonica u ulazu, ili `None` kad takav put ne postoji. Kroz istu tačku
/// sme da se prođe više puta. Kad je put kružan, kreće od početka prve deonice.
/// Vreme i memorija su linearni.
pub fn one_path<T: Eq + Hash>(segments: &[(T, T)]) -> Option<Vec<usize>> {
    // Tačke dobijaju brojeve, pa se dalje radi samo nad nizovima.
    let mut number = HashMap::with_capacity(segments.len() + 1);
    let mut id = |point| {
        let next = number.len();
        *number.entry(point).or_insert(next)
    };
    let ends: Vec<(usize, usize)> = segments.iter().map(|(a, b)| (id(a), id(b))).collect();
    let points = number.len();

    // Polasci iz tačke `p` su `leaving[first[p]..first[p + 1]]`.
    let mut first = vec![0; points + 1];
    let mut arriving = vec![0; points];
    for &(from, to) in &ends {
        first[from + 1] += 1;
        arriving[to] += 1;
    }
    // Put postoji samo ako jedna tačka ima polazak više (početak), jedna dolazak
    // više (kraj), a sve ostale jednako. Kružni put nema ni jednu ni drugu.
    let mut start = ends.first().map_or(0, |e| e.0);
    let mut extra = 0;
    for p in 0..points {
        let (out, into) = (first[p + 1], arriving[p]);
        if out == into + 1 {
            start = p;
            extra += 1;
        } else if out > into || into > out + 1 {
            return None;
        }
    }
    if extra > 1 {
        return None;
    }
    for p in 0..points {
        first[p + 1] += first[p];
    }
    let mut next = first.clone();
    let mut leaving = vec![0; ends.len()];
    for (i, &(from, _)) in ends.iter().enumerate() {
        leaving[next[from]] = i;
        next[from] += 1;
    }

    // Hirholcer: ide se dokle može, a deonica se upisuje tek pri povratku.
    let mut next = first.clone();
    let (mut open, mut path): (Vec<usize>, _) = (Vec::new(), Vec::new());
    let mut at = start;
    loop {
        if at < points && next[at] < first[at + 1] {
            let segment = leaving[next[at]];
            next[at] += 1;
            open.push(segment);
            at = ends[segment].1;
        } else if let Some(done) = open.pop() {
            path.push(done);
            at = ends[done].0;
        } else {
            break;
        }
    }
    path.reverse();
    // Manje deonica nego na ulazu: neke su odvojene od ostalih.
    (path.len() == segments.len()).then_some(path)
}

/// Odvojeni lanci, kad iz svake tačke polazi najviše jedna deonica i u svaku najviše
/// jedna stiže. Otvoreni lanci su prvi, pa zatvoreni krugovi. `None` znači da se negde
/// deonice granaju, pa nastavak nije jednoznačan.
pub fn separate_chains<T: Eq + Hash>(segments: &[(T, T)]) -> Option<Vec<Vec<usize>>> {
    let mut leaving = HashMap::with_capacity(segments.len());
    for (i, (from, _)) in segments.iter().enumerate() {
        if leaving.insert(from, i).is_some() {
            return None;
        }
    }
    const NONE: usize = usize::MAX;
    let mut following = vec![NONE; segments.len()];
    let mut has_previous = vec![false; segments.len()];
    let mut last_ends = HashMap::new();
    for (i, (_, to)) in segments.iter().enumerate() {
        if let Some(&next) = leaving.get(to) {
            if has_previous[next] {
                return None;
            }
            has_previous[next] = true;
            following[i] = next;
        } else if last_ends.insert(to, i).is_some() {
            return None;
        }
    }
    let mut used = vec![false; segments.len()];
    let mut chains = Vec::new();
    // Prvo oni koji imaju početak; sve što posle njih ostane su krugovi.
    let begins = (0..segments.len()).filter(|&i| !has_previous[i]);
    for begin in begins.chain(0..segments.len()) {
        let mut chain = Vec::new();
        let mut at = begin;
        while at != NONE && !used[at] {
            used[at] = true;
            chain.push(at);
            at = following[at];
        }
        if !chain.is_empty() {
            chains.push(chain);
        }
    }
    Some(chains)
}

#[cfg(test)]
mod tests {
    use super::*;

    fn random() -> impl FnMut(usize) -> usize {
        let mut seed = 29u64;
        move |n| {
            seed ^= seed << 13;
            seed ^= seed >> 7;
            seed ^= seed << 17;
            (seed % n as u64) as usize
        }
    }

    /// Isprobava sve nastavke.
    fn exists(segments: &[(usize, usize)], used: &mut Vec<bool>, at: Option<usize>) -> bool {
        if used.iter().all(|&u| u) {
            return true;
        }
        (0..segments.len()).any(|i| {
            if used[i] || at.is_some_and(|p| p != segments[i].0) {
                return false;
            }
            used[i] = true;
            let found = exists(segments, used, Some(segments[i].1));
            used[i] = false;
            found
        })
    }

    fn joined(segments: &[(usize, usize)], order: &[usize]) -> bool {
        order
            .windows(2)
            .all(|w| segments[w[0]].1 == segments[w[1]].0)
    }

    #[test]
    fn dead_end_is_not_taken_too_early() {
        // Iz A prva ide deonica u slepu ulicu; put mora prvo kroz krug.
        let trip = [("A", "K"), ("A", "B"), ("B", "A")];
        assert_eq!(one_path(&trip), Some(vec![1, 2, 0]));
        assert_eq!(one_path::<u8>(&[]), Some(vec![]));
        assert_eq!(one_path(&[(1, 1)]), Some(vec![0]));
        // Stepeni se slažu, ali su dva kruga odvojena.
        assert_eq!(one_path(&[(1, 2), (2, 1), (3, 4), (4, 3)]), None);
    }

    #[test]
    fn matches_trying_everything() {
        let mut below = random();
        let mut possible = 0;
        for round in 0..4000 {
            let n = 1 + below(6);
            let points = 2 + below(4);
            // Svaki drugi ulaz je izmešan pravi put, da bude dosta mogućih.
            let mut segments: Vec<(usize, usize)> = if round % 2 == 0 {
                (0..n).map(|_| (below(points), below(points))).collect()
            } else {
                let walk: Vec<usize> = (0..=n).map(|_| below(points)).collect();
                walk.windows(2).map(|w| (w[0], w[1])).collect()
            };
            for i in (1..n).rev() {
                segments.swap(i, below(i + 1));
            }
            let found = one_path(&segments);
            assert_eq!(
                found.is_some(),
                exists(&segments, &mut vec![false; n], None)
            );
            if let Some(order) = found {
                possible += 1;
                assert!(joined(&segments, &order));
                let mut all = order;
                all.sort();
                assert!(all.into_iter().eq(0..n));
            }
        }
        assert!(possible > 1000);
    }

    #[test]
    fn chains_and_rings() {
        // 1→2→3, krug 7→8→7 i usamljena deonica 5→6, izmešano.
        let segments = [(8, 7), (2, 3), (5, 6), (7, 8), (1, 2)];
        let chains = separate_chains(&segments).unwrap();
        assert_eq!(chains, [vec![2], vec![4, 1], vec![0, 3]]);
        // Grananje, spajanje usred lanca, i spajanje na kraju.
        assert_eq!(separate_chains(&[(1, 2), (1, 3)]), None);
        assert_eq!(separate_chains(&[(1, 2), (3, 2), (2, 4)]), None);
        assert_eq!(separate_chains(&[(1, 2), (3, 2)]), None);
    }

    #[test]
    fn chains_on_random_input() {
        let mut below = random();
        for _ in 0..3000 {
            let n = 1 + below(7);
            let segments: Vec<_> = (0..n).map(|_| (below(9), below(9))).collect();
            let repeats = |key: fn(&(usize, usize)) -> usize| {
                let mut all: Vec<_> = segments.iter().map(key).collect();
                all.sort();
                all.windows(2).any(|w| w[0] == w[1])
            };
            let chains = separate_chains(&segments);
            assert_eq!(chains.is_none(), repeats(|s| s.0) || repeats(|s| s.1));
            let Some(chains) = chains else { continue };
            assert!(chains.iter().all(|c| joined(&segments, c)));
            // Nijedan lanac ne može da se produži drugim.
            for (i, a) in chains.iter().enumerate() {
                for (j, b) in chains.iter().enumerate() {
                    let end = segments[*a.last().unwrap()].1;
                    assert!(i == j || end != segments[b[0]].0);
                }
            }
            let mut all = chains.concat();
            all.sort();
            assert!(all.into_iter().eq(0..n));
        }
    }
}
