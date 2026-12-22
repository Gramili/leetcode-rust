//! Najjeftiniji putevi između svih parova čvorova, u usmerenom grafu.
//! Cene smeju da budu negativne, a negativan krug je greška i vraća se čvor na njemu.

pub mod doubling;
pub mod floyd;
pub mod johnson;

pub use floyd::NO_PATH;

pub type Edge = (usize, usize, i32);
/// Ravna matrica cena i ravna matrica sledećeg koraka, obe red po red.
pub type Paths = (Vec<i32>, Vec<u32>);
pub type Solver = fn(usize, &[Edge]) -> Result<Paths, usize>;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 3] = [
    ("doubling", doubling::all_pairs),
    ("floyd", floyd::all_pairs),
    ("johnson", johnson::all_pairs),
];

/// Polazište: Bellman-Ford za svaki cilj, po obrnutim ivicama, pa svaki cilj popuni jednu
/// kolonu. Nema svoju scenu na stranici, a meri se da bi se videlo kada je dovoljan.
/// Pretpostavlja da negativnog kruga nema.
pub fn bellman_for_each(n: usize, edges: &[Edge]) -> Paths {
    let mut all = vec![NO_PATH; n * n];
    let mut next = vec![u32::MAX; n * n];
    for goal in 0..n {
        let mut dist = vec![NO_PATH; n];
        dist[goal] = 0;
        for _ in 1..n {
            let mut changed = false;
            for &(u, v, w) in edges {
                if dist[v] != NO_PATH && dist[v] + w < dist[u] {
                    dist[u] = dist[v] + w;
                    next[u * n + goal] = v as u32;
                    changed = true;
                }
            }
            if !changed {
                break;
            }
        }
        for (v, &d) in dist.iter().enumerate() {
            all[v * n + goal] = d;
        }
    }
    (all, next)
}

/// Izabrano rešenje bez matrice sledećeg koraka. Za merenje: koliko košta ispis puta.
pub fn costs_only(n: usize, edges: &[Edge]) -> Vec<i32> {
    let mut dist = matrix(n, edges);
    let mut row_k = vec![0; n];
    for k in 0..n {
        row_k.copy_from_slice(&dist[k * n..(k + 1) * n]);
        for i in 0..n {
            let to_k = dist[i * n + k];
            if to_k == NO_PATH {
                continue;
            }
            for (d, &from_k) in dist[i * n..(i + 1) * n].iter_mut().zip(&row_k) {
                let sum = match from_k {
                    NO_PATH => NO_PATH,
                    cost => to_k + cost,
                };
                *d = sum.min(*d);
            }
        }
    }
    dist
}

/// Početna matrica cena, zajednička oblicima ispod.
pub fn matrix(n: usize, edges: &[Edge]) -> Vec<i32> {
    let mut dist = vec![NO_PATH; n * n];
    for v in 0..n {
        dist[v * n + v] = 0;
    }
    for &(u, v, w) in edges {
        dist[u * n + v] = dist[u * n + v].min(w);
    }
    dist
}

/// Ista tri broja u istom koraku k, ali se unutra ide niz kolonu: tačno je, samo skače po
/// memoriji. Za merenje, sa matricom sledećeg koraka, kao i izabrano rešenje.
pub fn by_columns(n: usize, edges: &[Edge]) -> Paths {
    let mut dist = matrix(n, edges);
    let mut next = first_steps(n, edges);
    for k in 0..n {
        for j in 0..n {
            let from_k = dist[k * n + j];
            if from_k == NO_PATH {
                continue;
            }
            for i in 0..n {
                let to_k = dist[i * n + k];
                if to_k != NO_PATH && to_k + from_k < dist[i * n + j] {
                    dist[i * n + j] = to_k + from_k;
                    next[i * n + j] = next[i * n + k];
                }
            }
        }
    }
    (dist, next)
}

/// Isti redosled kao izabrano rešenje, ali sa `if` i upisom samo kad je bolje. Za merenje.
pub fn with_branch(n: usize, edges: &[Edge]) -> Paths {
    let mut dist = matrix(n, edges);
    let mut next = first_steps(n, edges);
    for k in 0..n {
        for i in 0..n {
            let to_k = dist[i * n + k];
            if to_k == NO_PATH {
                continue;
            }
            for j in 0..n {
                let from_k = dist[k * n + j];
                if from_k != NO_PATH && to_k + from_k < dist[i * n + j] {
                    dist[i * n + j] = to_k + from_k;
                    next[i * n + j] = next[i * n + k];
                }
            }
        }
    }
    (dist, next)
}

/// Kako se najčešće napiše: vektor vektora i `Option` u svakom polju. Za merenje.
pub type Cell = Option<(i64, usize)>;
pub fn nested(n: usize, edges: &[Edge]) -> Vec<Vec<Cell>> {
    let mut best: Vec<Vec<Cell>> = vec![vec![None; n]; n];
    for (v, row) in best.iter_mut().enumerate() {
        row[v] = Some((0, v));
    }
    for &(u, v, w) in edges {
        if best[u][v].is_none_or(|(d, _)| i64::from(w) < d) {
            best[u][v] = Some((i64::from(w), v));
        }
    }
    for k in 0..n {
        for i in 0..n {
            for j in 0..n {
                let (Some((a, step)), Some((b, _))) = (best[i][k], best[k][j]) else {
                    continue;
                };
                if best[i][j].is_none_or(|(d, _)| a + b < d) {
                    best[i][j] = Some((a + b, step));
                }
            }
        }
    }
    best
}

fn first_steps(n: usize, edges: &[Edge]) -> Vec<u32> {
    let mut next = vec![u32::MAX; n * n];
    for &(u, v, _) in edges {
        if u != v {
            next[u * n + v] = v as u32;
        }
    }
    next
}

/// Ko do koga može da stigne: isti algoritam nad bitovima, 64 cilja u jednoj reči.
pub fn closure(n: usize, edges: &[Edge]) -> Vec<Vec<u64>> {
    let mut reach = vec![vec![0u64; n.div_ceil(64)]; n];
    for (v, row) in reach.iter_mut().enumerate() {
        row[v / 64] |= 1 << (v % 64);
    }
    for &(u, v, _) in edges {
        reach[u][v / 64] |= 1 << (v % 64);
    }
    for k in 0..n {
        let row_k = reach[k].clone();
        for row in &mut reach {
            // Ko stiže do k, stiže i svuda gde stiže k.
            if row[k / 64] >> (k % 64) & 1 == 1 {
                for (word, &more) in row.iter_mut().zip(&row_k) {
                    *word |= more;
                }
            }
        }
    }
    reach
}

/// Pogrešni redosledi petlji sa stranice: `turns` puta cela trostruka petlja. **Nisu rešenja.**
pub fn wrong_order(n: usize, edges: &[Edge], k_inner: bool, turns: usize) -> Vec<i32> {
    let mut dist = matrix(n, edges);
    for _ in 0..turns {
        for i in 0..n {
            for a in 0..n {
                for b in 0..n {
                    // k_inner: i, j, k. Inače: i, k, j.
                    let (j, k) = if k_inner { (a, b) } else { (b, a) };
                    let (x, y) = (dist[i * n + k], dist[k * n + j]);
                    if x != NO_PATH && y != NO_PATH {
                        dist[i * n + j] = dist[i * n + j].min(x + y);
                    }
                }
            }
        }
    }
    dist
}

#[cfg(test)]
mod tests {
    use super::*;

    /// Početni primer na stranici: A, B, C, D, E su 0 do 4.
    const PAGE: [Edge; 7] = [
        (0, 1, 9),
        (0, 2, 1),
        (1, 4, 2),
        (2, 3, -2),
        (2, 4, 5),
        (3, 1, 2),
        (4, 1, 7),
    ];

    /// Sve staze bez ponavljanja čvorova od `trail[0]`: najmanja cena do svakog čvora, i čvorovi
    /// negativnih krugova. Bez matrice i bez popravljanja, dakle nije isti algoritam.
    fn walk(edges: &[Edge], trail: &mut Vec<(usize, i32)>, best: &mut [i32], bad: &mut [bool]) {
        let &(u, d) = trail.last().unwrap();
        best[u] = best[u].min(d);
        for &(a, v, w) in edges {
            if a != u {
                continue;
            }
            if let Some(at) = trail.iter().position(|&(x, _)| x == v) {
                if d + w < trail[at].1 {
                    trail[at..].iter().for_each(|&(x, _)| bad[x] = true);
                }
            } else {
                trail.push((v, d + w));
                walk(edges, trail, best, bad);
                trail.pop();
            }
        }
    }

    /// Cene svih parova, i koji su čvorovi na nekom negativnom krugu.
    fn brute(n: usize, edges: &[Edge]) -> (Vec<i32>, Vec<bool>) {
        let (mut all, mut bad) = (Vec::new(), vec![false; n]);
        for start in 0..n {
            let mut best = vec![NO_PATH; n];
            walk(edges, &mut vec![(start, 0)], &mut best, &mut bad);
            all.extend(best);
        }
        (all, bad)
    }

    /// Put po matrici sledećeg koraka mora da se završi i da košta koliko piše.
    fn check_paths(n: usize, edges: &[Edge], paths: &Paths, about: &str) {
        let direct = matrix(n, edges);
        for from in 0..n {
            for to in 0..n {
                let (mut at, mut sum, mut steps) = (from, 0, 0);
                if paths.0[from * n + to] == NO_PATH {
                    assert_eq!(floyd::path(n, paths, from, to), None, "{about}");
                    continue;
                }
                while at != to {
                    let next = paths.1[at * n + to] as usize;
                    assert_ne!(direct[at * n + next], NO_PATH, "{about}");
                    sum += direct[at * n + next];
                    steps += 1;
                    assert!(steps < n, "{about}: put {from}→{to} se vrti ukrug");
                    at = next;
                }
                assert_eq!(sum, paths.0[from * n + to], "{about}: {from}→{to}");
                let path = floyd::path(n, paths, from, to).unwrap();
                assert_eq!(path.len(), steps + 1, "{about}");
            }
        }
    }

    fn check(n: usize, edges: &[Edge]) -> bool {
        let (want, bad) = brute(n, edges);
        let cycle = bad.contains(&true);
        for (name, solve) in SOLUTIONS {
            let about = format!("{name}: n={n} edges={edges:?}");
            match solve(n, edges) {
                Ok(paths) => {
                    assert!(!cycle, "{about}: krug nije prijavljen");
                    assert_eq!(paths.0, want, "{about}");
                    check_paths(n, edges, &paths, &about);
                }
                Err(v) if name == "doubling" => {
                    // Obilazak kroz v sme da svrati na krug, pa v ne mora baš da bude na njemu.
                    let back = |x: usize| want[v * n + x] != NO_PATH && want[x * n + v] != NO_PATH;
                    assert!((0..n).any(|x| bad[x] && back(x)), "{about}: {v}");
                }
                Err(v) => assert!(bad[v], "{about}: {v} nije na negativnom krugu"),
            }
        }
        if !cycle {
            for paths in [
                bellman_for_each(n, edges),
                by_columns(n, edges),
                with_branch(n, edges),
            ] {
                assert_eq!(paths.0, want);
                check_paths(n, edges, &paths, "oblik za merenje");
            }
            assert_eq!(costs_only(n, edges), want);
            let flat = |row: &Vec<Cell>| {
                row.iter()
                    .map(|c| c.map_or(NO_PATH, |(d, _)| d as i32))
                    .collect::<Vec<_>>()
            };
            assert_eq!(
                nested(n, edges).iter().flat_map(flat).collect::<Vec<_>>(),
                want
            );
            // Zatvorenje kaže isto što i „cena postoji“.
            let reach = closure(n, edges);
            for i in 0..n {
                for j in 0..n {
                    let bit = reach[i][j / 64] >> (j % 64) & 1 == 1;
                    assert_eq!(bit, want[i * n + j] != NO_PATH);
                }
            }
        }
        cycle
    }

    /// Mala deterministička slučajnost, da testovi ostanu isti pri svakom pokretanju.
    fn next(seed: &mut u64) -> u64 {
        *seed = seed
            .wrapping_mul(6_364_136_223_846_793_005)
            .wrapping_add(1_442_695_040_888_963_407);
        *seed >> 33
    }

    /// `low` je najmanja cena, a cena ima `span` mogućnosti.
    fn random(seed: &mut u64, n: usize, count: usize, low: i32, span: u64) -> Vec<Edge> {
        (0..count)
            .map(|_| {
                let (u, v) = (next(seed) as usize % n, next(seed) as usize % n);
                (u, v, (next(seed) % span) as i32 + low)
            })
            .collect()
    }

    #[test]
    fn page_example() {
        check(5, &PAGE);
        let paths = floyd::all_pairs(5, &PAGE).unwrap();
        assert_eq!(paths.0[4], 3);
        assert_eq!(floyd::path(5, &paths, 0, 4).unwrap(), [0, 2, 3, 1, 4]);
    }

    /// Tvrdnje sa stranice o pogrešnom redosledu, polje po polje.
    #[test]
    fn wrong_orders_on_page_example() {
        let right = floyd::all_pairs(5, &PAGE).unwrap().0;
        let wrong = |k_inner| -> Vec<(usize, i32, i32)> {
            let got = wrong_order(5, &PAGE, k_inner, 1);
            (0..25)
                .filter(|&c| got[c] != right[c])
                .map(|c| (c, got[c], right[c]))
                .collect()
        };
        // i, j, k: A→B ostaje 9 umesto 1, i zato A→E 6 umesto 3.
        assert_eq!(wrong(true), [(1, 9, 1), (4, 6, 3)]);
        // i, k, j: A→E je 6 umesto 3, C→E je 5 umesto 2.
        assert_eq!(wrong(false), [(4, 6, 3), (14, 5, 2)]);
    }

    /// Ponavljanje popravi pogrešan redosled: i, j, k posle tri puta, a i, k, j posle dva.
    #[test]
    fn wrong_order_is_fixed_by_repeating() {
        let mut seed = 3;
        let mut failed = [0; 2];
        for _ in 0..20_000 {
            let n = 2 + (next(&mut seed) % 9) as usize;
            let edges = random(&mut seed, n, 2 * n, 1, 20);
            let right = floyd::all_pairs(n, &edges).unwrap().0;
            assert_eq!(wrong_order(n, &edges, true, 3), right);
            assert_eq!(wrong_order(n, &edges, false, 2), right);
            failed[0] += usize::from(wrong_order(n, &edges, true, 1) != right);
            failed[1] += usize::from(wrong_order(n, &edges, false, 1) != right);
        }
        assert!(failed.iter().all(|&f| f > 5_000), "{failed:?}");
    }

    #[test]
    fn edge_cases() {
        assert!(!check(1, &[]));
        assert!(!check(3, &[]));
        // Petlja: negativna je krug, ostale ne menjaju nulu na dijagonali.
        assert!(check(1, &[(0, 0, -1)]));
        assert!(!check(2, &[(0, 0, 3), (1, 1, 0), (0, 1, 2)]));
        // Više ivica između istih čvorova, najjeftinija u sredini.
        assert!(!check(2, &[(0, 1, 5), (0, 1, -2), (0, 1, 3)]));
        // Krug sa zbirom nula nije greška.
        assert!(!check(3, &[(0, 1, 2), (1, 2, -3), (2, 0, 1)]));
        // Krug koji koristi svih n čvorova.
        assert!(check(4, &[(0, 1, 1), (1, 2, 1), (2, 3, 1), (3, 0, -4)]));
        // Negativna ivica iza nedostupnog čvora ne sme da napravi „put“.
        assert!(!check(3, &[(0, 1, -5), (2, 1, -7)]));
        for (_, solve) in SOLUTIONS {
            assert!(solve(0, &[]).unwrap().0.is_empty());
        }
    }

    #[test]
    fn random_small_graphs() {
        let mut seed = 42;
        let mut cycles = 0;
        for round in 0..30_000 {
            let n = 1 + (next(&mut seed) % 6) as usize;
            let count = (next(&mut seed) % (3 * n as u64 + 1)) as usize;
            // Svaki treći ima mnogo nula, jer krugovi nule umeju da zavrte ispis puta.
            let (low, span) = [(-3, 14), (-1, 12), (-1, 4)][round % 3];
            cycles += usize::from(check(n, &random(&mut seed, n, count, low, span)));
        }
        assert!((3_000..25_000).contains(&cycles), "krugova: {cycles}");
    }

    /// Nule i visine: mnogo jednakih puteva i krugova nule, na većim grafovima.
    #[test]
    fn larger_graphs_agree() {
        let mut seed = 9;
        for round in 0..300 {
            let n = 10 + (next(&mut seed) % 40) as usize;
            let height: Vec<i32> = (0..n).map(|_| (next(&mut seed) % 50) as i32).collect();
            let span = [2, 5, 100][round % 3];
            let count = n * [2, 4, 12][round / 3 % 3];
            let mut edges = random(&mut seed, n, count, 0, span);
            for (u, v, w) in &mut edges {
                *w += height[*u] - height[*v];
            }
            let want = bellman_for_each(n, &edges).0;
            for (name, solve) in SOLUTIONS {
                let paths = solve(n, &edges).unwrap();
                assert_eq!(paths.0, want, "{name}");
                check_paths(n, &edges, &paths, name);
            }
        }
    }

    /// Bez zaustavljanja na negativnoj dijagonali cene rastu eksponencijalno i prekorače svaki
    /// tip. Graf: ivica cene -1 između svaka dva od 30 čvorova.
    #[test]
    fn values_explode_without_stopping() {
        let n = 30;
        let mut dist = vec![-1.0f64; n * n];
        for v in 0..n {
            dist[v * n + v] = 0.0;
        }
        let mut passed = [None; 2];
        for k in 0..n {
            for i in 0..n {
                for j in 0..n {
                    dist[i * n + j] = dist[i * n + j].min(dist[i * n + k] + dist[k * n + j]);
                }
            }
            for (at, bits) in passed.iter_mut().zip([31, 63]) {
                if at.is_none() && dist.iter().any(|&d| d < -(2f64.powi(bits))) {
                    *at = Some(k + 1);
                }
            }
        }
        // Posle 13 koraka je prekoračen i32, a posle 25 i i64.
        assert_eq!(passed, [Some(13), Some(25)]);
        let edges: Vec<Edge> = (0..n * n)
            .filter(|c| c / n != c % n)
            .map(|c| (c / n, c % n, -1))
            .collect();
        assert_eq!(floyd::all_pairs(n, &edges).unwrap_err(), 0);
    }

    /// Da je u poređenju `<=`, krug sa zbirom nula bi zavrteo ispis puta.
    #[test]
    fn strict_comparison_matters_for_paths() {
        let loops = |n: usize, edges: &[Edge]| {
            let (mut dist, mut next) = (matrix(n, edges), first_steps(n, edges));
            for k in 0..n {
                for i in 0..n {
                    for j in 0..n {
                        let sum = dist[i * n + k] + dist[k * n + j];
                        if dist[i * n + k].max(dist[k * n + j]) != NO_PATH && sum <= dist[i * n + j]
                        {
                            dist[i * n + j] = sum;
                            next[i * n + j] = next[i * n + k];
                        }
                    }
                }
            }
            (0..n * n).any(|c| {
                let (mut at, to, mut steps) = (c / n, c % n, 0);
                while dist[c] != NO_PATH && at != to && steps <= n {
                    steps += 1;
                    let Some(&step) = next.get(at * n + to).filter(|&&s| s != u32::MAX) else {
                        return true;
                    };
                    at = step as usize;
                }
                steps > n
            })
        };
        // Primer sa stranice: A i B su povezani nulama, a oba idu u C za 5.
        let edges = [(0, 1, 0), (1, 0, 0), (0, 2, 5), (1, 2, 5)];
        assert!(loops(3, &edges));
        assert!(!check(3, &edges));
    }
}
