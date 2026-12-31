//! Najjeftiniji put između dva polja na mapi sa zidovima i skupljim terenom:
//! Dijkstra bez znanja o cilju, pohlepna pretraga samo po proceni, i A*.

pub mod astar;
pub mod dijkstra;
pub mod greedy;

/// Mapa (cena ulaska, 0 je zid), start i cilj. Vraća cenu puta i broj
/// završenih polja, ili None ako puta nema.
pub type Solver = fn(&[Vec<u32>], (usize, usize), (usize, usize)) -> Option<(u32, usize)>;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
/// `greedy` nađe put kad god ga ima, ali ne mora da bude najjeftiniji.
pub const SOLUTIONS: [(&str, Solver); 3] = [
    ("dijkstra", dijkstra::cheapest),
    ("greedy", greedy::cheapest),
    ("astar", astar::cheapest),
];

#[cfg(test)]
mod tests {
    use super::*;
    use std::cmp::Reverse;
    use std::collections::BinaryHeap;

    type Cell = (usize, usize);

    /// Mapa iz teksta: `.` je cena 1, cifra je svoja cena, `#` zid, S i C.
    fn parse(text: &str) -> (Vec<Vec<u32>>, Cell, Cell) {
        let (mut start, mut goal) = ((0, 0), (0, 0));
        let map = text
            .split('/')
            .enumerate()
            .map(|(r, row)| {
                row.trim()
                    .chars()
                    .enumerate()
                    .map(|(c, x)| match x {
                        '#' => 0,
                        'S' => {
                            start = (r, c);
                            1
                        }
                        'C' => {
                            goal = (r, c);
                            1
                        }
                        '.' => 1,
                        _ => x.to_digit(10).unwrap(),
                    })
                    .collect()
            })
            .collect();
        (map, start, goal)
    }

    fn neighbours(map: &[Vec<u32>], (r, c): Cell) -> Vec<Cell> {
        [(-1, 0), (1, 0), (0, -1), (0, 1)]
            .iter()
            .filter_map(|&(dr, dc)| {
                let next = (r.checked_add_signed(dr)?, c.checked_add_signed(dc)?);
                (*map.get(next.0)?.get(next.1)? > 0).then_some(next)
            })
            .collect()
    }

    /// Bellman-Ford: popravljaj sva polja dok se nešto menja. Bez gomile.
    fn brute(map: &[Vec<u32>], start: Cell) -> Vec<Vec<Option<u32>>> {
        let mut dist = vec![vec![None; map[0].len()]; map.len()];
        dist[start.0][start.1] = Some(0);
        loop {
            let mut changed = false;
            for r in 0..map.len() {
                for c in 0..map[0].len() {
                    let Some(d) = dist[r][c] else { continue };
                    for (nr, nc) in neighbours(map, (r, c)) {
                        let new = d + map[nr][nc];
                        if dist[nr][nc].is_none_or(|old| new < old) {
                            dist[nr][nc] = Some(new);
                            changed = true;
                        }
                    }
                }
            }
            if !changed {
                return dist;
            }
        }
    }

    fn check(map: &[Vec<u32>], start: Cell, goal: Cell) {
        let want = brute(map, start)[goal.0][goal.1];
        let slow = dijkstra::cheapest(map, start, goal);
        let quick = astar::cheapest(map, start, goal);
        let rash = greedy::cheapest(map, start, goal);
        assert_eq!(slow.map(|x| x.0), want, "{map:?} {start:?} {goal:?}");
        assert_eq!(quick.map(|x| x.0), want, "{map:?} {start:?} {goal:?}");
        // Pohlepna nađe neki put tačno kad put postoji, i nikad jeftiniji.
        assert_eq!(rash.is_some(), want.is_some());
        if let (Some(slow), Some(quick), Some(rash)) = (slow, quick, rash) {
            assert!(rash.0 >= slow.0);
            // A* nikad ne završi više polja od Dijkstre.
            assert!(quick.1 <= slow.1, "{map:?} {start:?} {goal:?}");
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
    fn edge_cases() {
        // Start je cilj: ništa se ne plaća.
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(&[vec![7]], (0, 0), (0, 0)), Some((0, 1)), "{name}");
        }
        // Zid preko cele mape.
        let (map, s, g) = parse("S.#./..#C");
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(&map, s, g), None, "{name}");
        }
        // Jedan red i jedna kolona.
        let (map, s, g) = parse("S9.C");
        check(&map, s, g);
        let (map, s, g) = parse("S/9/./C");
        check(&map, s, g);
        // Cena ulaska u cilj se plaća, a starta ne.
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(&[vec![9, 5]], (0, 0), (0, 1)), Some((5, 2)), "{name}");
        }
        // Velike cene: zbir staje u u32.
        check(&[vec![1, 1_000_000_000, 1_000_000_000]], (0, 0), (0, 2));
    }

    #[test]
    fn random_maps() {
        let mut random = Random(0x2545_F491_4F6C_DD1D);
        let (mut found, mut wrong) = (0, 0);
        for _ in 0..3000 {
            let (rows, cols) = (1 + random.below(8), 1 + random.below(8));
            let walls = random.below(5);
            let map: Vec<Vec<u32>> = (0..rows)
                .map(|_| {
                    (0..cols)
                        .map(|_| {
                            if random.below(10) < walls {
                                0
                            } else {
                                1 + random.below(9) as u32
                            }
                        })
                        .collect()
                })
                .collect();
            let start = (random.below(rows), random.below(cols));
            let goal = (random.below(rows), random.below(cols));
            if map[start.0][start.1] == 0 || map[goal.0][goal.1] == 0 {
                continue;
            }
            check(&map, start, goal);
            let best = astar::cheapest(&map, start, goal).map(|x| x.0);
            found += usize::from(best.is_some());
            wrong += usize::from(greedy::cheapest(&map, start, goal).map(|x| x.0) != best);
        }
        assert!(
            found > 800 && wrong > 200,
            "{found} sa putem, {wrong} promašaja"
        );
    }

    /// Skup završenih polja iz teksta: sve sa g + h < cena, ništa iznad.
    #[test]
    fn finished_cells_follow_the_sum() {
        let mut random = Random(77);
        for _ in 0..300 {
            let map: Vec<Vec<u32>> = (0..9)
                .map(|_| (0..9).map(|_| 1 + random.below(5) as u32).collect())
                .collect();
            let (start, goal) = ((4, 2), (random.below(9), random.below(9)));
            let dist = brute(&map, start);
            let best = dist[goal.0][goal.1].unwrap();
            let count = |keep: &dyn Fn(u32) -> bool| {
                (0..81usize)
                    .filter(|i| {
                        let (r, c) = (i / 9, i % 9);
                        let h = (r.abs_diff(goal.0) + c.abs_diff(goal.1)) as u32;
                        keep(dist[r][c].unwrap() + h)
                    })
                    .count()
            };
            let (_, finished) = astar::cheapest(&map, start, goal).unwrap();
            assert!(count(&|f| f < best) < finished);
            assert!(finished <= count(&|f| f <= best));
        }
    }

    /// A* sa zadatom procenom, za tvrdnje o pogrešnim oblicima.
    /// `ties`: kod istog zbira prvo ono sa manjim h.
    fn with_guess(
        map: &[Vec<u32>],
        start: Cell,
        goal: Cell,
        ties: bool,
        guess: impl Fn(u32) -> u32,
    ) -> Option<(u32, usize)> {
        let h = |(r, c): Cell| guess((r.abs_diff(goal.0) + c.abs_diff(goal.1)) as u32);
        let mut dist = vec![vec![None; map[0].len()]; map.len()];
        let mut done = vec![vec![false; map[0].len()]; map.len()];
        let mut finished = 0;
        let mut heap = BinaryHeap::from([Reverse((h(start), 0, start, 0))]);
        dist[start.0][start.1] = Some(0);
        while let Some(Reverse((_, _, at, g))) = heap.pop() {
            if done[at.0][at.1] {
                continue;
            }
            done[at.0][at.1] = true;
            finished += 1;
            if at == goal {
                return Some((g, finished));
            }
            for next in neighbours(map, at) {
                let new = g + map[next.0][next.1];
                if dist[next.0][next.1].is_none_or(|old| new < old) {
                    dist[next.0][next.1] = Some(new);
                    let tie = if ties { h(next) } else { 0 };
                    heap.push(Reverse((new + h(next), tie, next, new)));
                }
            }
        }
        None
    }

    /// Prazna mapa: svako polje pravougaonika ima isti zbir, pa sve zavisi
    /// od toga ko je prvi među jednakima.
    #[test]
    fn ties_decide_on_an_empty_map() {
        let map = vec![vec![1; 100]; 100];
        let (start, goal) = ((0, 0), (99, 99));
        assert_eq!(astar::cheapest(&map, start, goal), Some((198, 199)));
        assert_eq!(
            with_guess(&map, start, goal, false, |h| h),
            Some((198, 10_000))
        );
        assert_eq!(dijkstra::cheapest(&map, start, goal), Some((198, 10_000)));
    }

    /// Procena nula je Dijkstra; prevelika je brža, a može da pogreši, i to
    /// najviše onoliko puta koliko je procena uvećana.
    #[test]
    fn inflated_guess_is_bounded() {
        let mut random = Random(5);
        let (mut wrong, mut worst) = (0, 1.0_f64);
        for _ in 0..500 {
            let map: Vec<Vec<u32>> = (0..12)
                .map(|_| (0..12).map(|_| 1 + random.below(9) as u32).collect())
                .collect();
            let (start, goal) = ((0, 0), (11, 11));
            let best = astar::cheapest(&map, start, goal).unwrap().0;
            assert_eq!(with_guess(&map, start, goal, true, |_| 0).unwrap().0, best);
            let got = with_guess(&map, start, goal, true, |h| 3 * h).unwrap().0;
            assert!(got >= best && got <= 3 * best);
            wrong += usize::from(got > best);
            worst = worst.max(f64::from(got) / f64::from(best));
        }
        assert!(wrong > 100, "{wrong}");
        assert!(worst < 2.0, "{worst}");
    }

    /// Cene sve pomnožene sa 10: put je isti, a procena je deset puta
    /// preslaba, pa A* završi tri četvrtine onoga što i Dijkstra.
    #[test]
    fn guess_must_know_the_cheapest_step() {
        let map = vec![vec![10; 60]; 60];
        let (start, goal) = ((30, 20), (30, 40));
        let weak = astar::cheapest(&map, start, goal).unwrap();
        let fixed = with_guess(&map, start, goal, true, |h| 10 * h).unwrap();
        let blind = dijkstra::cheapest(&map, start, goal).unwrap();
        assert_eq!((weak.0, fixed.0, blind.0), (200, 200, 200));
        assert_eq!(fixed.1, 21);
        assert_eq!((weak.1, blind.1), (599, 802));
    }
}
