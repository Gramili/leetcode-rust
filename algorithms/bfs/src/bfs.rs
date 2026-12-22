//! Pretraga u širinu (BFS): obilazi čvorove po slojevima, od starta ka dalje,
//! pa je prvi nađeni put do svakog čvora ujedno i najkraći (u broju ivica).
//! Vreme O(V + E), memorija O(V).

use std::collections::VecDeque;

/// Za svaki čvor spisak njegovih suseda.
pub type Graph = [Vec<usize>];
/// Čvorovi redom od starta do cilja.
pub type Path = Vec<usize>;

pub fn find_path(graph: &Graph, start: usize, end: usize) -> Option<Path> {
    let n = graph.len();
    let mut seen = vec![false; n];
    // Čvor iz kog smo prvi put stigli; tako se put čita unazad.
    let mut prev: Vec<Option<usize>> = vec![None; n];
    let mut queue = VecDeque::new();
    seen[start] = true;
    queue.push_back(start);
    // Iz reda prvo izlazi onaj ko je prvi ušao, dakle najbliži startu.
    while let Some(u) = queue.pop_front() {
        if u == end {
            // Idemo od cilja ka startu, pa redosled na kraju okrenemo.
            let mut path = vec![end];
            let mut v = end;
            while let Some(p) = prev[v] {
                path.push(p);
                v = p;
            }
            path.reverse();
            return Some(path);
        }
        for &v in &graph[u] {
            // Čvor obeležavamo čim uđe u red, a ne kad izađe. Inače bi
            // svaki njegov sused mogao da ga ubaci još jednom.
            if !seen[v] {
                seen[v] = true;
                prev[v] = Some(u);
                queue.push_back(v);
            }
        }
    }
    // Obišli smo sve što se iz starta može dosegnuti, a cilja nema.
    None
}
