//! Iz svakog čvora dve pretrage: dokle se stiže, i odakle se stiže.
//! Vreme O(V · (V + E)), memorija O(V + E).

/// `graph[u]` su čvorovi u koje iz `u` vodi strelica.
pub fn groups(graph: &[Vec<usize>]) -> Vec<Vec<usize>> {
    type Graph = [Vec<usize>];

    /// Sve do čega se iz `start` stiže; oznaka tih čvorova je `start + 1`.
    fn reach(g: &Graph, start: usize, mark: &mut [usize]) -> Vec<usize> {
        mark[start] = start + 1;
        let mut found = vec![start];
        let mut next = 0;
        while next < found.len() {
            for &v in &g[found[next]] {
                if mark[v] != start + 1 {
                    mark[v] = start + 1;
                    found.push(v);
                }
            }
            next += 1;
        }
        found
    }

    let n = graph.len();
    // Isti graf sa svim strelicama okrenutim naopako.
    let mut reversed = vec![Vec::new(); n];
    for (u, list) in graph.iter().enumerate() {
        for &v in list {
            reversed[v].push(u);
        }
    }
    let mut taken = vec![false; n];
    // Oznaka je broj polaska, pa stare same prestaju da važe i između dva
    // polaska ništa ne mora da se briše.
    let (mut ahead, mut behind) = (vec![0; n], vec![0; n]);
    let mut groups = Vec::new();
    for u in 0..n {
        // Čvor je već u nečijoj grupi.
        if taken[u] {
            continue;
        }
        let forward = reach(graph, u, &mut ahead);
        // Po okrenutom grafu: svi iz kojih se stiže u `u`.
        reach(&reversed, u, &mut behind);
        let mut group = Vec::new();
        for v in forward {
            // Od `u` do `v` se stiže, a ovde se pita i za povratak.
            if behind[v] == u + 1 {
                taken[v] = true;
                group.push(v);
            }
        }
        groups.push(group);
    }
    groups
}
