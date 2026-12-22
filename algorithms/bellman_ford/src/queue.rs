//! Red promenjenih čvorova (SPFA): popravlja samo ivice onih čija se cena
//! promenila. Vreme O(V · E) u najgorem slučaju, memorija O(V + E).

/// Usmerena ivica: odakle, kuda i cena, koja sme da bude negativna.
pub type Edge = (usize, usize, i64);
/// Za svaki čvor najmanja cena i prethodnik na najjeftinijem putu.
pub type Paths = (Vec<Option<i64>>, Vec<Option<usize>>);
/// Čvorovi negativnog kruga, redom kojim se obilazi.
pub type Cycle = Vec<usize>;
/// Cene i putevi, ili krug do kog se stiže iz starta.
pub type Answer = Result<Paths, Cycle>;

pub fn shortest(n: usize, edges: &[Edge], start: usize) -> Answer {
    // Za svaki čvor spisak (kuda, cena), da ne tražimo njegove ivice.
    let mut near = vec![Vec::new(); n];
    for &(u, v, w) in edges {
        near[u].push((v, w));
    }
    let mut dist = vec![None::<i64>; n];
    let mut prev = vec![None; n];
    dist[start] = Some(0);
    // Talas su čvorovi promenjeni u prethodnom talasu.
    let mut wave = vec![start];
    let mut waiting = vec![false; n];
    waiting[start] = true;
    for _ in 0..n {
        let mut next = Vec::new();
        for &u in &wave {
            // Od sada nova promena čvora u traži da se on ponovo čeka.
            waiting[u] = false;
            let Some(d) = dist[u] else {
                continue;
            };
            for &(v, w) in &near[u] {
                if dist[v].is_none_or(|old| d + w < old) {
                    dist[v] = Some(d + w);
                    prev[v] = Some(u);
                    // Ako v već čeka, uzeće novu cenu kad dođe na red.
                    if !waiting[v] {
                        waiting[v] = true;
                        next.push(v);
                    }
                }
            }
        }
        // Niko se nije promenio, pa su sve cene konačne.
        if next.is_empty() {
            return Ok((dist, prev));
        }
        wave = next;
    }
    // Posle n talasa neko još čeka: krug postoji. Od bilo kog čvora iz
    // talasa, n koraka unazad sigurno dovodi na krug.
    let mut v = wave[0];
    for _ in 0..n {
        v = prev[v].unwrap_or(v);
    }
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
