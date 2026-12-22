//! Dijkstra sa matricom: sledeći čvor se nađe pregledom svih čvorova.
//! Vreme O(V²), memorija O(V²), bez obzira na to koliko ivica ima.

/// Ivica: dva čvora i cena.
pub type Edge = (usize, usize, u64);
/// Najmanja cena od starta, ili None ako puta nema.
pub type Dist = Option<u64>;

pub fn shortest(n: usize, edges: &[Edge], start: usize) -> Vec<Dist> {
    // w[a][b] je cena ivice između a i b, ili None ako ivice nema.
    let mut w = vec![vec![None::<u64>; n]; n];
    for &(a, b, c) in edges {
        // Ako između ista dva čvora ima više ivica, važi najjeftinija.
        let best = w[a][b].map_or(c, |old| old.min(c));
        w[a][b] = Some(best);
        w[b][a] = Some(best);
    }
    let mut dist: Vec<Dist> = vec![None; n];
    let mut done = vec![false; n];
    dist[start] = Some(0);
    loop {
        // Pregledamo sve čvorove i uzimamo najbliži koji nije završen.
        let next = (0..n)
            .filter(|&v| !done[v])
            .filter_map(|v| dist[v].map(|d| (d, v)))
            .min();
        // Niko više nije dostupan: ostali čvorovi nemaju put od starta.
        let Some((d, u)) = next else {
            break;
        };
        done[u] = true;
        for v in 0..n {
            let Some(c) = w[u][v] else {
                continue;
            };
            // Da li je do v jeftinije preko u nego kako smo dosad znali?
            if dist[v].is_none_or(|old| d + c < old) {
                dist[v] = Some(d + c);
            }
        }
    }
    dist
}
