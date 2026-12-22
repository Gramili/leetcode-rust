//! Prim sa gomilom: jedno stablo raste iz jednog mesta.
//! Vreme O(E log E), memorija O(V + E).

use std::cmp::Reverse;
use std::collections::BinaryHeap;

/// Ivica: dva čvora i cena. Cena sme da bude i negativna.
pub type Edge = (usize, usize, i64);
/// Ukupna cena i uzete ivice.
pub type Tree = (i64, Vec<Edge>);

pub fn spanning_tree(n: usize, edges: &[Edge]) -> Option<Tree> {
    // Za svaki čvor spisak (sused, cena). Ivica važi u oba smera.
    let mut near = vec![Vec::new(); n];
    for &(a, b, w) in edges {
        near[a].push((b, w));
        near[b].push((a, w));
    }
    // Ko je već u stablu.
    let mut inside = vec![false; n];
    // Ivice koje vode iz stabla napolje; Reverse daje najjeftiniju prvu.
    let mut heap = BinaryHeap::new();
    let (mut total, mut tree) = (0, Vec::new());
    // Kreće se od čvora 0, a moglo bi i od bilo kog drugog.
    let mut u = 0;
    while tree.len() + 1 < n {
        inside[u] = true;
        for &(v, w) in &near[u] {
            if !inside[v] {
                heap.push(Reverse((w, u, v)));
            }
        }
        // Najjeftinija ivica do nekog čvora koji još nije u stablu.
        let (w, from, to) = loop {
            // Prazna gomila: do preostalih mesta ne vodi nijedna ivica.
            let Reverse(edge) = heap.pop()?;
            // Dok je ivica čekala, njen drugi kraj je možda već pripojen.
            if !inside[edge.2] {
                break edge;
            }
        };
        total += w;
        tree.push((from, to, w));
        // U sledećem krugu se dodaju ivice upravo pripojenog čvora.
        u = to;
    }
    Some((total, tree))
}
