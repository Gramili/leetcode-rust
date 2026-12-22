//! Dijkstra sa gomilom: sledeći čvor daje gomila, bez pregleda svih ostalih.
//! Vreme O((V + E) log V), memorija O(V + E).

use std::cmp::Reverse;
use std::collections::BinaryHeap;

/// Ivica: dva čvora i cena.
pub type Edge = (usize, usize, u64);
/// Najmanja cena od starta, ili None ako puta nema.
pub type Dist = Option<u64>;

pub fn shortest(n: usize, edges: &[Edge], start: usize) -> Vec<Dist> {
    // Za svaki čvor spisak (sused, cena). Ivica važi u oba smera.
    let mut near = vec![Vec::new(); n];
    for &(a, b, c) in edges {
        near[a].push((b, c));
        near[b].push((a, c));
    }
    let mut dist: Vec<Dist> = vec![None; n];
    let mut done = vec![false; n];
    // BinaryHeap daje najveći element; Reverse ga okreće na najmanji.
    let mut heap = BinaryHeap::new();
    dist[start] = Some(0);
    heap.push(Reverse((0, start)));
    while let Some(Reverse((d, u))) = heap.pop() {
        // Zastareo unos: čvor je već završen jeftinijim putem.
        if done[u] {
            continue;
        }
        // Svi preostali su bar toliko skupi, a negativnih cena nema, pa
        // bolji put do ovog čvora više ne može da se pojavi.
        done[u] = true;
        for &(v, c) in &near[u] {
            // Da li je do v jeftinije preko u nego kako smo dosad znali?
            if dist[v].is_none_or(|old| d + c < old) {
                dist[v] = Some(d + c);
                // Stari unos za v ostaje unutra; preskočićemo ga gore.
                heap.push(Reverse((d + c, v)));
            }
        }
    }
    dist
}
