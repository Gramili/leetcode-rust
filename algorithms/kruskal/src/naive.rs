//! Kruskal bez union-find: krug se traži pretragom po već uzetim ivicama.
//! Vreme O(E log E + E · V), memorija O(V + E).

/// Ivica: dva čvora i cena. Cena sme da bude i negativna.
pub type Edge = (usize, usize, i64);
/// Ukupna cena i uzete ivice.
pub type Tree = (i64, Vec<Edge>);

pub fn spanning_tree(n: usize, edges: &[Edge]) -> Option<Tree> {
    // Ivice idu na red od najjeftinije ka najskupljoj.
    let mut order = edges.to_vec();
    order.sort_unstable_by_key(|&(_, _, w)| w);
    // Susedi samo preko uzetih ivica. Na početku nije uzeta nijedna.
    let mut near = vec![Vec::new(); n];
    let (mut total, mut tree) = (0, Vec::new());
    for (a, b, w) in order {
        // Sa n − 1 ivica je sve povezano, pa ostale ne treba ni gledati.
        if tree.len() + 1 >= n {
            break;
        }
        // Između a i b već postoji put: nova ivica bi zatvorila krug.
        if connected(&near, a, b) {
            continue;
        }
        near[a].push(b);
        near[b].push(a);
        total += w;
        tree.push((a, b, w));
    }
    // Premalo ivica znači da mesta ne mogu sva da se povežu.
    (tree.len() + 1 >= n).then_some((total, tree))
}

/// Da li se od a do b stiže već uzetim ivicama?
fn connected(near: &[Vec<usize>], a: usize, b: usize) -> bool {
    // Uzete ivice nemaju krug, pa je dovoljno da se ne vraćamo čvoru iz
    // kog smo došli; spisak posećenih nije potreban.
    let mut stack = vec![(a, a)];
    while let Some((u, from)) = stack.pop() {
        if u == b {
            return true;
        }
        for &v in &near[u] {
            if v != from {
                stack.push((v, u));
            }
        }
    }
    false
}
