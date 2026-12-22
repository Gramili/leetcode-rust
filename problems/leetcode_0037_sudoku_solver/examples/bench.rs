//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0037_sudoku_solver --example bench`
//!
//! Tri rasporeda ulaza, gde je n broj praznih polja. Svaka tabla ima tačno
//! jedno rešenje, kao što zadatak garantuje:
//! - `usual`: iz rešene table se nasumično brišu cifre;
//! - `hard`: table poznate po težini i table sa samo 17 zadatih cifara,
//!   svaka u više oblika (druge cifre, zamenjeni redovi i kolone);
//! - `against`: tabla smišljena protiv pretrage redom, jer njen prvi red u
//!   rešenju glasi 987654321. Manji n znači da su gornji redovi već upisani.
//!
//! Prva dva rasporeda u svakom merenju prolaze kroz više različitih tabli,
//! da procesor ne nauči jednu napamet.

use leetcode_0037_sudoku_solver::{SOLUTIONS, Solver, propagation};
use std::hint::black_box;
use std::time::{Duration, Instant};

const ROUNDS: usize = 15;

type Board = Vec<Vec<char>>;

const AGAINST: &str =
    "..............3.85..1.2.......5.7.....4...1...9.......5......73..2.1........4...9";

/// Poznate teške table, po broju praznih polja.
const HARD: [(usize, &[&str]); 3] = [
    (
        58,
        &[
            "1....7.9..3..2...8..96..5....53..9...1..8...26....4...3......1..4......7..7...3..",
            "..53.....8......2..7..1.5..4....53...1..7...6..32...8..6.5....9..4....3......97..",
        ],
    ),
    (
        60,
        &[
            "8..........36......7..9.2...5...7.......457.....1...3...1....68..85...1..9....4..",
            ".......39.....1..5..3.5.8....8.9...6.7...2...1..4.......9.8..5..2....6..4..7.....",
            "1.......2.9.4...5...6...7...5.9.3.......7.......85..4.7.....6...3...9.8...2.....1",
        ],
    ),
    (
        64,
        &[
            "4.....8.5.3..........7......2.....6.....8.4......1.......6.3.7.5..2.....1.4......",
            ".......1.4.........2...........5.4.7..8...3....1.9....3..4..2...5.1........8.6...",
            ".......12....35......6...7.7.....3.....4..8..1...........12.....8.....4..5....6..",
        ],
    ),
];

struct Rng(u64);

impl Rng {
    fn below(&mut self, limit: usize) -> usize {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        ((self.0 >> 33) % limit as u64) as usize
    }

    fn shuffle<T>(&mut self, items: &mut [T]) {
        for i in (1..items.len()).rev() {
            items.swap(i, self.below(i + 1));
        }
    }

    /// Redosled redova (ili kolona) koji čuva pravila: mešaju se tri trake,
    /// pa redovi unutar svake od njih.
    fn lines(&mut self) -> Vec<usize> {
        let mut bands = [0, 1, 2];
        self.shuffle(&mut bands);
        bands
            .iter()
            .flat_map(|band| {
                let mut lines = [band * 3, band * 3 + 1, band * 3 + 2];
                self.shuffle(&mut lines);
                lines
            })
            .collect()
    }

    /// Ista tabla u drugom obliku: druge cifre, redovi i kolone.
    fn disguise(&mut self, board: &Board) -> Board {
        let (rows, cols, turn) = (self.lines(), self.lines(), self.below(2) == 1);
        let mut digits: Vec<char> = ('1'..='9').collect();
        self.shuffle(&mut digits);
        let cell = |r: usize, c: usize| {
            let was = if turn { board[c][r] } else { board[r][c] };
            was.to_digit(10).map_or('.', |d| digits[d as usize - 1])
        };
        rows.iter()
            .map(|&r| cols.iter().map(|&c| cell(r, c)).collect())
            .collect()
    }
}

fn board(text: &str) -> Board {
    let cells: Vec<char> = text.chars().collect();
    cells.chunks(9).map(<[char]>::to_vec).collect()
}

/// Da li se polje sme isprazniti a da rešenje ostane jedino: nijedna druga
/// cifra na tom mestu ne sme da vodi do rešenja.
fn removable(board: &Board, at: usize) -> bool {
    let (row, col) = (at / 9, at % 9);
    ('1'..='9').filter(|&d| d != board[row][col]).all(|d| {
        let clash = (0..9).any(|i| {
            (i != col && board[row][i] == d)
                || (i != row && board[i][col] == d)
                || (board[row / 3 * 3 + i / 3][col / 3 * 3 + i % 3] == d)
        });
        let mut other = board.clone();
        other[row][col] = d;
        propagation::solve_sudoku(&mut other);
        // Bez rešenja tabla ostaje sa tačkom ili sa pogrešnim ciframa.
        clash || !solved(&other)
    })
}

fn solved(board: &Board) -> bool {
    (0..9).all(|u| {
        let (top, left) = (u / 3 * 3, u % 3 * 3);
        ('1'..='9').all(|d| {
            (0..9).any(|i| board[u][i] == d)
                && (0..9).any(|i| board[i][u] == d)
                && (0..9).any(|i| board[top + i / 3][left + i % 3] == d)
        })
    })
}

fn usual(rng: &mut Rng, empty: usize) -> Board {
    // Rešena tabla iz LeetCode primera, u nasumičnom obliku.
    let full =
        board("534678912672195348198342567859761423426853791713924856961537284287419635345286179");
    loop {
        let mut made = rng.disguise(&full);
        let mut order: Vec<usize> = (0..81).collect();
        rng.shuffle(&mut order);
        let mut left = empty;
        for at in order {
            if left > 0 && removable(&made, at) {
                made[at / 9][at % 9] = '.';
                left -= 1;
            }
        }
        if left == 0 {
            return made;
        }
    }
}

fn inputs() -> Vec<(&'static str, usize, Vec<Board>)> {
    let mut rng = Rng(0x2545_F491_4F6C_DD1D);
    let mut all = Vec::new();
    for n in [10, 20, 30, 40, 50, 54] {
        all.push(("usual", n, (0..100).map(|_| usual(&mut rng, n)).collect()));
    }
    for (n, texts) in HARD {
        let boards = (0..24).map(|i| rng.disguise(&board(texts[i % texts.len()])));
        all.push(("hard", n, boards.collect()));
    }
    let mut solution = board(AGAINST);
    propagation::solve_sudoku(&mut solution);
    for rows in (0..6).rev() {
        let mut given = board(AGAINST);
        given[..rows].clone_from_slice(&solution[..rows]);
        let n = given.iter().flatten().filter(|&&c| c == '.').count();
        all.push(("against", n, vec![given]));
    }
    all
}

/// Medijana po tabli, u nanosekundama. Kopiranje tabli se ne meri. Ako
/// jedan prolaz traje duže od sekunde, dovoljna su tri.
fn measure(solve: Solver, boards: &[Board]) -> f64 {
    let mut samples: Vec<f64> = Vec::new();
    while samples.len() < ROUNDS {
        let (mut spent, mut calls) = (Duration::ZERO, 0u32);
        while spent < Duration::from_millis(4) && calls < 20_000 {
            let mut batch = boards.to_vec();
            let start = Instant::now();
            for board in &mut batch {
                solve(black_box(board));
            }
            spent += start.elapsed();
            assert!(batch.iter().all(solved));
            calls += boards.len() as u32;
        }
        samples.push(spent.as_nanos() as f64 / f64::from(calls));
        if samples.len() == 3 && spent > Duration::from_secs(1) {
            break;
        }
    }
    samples.sort_by(f64::total_cmp);
    samples[samples.len() / 2]
}

fn main() {
    let inputs = inputs();
    let mut sections = Vec::new();
    for layout in ["usual", "hard", "against"] {
        let mut rows = Vec::new();
        for (_, n, boards) in inputs.iter().filter(|(name, ..)| *name == layout) {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                let ns = measure(solve, boards);
                println!("{layout:<8} n={n:>3}  {name:<13} {ns:>15.1} ns");
                fields.push(format!("\"{name}\": {ns:.1}"));
            }
            rows.push(format!("    {{{}}}", fields.join(", ")));
        }
        sections.push(format!("  \"{layout}\": [\n{}\n  ]", rows.join(",\n")));
    }
    // Putanja se čita pri pokretanju: ona upisana pri prevođenju bi posle
    // premeštanja projekta vodila na staro mesto.
    let root = std::env::var("CARGO_MANIFEST_DIR").expect("pokreni kroz cargo run");
    let path = format!("{root}/bench.json");
    std::fs::write(&path, format!("{{\n{}\n}}\n", sections.join(",\n"))).expect("upis bench.json");
    println!("-> {path}");
}
