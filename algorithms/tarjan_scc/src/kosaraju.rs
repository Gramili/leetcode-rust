//! Kosaraju: prvo redosled završavanja, pa obilazak okrenutog grafa.
//! Vreme O(V + E), memorija O(V + E).

/// `graph[u]` su čvorovi u koje iz `u` vodi strelica.
/// Grupe izlaze tako da svaka strelica vodi u istu ili kasniju grupu.
pub fn groups(graph: &[Vec<usize>]) -> Vec<Vec<usize>> {
    let n = graph.len();
    let mut reversed = vec![Vec::new(); n];
    for (u, list) in graph.iter().enumerate() {
        for &v in list {
            reversed[v].push(u);
        }
    }

    // Prvi prolaz: ko kad izađe iz pretrage u dubinu.
    let mut seen = vec![false; n];
    let mut finished = Vec::with_capacity(n);
    // Uz čvor stoji i koja je njegova strelica sledeća.
    let mut path: Vec<(usize, usize)> = Vec::new();
    for root in 0..n {
        if seen[root] {
            continue;
        }
        seen[root] = true;
        path.push((root, 0));
        while let Some((u, next)) = path.last_mut() {
            if let Some(&v) = graph[*u].get(*next) {
                *next += 1;
                if !seen[v] {
                    seen[v] = true;
                    path.push((v, 0));
                }
            } else {
                // Sve iza čvora je pregledano, i on se zapisuje.
                finished.push(*u);
                path.pop();
            }
        }
    }

    // Drugi prolaz: od poslednjeg završenog, strelicama unazad.
    let mut taken = vec![false; n];
    let mut groups = Vec::new();
    for &root in finished.iter().rev() {
        if taken[root] {
            continue;
        }
        taken[root] = true;
        let mut group = vec![root];
        let mut next = 0;
        while next < group.len() {
            for &v in &reversed[group[next]] {
                // Ko je slobodan i vodi ovamo, pripada ovoj grupi.
                if !taken[v] {
                    taken[v] = true;
                    group.push(v);
                }
            }
            next += 1;
        }
        groups.push(group);
    }
    groups
}
