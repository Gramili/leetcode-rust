//! Od svakog čvora posebno: prebroj sve do kojih se iz njega stiže.
//! Ko ima više iza sebe, ide ranije. Vreme O(V · (V + E)), memorija O(V).

use std::cmp::Reverse;

/// Za svaki čvor spisak čvorova u koje iz njega vodi strelica.
pub type Graph = [Vec<usize>];
/// Svi čvorovi, tako da svaka strelica ide sleva udesno.
pub type Order = Vec<usize>;
/// Čvorovi kruga: iz svakog strelica u sledeći, iz poslednjeg u prvi.
pub type Cycle = Vec<usize>;

pub fn order(graph: &Graph) -> Result<Order, Cycle> {
    let n = graph.len();
    // Koliko čvorova se nalazi iza svakog.
    let mut behind = Vec::with_capacity(n);
    let mut seen = vec![false; n];
    let mut prev = vec![0usize; n];
    for origin in 0..n {
        // Nova pretraga ne zna ništa o prethodnim: zato je ovo sporo, i
        // zato su ovde dovoljne dve boje, viđen i neviđen.
        seen.fill(false);
        let mut count = 0usize;
        let mut stack = vec![origin];
        while let Some(u) = stack.pop() {
            for &v in &graph[u] {
                if v == origin {
                    // Vratili smo se na polazak. Zapisi nas vode unazad.
                    let (mut cycle, mut x) = (vec![u], u);
                    while x != origin {
                        x = prev[x];
                        cycle.push(x);
                    }
                    cycle.reverse();
                    return Err(cycle);
                }
                // Viđen čvor samo znači da do njega vode dva puta.
                if !seen[v] {
                    seen[v] = true;
                    prev[v] = u;
                    count += 1;
                    stack.push(v);
                }
            }
        }
        behind.push(count);
    }
    // Za strelicu u -> v, iza u je v i sve što je iza v, dakle bar za
    // jedan više. Zato opadajući broj daje ispravan redosled.
    let mut order: Vec<usize> = (0..n).collect();
    order.sort_by_key(|&v| Reverse(behind[v]));
    Ok(order)
}
