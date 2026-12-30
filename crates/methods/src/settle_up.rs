//! Više učesnika duguje jedni drugima, a treba kratak spisak plaćanja posle
//! kog su svi na nuli. Iznosi su celi brojevi (pare, centi), nikad `f64`.
//!
//! `balances` od zapisa pravi salda, `settle` daje najviše n − 1 plaćanja
//! za bilo koliko učesnika, a `fewest` tačno najmanje, za mali broj njih.

use std::collections::{BinaryHeap, HashMap};
use std::hash::Hash;

/// Plaćanje: ko, kome, koliko (uvek više od nule).
pub type Payment<K> = (K, K, i64);

/// Od zapisa (ko je platio, za koga, koliko) pravi saldo po učesniku.
///
/// Pozitivan saldo prima novac, negativan duguje. Ko je na nuli, izostaje.
/// Redosled je red prvog pojavljivanja, pa je ishod uvek isti.
pub fn balances<K: Eq + Hash + Clone>(
    entries: impl IntoIterator<Item = Payment<K>>,
) -> Vec<(K, i64)> {
    let mut place = HashMap::new();
    let mut all: Vec<(K, i64)> = Vec::new();
    let mut change = |who: K, amount: i64| {
        let at = *place.entry(who.clone()).or_insert(all.len());
        if at == all.len() {
            all.push((who, 0));
        }
        all[at].1 += amount;
    };
    for (payer, receiver, amount) in entries {
        change(payer, amount);
        change(receiver, -amount);
    }
    all.retain(|(_, balance)| *balance != 0);
    all
}

/// Plaćanja posle kojih su svi na nuli: najviše n − 1, O(n log n).
///
/// Prvo se spoje tačno suprotna salda, a onda najveći dužnik plaća najvećem
/// poveriocu. To je malo plaćanja, ali ne uvek najmanje moguće.
///
/// Vraća `None` kad zbir salda nije nula, jer tada poravnanja nema.
pub fn settle<K: Clone>(balances: &[(K, i64)]) -> Option<Vec<Payment<K>>> {
    if balances.iter().map(|b| i128::from(b.1)).sum::<i128>() != 0 {
        return None;
    }
    let mut left: Vec<(i64, usize)> = balances.iter().enumerate().map(|(i, b)| (b.1, i)).collect();
    let mut found = Vec::new();
    take_pairs(&mut left, &mut found);
    pay_largest(&left, &mut found);
    Some(name(balances, found))
}

/// Tačno najmanje plaćanja. O(n · 2ⁿ), pa `None` i kad posle spajanja
/// suprotnih salda ostane više od 20 učesnika.
///
/// Grupa od k učesnika čiji je zbir nula može u k − 1 plaćanja, pa je
/// najbolje podeliti ih u što više takvih grupa.
pub fn fewest<K: Clone>(balances: &[(K, i64)]) -> Option<Vec<Payment<K>>> {
    if balances.iter().map(|b| i128::from(b.1)).sum::<i128>() != 0 {
        return None;
    }
    let mut left: Vec<(i64, usize)> = balances.iter().enumerate().map(|(i, b)| (b.1, i)).collect();
    let mut found = Vec::new();
    take_pairs(&mut left, &mut found);
    if left.len() > 20 {
        return None;
    }
    // Učesnici se dodaju jedan po jedan, a broji se koliko puta je tekući
    // zbir nula. Za svaki skup se pamti najviše takvih trenutaka.
    let full = (1_usize << left.len()) - 1;
    let mut sums = vec![0_i64; full + 1];
    let mut zeros = vec![0_u8; full + 1];
    for set in 1..=full {
        let low = set.trailing_zeros() as usize;
        sums[set] = sums[set & (set - 1)] + left[low].0;
        zeros[set] = members(set)
            .map(|i| zeros[set ^ (1 << i)])
            .max()
            .unwrap_or(0)
            + u8::from(sums[set] == 0);
    }
    // Unazad: svaka nula zatvara jednu grupu.
    let (mut set, mut group) = (full, Vec::new());
    while set != 0 {
        if sums[set] == 0 {
            pay_largest(&group, &mut found);
            group.clear();
        }
        let before = zeros[set] - u8::from(sums[set] == 0);
        let last = members(set).find(|i| zeros[set ^ (1 << i)] == before)?;
        group.push(left[last]);
        set ^= 1 << last;
    }
    pay_largest(&group, &mut found);
    Some(name(balances, found))
}

/// Mesta uključenih bitova, od najnižeg.
fn members(set: usize) -> impl Iterator<Item = usize> {
    let rest = |s: &usize| Some(s & (s - 1)).filter(|s| *s != 0);
    std::iter::successors(Some(set).filter(|s| *s != 0), rest).map(|s| s.trailing_zeros() as usize)
}

/// Spaja učesnike sa tačno suprotnim saldom; svaki takav par je jedno
/// plaćanje, i to nikad ne kvari najmanji broj.
fn take_pairs(left: &mut Vec<(i64, usize)>, found: &mut Vec<Payment<usize>>) {
    left.retain(|b| b.0 != 0);
    left.sort_unstable_by_key(|&(balance, i)| (balance.unsigned_abs(), balance, i));
    let mut kept = Vec::with_capacity(left.len());
    for same in left.chunk_by(|a, b| a.0.unsigned_abs() == b.0.unsigned_abs()) {
        // Unutar grupe su prvo dužnici, pa poverioci.
        let (owe, get) = same.split_at(same.partition_point(|b| b.0 < 0));
        found.extend(owe.iter().zip(get).map(|(o, g)| (o.1, g.1, g.0)));
        let paired = owe.len().min(get.len());
        kept.extend_from_slice(&owe[paired..]);
        kept.extend_from_slice(&get[paired..]);
    }
    *left = kept;
}

/// Najveći dužnik plaća najvećem poveriocu dok svi ne budu na nuli.
fn pay_largest(left: &[(i64, usize)], found: &mut Vec<Payment<usize>>) {
    let mut owe: BinaryHeap<(i64, usize)> = left
        .iter()
        .filter(|b| b.0 < 0)
        .map(|b| (-b.0, b.1))
        .collect();
    let mut get: BinaryHeap<(i64, usize)> = left.iter().filter(|b| b.0 > 0).copied().collect();
    while let (Some((debt, from)), Some((claim, to))) = (owe.pop(), get.pop()) {
        let amount = debt.min(claim);
        found.push((from, to, amount));
        // Bar jedan od njih je sada na nuli, pa plaćanja ima najviše n − 1.
        if debt > amount {
            owe.push((debt - amount, from));
        }
        if claim > amount {
            get.push((claim - amount, to));
        }
    }
}

fn name<K: Clone>(balances: &[(K, i64)], found: Vec<Payment<usize>>) -> Vec<Payment<K>> {
    found
        .into_iter()
        .map(|(from, to, amount)| (balances[from].0.clone(), balances[to].0.clone(), amount))
        .collect()
}

#[cfg(test)]
mod tests {
    use super::*;

    /// Najmanje plaćanja, probom: prvi sa dugom ide sa svakim suprotnim.
    fn smallest(left: &mut [i64]) -> usize {
        let Some(at) = left.iter().position(|b| *b != 0) else {
            return 0;
        };
        let mine = std::mem::take(&mut left[at]);
        let mut least = usize::MAX;
        for i in at + 1..left.len() {
            if left[i].signum() == -mine.signum() {
                left[i] += mine;
                least = least.min(1 + smallest(left));
                left[i] -= mine;
            }
        }
        left[at] = mine;
        least
    }

    fn after(start: &[(usize, i64)], payments: &[Payment<usize>]) -> bool {
        let mut left: Vec<i64> = start.iter().map(|b| b.1).collect();
        for &(from, to, amount) in payments {
            assert!(amount > 0);
            left[from] += amount;
            left[to] -= amount;
        }
        left.iter().all(|b| *b == 0)
    }

    /// Uz to i obična šetnja bez uređivanja, da se vidi šta donosi hip.
    fn in_order(start: &[i64]) -> usize {
        let owe: Vec<i64> = start.iter().filter(|b| **b < 0).map(|b| -b).collect();
        let get: Vec<i64> = start.iter().filter(|b| **b > 0).copied().collect();
        let (mut i, mut j, mut count) = (0, 0, 0);
        let (mut owe, mut get) = (owe, get);
        while i < owe.len() && j < get.len() {
            let amount = owe[i].min(get[j]);
            owe[i] -= amount;
            get[j] -= amount;
            count += 1;
            i += usize::from(owe[i] == 0);
            j += usize::from(get[j] == 0);
        }
        count
    }

    #[test]
    fn everyone_ends_at_zero() {
        let mut seed = 11_u32;
        let mut next = |below: u32| {
            seed = seed.wrapping_mul(1_664_525).wrapping_add(1_013_904_223);
            (seed >> 16) % below
        };
        for most in [6, 100] {
            let (mut greedy, mut exact, mut plain) = (0, 0, 0);
            for _ in 0..400 {
                let n = 2 + next(6) as usize;
                let mut start: Vec<(usize, i64)> = (0..n)
                    .map(|i| (i, i64::from(next(2 * most)) - i64::from(most)))
                    .collect();
                start[0].1 -= start.iter().map(|b| b.1).sum::<i64>();
                let fast = settle(&start).unwrap();
                let best = fewest(&start).unwrap();
                assert!(after(&start, &fast) && after(&start, &best));
                let mut left: Vec<i64> = start.iter().map(|b| b.1).collect();
                assert_eq!(best.len(), smallest(&mut left));
                let people = left.iter().filter(|b| **b != 0).count();
                assert!(best.len() <= fast.len() && fast.len() <= people.saturating_sub(1));
                greedy += fast.len();
                exact += best.len();
                plain += in_order(&left);
            }
            println!("iznosi do {most}: tačno {exact}, najveći najvećem {greedy}, redom {plain}");
            assert!(exact <= greedy && greedy <= plain);
        }
    }

    #[test]
    fn twelve_people_often_one_payment_more() {
        let mut seed = 5_u32;
        let mut next = |below: u32| {
            seed = seed.wrapping_mul(1_664_525).wrapping_add(1_013_904_223);
            (seed >> 16) % below
        };
        // Od 100 nasumičnih društava, koliko njih plati više nego što mora.
        let mut worse = |most: u32| {
            (0..100)
                .filter(|_| {
                    let entries = (0..36).map(|_| (next(12), next(12), 1 + i64::from(next(most))));
                    let start = balances(entries.collect::<Vec<_>>());
                    settle(&start).unwrap().len() > fewest(&start).unwrap().len()
                })
                .count()
        };
        let (small, large) = (worse(100), worse(10_000));
        println!("više od najmanjeg: do 100 u {small}, do 10.000 u {large} od 100");
        assert!(small >= 40 && large <= 20);
    }

    #[test]
    fn from_entries_to_payments() {
        // Ana je platila 60 za troje, a Bane 30 za Cecu.
        let all = balances([
            ("Ana", "Bane", 20),
            ("Ana", "Ceca", 20),
            ("Bane", "Ceca", 30),
        ]);
        assert_eq!(all, [("Ana", 40), ("Bane", 10), ("Ceca", -50)]);
        assert_eq!(
            settle(&all).unwrap(),
            [("Ceca", "Ana", 40), ("Ceca", "Bane", 10)]
        );
        // Dug u krug se sam poništi.
        assert!(balances([("a", "b", 5), ("b", "c", 5), ("c", "a", 5)]).is_empty());
        // Izgubljena para pri zaokruživanju.
        assert_eq!(settle(&[("a", 10), ("b", -9)]), None);
        assert_eq!(fewest(&[("a", 10), ("b", -9)]), None);
    }

    #[test]
    fn largest_to_largest_is_not_always_fewest() {
        let start: Vec<(usize, i64)> = [-4, -3, 2, 2, 3, 0].into_iter().enumerate().collect();
        // Par (−3, 3) se skine odmah, pa ostaje −4, 2, 2.
        assert_eq!(settle(&start).unwrap().len(), 3);
        // Bez parova: {−10, 4, 6} i {−9, 2, 7}.
        let start: Vec<(usize, i64)> = [-10, 4, 6, -9, 2, 7].into_iter().enumerate().collect();
        assert_eq!(fewest(&start).unwrap().len(), 4);
        assert_eq!(settle(&start).unwrap().len(), 5);
        let many: Vec<(usize, i64)> = (1..=21).chain([-231]).enumerate().collect();
        assert_eq!(fewest(&many), None);
        assert_eq!(settle(&many).unwrap().len(), 21);
    }
}
