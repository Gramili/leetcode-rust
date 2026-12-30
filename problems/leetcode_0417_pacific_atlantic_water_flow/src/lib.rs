//! LeetCode 417: Pacific Atlantic Water Flow.
//! https://leetcode.com/problems/pacific-atlantic-water-flow/
//!
//! Ostrvo je tabela visina. Pacifik je uz gornju i levu ivicu, a Atlantik
//! uz donju i desnu. Voda prelazi na susedno polje (gore, dole, levo,
//! desno) koje nije više. Vrati sva polja sa kojih voda stiže u oba
//! okeana, bilo kojim redom. Strane su od 1 do 200, visine od 0 do 100.000.

pub mod by_height;
pub mod from_coasts;
pub mod from_each_cell;
pub mod repeat_passes;

pub type Solver = fn(Vec<Vec<i32>>) -> Vec<Vec<i32>>;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    ("from_each_cell", from_each_cell::pacific_atlantic),
    ("repeat_passes", repeat_passes::pacific_atlantic),
    ("by_height", by_height::pacific_atlantic),
    ("from_coasts", from_coasts::pacific_atlantic),
];

/// Hodnik visine 1 između zidova visine 2, vijuga red po red i ima jedan
/// izlaz, gore levo. Vest o izlazu mora da pređe ceo hodnik.
pub fn winding(n: usize) -> Vec<Vec<i32>> {
    let open = |r: usize, c: usize| match r {
        0 => c == 1 && n > 2,
        _ if r + 1 >= n || c == 0 || c + 1 >= n => false,
        _ if r % 2 == 1 => true,
        // Prolaz ka narednom redu hodnika, čas desno, čas levo.
        _ => r + 2 < n && c == if r % 4 == 2 { n - 2 } else { 1 },
    };
    let row = |r| (0..n).map(|c| 2 - i32::from(open(r, c))).collect();
    (0..n).map(row).collect()
}

/// Udubljenje: obod visine 1, dno visine 0. Sa dna voda ne može nikud.
pub fn bowl(n: usize) -> Vec<Vec<i32>> {
    let rim = |r: usize, c: usize| r == 0 || c == 0 || r + 1 == n || c + 1 == n;
    let row = |r| (0..n).map(|c| i32::from(rim(r, c))).collect();
    (0..n).map(row).collect()
}

#[cfg(test)]
mod tests {
    use super::*;

    /// Redosled odgovora je proizvoljan, pa se poredi uređeno. Ponovljeno
    /// polje bi ostalo i posle uređivanja, i test bi pao.
    fn sorted(solve: Solver, heights: &[Vec<i32>]) -> Vec<Vec<i32>> {
        let mut out = solve(heights.to_vec());
        out.sort_unstable();
        out
    }

    fn check(heights: &[Vec<i32>], expected: &[Vec<i32>]) {
        for (name, solve) in SOLUTIONS {
            assert_eq!(sorted(solve, heights), expected, "{name}: {heights:?}");
        }
    }

    fn every_cell(rows: usize, cols: usize) -> Vec<Vec<i32>> {
        (0..rows as i32)
            .flat_map(|r| (0..cols as i32).map(move |c| vec![r, c]))
            .collect()
    }

    /// Nezavisno od rešenja: ko do koga stiže, preko svakog mogućeg
    /// posrednika (Floyd-Warshall nad da i ne).
    fn reference(heights: &[Vec<i32>]) -> Vec<Vec<i32>> {
        let (rows, cols) = (heights.len(), heights[0].len());
        let n = rows * cols;
        let (row, col) = (|i: usize| i / cols, |i: usize| i % cols);
        let near = |a, b| row(a).abs_diff(row(b)) + col(a).abs_diff(col(b)) <= 1;
        let high = |i: usize| heights[row(i)][col(i)];
        let mut flows: Vec<Vec<bool>> = (0..n)
            .map(|a| (0..n).map(|b| near(a, b) && high(b) <= high(a)).collect())
            .collect();
        for mid in 0..n {
            let through = flows[mid].clone();
            for from in flows.iter_mut().filter(|from| from[mid]) {
                for (to, &more) in from.iter_mut().zip(&through) {
                    *to |= more;
                }
            }
        }
        let pacific = |i: usize| row(i) == 0 || col(i) == 0;
        let atlantic = |i: usize| row(i) == rows - 1 || col(i) == cols - 1;
        (0..n)
            .filter(|&a| (0..n).any(|b| flows[a][b] && pacific(b)))
            .filter(|&a| (0..n).any(|b| flows[a][b] && atlantic(b)))
            .map(|a| vec![row(a) as i32, col(a) as i32])
            .collect()
    }

    fn cells(list: &[(i32, i32)]) -> Vec<Vec<i32>> {
        list.iter().map(|&(r, c)| vec![r, c]).collect()
    }

    #[test]
    fn leetcode_examples() {
        let heights = [
            vec![1, 2, 2, 3, 5],
            vec![3, 2, 3, 4, 4],
            vec![2, 4, 5, 3, 1],
            vec![6, 7, 1, 4, 5],
            vec![5, 1, 1, 2, 4],
        ];
        let expected = cells(&[(0, 4), (1, 3), (1, 4), (2, 2), (3, 0), (3, 1), (4, 0)]);
        check(&heights, &expected);
        check(&[vec![1]], &cells(&[(0, 0)]));
    }

    #[test]
    fn borders() {
        // Jedan red ili jedna kolona: svako polje dodiruje oba okeana.
        check(&[vec![3, 0, 9, 0, 3]], &every_cell(1, 5));
        let column = [vec![3], vec![0], vec![9], vec![0]];
        check(&column, &every_cell(4, 1));
        // Sve jednako: voda ide svuda.
        check(&vec![vec![7; 4]; 3], &every_cell(3, 4));
        check(&vec![vec![0; 3]; 3], &every_cell(3, 3));
        check(&vec![vec![100_000; 3]; 3], &every_cell(3, 3));
        // Dva reda: ugao gore levo i dole desno imaju samo po jedan okean.
        check(&[vec![0, 9], vec![9, 0]], &cells(&[(0, 1), (1, 0)]));
        // Dijagonala nije prolaz: sredina ne stiže nikud.
        let pit = [vec![0, 5, 0], vec![5, 1, 5], vec![0, 5, 0]];
        check(
            &pit,
            &cells(&[(0, 1), (0, 2), (1, 0), (1, 2), (2, 0), (2, 1)]),
        );
        // Zaravan koja jednim krajem stiže u Pacifik, a drugim u Atlantik.
        let flat = [vec![9, 9, 9, 9], vec![1, 4, 4, 1], vec![9, 9, 9, 9]];
        check(&flat, &reference(&flat));
        assert!(reference(&flat).contains(&vec![1, 1]) && reference(&flat).contains(&vec![1, 2]));
    }

    #[test]
    fn shapes() {
        assert_eq!(bowl(3), [[1, 1, 1], [1, 0, 1], [1, 1, 1]]);
        let expected = [
            [2, 1, 2, 2, 2, 2],
            [2, 1, 1, 1, 1, 2],
            [2, 2, 2, 2, 1, 2],
            [2, 1, 1, 1, 1, 2],
            [2, 2, 2, 2, 2, 2],
            [2, 2, 2, 2, 2, 2],
        ];
        let mut six = winding(6);
        // Kod parne strane pretposlednji red je zid.
        assert_eq!(six.pop().unwrap(), expected[5]);
        assert_eq!(six, expected[..5]);
        for n in 1..=7 {
            check(&winding(n), &reference(&winding(n)));
            check(&bowl(n), &reference(&bowl(n)));
        }
    }

    #[test]
    fn random() {
        let mut state = 0x9E37_79B9_7F4A_7C15_u64;
        let mut below = |limit: u64| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            (state >> 20) % limit
        };
        for _ in 0..3_000 {
            let (rows, cols) = (1 + below(6), 1 + below(6));
            // Malo različitih visina daje mnogo zaravni.
            let top = [2, 3, 5, 20, 100_001][below(5) as usize];
            let heights: Vec<Vec<i32>> = (0..rows)
                .map(|_| (0..cols).map(|_| below(top) as i32).collect())
                .collect();
            check(&heights, &reference(&heights));
        }
    }

    /// Najveća tabela. Obilazak sa svakog polja je izostavljen tamo gde bi
    /// trajao predugo: na kosini, u udubljenju i u hodniku.
    #[test]
    fn largest() {
        const N: usize = 200;
        let make = |high: fn(usize, usize) -> usize| -> Vec<Vec<i32>> {
            let row = |r| (0..N).map(|c| high(r, c) as i32).collect();
            (0..N).map(row).collect()
        };
        let mixed = make(|r, c| (r * 7_919 + c * 104_729) % 1_009);
        check(&mixed, &sorted(from_coasts::pacific_atlantic, &mixed));

        let fast = |heights: &[Vec<i32>], inside: &dyn Fn(usize, usize) -> bool| {
            let wanted = |cell: &Vec<i32>| inside(cell[0] as usize, cell[1] as usize);
            let expected: Vec<_> = every_cell(N, N).into_iter().filter(wanted).collect();
            for (name, solve) in &SOLUTIONS[1..] {
                assert!(sorted(*solve, heights) == expected, "{name}");
            }
        };
        // Kosina raste ka dole desno: svako polje stiže u Pacifik, a u
        // Atlantik samo ona na donjoj i desnoj ivici.
        fast(&make(|r, c| r + c), &|r, c| r == N - 1 || c == N - 1);
        // Odgovor čine tačno viša polja: obod udubljenja, zidovi hodnika.
        let (bowl, winding) = (bowl(N), winding(N));
        fast(&bowl, &|r, c| bowl[r][c] == 1);
        fast(&winding, &|r, c| winding[r][c] == 2);
    }

    /// Nijedno rešenje nije rekurzivno, pa i najveća zaravan prođe na
    /// stack-u od 64 KB.
    #[test]
    fn small_stack() {
        for (name, solve) in SOLUTIONS {
            let thread = std::thread::Builder::new().stack_size(64 << 10);
            let work = move || solve(vec![vec![5; 200]; 200]);
            let mut found = thread.spawn(work).unwrap().join().unwrap();
            found.sort_unstable();
            assert!(found == every_cell(200, 200), "{name}");
        }
    }
}
