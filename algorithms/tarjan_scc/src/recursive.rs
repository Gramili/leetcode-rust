//! Tarjan, rekurzivno: jedan prolaz u dubinu i jedan broj po čvoru.
//! Vreme O(V + E), memorija O(V), ali na stack-u programa.

/// `graph[u]` su čvorovi u koje iz `u` vodi strelica.
/// Grupe izlaze tako da svaka strelica vodi u istu ili raniju grupu.
pub fn groups(graph: &[Vec<usize>]) -> Vec<Vec<usize>> {
    struct Search<'a> {
        graph: &'a [Vec<usize>],
        /// Redni broj ulaska; 0 znači da čvor još nije viđen.
        entered: Vec<usize>,
        /// Najraniji čvor sa steka za koji se zna da se do njega stiže.
        low: Vec<usize>,
        /// Ušli su, a grupa im još nije zatvorena.
        waiting: Vec<usize>,
        is_waiting: Vec<bool>,
        clock: usize,
        groups: Vec<Vec<usize>>,
    }

    impl Search<'_> {
        fn visit(&mut self, u: usize) {
            self.clock += 1;
            self.entered[u] = self.clock;
            self.low[u] = self.clock;
            self.waiting.push(u);
            self.is_waiting[u] = true;
            let graph = self.graph;
            for &v in &graph[u] {
                if self.entered[v] == 0 {
                    self.visit(v);
                    // Dokle stiže `v`, stiže i `u`.
                    self.low[u] = self.low[u].min(self.low[v]);
                } else if self.is_waiting[v] {
                    // Povratak u nekoga čija grupa još nije zatvorena.
                    self.low[u] = self.low[u].min(self.entered[v]);
                }
            }
            // Niko odavde ne stiže ispred `u`: grupa počinje baš ovde.
            if self.low[u] == self.entered[u] {
                let mut group = Vec::new();
                while let Some(v) = self.waiting.pop() {
                    self.is_waiting[v] = false;
                    group.push(v);
                    if v == u {
                        break;
                    }
                }
                self.groups.push(group);
            }
        }
    }

    let n = graph.len();
    let mut search = Search {
        graph,
        entered: vec![0; n],
        low: vec![0; n],
        waiting: Vec::new(),
        is_waiting: vec![false; n],
        clock: 0,
        groups: Vec::new(),
    };
    for root in 0..n {
        if search.entered[root] == 0 {
            search.visit(root);
        }
    }
    search.groups
}
