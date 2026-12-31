//! Grupe čvorova koji se međusobno dosežu (strongly connected components)
//! u usmerenom grafu. Graf je spisak suseda: `graph[u]` su čvorovi u koje
//! iz `u` vodi strelica.

pub mod both_ways;
pub mod kosaraju;
pub mod recursive;
pub mod tarjan;

pub type Solver = fn(&[Vec<usize>]) -> Vec<Vec<usize>>;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    ("both_ways", both_ways::groups),
    ("kosaraju", kosaraju::groups),
    ("recursive", recursive::groups),
    ("tarjan", tarjan::groups),
];

#[cfg(test)]
mod tests {
    use super::*;

    type Graph = Vec<Vec<usize>>;

    /// Slova od A, pa parovi „AB“: strelica od A ka B.
    fn from_text(n: usize, edges: &str) -> Graph {
        let mut g = vec![Vec::new(); n];
        for e in edges.split_whitespace() {
            let b = e.as_bytes();
            g[(b[0] - b'A') as usize].push((b[1] - b'A') as usize);
        }
        for list in &mut g {
            list.sort_unstable();
        }
        g
    }

    /// Početni primer stranice.
    fn page() -> Graph {
        from_text(9, "AB BC CD DB AE EF FE FC EG GH HG HI IH")
    }

    /// Ko koga doseže, u tri petlje (Floyd-Warshall nad da/ne).
    fn closure(g: &Graph) -> Vec<Vec<bool>> {
        let n = g.len();
        let mut r = vec![vec![false; n]; n];
        for u in 0..n {
            r[u][u] = true;
            for &v in &g[u] {
                r[u][v] = true;
            }
        }
        for k in 0..n {
            for i in 0..n {
                for j in 0..n {
                    r[i][j] |= r[i][k] && r[k][j];
                }
            }
        }
        r
    }

    /// Grupe uređene po najmanjem članu, da bi mogle da se porede.
    fn sorted(mut groups: Vec<Vec<usize>>) -> Vec<Vec<usize>> {
        for g in &mut groups {
            g.sort_unstable();
        }
        groups.sort();
        groups
    }

    fn brute(g: &Graph) -> Vec<Vec<usize>> {
        let r = closure(g);
        let mut out: Vec<Vec<usize>> = (0..g.len())
            .map(|u| (0..g.len()).filter(|&v| r[u][v] && r[v][u]).collect())
            .collect();
        out.sort();
        out.dedup();
        out
    }

    /// Redni broj grupe za svaki čvor.
    fn place(n: usize, groups: &[Vec<usize>]) -> Vec<usize> {
        let mut at = vec![0; n];
        for (i, group) in groups.iter().enumerate() {
            for &v in group {
                at[v] = i;
            }
        }
        at
    }

    fn check(g: &Graph) {
        let want = brute(g);
        for (name, solve) in SOLUTIONS {
            assert_eq!(sorted(solve(g)), want, "{name}: {g:?}");
        }
        // Sopstveni stek ide potpuno istim redom kao rekurzija.
        let groups = tarjan::groups(g);
        assert_eq!(groups, recursive::groups(g));
        // Tarjan: strelica vodi u istu ili raniju grupu. Kosaraju: obrnuto.
        let (t, k) = (
            place(g.len(), &groups),
            place(g.len(), &kosaraju::groups(g)),
        );
        for u in 0..g.len() {
            for &v in &g[u] {
                assert!(t[u] >= t[v] && k[u] <= k[v], "{g:?}");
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
        let g = page();
        check(&g);
        let letters = |groups: Vec<Vec<usize>>| -> Vec<String> {
            groups
                .iter()
                .map(|x| x.iter().map(|&v| (b'A' + v as u8) as char).collect())
                .collect()
        };
        assert_eq!(letters(tarjan::groups(&g)), ["DCB", "IHG", "FE", "A"]);
        assert_eq!(letters(kosaraju::groups(&g)), ["A", "EF", "GHI", "BDC"]);
    }

    #[test]
    fn edge_cases() {
        check(&vec![]);
        check(&from_text(1, ""));
        check(&from_text(5, ""));
        // Strelica u samog sebe i ista strelica dvaput.
        check(&from_text(2, "AA AB AB"));
        // Jedan krug kroz sve, i svako sa svakim.
        check(&from_text(5, "AB BC CD DE EA"));
        check(&(0..6).map(|_| (0..6).collect()).collect());
    }

    /// Svi usmereni grafovi na 4 čvora, sa strelicama u samog sebe (2^16).
    #[test]
    fn exhaustive_small_graphs() {
        for mask in 0u32..1 << 16 {
            let mut g = vec![Vec::new(); 4];
            for k in (0..16).filter(|k| mask >> k & 1 == 1) {
                g[k / 4].push(k % 4);
            }
            check(&g);
        }
    }

    #[test]
    fn random_graphs() {
        let mut random = Random(0x2545_F491_4F6C_DD1D);
        let mut sizes = vec![0; 3];
        for _ in 0..800 {
            let n = 2 + random.below(30);
            let mut g = vec![Vec::new(); n];
            for _ in 0..random.below(3 * n) {
                g[random.below(n)].push(random.below(n));
            }
            check(&g);
            let count = tarjan::groups(&g).len();
            sizes[if count == n {
                0
            } else {
                1 + usize::from(count > 2)
            }] += 1;
        }
        assert!(sizes.iter().all(|&s| s > 5), "{sizes:?}");
    }

    /// Lanac od milion čvorova: rekurzija bi prepunila stack.
    #[test]
    fn long_chain_on_own_stack() {
        let n = 1_000_000;
        let mut g: Graph = (0..n - 1).map(|v| vec![v + 1]).collect();
        g.push(vec![]);
        assert_eq!(tarjan::groups(&g).len(), n);
        assert_eq!(kosaraju::groups(&g).len(), n);
        // Jedna strelica nazad, i svi su jedna grupa.
        g[n - 1].push(0);
        assert_eq!(tarjan::groups(&g).len(), 1);
        assert_eq!(kosaraju::groups(&g).len(), 1);
    }

    // Tvrdnje sa stranice o drugačijim oblicima.

    /// Tarjan sa izmenama. `guard`: gleda se samo čvor na steku.
    /// `by_low`: preko strelice nazad se uzima `low[v]`, a ne `entered[v]`.
    /// Vraća grupe, brojeve ulaska i `low`.
    fn variant(g: &Graph, guard: bool, by_low: bool) -> (Vec<Vec<usize>>, Vec<usize>, Vec<usize>) {
        struct S<'a> {
            g: &'a Graph,
            guard: bool,
            by_low: bool,
            entered: Vec<usize>,
            low: Vec<usize>,
            stack: Vec<usize>,
            clock: usize,
            groups: Vec<Vec<usize>>,
        }
        fn visit(s: &mut S, u: usize) {
            s.clock += 1;
            s.entered[u] = s.clock;
            s.low[u] = s.clock;
            s.stack.push(u);
            for &v in &s.g[u] {
                if s.entered[v] == 0 {
                    visit(s, v);
                    s.low[u] = s.low[u].min(s.low[v]);
                } else if !s.guard || s.stack.contains(&v) {
                    let seen = if s.by_low { s.low[v] } else { s.entered[v] };
                    s.low[u] = s.low[u].min(seen);
                }
            }
            if s.low[u] == s.entered[u] {
                let at = s.stack.iter().position(|&v| v == u).unwrap();
                let group = s.stack.split_off(at);
                s.groups.push(group);
            }
        }
        let n = g.len();
        let mut s = S {
            g,
            guard,
            by_low,
            entered: vec![0; n],
            low: vec![0; n],
            stack: vec![],
            clock: 0,
            groups: vec![],
        };
        for u in 0..n {
            if s.entered[u] == 0 {
                visit(&mut s, u);
            }
        }
        (s.groups, s.entered, s.low)
    }

    /// Bez provere steka se E i F, umesto kao svoja grupa, pripoje čvoru A.
    #[test]
    fn without_the_guard_groups_merge() {
        let (groups, _, _) = variant(&page(), false, false);
        assert_eq!(
            sorted(groups),
            [vec![0, 4, 5], vec![1, 2, 3], vec![6, 7, 8]]
        );
    }

    /// `low` nije oznaka grupe: G, H i I su zajedno, a I ima drugačiji broj.
    #[test]
    fn low_is_not_a_group_id() {
        let (_, entered, low) = variant(&page(), true, false);
        assert_eq!(entered, [1, 2, 3, 4, 5, 6, 7, 8, 9]);
        assert_eq!(low, [1, 2, 2, 2, 5, 5, 7, 7, 8]);
    }

    /// `low[v]` umesto `entered[v]` ne kvari grupe, na svim grafovima do 4.
    #[test]
    fn low_instead_of_entered_gives_the_same_groups() {
        for mask in 0u32..1 << 16 {
            let mut g = vec![Vec::new(); 4];
            for k in (0..16).filter(|k| mask >> k & 1 == 1) {
                g[k / 4].push(k % 4);
            }
            assert_eq!(variant(&g, true, true).0, variant(&g, true, false).0);
        }
    }

    /// Mostovi neusmerenog grafa istim brojem: `low[v] > entered[u]`.
    fn bridges(g: &Graph) -> Vec<(usize, usize)> {
        fn visit(
            g: &Graph,
            u: usize,
            from: usize,
            num: &mut (Vec<usize>, Vec<usize>, usize),
            out: &mut Vec<(usize, usize)>,
        ) {
            num.2 += 1;
            num.0[u] = num.2;
            num.1[u] = num.2;
            for &v in &g[u] {
                if v == from {
                    continue;
                }
                if num.0[v] == 0 {
                    visit(g, v, u, num, out);
                    num.1[u] = num.1[u].min(num.1[v]);
                    if num.1[v] > num.0[u] {
                        out.push((u.min(v), u.max(v)));
                    }
                } else {
                    num.1[u] = num.1[u].min(num.0[v]);
                }
            }
        }
        let mut num = (vec![0; g.len()], vec![0; g.len()], 0);
        let mut out = vec![];
        for u in 0..g.len() {
            if num.0[u] == 0 {
                visit(g, u, usize::MAX, &mut num, &mut out);
            }
        }
        out.sort();
        out
    }

    #[test]
    fn bridges_match_removal() {
        // Primer iz taba „Dublje“: trougao ABC, most CD, trougao DEF.
        let page = from_text(6, "AB BA BC CB AC CA CD DC DE ED EF FE DF FD");
        assert_eq!(bridges(&page), [(2, 3)]);
        let mut random = Random(99);
        for _ in 0..500 {
            let n = 2 + random.below(8);
            let mut g = vec![Vec::new(); n];
            let mut edges = vec![];
            for a in 0..n {
                for b in a + 1..n {
                    if random.below(3) == 0 {
                        g[a].push(b);
                        g[b].push(a);
                        edges.push((a, b));
                    }
                }
            }
            let want: Vec<(usize, usize)> = edges
                .iter()
                .copied()
                .filter(|&(a, b)| {
                    let mut cut = g.clone();
                    cut[a].retain(|&v| v != b);
                    cut[b].retain(|&v| v != a);
                    !closure(&cut)[a][b]
                })
                .collect();
            assert_eq!(bridges(&g), want);
        }
    }
}
