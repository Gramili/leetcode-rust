//! Johnson: cene se pomere da ne budu negativne, pa Dijkstra za svaki cilj.
//! Vreme O(V · (V + E) log V), memorija O(V² + E).

use std::cmp::Reverse;
use std::collections::BinaryHeap;

/// Usmerena ivica: odakle, kuda i cena, koja sme da bude negativna.
pub type Edge = (usize, usize, i32);
/// Dve matrice V × V u ravnom nizu, polje i→j je na mestu i * n + j:
/// najmanja cena, i čvor u koji se iz i prvo ide.
pub type Paths = (Vec<i32>, Vec<u32>);

/// Nema puta. Pola opsega, kao i u ostalim rešenjima.
pub const NO_PATH: i32 = i32::MAX / 2;

/// Err je čvor na negativnom krugu.
/// Cena svakog puta mora da bude manja od 2^29 po veličini.
pub fn all_pairs(n: usize, edges: &[Edge]) -> Result<Paths, usize> {
    let height = heights(n, edges)?;
    // Ivice se pamte po čvoru u koji ulaze, jer se od cilja ide unazad.
    let mut into = vec![Vec::new(); n];
    for &(u, v, w) in edges {
        // Za prave visine ovo nikad nije manje od nule.
        into[v].push((u, w + height[u] - height[v]));
    }
    let mut dist = vec![NO_PATH; n * n];
    let mut next = vec![u32::MAX; n * n];
    let mut heap = BinaryHeap::new();
    for goal in 0..n {
        // Cene do cilja, po pomerenim ivicama.
        let mut best = vec![NO_PATH; n];
        best[goal] = 0;
        heap.push(Reverse((0, goal)));
        while let Some(Reverse((d, v))) = heap.pop() {
            // Zastareo unos: čvor je već izašao sa manjom cenom.
            if d > best[v] {
                continue;
            }
            for &(u, c) in &into[v] {
                if d + c < best[u] {
                    best[u] = d + c;
                    // Put iz u počinje baš ovom ivicom.
                    next[u * n + goal] = v as u32;
                    heap.push(Reverse((d + c, u)));
                }
            }
        }
        for (v, &d) in best.iter().enumerate() {
            if d != NO_PATH {
                // Visine se na putu ponište, ostaju samo krajevi.
                dist[v * n + goal] = d - height[v] + height[goal];
            }
        }
    }
    return Ok((dist, next));

    /// Bellman-Ford kao da iz pomoćnog čvora ivica cene nula vodi u svaki:
    /// zato svi počinju od nule. Cene koje ostanu su visine.
    fn heights(n: usize, edges: &[Edge]) -> Result<Vec<i32>, usize> {
        let mut height = vec![0; n];
        let mut prev: Vec<usize> = (0..n).collect();
        let mut changed = None;
        for _ in 0..n {
            changed = None;
            for &(u, v, w) in edges {
                if height[u] + w < height[v] {
                    height[v] = height[u] + w;
                    prev[v] = u;
                    changed = Some(v);
                }
            }
            if changed.is_none() {
                break;
            }
        }
        let Some(mut v) = changed else {
            return Ok(height);
        };
        // Promena i u n-tom prolazu: n koraka unazad dovodi na krug.
        for _ in 0..n {
            v = prev[v];
        }
        Err(v)
    }
}
