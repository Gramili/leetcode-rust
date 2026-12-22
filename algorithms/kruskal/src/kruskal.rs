//! Kruskal sa union-find: krug se vidi iz predstavnika dve grupe.
//! Vreme O(E log E), memorija O(V + E).

/// Ivica: dva čvora i cena. Cena sme da bude i negativna.
pub type Edge = (usize, usize, i64);
/// Ukupna cena i uzete ivice.
pub type Tree = (i64, Vec<Edge>);

pub fn spanning_tree(n: usize, edges: &[Edge]) -> Option<Tree> {
    // Ivice idu na red od najjeftinije ka najskupljoj.
    let mut order = edges.to_vec();
    order.sort_unstable_by_key(|&(_, _, w)| w);
    // Svaki čvor je na početku sam u svojoj grupi i sam svoj roditelj.
    let mut parent: Vec<usize> = (0..n).collect();
    // Broj članova grupe; važi samo u zapisu njenog predstavnika.
    let mut size = vec![1; n];
    let (mut total, mut tree) = (0, Vec::new());
    for (a, b, w) in order {
        // Sa n − 1 ivica je sve povezano, pa ostale ne treba ni gledati.
        if tree.len() + 1 >= n {
            break;
        }
        // Porede se predstavnici grupa, a ne neposredni roditelji.
        let (x, y) = (find(&mut parent, a), find(&mut parent, b));
        // Ista grupa: put već postoji, pa bi ivica zatvorila krug.
        if x == y {
            continue;
        }
        // Manja grupa ide pod veću, da stabla ostanu plitka.
        let (big, small) = if size[x] >= size[y] { (x, y) } else { (y, x) };
        parent[small] = big;
        size[big] += size[small];
        total += w;
        tree.push((a, b, w));
    }
    // Premalo ivica znači da mesta ne mogu sva da se povežu.
    (tree.len() + 1 >= n).then_some((total, tree))
}

/// Predstavnik grupe: penje se po roditeljima dok ne dođe do korena.
fn find(parent: &mut [usize], mut x: usize) -> usize {
    while parent[x] != x {
        // Usput čvor prevežemo na dedu, pa je sledeći put kraći.
        parent[x] = parent[parent[x]];
        x = parent[x];
    }
    x
}
