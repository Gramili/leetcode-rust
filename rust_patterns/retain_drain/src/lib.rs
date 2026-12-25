//! Retain and drain instead of removing in a loop: red obaveštenja iz kog
//! se izbacuju otkazana, pa se prvih nekoliko šalje. Brisanje po indeksu
//! preskoči susedno, `retain` i `drain` rade ceo posao bez indeksa, a
//! `swap_remove` je tačan samo kad redosled nije važan.
//!
//! Brisanje tokom prolaza kroz isti niz se ne prevodi:
//!
//! ```compile_fail,E0502
//! let mut queue = vec!["ana", "boba*", "ceca*"];
//! for (i, name) in queue.iter().enumerate() {
//!     if name.ends_with('*') {
//!         queue.remove(i);
//!     }
//! }
//! ```
//!
//! Dok `drain` nije završen, vektor je pozajmljen:
//!
//! ```compile_fail,E0499
//! let mut queue = vec![1, 2, 3];
//! let taken = queue.drain(..1);
//! queue.push(4);
//! drop(taken);
//! ```

pub mod by_index;
pub mod by_retain;
pub mod by_swap;

#[cfg(test)]
mod tests {
    use super::{by_index, by_retain, by_swap};
    use std::panic::catch_unwind;

    /// `next_batch` iz datog modula: ko se šalje i ko i dalje čeka.
    macro_rules! run {
        ($unit:ident, $names:expr, $size:expr) => {{
            let mut queue: Vec<$unit::Job> = $names
                .iter()
                .map(|n| $unit::Job {
                    name: n.trim_end_matches('*').to_string(),
                    cancelled: n.ends_with('*'),
                })
                .collect();
            let batch = $unit::next_batch(&mut queue, $size);
            let names = |jobs: Vec<$unit::Job>| -> Vec<String> {
                jobs.into_iter()
                    .map(|j| j.name + if j.cancelled { "*" } else { "" })
                    .collect()
            };
            (names(batch), names(queue))
        }};
    }

    fn own(names: &[&str]) -> Vec<String> {
        names.iter().map(|n| n.to_string()).collect()
    }

    const PAGE: [&str; 5] = ["Ana", "Boba*", "Ceca*", "Dule", "Ema"];

    #[test]
    fn page_example() {
        // Ceca je otkazana, a dobija obaveštenje.
        let wrong = (own(&["Ana", "Ceca*"]), own(&["Dule", "Ema"]));
        assert_eq!(run!(by_index, PAGE, 2), wrong);
        let right = (own(&["Ana", "Dule"]), own(&["Ema"]));
        assert_eq!(run!(by_retain, PAGE, 2), right);
        // Niko otkazan, ali Ema je pretekla Duleta.
        let swapped = (own(&["Ana", "Ema"]), own(&["Dule"]));
        assert_eq!(run!(by_swap, PAGE, 2), swapped);
    }

    /// Dok otkazana nisu jedno do drugog, greška se ne vidi.
    #[test]
    fn bug_hides_without_neighbours() {
        let names = ["Ana", "Boba*", "Ceca", "Dule*", "Ema"];
        assert_eq!(run!(by_index, names, 2), run!(by_retain, names, 2));
    }

    #[test]
    fn edges() {
        let none: [&str; 0] = [];
        assert_eq!(run!(by_retain, none, 3), (own(&[]), own(&[])));
        assert_eq!(run!(by_retain, ["Ana*"], 3), (own(&[]), own(&[])));
        assert_eq!(run!(by_retain, ["Ana"], 0), (own(&[]), own(&["Ana"])));
        assert_eq!(run!(by_swap, ["Ana*", "Boba*"], 1), (own(&[]), own(&[])));
    }

    /// Svi rasporedi otkazanih do dužine 10.
    #[test]
    fn all_patterns() {
        for len in 0..=10usize {
            for mask in 0u32..1 << len {
                let names: Vec<String> = (0..len)
                    .map(|i| format!("{i}{}", if mask >> i & 1 == 1 { "*" } else { "" }))
                    .collect();
                let live = names.iter().filter(|n| !n.ends_with('*'));
                let live: Vec<String> = live.cloned().collect();
                let cut = 3.min(live.len());
                let (batch, rest) = run!(by_retain, names, 3);
                assert_eq!((&batch[..], &rest[..]), live.split_at(cut));
                // swap_remove: isti elementi, samo drugi redosled.
                let (batch, rest) = run!(by_swap, names, 3);
                let mut all = [batch, rest].concat();
                all.sort_by_key(|n| n.parse::<usize>().unwrap());
                assert_eq!(all, live);
                // Petlja po indeksu greši tačno kad su dva otkazana susedna.
                let (batch, rest) = run!(by_index, names, 3);
                let ok = [batch, rest].concat() == live;
                assert_eq!(ok, mask & (mask >> 1) == 0);
            }
        }
    }

    /// Granica petlje `for` se izračuna jednom, pre prvog brisanja.
    #[test]
    fn for_range_runs_past_the_end() {
        let run = || {
            let mut queue = PAGE.to_vec();
            for i in 0..queue.len() {
                if queue[i].ends_with('*') {
                    queue.remove(i);
                }
            }
        };
        let panic = catch_unwind(run).unwrap_err();
        let text = panic.downcast_ref::<String>().unwrap();
        let want = "index out of bounds: the len is 4 but the index is 4";
        assert_eq!(text, want);
    }

    /// Unazad je tačno: pomeraju se samo već pregledani.
    #[test]
    fn backwards_is_correct() {
        let mut queue = PAGE.to_vec();
        for i in (0..queue.len()).rev() {
            if queue[i].ends_with('*') {
                queue.remove(i);
            }
        }
        assert_eq!(queue, ["Ana", "Dule", "Ema"]);
    }

    #[test]
    fn drain_past_the_end_panics() {
        assert!(catch_unwind(|| vec![1, 2].drain(..3).count()).is_err());
        let mut queue = vec![1, 2, 3];
        queue.reserve(10);
        let before = queue.capacity();
        assert_eq!(queue.drain(..).count(), 3);
        assert_eq!(queue.capacity(), before);
    }

    /// `extract_if` predaje izbačene; ko stane ranije, ostale zadrži.
    #[test]
    fn extract_if_gives_the_removed() {
        let mut queue = PAGE.to_vec();
        let gone: Vec<_> = queue.extract_if(.., |n| n.ends_with('*')).collect();
        assert_eq!(gone, ["Boba*", "Ceca*"]);
        assert_eq!(queue, ["Ana", "Dule", "Ema"]);

        let mut queue = PAGE.to_vec();
        let first = queue.extract_if(.., |n| n.ends_with('*')).next();
        assert_eq!(first, Some("Boba*"));
        assert_eq!(queue, ["Ana", "Ceca*", "Dule", "Ema"]);

        // Sam poziv, bez prolaska, ne izbaci ništa.
        let mut queue = PAGE.to_vec();
        drop(queue.extract_if(.., |n| n.ends_with('*')));
        assert_eq!(queue, PAGE);
    }

    /// `drain` izbaci ceo raspon i kad se iterator ne potroši.
    #[test]
    fn drain_removes_the_whole_range_anyway() {
        let mut queue = PAGE.to_vec();
        assert_eq!(queue.drain(..3).next(), Some("Ana"));
        assert_eq!(queue, ["Dule", "Ema"]);
    }

    /// Premeštanja koja pominje poređenje: hiljadu mesta, svako drugo
    /// otkazano. Broji se po pravilu metode, vreme se ne meri.
    #[test]
    fn moves_by_rule() {
        let off = |i: &usize| i % 2 == 1;
        let (mut by_remove, mut by_swap) = (0, 0);
        let mut list: Vec<usize> = (0..1000).collect();
        let mut i = 0;
        while i < list.len() {
            if off(&list[i]) {
                list.remove(i);
                by_remove += list.len() - i;
            } else {
                i += 1;
            }
        }
        let mut list: Vec<usize> = (0..1000).collect();
        let mut i = 0;
        while i < list.len() {
            if off(&list[i]) {
                list.swap_remove(i);
                by_swap += usize::from(i < list.len());
            } else {
                i += 1;
            }
        }
        // Preostali iza prvog izbačenog, svaki jednom.
        let by_retain = (0..1000).skip_while(|i| !off(i)).filter(|i| !off(i));
        let moves = (by_remove, by_swap, by_retain.count());
        assert_eq!(moves, (249_500, 500, 499));
    }

    /// Iste metode na drugim zbirkama.
    #[test]
    fn other_collections() {
        use std::collections::*;
        let mut queue = VecDeque::from(PAGE);
        queue.retain(|n| !n.ends_with('*'));
        assert_eq!(queue.drain(..2).collect::<Vec<_>>(), ["Ana", "Dule"]);
        let mut queue = VecDeque::from(PAGE);
        assert_eq!(queue.remove(9), None);
        assert_eq!(queue.swap_remove_back(1), Some("Boba*"));
        assert_eq!(queue, ["Ana", "Ema", "Ceca*", "Dule"]);
        let mut heap = BinaryHeap::from([1, 2, 3]);
        heap.retain(|x| x % 2 == 1);
        assert_eq!(heap.into_sorted_vec(), [1, 3]);
        let mut map = BTreeMap::from([(1, 'a'), (2, 'b')]);
        map.retain(|k, _| *k > 1);
        let mut set = BTreeSet::from([1, 2]);
        set.retain(|k| *k > 1);
        let mut hashed = HashSet::from([1, 2]);
        hashed.retain(|k| *k > 1);
        assert_eq!((map.len(), set.len(), hashed.len()), (1, 1, 1));
    }

    #[test]
    fn retain_mut_changes_and_removes() {
        // Pokušaji: svako čekanje troši jedan, a ko ostane bez njih ispada.
        let mut tries = vec![2, 1, 3];
        tries.retain_mut(|t| {
            *t -= 1;
            *t > 0
        });
        assert_eq!(tries, [1, 2]);
    }
}
