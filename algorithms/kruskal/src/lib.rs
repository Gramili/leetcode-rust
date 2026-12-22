//! Najmanje razapinjuće stablo: najjeftiniji skup ivica koji povezuje sve čvorove.
//! Graf je neusmeren: ivica (a, b, w) važi u oba smera, a cena w sme da bude negativna.

pub mod kruskal;
pub mod naive;
pub mod prim;

/// Graf sa čvorovima 0..n i ivicama (a, b, cena). Vraća ukupnu cenu i uzete ivice,
/// ili None ako svi čvorovi ne mogu da se povežu. Bez čvorova i sa jednim čvorom cena je 0.
pub type Solver = fn(usize, &[(usize, usize, i64)]) -> Option<(i64, Vec<(usize, usize, i64)>)>;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 3] = [
    ("naive", naive::spanning_tree),
    ("kruskal", kruskal::spanning_tree),
    ("prim", prim::spanning_tree),
];

#[cfg(test)]
mod tests {
    use super::*;

    type Edge = (usize, usize, i64);

    /// Da li ivice povezuju sve čvorove? Oznake se šire dok ima promene.
    fn connects(n: usize, edges: &[Edge]) -> bool {
        let mut reached = vec![false; n];
        if n > 0 {
            reached[0] = true;
        }
        for _ in 0..n {
            for &(a, b, _) in edges {
                if reached[a] || reached[b] {
                    (reached[a], reached[b]) = (true, true);
                }
            }
        }
        reached.into_iter().all(|r| r)
    }

    /// Sporo, ali očigledno tačno: svaki skup od n − 1 ivica koji sve povezuje.
    fn brute(n: usize, edges: &[Edge]) -> Option<i64> {
        (0u32..1 << edges.len())
            .filter(|set| set.count_ones() as usize + 1 == n)
            .map(|set| {
                (0..edges.len())
                    .filter(|i| set >> i & 1 == 1)
                    .map(|i| edges[i])
                    .collect::<Vec<_>>()
            })
            .filter(|chosen| connects(n, chosen))
            .map(|chosen| chosen.iter().map(|e| e.2).sum())
            .min()
    }

    /// Ivice se ne porede sa očekivanim spiskom, jer ispravnih stabala može da bude
    /// više. Proverava se da su stvarne, da ih ima n − 1, da povezuju sve i da im zbir
    /// odgovara prijavljenoj ceni.
    fn check_tree(name: &str, n: usize, edges: &[Edge], total: i64, tree: &[Edge]) {
        let sorted = |(a, b, w): Edge| (a.min(b), a.max(b), w);
        let mut left: Vec<Edge> = edges.iter().copied().map(sorted).collect();
        for &e in tree {
            let at = left.iter().position(|&x| x == sorted(e));
            left.swap_remove(at.unwrap_or_else(|| panic!("{name}: ivica {e:?} ne postoji")));
        }
        assert_eq!(tree.len(), n.saturating_sub(1), "{name}: broj ivica");
        assert!(connects(n, tree), "{name}: {tree:?} ne povezuje sve");
        assert_eq!(tree.iter().map(|e| e.2).sum::<i64>(), total, "{name}: zbir");
    }

    fn check(n: usize, edges: &[Edge], want: Option<i64>) {
        for (name, solve) in SOLUTIONS {
            let got = solve(n, edges);
            assert_eq!(
                got.as_ref().map(|t| t.0),
                want,
                "{name}: n={n} edges={edges:?}"
            );
            if let Some((total, tree)) = got {
                check_tree(name, n, edges, total, &tree);
            }
        }
    }

    /// Mala deterministička slučajnost, da testovi ostanu isti pri svakom pokretanju.
    fn next(seed: &mut u64) -> u64 {
        *seed = seed
            .wrapping_mul(6_364_136_223_846_793_005)
            .wrapping_add(1_442_695_040_888_963_407);
        *seed >> 33
    }

    /// Početni primer na stranici; isti graf kao na stranici algoritma Dijkstra.
    const PAGE: [Edge; 11] = [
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

    #[test]
    fn page_example() {
        assert_eq!(brute(7, &PAGE), Some(19));
        check(7, &PAGE, Some(19));
    }

    /// Najjeftinije stablo nije skup najkraćih puteva: od A do E se kroz stablo plaća
    /// 11, a najkraći put košta 8. Najkraći putevi iz A zajedno koštaju 23, a ne 19.
    #[test]
    fn tree_is_not_shortest_paths() {
        let (_, tree) = kruskal::spanning_tree(7, &PAGE).unwrap();
        let walk = [(0, 2, 2), (1, 2, 3), (1, 3, 4), (3, 4, 2)];
        assert!(walk.iter().all(|e| tree.contains(e)));
        assert_eq!(walk.iter().map(|e| e.2).sum::<i64>(), 11);
        // Put A, C, E košta 2 + 6, a drugo stablo čine svi najkraći putevi iz A.
        let shortest = [
            (0, 2, 2),
            (1, 2, 3),
            (1, 3, 4),
            (2, 4, 6),
            (3, 5, 6),
            (5, 6, 2),
        ];
        check_tree("najkraći putevi", 7, &PAGE, 23, &shortest);
    }

    #[test]
    fn no_places_or_one_place() {
        check(0, &[], Some(0));
        check(1, &[], Some(0));
        // Petlja na jedinom mestu ne sme da se uzme, čak ni kad „donosi“ novac.
        check(1, &[(0, 0, -5)], Some(0));
    }

    #[test]
    fn disconnected_is_none() {
        check(2, &[], None);
        check(2, &[(0, 0, 1), (1, 1, 1)], None);
        check(4, &[(0, 1, 1), (2, 3, 1)], None);
        // Ivica ima n − 1, ali je jedna suvišna, a čvor 3 ostaje sam.
        check(4, &[(0, 1, 1), (1, 2, 1), (0, 2, 1)], None);
    }

    /// Sve cene iste: svako razapinjuće stablo je ispravno.
    #[test]
    fn equal_weights() {
        let edges: Vec<Edge> = (0..5)
            .flat_map(|a| (a + 1..5).map(move |b| (a, b, 3)))
            .collect();
        check(5, &edges, Some(12));
    }

    #[test]
    fn loops_and_parallel_edges() {
        let edges = [(0, 0, 1), (0, 1, 4), (1, 0, 2), (1, 2, 3), (2, 2, 0)];
        check(3, &edges, Some(5));
    }

    /// Negativne cene ne smetaju: najveći dobitak ide prvi, a krug se i dalje ne uzima.
    #[test]
    fn negative_weights() {
        let edges = [(0, 1, -5), (1, 2, -4), (0, 2, -3), (2, 3, 2)];
        check(4, &edges, Some(-7));
    }

    /// Sve ivice zvezde vode u prvi čvor, pa bi bez spajanja po veličini nastao lanac.
    #[test]
    fn long_star_and_long_path() {
        let n = 2_000;
        let star: Vec<Edge> = (1..n).map(|v| (0, v, v as i64)).collect();
        let path: Vec<Edge> = (1..n).map(|v| (v - 1, v, 1)).collect();
        let all = (n * (n - 1) / 2) as i64;
        check(n, &star, Some(all));
        check(n, &path, Some(n as i64 - 1));
    }

    /// Mali grafovi sa petljama, duplim ivicama, istim i negativnim cenama.
    #[test]
    fn random_small_graphs() {
        let mut seed = 42;
        for _ in 0..600 {
            let n = 1 + (next(&mut seed) % 6) as usize;
            let edges: Vec<Edge> = (0..next(&mut seed) % 12)
                .map(|_| {
                    let a = (next(&mut seed) % n as u64) as usize;
                    let b = (next(&mut seed) % n as u64) as usize;
                    (a, b, (next(&mut seed) % 12) as i64 - 4)
                })
                .collect();
            check(n, &edges, brute(n, &edges));
        }
    }

    /// Veći grafovi: cena se proverava po pravilu kruga. Stablo je najjeftinije tačno
    /// kad nijedna izostavljena ivica nije jeftinija od neke ivice na putu između
    /// svojih krajeva kroz stablo.
    #[test]
    fn random_larger_graphs() {
        let mut seed = 7;
        for _ in 0..60 {
            let n = 20 + (next(&mut seed) % 40) as usize;
            let mut edges: Vec<Edge> = (1..n)
                .map(|v| ((next(&mut seed) % v as u64) as usize, v, 0))
                .collect();
            for _ in 0..3 * n {
                let a = (next(&mut seed) % n as u64) as usize;
                edges.push((a, (next(&mut seed) % n as u64) as usize, 0));
            }
            for e in &mut edges {
                e.2 = (next(&mut seed) % 50) as i64 - 10;
            }
            let (total, tree) = naive::spanning_tree(n, &edges).unwrap();
            // Najskuplja ivica na putu kroz stablo, iz svakog čvora do svakog.
            let mut top = vec![vec![None; n]; n];
            for (v, row) in top.iter_mut().enumerate() {
                row[v] = Some(i64::MIN);
                for _ in 0..n {
                    for &(a, b, w) in &tree {
                        match (row[a], row[b]) {
                            (Some(t), None) => row[b] = Some(t.max(w)),
                            (None, Some(t)) => row[a] = Some(t.max(w)),
                            _ => {}
                        }
                    }
                }
            }
            for &(a, b, w) in &edges {
                assert!(a == b || top[a][b].unwrap() <= w, "ivica {a}-{b} je bolja");
            }
            check(n, &edges, Some(total));
        }
    }
}
