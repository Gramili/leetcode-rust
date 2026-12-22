//! Kopija skupa povezanih zapisa (projekat sa zadacima i zavisnostima,
//! dokument sa unakrsnim vezama, redovi sa stranim ključevima): veze u
//! kopiji moraju da vode na kopije, a ne na original.
//!
//! Uvek dva prolaza: prvo svaki zapis dobije novi ključ (mapa stari → novi),
//! pa se tek onda prevode veze. Tako redosled i krugovi nisu važni.

use std::collections::HashMap;
use std::hash::Hash;

/// Opšti oblik, sa mapom. `fresh` daje novi ključ za zapis. `relink` dobija
/// kopiju i prevodilac ključeva, i treba njime da prevede **sve** ključeve u
/// zapisu, i sopstveni i veze. Ključ van skupa koji se kopira prevodilac
/// ostavlja kakav jeste (veza ka zajedničkom zapisu, npr. vlasniku).
pub fn duplicate<T: Clone, K: Hash + Eq + Copy>(
    items: &[T],
    key_of: impl Fn(&T) -> K,
    mut fresh: impl FnMut(&T) -> K,
    mut relink: impl FnMut(&mut T, &dyn Fn(K) -> K),
) -> Vec<T> {
    let new_key: HashMap<K, K> = items
        .iter()
        .map(|item| (key_of(item), fresh(item)))
        .collect();
    let translate = |k: K| new_key.get(&k).copied().unwrap_or(k);
    items
        .iter()
        .map(|item| {
            let mut copy = item.clone();
            relink(&mut copy, &translate);
            copy
        })
        .collect()
}

/// Zapisi su u nizu, a veze su indeksi u isti niz: kopija se dodaje na kraj
/// istog niza, pa je novi indeks samo `stari + pomak`. Bez mape. Veze
/// prevodi `relink`, dobijajući pomak.
pub fn duplicate_indexed<T: Clone>(items: &mut Vec<T>, mut relink: impl FnMut(&mut T, usize)) {
    let shift = items.len();
    items.extend_from_within(..);
    for copy in &mut items[shift..] {
        relink(copy, shift);
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[derive(Clone, Debug, PartialEq)]
    struct Task {
        id: u64,
        owner: u64,
        after: Vec<u64>,
    }

    #[test]
    fn links_point_to_copies() {
        // Zadatak 3 čeka 1, a 1 čeka 3: krug ne smeta.
        let tasks = vec![
            Task {
                id: 1,
                owner: 900,
                after: vec![3],
            },
            Task {
                id: 2,
                owner: 900,
                after: vec![1, 77],
            },
            Task {
                id: 3,
                owner: 901,
                after: vec![1],
            },
        ];
        let mut next = 100;
        let copies = duplicate(
            &tasks,
            |t| t.id,
            |_| {
                next += 1;
                next
            },
            |t, new| {
                t.id = new(t.id);
                t.after.iter_mut().for_each(|a| *a = new(*a));
            },
        );
        let after: Vec<_> = copies.iter().map(|t| (t.id, t.after.clone())).collect();
        // 77 nije u skupu, pa ostaje; vlasnik se ne prevodi.
        assert_eq!(
            after,
            [(101, vec![103]), (102, vec![101, 77]), (103, vec![101])]
        );
        assert_eq!(copies[2].owner, 901);

        let mut indexed = vec![(10, Some(1)), (20, None)];
        duplicate_indexed(&mut indexed, |t, shift| t.1 = t.1.map(|i| i + shift));
        assert_eq!(
            indexed,
            [(10, Some(1)), (20, None), (10, Some(3)), (20, None)]
        );
    }
}
