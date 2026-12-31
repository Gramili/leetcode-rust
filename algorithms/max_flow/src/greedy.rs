//! Pohlepno: nađi put sa slobodnim mestom, napuni ga, ponovi. Napunjeno se
//! nikad ne vraća, pa rezultat ume da bude manji od najvećeg.
//! Vreme O(E²), memorija O(V + E).

/// Cev: odakle, dokle, i koliko najviše propušta.
pub type Edge = (usize, usize, u64);
/// Protok, i za svaki čvor da li se do njega od izvora još može stići.
pub type Flow = (u64, Vec<bool>);

/// `n` je broj čvorova, `s` izvor, a `t` ponor.
pub fn max_flow(n: usize, edges: &[Edge], s: usize, t: usize) -> Flow {
    let mut out = vec![Vec::new(); n];
    // Koliko u kojoj cevi još ima mesta.
    let mut left = Vec::new();
    for (e, &(a, _, room)) in edges.iter().enumerate() {
        out[a].push(e);
        left.push(room);
    }
    let mut total = 0;
    loop {
        // Pretraga u dubinu; uz čvor stoji cev kojom se u njega ušlo.
        let mut came = vec![None; n];
        let mut seen = vec![false; n];
        let mut stack = vec![(s, None)];
        while let Some((u, by)) = stack.pop() {
            if seen[u] {
                continue;
            }
            seen[u] = true;
            came[u] = by;
            if u == t {
                break;
            }
            for &e in out[u].iter().rev() {
                if left[e] > 0 {
                    stack.push((edges[e].1, Some(e)));
                }
            }
        }
        if !seen[t] {
            return (total, seen);
        }
        // Put se čita unazad, od ponora ka izvoru.
        let mut path = Vec::new();
        let mut v = t;
        while let Some(e) = came[v] {
            path.push(e);
            v = edges[e].0;
        }
        // Kroz put staje onoliko koliko kroz najužu cev na njemu.
        let room = path.iter().map(|&e| left[e]).min().unwrap_or(0);
        for e in path {
            left[e] -= room;
        }
        total += room;
    }
}
