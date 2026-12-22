//! Svakom zapisu iz jednog spiska nađi par iz drugog, po ključu.

use std::collections::HashMap;
use std::hash::Hash;

/// Mapa nad desnim spiskom, pa jedan prolaz kroz levi. O(n + m).
/// Ključevi desno treba da su jedinstveni; ako nisu, važi poslednji.
pub fn join_by_map<'a, L, R, K: Hash + Eq>(
    left: &'a [L],
    right: &'a [R],
    left_key: impl Fn(&L) -> K,
    right_key: impl Fn(&R) -> K,
) -> Vec<(&'a L, Option<&'a R>)> {
    let by_key: HashMap<K, &R> = right.iter().map(|r| (right_key(r), r)).collect();
    left.iter()
        .map(|l| (l, by_key.get(&left_key(l)).copied()))
        .collect()
}

/// Rezultat usklađivanja dva spiska.
pub struct Reconciled<'a, L, R> {
    pub pairs: Vec<(&'a L, &'a R)>,
    pub only_left: Vec<&'a L>,
    pub only_right: Vec<&'a R>,
}

/// Parovi i ono što je ostalo bez para na obe strane. O(n + m). Isti ključ
/// sme u levom spisku da se ponovi: svaki put dobija par. Desno treba da je
/// jedinstven; ponovljeni tamo završe u `only_right`.
pub fn reconcile<'a, L, R, K: Hash + Eq>(
    left: &'a [L],
    right: &'a [R],
    left_key: impl Fn(&L) -> K,
    right_key: impl Fn(&R) -> K,
) -> Reconciled<'a, L, R> {
    let place: HashMap<K, usize> = right
        .iter()
        .enumerate()
        .map(|(i, r)| (right_key(r), i))
        .collect();
    // Iskorišćeni se beleže posebno, a ne brišu iz mape: posle brisanja
    // drugo pojavljivanje istog ključa levo više ne bi našlo par.
    let mut used = vec![false; right.len()];
    let (mut pairs, mut only_left) = (Vec::new(), Vec::new());
    for l in left {
        match place.get(&left_key(l)) {
            Some(&i) => {
                used[i] = true;
                pairs.push((l, &right[i]));
            }
            None => only_left.push(l),
        }
    }
    let only_right = right
        .iter()
        .zip(used)
        .filter(|(_, u)| !u)
        .map(|(r, _)| r)
        .collect();
    Reconciled {
        pairs,
        only_left,
        only_right,
    }
}

/// Uredi desni spisak po ključu, pa traži polovljenjem. O((n + m) log m).
/// Ne pravi mapu, pa troši manje memorije. Menja redosled desnog spiska.
pub fn join_by_search<'a, L, R, K: Ord>(
    left: &'a [L],
    right: &'a mut [R],
    left_key: impl Fn(&L) -> K,
    right_key: impl Fn(&R) -> K,
) -> Vec<(&'a L, Option<&'a R>)> {
    right.sort_unstable_by_key(&right_key);
    let right = &*right;
    left.iter()
        .map(|l| {
            let found = right.binary_search_by_key(&left_key(l), &right_key);
            (l, found.ok().map(|i| &right[i]))
        })
        .collect()
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn reconciles_both_sides() {
        let result = reconcile(
            &[5, 7, 5, 9],
            &[(7, 'a'), (5, 'b'), (8, 'c')],
            |&l| l,
            |r| r.0,
        );
        assert_eq!(
            result.pairs,
            [(&5, &(5, 'b')), (&7, &(7, 'a')), (&5, &(5, 'b'))]
        );
        assert_eq!(
            (result.only_left, result.only_right),
            (vec![&9], vec![&(8, 'c')])
        );
    }

    #[test]
    fn both_find_the_same_pairs() {
        let orders = [(1, "c"), (2, "a"), (3, "x"), (4, "a")];
        let mut users = [("b", 20), ("a", 10), ("c", 30)];
        let expected = [Some(30), Some(10), None, Some(10)];
        let by_map: Vec<_> = join_by_map(&orders, &users, |o| o.1, |u| u.0)
            .iter()
            .map(|p| p.1.map(|u| u.1))
            .collect();
        assert_eq!(by_map, expected);
        let by_search: Vec<_> = join_by_search(&orders, &mut users, |o| o.1, |u| u.0)
            .iter()
            .map(|p| p.1.map(|u| u.1))
            .collect();
        assert_eq!(by_search, expected);
    }
}
