//! Local results, then merge: najprodavaniji proizvod, brojanje podeljeno na
//! više niti. Zajednička mapa iza brave, spajanje samih pobednika (pogrešno),
//! i mapa po niti koja se spoji na kraju.
//!
//! Zajednička mapa bez brave se ne prevodi, pa se bez nje ne može ni
//! pogrešiti:
//!
//! ```compile_fail,E0499
//! use std::collections::HashMap;
//! let mut counts: HashMap<&str, u32> = HashMap::new();
//! std::thread::scope(|s| {
//!     s.spawn(|| *counts.entry("sok").or_insert(0) += 1);
//!     s.spawn(|| *counts.entry("sok").or_insert(0) += 1);
//! });
//! ```

pub mod local;
pub mod shared;
pub mod winners;

#[cfg(test)]
mod tests {
    use super::*;
    use std::collections::{HashMap, HashSet};
    use std::sync::Mutex;
    use std::sync::atomic::{AtomicU32, Ordering};
    use std::thread;

    const SALES: [&str; 10] = [
        "kafa", "kafa", "kafa", "sok", "sok", "čaj", "čaj", "čaj", "sok", "sok",
    ];

    #[test]
    fn page_example() {
        assert_eq!(shared::best(&SALES, 2), Some(("sok", 4)));
        assert_eq!(local::best(&SALES, 2), Some(("sok", 4)));
        // Sok je u oba dela drugi, pa ga ovaj oblik i ne vidi.
        assert_eq!(winners::best(&SALES, 2), Some(("kafa", 3)));
        // Sa jednim delom nema šta da se izgubi.
        assert_eq!(winners::best(&SALES, 1), Some(("sok", 4)));
    }

    /// Ime može da bude tačno, a broj ipak nije.
    #[test]
    fn right_name_wrong_number() {
        let sales = ["sok", "sok", "čaj", "sok", "sok", "čaj"];
        assert_eq!(local::best(&sales, 2), Some(("sok", 4)));
        assert_eq!(winners::best(&sales, 2), Some(("sok", 2)));
    }

    #[test]
    fn empty_and_too_many_parts() {
        for parts in 0..5 {
            assert_eq!(shared::best(&[], parts), None);
            assert_eq!(winners::best(&[], parts), None);
            assert_eq!(local::best(&[], parts), None);
            assert_eq!(local::best(&["čaj"], parts), Some(("čaj", 1)));
        }
    }

    /// Mnogo ulaza: brava i spajanje daju isto što i jedna nit.
    #[test]
    fn same_answer_for_every_split() {
        let names = ["kafa", "sok", "čaj", "voda", "mleko"];
        for seed in 0..300_usize {
            let sales: Vec<&str> = (0..seed % 29)
                .map(|i| names[(seed * 31 + i * i * 7 + i * seed) % (1 + seed % 5)])
                .collect();
            let expected = local::best(&sales, 1);
            for parts in 1..6 {
                assert_eq!(shared::best(&sales, parts), expected);
                assert_eq!(local::best(&sales, parts), expected);
            }
        }
    }

    /// Koraci sa slike: najduži deo, pa po jedan za svaki red mapa posle
    /// prve. Kad su svi proizvodi različiti, na slici nema dobitka.
    #[test]
    fn steps_on_the_picture() {
        let steps = |sales: &[&str], parts: usize| {
            let size = sales.len().div_ceil(parts);
            let rows = |part: &[&str]| part.iter().collect::<HashSet<_>>().len();
            size + sales.chunks(size).skip(1).map(rows).sum::<usize>()
        };
        assert_eq!(steps(&SALES, 2), 5 + 2);
        assert_eq!(steps(&["a", "b", "c", "d", "e", "f"], 2), 3 + 3);
        assert_eq!(steps(&["a", "a", "a", "a", "a", "a"], 3), 2 + 2);
    }

    /// Slika „Šta sme da se spoji“: prosek proseka nije prosek.
    #[test]
    fn average_of_averages() {
        let parts: [&[u32]; 2] = [&[10, 20, 30], &[100]];
        let average = |p: &[u32]| p.iter().sum::<u32>() / p.len() as u32;
        let averages: Vec<u32> = parts.iter().map(|p| average(p)).collect();
        assert_eq!(averages, [20, 100]);
        assert_eq!(average(&averages), 60);
        let (sum, count) = parts
            .iter()
            .map(|p| (p.iter().sum::<u32>(), p.len() as u32))
            .fold((0, 0), |a, b| (a.0 + b.0, a.1 + b.1));
        assert_eq!((sum, count, sum / count), (160, 4, 40));
    }

    /// Slika „Kad rezultat treba i usput“: dve niti, po osam prodaja, a u
    /// zajednički broj se upisuje posle svake četvrte.
    #[test]
    fn merging_every_fourth() {
        let (all, locks) = (Mutex::new(0), AtomicU32::new(0));
        let seen = Mutex::new(Vec::new());
        thread::scope(|scope| {
            for _ in 0..2 {
                scope.spawn(|| {
                    let mut mine = 0;
                    for step in 1..=8 {
                        mine += 1;
                        if step % 4 == 0 {
                            let mut all = all.lock().unwrap();
                            *all += mine;
                            mine = 0;
                            locks.fetch_add(1, Ordering::Relaxed);
                            seen.lock().unwrap().push(*all);
                        }
                    }
                });
            }
        });
        // Redosled niti nije poznat, ali zbir posle svakog upisa jeste.
        assert_eq!(seen.into_inner().unwrap(), [4, 8, 12, 16]);
        assert_eq!((all.into_inner().unwrap(), locks.into_inner()), (16, 4));
    }

    /// Spajanje u dva reda: isti ishod, ma kojim redom mape stizale.
    #[test]
    fn order_of_merging_does_not_matter() {
        let count = |part: &[&'static str]| {
            let mut mine = HashMap::new();
            part.iter()
                .for_each(|name| *mine.entry(*name).or_insert(0) += 1);
            mine
        };
        let merge = |mut all: HashMap<_, u32>, mine: HashMap<&'static str, u32>| {
            mine.into_iter()
                .for_each(|(name, n)| *all.entry(name).or_insert(0) += n);
            all
        };
        let maps: Vec<_> = SALES.chunks(3).map(count).collect();
        let forward = maps.iter().cloned().reduce(merge);
        let backward = maps.into_iter().rev().reduce(merge);
        assert_eq!(forward, backward);
        assert_eq!(forward, Some(count(&SALES)));
    }

    /// Kad nit pukne držeći bravu, ostale dobiju Err iz lock. Kad svaka ima
    /// svoju mapu, tuđa panika ih ne dotiče.
    #[test]
    fn a_panic_reaches_the_others_only_through_the_lock() {
        let counts = Mutex::new(0);
        let (broken, other) = thread::scope(|s| {
            let broken = s
                .spawn(|| {
                    let _held = counts.lock().unwrap();
                    panic!("loš red");
                })
                .join();
            let other = s.spawn(|| counts.lock().is_err()).join().unwrap();
            (broken.is_err(), other)
        });
        assert_eq!((broken, other), (true, true));
    }
}
