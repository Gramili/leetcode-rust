//! Pretraga u dubinu (DFS) nad usmerenim grafom: redosled u kom svaka strelica
//! ide sleva udesno, ili krug ako takvog redosleda nema.
//! Graf je spisak suseda: `graph[u]` su čvorovi u koje iz `u` vodi strelica.

pub mod reach;
pub mod recursive;
pub mod stack;

pub type Solver = fn(&[Vec<usize>]) -> Result<Vec<usize>, Vec<usize>>;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 3] = [
    ("reach", reach::order),
    ("recursive", recursive::order),
    ("stack", stack::order),
];

#[cfg(test)]
mod tests {
    use super::*;
    use std::collections::VecDeque;

    type Edges = [(usize, usize)];

    fn from_edges(n: usize, edges: &Edges) -> Vec<Vec<usize>> {
        let mut g = vec![Vec::new(); n];
        for &(a, b) in edges {
            g[a].push(b);
        }
        for list in &mut g {
            list.sort_unstable();
        }
        g
    }

    /// Početni primer: čvorovi i veze sa stranice o pretrazi u širinu, usmereni.
    const PAGE: [(usize, usize); 9] = [
        (0, 1),
        (0, 2),
        (1, 3),
        (2, 5),
        (2, 6),
        (3, 4),
        (4, 5),
        (5, 7),
        (7, 6),
    ];

    /// Da li je `order` raspored svih čvorova u kom nijedna strelica ne ide ulevo.
    fn is_order(g: &[Vec<usize>], order: &[usize]) -> bool {
        let mut at = vec![usize::MAX; g.len()];
        for (i, &v) in order.iter().enumerate() {
            at[v] = i;
        }
        order.len() == g.len()
            && at.iter().all(|&i| i != usize::MAX)
            && (0..g.len()).all(|u| g[u].iter().all(|&v| at[u] < at[v]))
    }

    fn is_cycle(g: &[Vec<usize>], cycle: &[usize]) -> bool {
        let mut once = cycle.to_vec();
        once.sort_unstable();
        once.dedup();
        !cycle.is_empty()
            && once.len() == cycle.len()
            && (0..cycle.len()).all(|i| g[cycle[i]].contains(&cycle[(i + 1) % cycle.len()]))
    }

    /// Nezavisna provera da li redosled postoji: skidaj čvorove u koje ništa ne ulazi.
    fn has_order(g: &[Vec<usize>]) -> bool {
        let mut left: Vec<usize> = (0..g.len()).collect();
        while let Some(i) = left
            .iter()
            .position(|&v| !left.iter().any(|&u| g[u].contains(&v)))
        {
            left.swap_remove(i);
        }
        left.is_empty()
    }

    fn check(g: &[Vec<usize>]) {
        let possible = has_order(g);
        // Sopstveni stek prolazi kroz graf potpuno isto kao rekurzija.
        assert_eq!(stack::order(g), recursive::order(g));
        for (name, solve) in SOLUTIONS {
            match solve(g) {
                Ok(order) => assert!(possible && is_order(g, &order), "{name}: {g:?} {order:?}"),
                Err(cycle) => assert!(!possible && is_cycle(g, &cycle), "{name}: {g:?} {cycle:?}"),
            }
        }
    }

    /// Xorshift sa fiksnim semenom.
    struct Random(u64);

    impl Random {
        fn below(&mut self, n: usize) -> usize {
            self.0 ^= self.0 << 13;
            self.0 ^= self.0 >> 7;
            self.0 ^= self.0 << 17;
            (self.0 % n as u64) as usize
        }
    }

    #[test]
    fn page_example() {
        let g = from_edges(9, &PAGE);
        assert_eq!(reach::order(&g), Ok(vec![0, 1, 3, 2, 4, 5, 7, 6, 8]));
        assert_eq!(recursive::order(&g), Ok(vec![8, 0, 2, 1, 3, 4, 5, 7, 6]));
        assert_eq!(stack::order(&g), recursive::order(&g));
        check(&g);
    }

    /// Sa strelicom 6 -> 1 redosleda nema, a vraća se baš taj krug.
    #[test]
    fn page_example_with_cycle() {
        let g = from_edges(9, &[&PAGE[..], &[(6, 1)]].concat());
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(&g), Err(vec![1, 3, 4, 5, 7, 6]), "{name}");
        }
    }

    #[test]
    fn edge_cases() {
        check(&[]);
        check(&from_edges(1, &[]));
        check(&from_edges(5, &[]));
        // Strelica u samog sebe je najkraći krug.
        for (_, solve) in SOLUTIONS {
            assert_eq!(solve(&from_edges(2, &[(1, 1)])), Err(vec![1]));
        }
        // Ista strelica dvaput nije krug.
        let twice = from_edges(2, &[(0, 1), (0, 1)]);
        check(&twice);
        assert!(stack::order(&twice).is_ok());
        // Krug je u delu grafa do kog se iz čvora 0 ne stiže.
        let apart = from_edges(6, &[(0, 1), (3, 4), (4, 5), (5, 3)]);
        for (_, solve) in SOLUTIONS {
            assert_eq!(solve(&apart), Err(vec![3, 4, 5]));
        }
    }

    /// Svi usmereni grafovi na 4 čvora, sa strelicama u samog sebe (2^16).
    #[test]
    fn exhaustive_small_graphs() {
        for mask in 0u32..1 << 16 {
            let edges: Vec<(usize, usize)> = (0..16)
                .filter(|k| mask >> k & 1 == 1)
                .map(|k| (k / 4, k % 4))
                .collect();
            check(&from_edges(4, &edges));
        }
    }

    #[test]
    fn random_graphs() {
        let mut random = Random(0x2545_F491_4F6C_DD1D);
        let (mut ordered, mut cyclic) = (0, 0);
        for _ in 0..600 {
            let n = 2 + random.below(40);
            let acyclic = random.below(2) == 0;
            // Bez kruga je kad svaka strelica ide u čvor sa većim rangom.
            let mut rank: Vec<usize> = (0..n).collect();
            for i in (1..n).rev() {
                rank.swap(i, random.below(i + 1));
            }
            let edges: Vec<(usize, usize)> = (0..random.below(3 * n))
                .map(|_| (random.below(n), random.below(n)))
                .filter(|&(a, b)| !acyclic || rank[a] < rank[b])
                .collect();
            let g = from_edges(n, &edges);
            check(&g);
            if has_order(&g) {
                ordered += 1;
            } else {
                cyclic += 1;
            }
        }
        assert!(
            ordered > 100 && cyclic > 100,
            "{ordered} sa redosledom, {cyclic} sa krugom"
        );
    }

    /// Rekurzija bi ovde prepunila stack; sopstveni stek ne zna za tu granicu.
    #[test]
    fn long_chain_on_own_stack() {
        let n = 1_000_000;
        let g: Vec<Vec<usize>> = (0..n)
            .map(|v| if v + 1 < n { vec![v + 1] } else { vec![] })
            .collect();
        assert!(stack::order(&g).is_ok_and(|order| order.iter().copied().eq(0..n)));
    }

    // Tvrdnje sa stranice o pogrešnim oblicima.

    /// Samo viđen i neviđen: svaki povratak na viđenog prijavi kao krug.
    fn two_colors(g: &[Vec<usize>]) -> bool {
        fn visit(g: &[Vec<usize>], u: usize, seen: &mut [bool]) -> bool {
            seen[u] = true;
            g[u].iter().any(|&v| seen[v] || visit(g, v, seen))
        }
        let mut seen = vec![false; g.len()];
        (0..g.len()).any(|root| !seen[root] && visit(g, root, &mut seen))
    }

    #[test]
    fn two_colors_call_a_diamond_a_cycle() {
        let diamond = from_edges(4, &[(0, 1), (0, 2), (1, 3), (2, 3)]);
        assert!(has_order(&diamond) && two_colors(&diamond));
        assert!(two_colors(&from_edges(9, &PAGE)));
    }

    /// Običan stek: skini čvor, zapiši ga, stavi sve susede. Važi prvo skidanje.
    fn plain_stack(g: &[Vec<usize>]) -> Vec<usize> {
        let (mut seen, mut out) = (vec![false; g.len()], Vec::new());
        for root in 0..g.len() {
            let mut stack = vec![root];
            while let Some(u) = stack.pop() {
                if !seen[u] {
                    seen[u] = true;
                    out.push(u);
                    stack.extend(g[u].iter().rev());
                }
            }
        }
        out
    }

    /// Red kojim pretraga u širinu obilazi čvorove.
    fn breadth_first(g: &[Vec<usize>]) -> Vec<usize> {
        let (mut seen, mut out) = (vec![false; g.len()], Vec::new());
        for root in 0..g.len() {
            let mut queue = VecDeque::from([root]);
            while let Some(u) = queue.pop_front() {
                if !seen[u] {
                    seen[u] = true;
                    out.push(u);
                    queue.extend(&g[u]);
                }
            }
        }
        out
    }

    #[test]
    fn visiting_order_is_not_enough() {
        let g = from_edges(9, &PAGE);
        assert_eq!(plain_stack(&g), [0, 1, 3, 4, 5, 7, 6, 2, 8]);
        assert!(!is_order(&g, &plain_stack(&g)));
        // Ni okrenut naopako nije ispravan.
        let reversed: Vec<usize> = plain_stack(&g).into_iter().rev().collect();
        assert!(!is_order(&g, &reversed));
        assert_eq!(breadth_first(&g), [0, 1, 2, 3, 5, 6, 4, 7, 8]);
        assert!(!is_order(&g, &breadth_first(&g)));
    }

    /// Vremena ulaska i izlaska, sa brojačem od 1, i put do svakog čvora.
    struct Times {
        clock: usize,
        enter: Vec<usize>,
        leave: Vec<usize>,
        depth: Vec<usize>,
        /// Strelice ka čvoru koji je u tom trenutku bio na putu.
        back: Vec<(usize, usize)>,
    }

    fn times(g: &[Vec<usize>]) -> Times {
        fn visit(g: &[Vec<usize>], u: usize, depth: usize, t: &mut Times) {
            t.clock += 1;
            t.enter[u] = t.clock;
            t.depth[u] = depth;
            for &v in &g[u] {
                if t.enter[v] == 0 {
                    visit(g, v, depth + 1, t);
                } else if t.leave[v] == 0 {
                    t.back.push((u, v));
                }
            }
            t.clock += 1;
            t.leave[u] = t.clock;
        }
        let zero = vec![0; g.len()];
        let mut t = Times {
            clock: 0,
            enter: zero.clone(),
            leave: zero.clone(),
            depth: zero,
            back: Vec::new(),
        };
        for root in 0..g.len() {
            if t.enter[root] == 0 {
                visit(g, root, 0, &mut t);
            }
        }
        t
    }

    /// DFS do čvora 6 stiže sa 6 strelica, a najkraći put 0 -> 2 -> 6 ima dve.
    #[test]
    fn depth_is_not_distance() {
        assert_eq!(times(&from_edges(9, &PAGE)).depth[6], 6);
    }

    /// Razmaci [ulaz, izlaz] su ugnežđeni ili razdvojeni, a krug postoji tačno
    /// kad postoji strelica ka čvoru na putu, to jest u razmak koji obuhvata njen.
    #[test]
    fn intervals_and_back_edges() {
        let mut random = Random(0x9E37_79B9_7F4A_7C15);
        for _ in 0..400 {
            let n = 2 + random.below(12);
            let edges: Vec<(usize, usize)> = (0..random.below(2 * n))
                .map(|_| (random.below(n), random.below(n)))
                .collect();
            let g = from_edges(n, &edges);
            let t = times(&g);
            let inside = |a: usize, b: usize| t.enter[b] <= t.enter[a] && t.leave[a] <= t.leave[b];
            for (a, next) in g.iter().enumerate() {
                for b in 0..n {
                    let apart = t.leave[a] < t.enter[b] || t.leave[b] < t.enter[a];
                    assert!(inside(a, b) || inside(b, a) || apart);
                }
                for &b in next {
                    // Poprečna strelica uvek vodi u ranije završen razmak.
                    assert!(inside(a, b) || inside(b, a) || t.leave[b] < t.enter[a]);
                    assert_eq!(inside(a, b), t.back.contains(&(a, b)));
                }
            }
            assert_eq!(t.back.is_empty(), has_order(&g));
        }
    }

    /// Neusmeren graf: krug je sused koji je viđen, a nije onaj iz kog smo došli.
    fn undirected_cycle(g: &[Vec<usize>]) -> bool {
        fn visit(g: &[Vec<usize>], u: usize, from: usize, seen: &mut [bool]) -> bool {
            seen[u] = true;
            g[u].iter()
                .any(|&v| v != from && (seen[v] || visit(g, v, u, seen)))
        }
        let mut seen = vec![false; g.len()];
        (0..g.len()).any(|root| !seen[root] && visit(g, root, usize::MAX, &mut seen))
    }

    #[test]
    fn undirected_edge_is_not_a_cycle() {
        // Jedna neusmerena veza su dve strelice, i za usmeren graf to jeste krug.
        let one = from_edges(2, &[(0, 1), (1, 0)]);
        assert_eq!(stack::order(&one), Err(vec![0, 1]));
        assert!(!undirected_cycle(&one));
        let triangle = from_edges(3, &[(0, 1), (1, 0), (1, 2), (2, 1), (2, 0), (0, 2)]);
        assert!(undirected_cycle(&triangle));
    }
}
