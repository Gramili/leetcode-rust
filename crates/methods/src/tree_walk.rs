//! Stablo: obilazak, nivoi, poređenje, i stablo iz redova (id, id roditelja).
//!
//! Ništa ovde nije rekurzivno, pa duboko stablo ne može da prepuni stack.

use std::collections::HashMap;
use std::hash::Hash;
use std::ops::AddAssign;

/// Svi čvorovi sa dubinom: roditelj pre dece, deca redom. Koren je na 0. O(n).
///
/// `children` vraća bilo šta kroz šta može da se prođe: `&node.parts`,
/// `node.by_name.values()`, ili levo i desno dete kao u testu ispod.
pub fn walk<'a, T, I: IntoIterator<Item = &'a T>>(
    root: &'a T,
    children: impl Fn(&'a T) -> I,
) -> impl Iterator<Item = (usize, &'a T)> {
    let mut waiting = vec![(0, root)];
    std::iter::from_fn(move || {
        let (depth, node) = waiting.pop()?;
        let from = waiting.len();
        waiting.extend(children(node).into_iter().map(|child| (depth + 1, child)));
        // Obrnuto, da prvo dete ostane na vrhu steka.
        waiting[from..].reverse();
        Some((depth, node))
    })
}

/// Nivo po nivo, od korena. Za najbliži čvor sa nekom osobinom stani na
/// prvom nivou gde postoji. O(n).
pub fn levels<'a, T, I: IntoIterator<Item = &'a T>>(
    root: &'a T,
    children: impl Fn(&'a T) -> I,
) -> impl Iterator<Item = Vec<&'a T>> {
    let mut level = vec![root];
    std::iter::from_fn(move || {
        let next = level.iter().flat_map(|&node| children(node)).collect();
        Some(std::mem::replace(&mut level, next)).filter(|done| !done.is_empty())
    })
}

/// Put do prvog mesta gde se stabla razlikuju, kao redni brojevi dece od
/// korena. `None` znači da su ista. Ako jednom čvoru nedostaje dete, put se
/// završava rednim brojem tog deteta. `same` poredi samo sadržaj čvora.
///
/// Deca se porede po rednom broju. Kad njihov redosled ništa ne znači,
/// `children` treba da ih vrati uređene po nazivu ili id-u.
pub fn first_difference<'a, T, I: IntoIterator<Item = &'a T>>(
    a: &'a T,
    b: &'a T,
    children: impl Fn(&'a T) -> I,
    same: impl Fn(&T, &T) -> bool,
) -> Option<Vec<usize>> {
    // Put nije uz svaki par, nego se pamti samo (dubina, redni broj).
    let mut path: Vec<usize> = Vec::new();
    let mut waiting = vec![(0, 0, Some(a), Some(b))];
    while let Some((depth, index, a, b)) = waiting.pop() {
        path.truncate(depth);
        path.push(index);
        let (Some(a), Some(b)) = (a, b) else {
            return Some(path.split_off(1));
        };
        if !same(a, b) {
            return Some(path.split_off(1));
        }
        let (mut a, mut b) = (children(a).into_iter(), children(b).into_iter());
        let from = waiting.len();
        for index in 0.. {
            match (a.next(), b.next()) {
                (None, None) => break,
                (a, b) => waiting.push((depth + 1, index, a, b)),
            }
        }
        waiting[from..].reverse();
    }
    None
}

/// Mesto jednog reda u stablu. `row` i `parent` su indeksi u ulazu.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub struct Place {
    pub row: usize,
    pub depth: usize,
    pub parent: Option<usize>,
}

/// Redovi iz tabele (id, id roditelja) poređani kao stablo: roditelj pre
/// dece, a deca istog roditelja redom iz ulaza. Koren je red kome `parent`
/// vrati `None`. Podstablo je neprekidan deo rezultata: red i svi posle
/// njega dok im je dubina veća. O(n).
///
/// `Err` nosi sporne redove. Ako se neki `id` ponavlja, to su ranije pojave
/// istog. Inače su to redovi do kojih se od korena ne stiže: roditelj im ne
/// postoji, ili su u krugu, ili vise ispod takvog reda.
pub fn arrange<T, K: Hash + Eq>(
    rows: &[T],
    id: impl Fn(&T) -> K,
    parent: impl Fn(&T) -> Option<K>,
) -> Result<Vec<Place>, Vec<usize>> {
    let row_of: HashMap<K, usize> = rows.iter().enumerate().map(|(i, r)| (id(r), i)).collect();
    if row_of.len() < rows.len() {
        let hidden = |&row: &usize| row_of[&id(&rows[row])] != row;
        return Err((0..rows.len()).filter(hidden).collect());
    }
    // Deca kao ulančan spisak u dva niza: prvo dete i sledeće istog roditelja.
    // Ide se otpozadi, pa spisak ispadne redom iz ulaza.
    let (mut first, mut next) = (vec![None; rows.len()], vec![None; rows.len()]);
    let mut roots = Vec::new();
    for (row, item) in rows.iter().enumerate().rev() {
        match parent(item) {
            None => roots.push(Place {
                row,
                depth: 0,
                parent: None,
            }),
            Some(key) => {
                if let Some(&above) = row_of.get(&key) {
                    next[row] = first[above].replace(row);
                }
            }
        }
    }

    let (mut out, mut waiting) = (Vec::with_capacity(rows.len()), roots);
    while let Some(place) = waiting.pop() {
        out.push(place);
        let from = waiting.len();
        let mut child = first[place.row];
        while let Some(row) = child {
            waiting.push(Place {
                row,
                depth: place.depth + 1,
                parent: Some(place.row),
            });
            child = next[row];
        }
        waiting[from..].reverse();
    }
    if out.len() == rows.len() {
        return Ok(out);
    }
    let mut reached = vec![false; rows.len()];
    out.iter().for_each(|place| reached[place.row] = true);
    Err((0..rows.len()).filter(|&row| !reached[row]).collect())
}

/// U `values` svaki red dobije svoju vrednost i zbir svega ispod sebe, npr.
/// veličinu foldera. Sopstvene vrednosti se time prepišu. O(n).
/// `values[i]` pripada redu `i`, a `places` je rezultat `arrange`.
pub fn sum_up<V: Copy + AddAssign>(places: &[Place], values: &mut [V]) {
    // Otpozadi je svako dete gotovo pre roditelja.
    for place in places.iter().rev() {
        if let Some(parent) = place.parent {
            let below = values[place.row];
            values[parent] += below;
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[derive(Debug, Clone, PartialEq)]
    struct Node(u32, Vec<Node>);

    fn children(node: &Node) -> &Vec<Node> {
        &node.1
    }

    fn sample() -> Node {
        let leaf = |v| Node(v, vec![]);
        Node(
            1,
            vec![
                Node(2, vec![leaf(3), leaf(4)]),
                leaf(5),
                Node(6, vec![leaf(7)]),
            ],
        )
    }

    /// Stablo od pseudoslučajnih roditelja, sa vrednošću po čvoru.
    fn random_parents(n: usize, seed: u64) -> Vec<Option<usize>> {
        let mut state = seed;
        (0..n)
            .map(|i| {
                state = state
                    .wrapping_mul(6_364_136_223_846_793_005)
                    .wrapping_add(1);
                (i > 0).then(|| (state >> 33) as usize % i.max(1))
            })
            .collect()
    }

    fn build(row: usize, parents: &[Option<usize>]) -> Node {
        let below = (0..parents.len()).filter(|&i| parents[i] == Some(row));
        Node(row as u32, below.map(|i| build(i, parents)).collect())
    }

    #[test]
    fn walks_in_order() {
        let tree = sample();
        let seen: Vec<_> = walk(&tree, children).map(|(d, n)| (d, n.0)).collect();
        assert_eq!(
            seen,
            [(0, 1), (1, 2), (2, 3), (2, 4), (1, 5), (1, 6), (2, 7)]
        );
        let by_level: Vec<Vec<u32>> = levels(&tree, children)
            .map(|level| level.iter().map(|n| n.0).collect())
            .collect();
        assert_eq!(by_level, [vec![1], vec![2, 5, 6], vec![3, 4, 7]]);
    }

    #[test]
    fn children_can_be_options() {
        struct Binary(u32, Option<Box<Binary>>, Option<Box<Binary>>);
        let leaf = |v| Some(Box::new(Binary(v, None, None)));
        let root = Binary(1, None, Some(Box::new(Binary(2, leaf(3), leaf(4)))));
        let sides = |n| {
            let Binary(_, left, right): &Binary = n;
            [left.as_deref(), right.as_deref()].into_iter().flatten()
        };
        let seen: Vec<_> = walk(&root, sides).map(|(d, n)| (d, n.0)).collect();
        assert_eq!(seen, [(0, 1), (1, 2), (2, 3), (2, 4)]);
    }

    #[test]
    fn finds_the_first_difference() {
        let same = |a: &Node, b: &Node| a.0 == b.0;
        let tree = sample();
        assert_eq!(first_difference(&tree, &tree.clone(), children, same), None);

        let mut other = sample();
        other.1[0].1[1].0 = 9;
        other.1[2].0 = 9;
        assert_eq!(
            first_difference(&tree, &other, children, same),
            Some(vec![0, 1])
        );

        let mut missing = sample();
        missing.1[2].1.clear();
        assert_eq!(
            first_difference(&tree, &missing, children, same),
            Some(vec![2, 0])
        );
        assert_eq!(
            first_difference(&missing, &tree, children, same),
            Some(vec![2, 0])
        );

        let mut root = sample();
        root.0 = 0;
        assert_eq!(first_difference(&tree, &root, children, same), Some(vec![]));
    }

    #[test]
    fn arranges_rows_like_a_nested_tree() {
        for seed in 1..40 {
            let parents = random_parents(60, seed);
            let tree = build(0, &parents);
            // Id nije isto što i indeks, a redovi stižu izmešani.
            let mut rows: Vec<(usize, Option<usize>)> = (0..60).map(|i| (i, parents[i])).collect();
            rows.rotate_left(seed as usize);
            let key = |i: usize| i * 31 + 7;
            let places = arrange(&rows, |r| key(r.0), |r| r.1.map(key)).unwrap();
            // Deca idu redom iz ulaza, pa se porede skupovi po dubini.
            let mut got: Vec<_> = places.iter().map(|p| (p.depth, rows[p.row].0)).collect();
            let mut want: Vec<_> = walk(&tree, children)
                .map(|(d, n)| (d, n.0 as usize))
                .collect();
            got.sort_unstable();
            want.sort_unstable();
            assert_eq!(got, want);

            let mut sums: Vec<usize> = rows.iter().map(|r| r.0).collect();
            sum_up(&places, &mut sums);
            for (row, &(id, _)) in rows.iter().enumerate() {
                let direct: u32 = walk(&build(id, &parents), children).map(|(_, n)| n.0).sum();
                assert_eq!(sums[row], direct as usize);
            }
        }
    }

    #[test]
    fn keeps_input_order_and_reports_bad_rows() {
        let rows = [
            (10, None),
            (11, Some(10)),
            (12, Some(11)),
            (13, Some(10)),
            (14, None),
        ];
        let order = arrange(&rows, |r| r.0, |r| r.1).unwrap();
        assert_eq!(
            order.iter().map(|p| (p.depth, p.row)).collect::<Vec<_>>(),
            [(0, 0), (1, 1), (2, 2), (1, 3), (0, 4)]
        );

        // 2 i 3 su u krugu, 4 visi ispod kruga, 5 nema roditelja u spisku.
        let bad = [
            (1, None),
            (2, Some(3)),
            (3, Some(2)),
            (4, Some(3)),
            (5, Some(99)),
        ];
        assert_eq!(arrange(&bad, |r| r.0, |r| r.1), Err(vec![1, 2, 3, 4]));
        assert_eq!(
            arrange(&[] as &[(u8, Option<u8>)], |r| r.0, |r| r.1),
            Ok(vec![])
        );
    }

    #[test]
    fn deep_rows_do_not_overflow() {
        let rows: Vec<usize> = (0..1_000_000).collect();
        let places = arrange(&rows, |&r| r, |&r| r.checked_sub(1)).unwrap();
        assert_eq!(places.last().unwrap().depth, 999_999);
        let mut sizes = vec![1; rows.len()];
        sum_up(&places, &mut sizes);
        assert_eq!(sizes[0], 1_000_000);
    }
}
