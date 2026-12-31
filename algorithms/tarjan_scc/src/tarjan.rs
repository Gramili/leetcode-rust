//! Tarjan bez rekurzije: put kroz graf je običan niz, pa dubina ne može da
//! prepuni stack programa.
//! Vreme O(V + E), memorija O(V).

/// `graph[u]` su čvorovi u koje iz `u` vodi strelica.
/// Grupe izlaze tako da svaka strelica vodi u istu ili raniju grupu.
pub fn groups(graph: &[Vec<usize>]) -> Vec<Vec<usize>> {
    let n = graph.len();
    // Redni broj ulaska; 0 znači da čvor još nije viđen.
    let mut entered = vec![0; n];
    // Najraniji čvor sa steka za koji se zna da se do njega stiže.
    let mut low = vec![0; n];
    // Ušli su, a grupa im još nije zatvorena.
    let mut waiting = Vec::new();
    let mut is_waiting = vec![false; n];
    // Put od korena do trenutnog čvora, i koja je čija sledeća strelica.
    let mut path: Vec<(usize, usize)> = Vec::new();
    let mut clock = 0;
    let mut groups = Vec::new();
    for root in 0..n {
        if entered[root] == 0 {
            path.push((root, 0));
        }
        while let Some((u, next)) = path.last_mut() {
            let u = *u;
            // Prvi dolazak u čvor; kasniji povraci ovo preskaču.
            if entered[u] == 0 {
                clock += 1;
                entered[u] = clock;
                low[u] = clock;
                waiting.push(u);
                is_waiting[u] = true;
            }
            if let Some(&v) = graph[u].get(*next) {
                *next += 1;
                if entered[v] == 0 {
                    // Umesto poziva funkcije: novi red na kraju puta.
                    path.push((v, 0));
                } else if is_waiting[v] {
                    low[u] = low[u].min(entered[v]);
                }
                continue;
            }
            // Strelica više nema: izlazak iz čvora.
            path.pop();
            // Ono što bi rekurzija uradila odmah posle povratka.
            if let Some(&(parent, _)) = path.last() {
                low[parent] = low[parent].min(low[u]);
            }
            // Niko odavde ne stiže ispred `u`: grupa počinje baš ovde.
            if low[u] == entered[u] {
                let mut group = Vec::new();
                while let Some(v) = waiting.pop() {
                    is_waiting[v] = false;
                    group.push(v);
                    if v == u {
                        break;
                    }
                }
                groups.push(group);
            }
        }
    }
    groups
}
