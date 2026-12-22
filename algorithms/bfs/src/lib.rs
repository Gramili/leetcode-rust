//! Pretraga u širinu (BFS) i u dubinu (DFS) nad grafom sa susedstvom.
//! Graf je lista suseda: `graph[u]` su čvorovi povezani sa `u`.
//! BFS daje najkraći put u broju ivica; DFS daje neki put.

pub mod bfs;
pub mod dfs;

pub type Finder = fn(&[Vec<usize>], usize, usize) -> Option<Vec<usize>>;

/// Oba obilaska; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Finder); 2] = [("dfs", dfs::find_path), ("bfs", bfs::find_path)];

#[cfg(test)]
mod tests {
    use super::*;

    /// Neusmereni graf od n čvorova i spiska ivica.
    fn from_edges(n: usize, edges: &[(usize, usize)]) -> Vec<Vec<usize>> {
        let mut g = vec![Vec::new(); n];
        for &(a, b) in edges {
            g[a].push(b);
            g[b].push(a);
        }
        for list in &mut g {
            list.sort_unstable();
        }
        g
    }

    /// Graf sa 7 čvorova; čvor 6 je izolovan.
    fn sample() -> Vec<Vec<usize>> {
        from_edges(7, &[(0, 1), (0, 4), (1, 2), (2, 3), (3, 5), (4, 5)])
    }

    /// Broj ivica na putu, ili -1 ako puta nema.
    fn edges_of(path: Option<Vec<usize>>) -> i32 {
        path.map_or(-1, |p| p.len() as i32 - 1)
    }

    /// Referenca: Bellman-Ford sa jediničnim težinama, n prolaza.
    fn brute(graph: &[Vec<usize>], start: usize, target: usize) -> i32 {
        let mut best = vec![i32::MAX; graph.len()];
        best[start] = 0;
        for _ in 0..graph.len() {
            for (u, next) in graph.iter().enumerate() {
                if best[u] == i32::MAX {
                    continue;
                }
                for &v in next {
                    best[v] = best[v].min(best[u] + 1);
                }
            }
        }
        if best[target] == i32::MAX {
            -1
        } else {
            best[target]
        }
    }

    #[test]
    fn shortest_on_sample() {
        // 0-4-5 ima 2 ivice; 0-1-2-3-5 ima 4, ali nije najkraći.
        let g = sample();
        assert_eq!(bfs::find_path(&g, 0, 5), Some(vec![0, 4, 5]));
        assert_eq!(edges_of(bfs::find_path(&g, 0, 5)), 2);
        assert_eq!(edges_of(bfs::find_path(&g, 3, 3)), 0);
    }

    #[test]
    fn unreachable_is_minus_one() {
        let g = sample();
        assert_eq!(edges_of(bfs::find_path(&g, 0, 6)), -1);
        assert_eq!(edges_of(dfs::find_path(&g, 0, 6)), -1);
    }

    #[test]
    fn dfs_path_can_be_longer() {
        // DFS prvo ide sused 1, pa 2, 3, i stiže do 5 kroz 4 ivice.
        let g = sample();
        assert_eq!(dfs::find_path(&g, 0, 5), Some(vec![0, 1, 2, 3, 5]));
        assert_eq!(edges_of(dfs::find_path(&g, 0, 5)), 4);
        assert!(edges_of(dfs::find_path(&g, 0, 5)) > edges_of(bfs::find_path(&g, 0, 5)));
    }

    /// Početni primer na stranici: DFS obiđe skoro ceo graf, BFS ide pravo.
    #[test]
    fn page_example() {
        let g = from_edges(
            9,
            &[
                (0, 1),
                (0, 2),
                (1, 3),
                (2, 5),
                (2, 6),
                (3, 4),
                (4, 5),
                (5, 7),
                (6, 7),
            ],
        );
        assert_eq!(bfs::find_path(&g, 0, 7), Some(vec![0, 2, 5, 7]));
        let long = Some(vec![0, 1, 3, 4, 5, 2, 6, 7]);
        assert_eq!(dfs::find_path(&g, 0, 7), long);
    }

    /// Svi grafovi na 5 čvorova (2^10 skupova ivica), svi parovi čvorova.
    #[test]
    fn exhaustive_small_graphs() {
        let n = 5;
        let pairs: Vec<(usize, usize)> = (0..n)
            .flat_map(|a| (a + 1..n).map(move |b| (a, b)))
            .collect();
        for mask in 0u32..(1 << pairs.len()) {
            let edges: Vec<(usize, usize)> = pairs
                .iter()
                .enumerate()
                .filter(|(k, _)| mask >> k & 1 == 1)
                .map(|(_, &e)| e)
                .collect();
            let g = from_edges(n, &edges);
            for s in 0..n {
                for t in 0..n {
                    let want = brute(&g, s, t);
                    assert_eq!(
                        edges_of(bfs::find_path(&g, s, t)),
                        want,
                        "bfs {edges:?} {s}->{t}"
                    );
                    // DFS nađe put, pa on mora da bude pravi put i ne kraći od najkraćeg.
                    match dfs::find_path(&g, s, t) {
                        None => assert_eq!(want, -1, "dfs {edges:?} {s}->{t}"),
                        Some(p) => {
                            assert_eq!((p[0], *p.last().unwrap()), (s, t));
                            assert!(p.windows(2).all(|w| g[w[0]].contains(&w[1])));
                            assert!(p.len() as i32 > want);
                        }
                    }
                }
            }
        }
    }
}
