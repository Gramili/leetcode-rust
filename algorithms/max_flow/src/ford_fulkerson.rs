//! Ford-Fulkerson: uz svaku cev ide i povratna, kojom se poslato vraća.
//! Vreme O(E · F), gde je F najveći protok; memorija O(V + E).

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
        // Povratna je na početku prazna: nema šta da se vrati.
        out[b].push(to.len());
        to.push(a);
        left.push(0);
    }
    let mut total = 0;
    loop {
        // Pretraga u dubinu, kroz obične i povratne cevi podjednako.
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
                    stack.push((to[e], Some(e)));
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
            // Koliko je poslato, toliko sme i da se povuče.
            left[e ^ 1] += room;
        }
        total += room;
    }
}
