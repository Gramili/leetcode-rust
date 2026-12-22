//! Bellman-Ford: najjeftiniji putevi od jednog čvora kad cene smeju da budu negativne.
//! Graf je usmeren. Negativan krug dostupan iz starta je greška, i vraća se sam krug.

use std::cmp::Reverse;
use std::collections::BinaryHeap;

pub mod passes;
pub mod queue;
pub mod table;

/// Cene i prethodnici za sve čvorove, ili negativan krug do kog se stiže iz starta.
pub type Answer = Result<(Vec<Option<i64>>, Vec<Option<usize>>), Vec<usize>>;
pub type Solver = fn(usize, &[(usize, usize, i64)], usize) -> Answer;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 3] = [
    ("table", table::shortest),
    ("passes", passes::shortest),
    ("queue", queue::shortest),
];

/// Dijkstra na istom, usmerenom obliku ulaza. **Nije rešenje ovog problema**: sa negativnom
/// cenom vraća pogrešan broj. Služi kao merilo brzine kad negativnih nema, i u testu greške.
pub fn dijkstra(n: usize, edges: &[(usize, usize, i64)], start: usize) -> Answer {
    let mut near = vec![Vec::new(); n];
    for &(u, v, w) in edges {
        near[u].push((v, w));
    }
    let mut dist = vec![None; n];
    let mut prev = vec![None; n];
    let mut done = vec![false; n];
    let mut heap = BinaryHeap::from([Reverse((0, start))]);
    dist[start] = Some(0);
    while let Some(Reverse((d, u))) = heap.pop() {
        if done[u] {
            continue;
        }
        done[u] = true;
        for &(v, w) in &near[u] {
            // Završen čvor se više ne dira: baš to greši kad je w negativno.
            if !done[v] && dist[v].is_none_or(|old| d + w < old) {
                dist[v] = Some(d + w);
                prev[v] = Some(u);
                heap.push(Reverse((d + w, v)));
            }
        }
    }
    Ok((dist, prev))
}

#[cfg(test)]
mod tests {
    use super::*;

    type Edges<'a> = &'a [(usize, usize, i64)];

    /// Sve staze bez ponavljanja čvorova: `best` dobija najmanju cenu do svakog čvora, a
    /// `negative` postaje tačno ako se neka staza zatvori u krug sa negativnim zbirom.
    /// Bez popravljanja ivica, dakle nije isti algoritam kao rešenja.
    fn walk(
        edges: Edges,
        trail: &mut Vec<(usize, i64)>,
        best: &mut [Option<i64>],
        negative: &mut bool,
    ) {
        let &(u, d) = trail.last().unwrap();
        best[u] = Some(best[u].map_or(d, |old| old.min(d)));
        for &(a, v, w) in edges {
            if a != u {
                continue;
            }
            if let Some(&(_, before)) = trail.iter().find(|&&(x, _)| x == v) {
                *negative |= d + w < before;
            } else {
                trail.push((v, d + w));
                walk(edges, trail, best, negative);
                trail.pop();
            }
        }
    }

    /// None ako postoji negativan krug dostupan iz starta.
    fn brute(n: usize, edges: Edges, start: usize) -> Option<Vec<Option<i64>>> {
        let (mut best, mut negative) = (vec![None; n], false);
        walk(edges, &mut vec![(start, 0)], &mut best, &mut negative);
        (!negative).then_some(best)
    }

    fn cheapest(edges: Edges, a: usize, b: usize) -> Option<i64> {
        edges
            .iter()
            .filter(|e| (e.0, e.1) == (a, b))
            .map(|e| e.2)
            .min()
    }

    /// Put od starta do `goal` po prethodnicima. Puca ako se vrti ukrug.
    fn path(prev: &[Option<usize>], goal: usize) -> Vec<usize> {
        let mut path = vec![goal];
        while let Some(u) = prev[path[path.len() - 1]] {
            path.push(u);
            assert!(path.len() <= prev.len(), "prethodnici prave krug: {prev:?}");
        }
        path.reverse();
        path
    }

    fn check(n: usize, edges: Edges, start: usize) {
        let expected = brute(n, edges, start);
        for (name, solve) in SOLUTIONS {
            let about = format!("{name}: n={n} edges={edges:?} start={start}");
            match (solve(n, edges, start), &expected) {
                (Ok((dist, prev)), Some(want)) => {
                    assert_eq!(&dist, want, "{about}");
                    // Put po prethodnicima mora da košta baš onoliko koliko piše.
                    for (goal, cost) in dist.iter().enumerate() {
                        let Some(cost) = cost else {
                            assert_eq!(prev[goal], None, "{about}");
                            continue;
                        };
                        let path = path(&prev, goal);
                        assert_eq!(path[0], start, "{about}");
                        let sum: i64 = path
                            .windows(2)
                            .map(|p| cheapest(edges, p[0], p[1]).expect("ivica postoji"))
                            .sum();
                        assert_eq!(sum, *cost, "{about}");
                    }
                }
                (Err(cycle), None) => check_cycle(n, edges, start, &cycle, &about),
                (got, _) => panic!("{about}: {got:?}, a očekivano {expected:?}"),
            }
        }
    }

    /// Krug je zatvoren, bez ponavljanja, negativan i dostupan iz starta.
    fn check_cycle(n: usize, edges: Edges, start: usize, cycle: &[usize], about: &str) {
        assert!(!cycle.is_empty(), "{about}");
        let mut seen = vec![false; n];
        let mut sum = 0;
        for (i, &v) in cycle.iter().enumerate() {
            assert!(!seen[v], "{about}: {cycle:?} ponavlja {v}");
            seen[v] = true;
            let next = cycle[(i + 1) % cycle.len()];
            sum += cheapest(edges, v, next).unwrap_or_else(|| panic!("{about}: {cycle:?}"));
        }
        assert!(sum < 0, "{about}: {cycle:?} ima zbir {sum}");
        let (mut best, mut negative) = (vec![None; n], false);
        walk(edges, &mut vec![(start, 0)], &mut best, &mut negative);
        assert!(best[cycle[0]].is_some(), "{about}: {cycle:?} nije dostupan");
    }

    /// Mala deterministička slučajnost, da testovi ostanu isti pri svakom pokretanju.
    fn next(seed: &mut u64) -> u64 {
        *seed = seed
            .wrapping_mul(6_364_136_223_846_793_005)
            .wrapping_add(1_442_695_040_888_963_407);
        *seed >> 33
    }

    const PAGE: [(usize, usize, i64); 7] = [
        (0, 1, 4),
        (0, 2, 6),
        (1, 3, 3),
        (1, 4, 8),
        (2, 1, -4),
        (3, 4, 2),
        (4, 5, 1),
    ];

    /// Početni primer na stranici: do F (5) se stiže za 8, putem A C B D E F.
    #[test]
    fn page_example() {
        let want = [0, 2, 6, 5, 7, 8].map(Some).to_vec();
        for (name, solve) in SOLUTIONS {
            let (dist, prev) = solve(6, &PAGE, 0).unwrap();
            assert_eq!(dist, want, "{name}");
            assert_eq!(path(&prev, 5), [0, 2, 1, 3, 4, 5], "{name}");
        }
        check(6, &PAGE, 0);
    }

    /// Tvrdnja sa stranice: Dijkstra na istom grafu vrati 10 umesto 8, bez upozorenja.
    #[test]
    fn dijkstra_is_wrong_with_negative_edge() {
        let (dist, prev) = dijkstra(6, &PAGE, 0).unwrap();
        assert_eq!(dist[5], Some(10));
        assert_eq!(path(&prev, 5), [0, 1, 3, 4, 5]);
    }

    /// Tvrdnja sa stranice: ista konstanta na sve ivice ne pomaže, menja se najjeftiniji put.
    #[test]
    fn adding_a_constant_changes_the_answer() {
        let shifted = PAGE.map(|(u, v, w)| (u, v, w + 4));
        let (_, prev) = dijkstra(6, &shifted, 0).unwrap();
        assert_ne!(path(&prev, 5), [0, 2, 1, 3, 4, 5]);
    }

    /// Redosled ivica ne sme da utiče na odgovor, samo na broj prolaza.
    #[test]
    fn edge_order_does_not_change_the_answer() {
        let mut edges = PAGE;
        let mut seed = 5;
        for _ in 0..200 {
            for i in (1..edges.len()).rev() {
                edges.swap(i, (next(&mut seed) % (i as u64 + 1)) as usize);
            }
            check(6, &edges, 0);
        }
    }

    /// Krug B C D, a iza njega rep E, F: u n-tom prolazu se poslednji popravi F, koji
    /// nije na krugu. Vraća se krug, bez repa.
    #[test]
    fn cycle_is_returned_without_its_tail() {
        let edges = [
            (0, 1, 4),
            (1, 2, 3),
            (2, 3, -5),
            (3, 1, 1),
            (3, 4, 2),
            (4, 5, 2),
        ];
        for (name, solve) in SOLUTIONS {
            let mut cycle = solve(6, &edges, 0).unwrap_err();
            let first = cycle.iter().position(|&v| v == 1).unwrap();
            cycle.rotate_left(first);
            assert_eq!(cycle, [1, 2, 3], "{name}");
        }
    }

    #[test]
    fn unreachable_cycle_is_not_reported() {
        let edges = [(0, 1, 3), (1, 2, -1), (3, 4, -4), (4, 3, 2), (4, 2, 1)];
        for (name, solve) in SOLUTIONS {
            let (dist, _) = solve(5, &edges, 0).unwrap();
            assert_eq!(dist, [Some(0), Some(3), Some(2), None, None], "{name}");
            assert!(solve(5, &edges, 3).is_err(), "{name}");
        }
    }

    /// Neusmerena negativna ivica su dve usmerene, dakle krug od dva čvora.
    #[test]
    fn undirected_negative_edge_is_a_cycle() {
        check(3, &[(0, 1, 5), (1, 2, -2), (2, 1, -2)], 0);
        for (name, solve) in SOLUTIONS {
            let edges = [(0, 1, 5), (1, 2, -2), (2, 1, -2)];
            assert_eq!(solve(3, &edges, 0).unwrap_err().len(), 2, "{name}");
        }
    }

    #[test]
    fn edge_cases() {
        check(1, &[], 0);
        check(3, &[], 1);
        // Krug sa zbirom nula nije greška.
        check(3, &[(0, 1, 2), (1, 2, -3), (2, 0, 1)], 0);
        // Petlja: negativna je krug od jednog čvora, ostale se preskaču.
        check(1, &[(0, 0, -1)], 0);
        check(2, &[(0, 0, 0), (0, 1, 1), (1, 1, 3)], 0);
        // Više ivica između ista dva čvora.
        check(2, &[(0, 1, 5), (0, 1, -2), (0, 1, 3)], 0);
        // Krug kroz start.
        check(2, &[(0, 1, 1), (1, 0, -2)], 0);
    }

    /// Nedostignut čvor je None, a ne veliki broj: negativna ivica iz njega ništa ne menja.
    #[test]
    fn unreachable_stays_none() {
        for (name, solve) in SOLUTIONS {
            let (dist, _) = solve(3, &[(1, 2, -5)], 0).unwrap();
            assert_eq!(dist, [Some(0), None, None], "{name}");
        }
    }

    #[test]
    fn random_small_graphs() {
        let mut seed = 42;
        let mut cycles = 0;
        for _ in 0..20_000 {
            let n = 1 + (next(&mut seed) % 7) as usize;
            let count = next(&mut seed) % (2 * n as u64 + 1);
            let edges: Vec<(usize, usize, i64)> = (0..count)
                .map(|_| {
                    let (u, v) = (next(&mut seed) as usize % n, next(&mut seed) as usize % n);
                    (u, v, (next(&mut seed) % 14) as i64 - 4)
                })
                .collect();
            let start = next(&mut seed) as usize % n;
            cycles += usize::from(brute(n, &edges, start).is_none());
            check(n, &edges, start);
        }
        // Oba ishoda moraju da budu dobro zastupljena.
        assert!((3_000..17_000).contains(&cycles), "krugova: {cycles}");
    }

    /// Bez negativnih cena Dijkstra je tačan, pa služi kao provera na većim grafovima.
    #[test]
    fn larger_graphs_match_dijkstra() {
        let mut seed = 9;
        for _ in 0..40 {
            let n = 60 + (next(&mut seed) % 60) as usize;
            let edges: Vec<(usize, usize, i64)> = (0..4 * n)
                .map(|_| {
                    let (u, v) = (next(&mut seed) as usize % n, next(&mut seed) as usize % n);
                    (u, v, (next(&mut seed) % 100) as i64)
                })
                .collect();
            let want = dijkstra(n, &edges, 0).unwrap().0;
            for (name, solve) in SOLUTIONS {
                assert_eq!(solve(n, &edges, 0).unwrap().0, want, "{name}");
            }
        }
    }
}
