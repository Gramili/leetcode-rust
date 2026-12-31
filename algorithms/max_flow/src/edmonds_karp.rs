//! Edmonds-Karp: isto, ali uvek putem sa najmanje cevi.
//! Vreme O(V · E²), memorija O(V + E).

use std::collections::VecDeque;

/// Cev: odakle, dokle, i koliko najviše propušta.
pub type Edge = (usize, usize, u64);
/// Najveći protok, i za svaki čvor da li je sa izvorove strane reza.
pub type Flow = (u64, Vec<bool>);

/// `n` je broj čvorova, `s` izvor, a `t` ponor.
pub fn max_flow(n: usize, edges: &[Edge], s: usize, t: usize) -> Flow {
    // Cev i njena povratna su susedi u nizu: broj druge je `e ^ 1`.
    let (mut to, mut left) = (Vec::new(), Vec::new());
    let mut out = vec![Vec::new(); n];
    for &(a, b, room) in edges {
        out[a].push(to.len());
        to.push(b);
        left.push(room);
        out[b].push(to.len());
        to.push(a);
        left.push(0);
    }
    let mut total = 0;
    loop {
        // Pretraga u širinu: prvi dolazak je najkraćim putem.
        let mut came = vec![None; n];
        let mut seen = vec![false; n];
        let mut queue = VecDeque::from([s]);
        seen[s] = true;
        while let Some(u) = queue.pop_front() {
            // Ponor je dostignut, dalje ne mora.
            if seen[t] {
                break;
            }
            for &e in &out[u] {
                if left[e] > 0 && !seen[to[e]] {
                    seen[to[e]] = true;
                    came[to[e]] = Some(e);
                    queue.push_back(to[e]);
                }
            }
        }
        if !seen[t] {
            return (total, seen);
        }
        let mut path = Vec::new();
        let mut v = t;
        while let Some(e) = came[v] {
            path.push(e);
            v = to[e ^ 1];
        }
        let room = path.iter().map(|&e| left[e]).min().unwrap_or(0);
        for e in path {
            left[e] -= room;
            left[e ^ 1] += room;
        }
        total += room;
    }
}
