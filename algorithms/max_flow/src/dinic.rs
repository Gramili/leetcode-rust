//! Dinic: jedna pretraga u širinu odredi nivoe, pa se kroz njih pošalje sve
//! što može, pre sledeće pretrage.
//! Vreme O(V² · E), memorija O(V + E).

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
        // Nivo je broj cevi od izvora; None znači nedostupno.
        let mut level = vec![None; n];
        level[s] = Some(0);
        let mut queue = vec![s];
        let mut head = 0;
        while head < queue.len() {
            let u = queue[head];
            head += 1;
            for &e in &out[u] {
                if left[e] > 0 && level[to[e]].is_none() {
                    level[to[e]] = level[u].map(|l| l + 1);
                    queue.push(to[e]);
                }
            }
        }
        if level[t].is_none() {
            let side = level.iter().map(Option::is_some).collect();
            return (total, side);
        }
        // Prva cev svakog čvora za koju se ne zna da je beskorisna. Važi
        // do kraja faze, i zato se nijedna ne gleda iznova.
        let mut next = vec![0; n];
        let mut path: Vec<usize> = Vec::new();
        loop {
            let u = path.last().map_or(s, |&e| to[e]);
            if u == t {
                let room = path.iter().map(|&e| left[e]).min().unwrap_or(0);
                for &e in &path {
                    left[e] -= room;
                    left[e ^ 1] += room;
                }
                total += room;
                // Nastavlja se od prve cevi koja se napunila, a ne od
                // izvora: deo puta ispred nje i dalje vredi.
                let full = path.iter().position(|&e| left[e] == 0);
                path.truncate(full.unwrap_or(0));
            } else if let Some(&e) = out[u].get(next[u]) {
                // Ide se samo nivo po nivo, nikad u stranu ni nazad.
                if left[e] > 0 && level[to[e]] == level[u].map(|l| l + 1) {
                    path.push(e);
                } else {
                    next[u] += 1;
                }
            } else if let Some(e) = path.pop() {
                // Ćorsokak: cev do ovog čvora se više ne isprobava.
                next[to[e ^ 1]] += 1;
            } else {
                break;
            }
        }
    }
}
