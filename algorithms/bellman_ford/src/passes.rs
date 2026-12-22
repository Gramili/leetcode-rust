//! Bellman-Ford: popravlja sve ivice, prolaz za prolazom, u jednom nizu.
//! Vreme O(V · E), memorija O(V). Staje čim prolaz ništa ne promeni.

/// Usmerena ivica: odakle, kuda i cena, koja sme da bude negativna.
pub type Edge = (usize, usize, i64);
/// Za svaki čvor najmanja cena i prethodnik na najjeftinijem putu.
pub type Paths = (Vec<Option<i64>>, Vec<Option<usize>>);
/// Čvorovi negativnog kruga, redom kojim se obilazi.
pub type Cycle = Vec<usize>;
/// Cene i putevi, ili krug do kog se stiže iz starta.
pub type Answer = Result<Paths, Cycle>;

pub fn shortest(n: usize, edges: &[Edge], start: usize) -> Answer {
    // None znači „do ovog čvora još ne znamo nijedan put“.
    let mut dist = vec![None::<i64>; n];
    let mut prev = vec![None; n];
    dist[start] = Some(0);
    let mut changed = None;
    // Za tačne cene je dovoljno n - 1 prolaza; n-ti samo traži krug.
    for _ in 0..n {
        changed = None;
        for &(u, v, w) in edges {
            // Iz nedostignutog čvora se ništa ne popravlja.
            let Some(d) = dist[u] else {
                continue;
            };
            // Da li je do v jeftinije preko u nego kako smo dosad znali?
            if dist[v].is_none_or(|old| d + w < old) {
                dist[v] = Some(d + w);
                prev[v] = Some(u);
                changed = Some(v);
            }
        }
        // Prolaz bez promene: ni sledeći ne bi ništa promenio.
        if changed.is_none() {
            break;
        }
    }
    let Some(mut v) = changed else {
        return Ok((dist, prev));
    };
    // Popravka u n-tom prolazu: krug postoji, ali v može da bude iza njega.
    // Posle n koraka unazad sigurno smo na krugu.
    for _ in 0..n {
        v = prev[v].unwrap_or(v);
    }
    // Još jednom ukrug, do istog čvora.
    let mut cycle = vec![v];
    let mut u = prev[v].unwrap_or(v);
    while u != v {
        cycle.push(u);
        u = prev[u].unwrap_or(v);
    }
    // Skupljali smo unazad, a krug se čita u smeru ivica.
    cycle.reverse();
    Err(cycle)
}
