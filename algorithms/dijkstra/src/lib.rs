//! Dijkstra: najkraći putevi od jednog čvora do svih ostalih, sa nenegativnim težinama.
//! Graf je neusmeren: ivica (a, b, w) važi u oba smera.

pub mod dijkstra;
pub mod scan;

/// Graf sa čvorovima 0..n i ivicama (a, b, težina), pa početni čvor.
/// Vraća najkraću udaljenost do svakog čvora, ili None ako do njega nema puta.
pub type Solver = fn(usize, &[(usize, usize, u64)], usize) -> Vec<Option<u64>>;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 2] =
    [("scan", scan::shortest), ("dijkstra", dijkstra::shortest)];

#[cfg(test)]
mod tests {
    use super::*;
    use std::collections::VecDeque;

    /// Sporo, ali očigledno tačno: ponavljamo opuštanje svih ivica n puta (Bellman-Ford).
    fn brute(n: usize, edges: &[(usize, usize, u64)], start: usize) -> Vec<Option<u64>> {
        let mut dist: Vec<Option<u64>> = vec![None; n];
        dist[start] = Some(0);
        for _ in 0..n {
            for &(a, b, c) in edges {
                for (u, v) in [(a, b), (b, a)] {
                    if let Some(du) = dist[u] {
                        let nd = du + c;
                        if dist[v].is_none_or(|old| nd < old) {
                            dist[v] = Some(nd);
                        }
                    }
                }
            }
        }
        dist
    }

    /// Obilazak u širinu: broji ivice, pa je to Dijkstra sa svim težinama 1.
    fn bfs(n: usize, edges: &[(usize, usize, u64)], start: usize) -> Vec<Option<u64>> {
        let mut dist: Vec<Option<u64>> = vec![None; n];
        let mut queue = VecDeque::from([start]);
        dist[start] = Some(0);
        while let Some(u) = queue.pop_front() {
            for &(a, b, _) in edges {
                for (x, y) in [(a, b), (b, a)] {
                    if x == u && dist[y].is_none() {
                        dist[y] = dist[u].map(|d| d + 1);
                        queue.push_back(y);
                    }
                }
            }
        }
        dist
    }

    fn check(n: usize, edges: &[(usize, usize, u64)], start: usize) {
        let expected = brute(n, edges, start);
        for (name, solve) in SOLUTIONS {
            assert_eq!(
                solve(n, edges, start),
                expected,
                "{name}: n={n} edges={edges:?} start={start}"
            );
        }
    }

    /// Mala deterministička slučajnost, da testovi ostanu isti pri svakom pokretanju.
    fn next(seed: &mut u64) -> u64 {
        *seed = seed
            .wrapping_mul(6_364_136_223_846_793_005)
            .wrapping_add(1_442_695_040_888_963_407);
        *seed >> 33
    }

    /// Graf sa 7 čvorova (A..G = 0..6), sa više puteva različite cene.
    #[test]
    fn sample() {
        let edges = [
            (0, 1, 4),
            (0, 2, 2),
            (2, 1, 1),
            (1, 3, 5),
            (2, 3, 8),
            (3, 4, 2),
            (4, 6, 3),
            (3, 6, 7),
            (2, 5, 6),
            (5, 6, 9),
        ];
        let want = vec![
            Some(0),
            Some(3),
            Some(2),
            Some(8),
            Some(10),
            Some(8),
            Some(13),
        ];
        check(7, &edges, 0);
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(7, &edges, 0), want, "{name}");
        }
    }

    /// Početni primer na stranici: put sa najmanje ivica (A-C-E-G) košta 20.
    #[test]
    fn page_example() {
        let edges = [
            (0, 1, 7),
            (0, 2, 2),
            (1, 2, 3),
            (1, 3, 4),
            (2, 3, 9),
            (2, 4, 6),
            (3, 4, 2),
            (3, 5, 6),
            (4, 5, 8),
            (4, 6, 12),
            (5, 6, 2),
        ];
        let want = [0, 5, 2, 9, 8, 15, 17].map(Some).to_vec();
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(7, &edges, 0), want, "{name}");
        }
    }

    #[test]
    fn unreachable_is_none() {
        let edges = [(0, 1, 2)];
        let want = vec![Some(0), Some(2), None, None];
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(4, &edges, 0), want, "{name}");
        }
        check(3, &[], 1);
    }

    /// Sa svim težinama 1 Dijkstra mora dati isto što i obilazak u širinu.
    #[test]
    fn unit_weights_match_bfs() {
        let mut seed = 7;
        for _ in 0..300 {
            let n = 1 + (next(&mut seed) % 8) as usize;
            let edges: Vec<(usize, usize, u64)> = (0..n)
                .flat_map(|a| (a + 1..n).map(move |b| (a, b)))
                .filter(|_| next(&mut seed) % 5 < 2)
                .map(|(a, b)| (a, b, 1))
                .collect();
            let start = (next(&mut seed) % n as u64) as usize;
            for (name, solve) in SOLUTIONS {
                assert_eq!(solve(n, &edges, start), bfs(n, &edges, start), "{name}");
            }
        }
    }

    #[test]
    fn random_small_graphs() {
        let mut seed = 42;
        for _ in 0..500 {
            let n = 1 + (next(&mut seed) % 8) as usize;
            let mut edges = Vec::new();
            for a in 0..n {
                for b in a + 1..n {
                    if next(&mut seed).is_multiple_of(3) {
                        edges.push((a, b, next(&mut seed) % 10));
                    }
                }
            }
            let start = (next(&mut seed) % n as u64) as usize;
            check(n, &edges, start);
        }
    }
}
