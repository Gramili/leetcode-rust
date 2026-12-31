//! Najveći protok od izvora do ponora kroz mrežu cevi, i najmanji rez kao
//! dokaz da više ne može.

pub mod dinic;
pub mod edmonds_karp;
pub mod ford_fulkerson;
pub mod greedy;

/// Broj čvorova, cevi (odakle, dokle, propusnost), izvor i ponor (različiti).
/// Vraća protok i čvorove do kojih se na kraju od izvora još može stići.
pub type Solver = fn(usize, &[(usize, usize, u64)], usize, usize) -> (u64, Vec<bool>);

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
/// `greedy` ne vraća napunjeno, pa ume da stane pre najvećeg protoka.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    ("greedy", greedy::max_flow),
    ("ford_fulkerson", ford_fulkerson::max_flow),
    ("edmonds_karp", edmonds_karp::max_flow),
    ("dinic", dinic::max_flow),
];

#[cfg(test)]
mod tests {
    use super::*;

    type Edges = Vec<(usize, usize, u64)>;

    /// „SA9 SB8“: cev od S do A propušta 9. Izvor je S, ponor T.
    fn net(text: &str) -> Edges {
        let at = |c: char| "SABCDT".find(c).unwrap();
        text.split_whitespace()
            .map(|w| {
                let mut c = w.chars();
                let (a, b) = (c.next().unwrap(), c.next().unwrap());
                (at(a), at(b), c.as_str().parse().unwrap())
            })
            .collect()
    }

    const PAGE: &str = "SA9 SB9 AC6 AD4 AT8 BC6 CT6 DB7 DT4";

    /// Zbir cevi koje iz skupa vode napolje.
    fn cut(edges: &Edges, side: &[bool]) -> u64 {
        edges
            .iter()
            .filter(|e| side[e.0] && !side[e.1])
            .map(|e| e.2)
            .sum()
    }

    /// Najmanji rez, isprobavanjem svih podela čvorova.
    fn brute(n: usize, edges: &Edges, s: usize, t: usize) -> u64 {
        (0..1u32 << n)
            .filter(|m| m >> s & 1 == 1 && m >> t & 1 == 0)
            .map(|m| cut(edges, &(0..n).map(|v| m >> v & 1 == 1).collect::<Vec<_>>()))
            .min()
            .unwrap()
    }

    /// Svako rešenje sem pohlepnog mora da nosi i dokaz: rez iste veličine.
    fn check(n: usize, edges: &Edges, s: usize, t: usize) -> u64 {
        let want = dinic::max_flow(n, edges, s, t).0;
        for (name, solve) in SOLUTIONS {
            let (flow, side) = solve(n, edges, s, t);
            if name == "greedy" {
                assert!(flow <= want && (flow > 0) == (want > 0));
                continue;
            }
            assert_eq!(flow, want, "{name}: {edges:?}");
            assert!(side[s] && !side[t]);
            assert_eq!(cut(edges, &side), flow, "{name}: {edges:?}");
        }
        want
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
        let edges = net(PAGE);
        assert_eq!(check(6, &edges, 0, 5), 15);
        assert_eq!(greedy::max_flow(6, &edges, 0, 5).0, 9);
        // Najmanji rez je između {S, B} i ostalih: SA i BC, 9 + 6.
        assert_eq!(
            dinic::max_flow(6, &edges, 0, 5).1,
            [true, false, true, false, false, false]
        );
    }

    /// Ni najkraći putevi ne spasavaju pohlepno: SAT 8, SACT 1 i SBCT 5 daju
    /// 14, a u onome što je ostalo više nema puta bez vraćanja.
    #[test]
    fn shortest_paths_do_not_save_greedy() {
        let mut edges = net(PAGE);
        for (path, room) in [("SAT", 8), ("SACT", 1), ("SBCT", 5)] {
            for w in path.as_bytes().windows(2) {
                let pipe = net(&format!("{}{}0", w[0] as char, w[1] as char))[0];
                let e = edges.iter_mut().find(|e| (e.0, e.1) == (pipe.0, pipe.1));
                e.unwrap().2 -= room;
            }
        }
        assert_eq!(greedy::max_flow(6, &edges, 0, 5).0, 0);
    }

    #[test]
    fn small_examples() {
        // Romb sa srednjom cevi koja mami.
        let edges = net("SA10 SB10 AB1 AT10 BT10");
        assert_eq!(check(6, &edges, 0, 5), 20);
        assert_eq!(greedy::max_flow(6, &edges, 0, 5).0, 19);
        // Uparivanje: A može C i D, B samo C.
        let edges = net("SA1 SB1 AC1 AD1 BC1 CT1 DT1");
        assert_eq!(check(6, &edges, 0, 5), 2);
        assert_eq!(greedy::max_flow(6, &edges, 0, 5).0, 1);
        assert_eq!(
            check(6, &net("SA3 SB5 SC6 AB8 AC3 AD3 BC1 CT7 DT9"), 0, 5),
            10
        );
    }

    #[test]
    fn edge_cases() {
        assert_eq!(check(2, &vec![], 0, 1), 0);
        assert_eq!(check(2, &vec![(0, 1, 0)], 0, 1), 0);
        // Dve iste cevi se sabiraju, a petlja i cev nazad ne smetaju.
        assert_eq!(
            check(2, &vec![(0, 1, 3), (0, 1, 4), (1, 0, 9), (0, 0, 5)], 0, 1),
            7
        );
        assert_eq!(check(6, &net("SA5 BT4"), 0, 5), 0);
        // Velika propusnost: zbir staje u u64.
        let big = u64::MAX / 4;
        assert_eq!(
            check(
                4,
                &vec![(0, 1, big), (0, 2, big), (1, 3, big), (2, 3, big)],
                0,
                3
            ),
            2 * big
        );
        // Izvor i ponor ne moraju da budu prvi i poslednji.
        assert_eq!(check(3, &vec![(2, 1, 6), (1, 0, 4)], 2, 0), 4);
    }

    #[test]
    fn random_networks_match_every_cut() {
        let mut random = Random(0x2545_F491_4F6C_DD1D);
        let mut stuck = 0;
        for _ in 0..3000 {
            let n = 2 + random.below(6);
            let edges: Edges = (0..random.below(4 * n))
                .map(|_| (random.below(n), random.below(n), random.below(10) as u64))
                .collect();
            let want = check(n, &edges, 0, n - 1);
            assert_eq!(want, brute(n, &edges, 0, n - 1), "{edges:?}");
            stuck += usize::from(greedy::max_flow(n, &edges, 0, n - 1).0 < want);
        }
        assert_eq!(stuck, 10);
    }

    #[test]
    fn larger_networks_carry_their_own_proof() {
        let mut random = Random(7);
        let mut wet = 0;
        for _ in 0..60 {
            let n = 50 + random.below(150);
            let edges: Edges = (0..5 * n)
                .map(|_| {
                    (
                        random.below(n),
                        random.below(n),
                        1 + random.below(50) as u64,
                    )
                })
                .collect();
            wet += usize::from(check(n, &edges, 0, n - 1) > 0);
        }
        // U ostalim mrežama iz izvora ništa ne izlazi ili u ponor ništa ne ulazi.
        assert!(wet > 50, "{wet}");
    }

    /// Dugačak niz cevi: put je običan niz, pa dubina nije opasna.
    #[test]
    fn long_pipe() {
        let n = 200_000;
        let edges: Edges = (0..n - 1).map(|v| (v, v + 1, 3 + (v % 7) as u64)).collect();
        assert_eq!(check(n, &edges, 0, n - 1), 3);
    }

    /// Tvrdnja sa stranice: uz loš izbor puteva ima ih koliko i protoka.
    #[test]
    fn bad_choices_cost_as_many_paths_as_the_flow() {
        // Romb, srednja cev 1: zlonameran izbor ide naizmenično preko nje.
        let k = 1000;
        let mut left = [k, k, 1, k, k, 0]; // SA SB AB AT BT, i vraćanje BA
        let mut paths = 0;
        while left[0] + left[1] > 0 {
            if left[2] == 1 {
                left[0] -= 1; // S A B T
                left[4] -= 1;
                left[2] = 0;
                left[5] = 1;
            } else {
                left[1] -= 1; // S B A T, preko povratne
                left[3] -= 1;
                left[2] = 1;
                left[5] = 0;
            }
            paths += 1;
        }
        assert_eq!(paths, 2 * k);
    }

    /// Najveće uparivanje preko protoka, prema pokušaju svih mogućnosti.
    #[test]
    fn matching_is_a_flow_of_ones() {
        fn best(g: &[Vec<usize>], a: usize, used: u32) -> u64 {
            if a == g.len() {
                return 0;
            }
            let mut top = best(g, a + 1, used);
            for &b in &g[a] {
                if used >> b & 1 == 0 {
                    top = top.max(1 + best(g, a + 1, used | 1 << b));
                }
            }
            top
        }
        let mut random = Random(31);
        for _ in 0..300 {
            let (l, r) = (1 + random.below(6), 1 + random.below(6));
            let g: Vec<Vec<usize>> = (0..l)
                .map(|_| (0..r).filter(|_| random.below(3) == 0).collect())
                .collect();
            let (s, t) = (l + r, l + r + 1);
            let mut edges: Edges = (0..l).map(|a| (s, a, 1)).collect();
            edges.extend((0..r).map(|b| (l + b, t, 1)));
            for (a, list) in g.iter().enumerate() {
                edges.extend(list.iter().map(|&b| (a, l + b, 1)));
            }
            assert_eq!(check(l + r + 2, &edges, s, t), best(&g, 0, 0));
        }
    }
}
