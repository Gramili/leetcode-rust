//! Najmanje premeštanja da se jedan redosled pretvori u drugi.

use std::collections::HashMap;
use std::hash::Hash;

/// Mesta najduže grupe članova koji već stoje u rastućem redosledu.
/// Jednaki članovi se ne računaju kao rastući.
pub fn longest_increasing<K: Ord>(keys: &[K]) -> Vec<usize> {
    // Za svaku dužinu mesto najmanjeg mogućeg kraja, i za svaki član prethodnik.
    let mut tails: Vec<usize> = Vec::new();
    let mut before: Vec<Option<usize>> = Vec::with_capacity(keys.len());
    for (i, key) in keys.iter().enumerate() {
        let at = tails.partition_point(|&t| keys[t] < *key);
        before.push(at.checked_sub(1).map(|k| tails[k]));
        if at == tails.len() {
            tails.push(i);
        } else {
            tails[at] = i;
        }
    }
    let mut path = Vec::with_capacity(tails.len());
    let mut now = tails.last().copied();
    while let Some(i) = now {
        path.push(i);
        now = before[i];
    }
    path.reverse();
    path
}

/// Šta uraditi da `old` postane `new`: prvo ukloni `remove`, pa redom ubaci `insert`.
/// Premeštena stavka je u oba spiska, obrisana samo u prvom, a nova samo u drugom.
#[derive(Debug, PartialEq, Eq)]
pub struct Plan {
    /// Mesta u starom spisku, rastuće. Uklanjaj ih otpozadi.
    pub remove: Vec<usize>,
    /// Mesta u novom spisku, rastuće. Baš tim redom se i ubacuju.
    pub insert: Vec<usize>,
}

/// Plan sa najmanje izmena. Ključevi treba da budu jedinstveni; ako nisu, plan je
/// ispravan, ali ne mora da bude najkraći.
pub fn plan<K: Eq + Hash>(old: &[K], new: &[K]) -> Plan {
    let place: HashMap<&K, usize> = new.iter().enumerate().map(|(i, k)| (k, i)).collect();
    // Stavke kojih u novom nema ne učestvuju u traženju.
    let (at, target): (Vec<usize>, Vec<usize>) = old
        .iter()
        .enumerate()
        .filter_map(|(i, k)| place.get(k).map(|&p| (i, p)))
        .unzip();
    let (mut stays_old, mut stays_new) = (vec![false; old.len()], vec![false; new.len()]);
    for i in longest_increasing(&target) {
        stays_old[at[i]] = true;
        stays_new[target[i]] = true;
    }
    let others = |stays: Vec<bool>| (0..stays.len()).filter(|&i| !stays[i]).collect();
    Plan {
        remove: others(stays_old),
        insert: others(stays_new),
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn apply(old: &[u8], new: &[u8]) -> Vec<u8> {
        let plan = plan(old, new);
        let mut list = old.to_vec();
        for &i in plan.remove.iter().rev() {
            list.remove(i);
        }
        for &i in &plan.insert {
            list.insert(i, new[i]);
        }
        list
    }

    /// Prost oblik: svi izbori onoga što ostaje.
    fn most_kept(old: &[u8], new: &[u8]) -> usize {
        (0u32..1 << old.len())
            .filter(|mask| {
                let mut rest = new.iter();
                (0..old.len())
                    .filter(|i| mask >> i & 1 == 1)
                    .all(|i| rest.any(|x| *x == old[i]))
            })
            .map(u32::count_ones)
            .max()
            .unwrap_or(0) as usize
    }

    #[test]
    fn moves_only_the_dragged_item() {
        let expected = Plan {
            remove: vec![4],
            insert: vec![0],
        };
        assert_eq!(plan(b"abcde", b"eabcd"), expected);
    }

    #[test]
    fn handles_edges() {
        assert_eq!(plan::<u8>(&[], &[]).remove, []);
        assert_eq!(plan(b"ab", b"").remove, [0, 1]);
        assert_eq!(plan(b"", b"ab").insert, [0, 1]);
        assert_eq!(plan(b"abc", b"abc").insert, []);
        assert_eq!(longest_increasing(&[7, 7, 7]).len(), 1);
        assert_eq!(longest_increasing(&[4, 10, 5, 3, 8, 9, 1]), [0, 2, 4, 5]);
    }

    #[test]
    fn plan_is_correct_and_shortest() {
        let mut seed = 7u32;
        let mut below = |n: usize| {
            seed ^= seed << 13;
            seed ^= seed >> 17;
            seed ^= seed << 5;
            seed as usize % n
        };
        for _ in 0..500 {
            // Deo stavki je zajednički, deo postoji samo u jednom spisku.
            let mut lists = [0, 1].map(|_| {
                let mut all: Vec<u8> = (0..10).collect();
                for i in (1..all.len()).rev() {
                    all.swap(i, below(i + 1));
                }
                all.truncate(below(9));
                all
            });
            let [old, new] = &mut lists;
            assert_eq!(apply(old, new), *new);
            assert_eq!(old.len() - plan(old, new).remove.len(), most_kept(old, new));
            // Ponovljeni ključevi: plan i dalje mora da da tačan spisak.
            for list in [&mut *old, &mut *new] {
                list.iter_mut().for_each(|x| *x %= 4);
            }
            assert_eq!(apply(old, new), *new);
        }
    }
}
