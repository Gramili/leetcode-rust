//! LeetCode 489: Robot Room Cleaner (premium).
//! https://leetcode.com/problems/robot-room-cleaner/
//!
//! Robot stoji u sobi m × n (do 100 × 200) i ne zna ni mapu ni svoj
//! položaj. Ume samo korak napred, okret ulevo, okret udesno i čišćenje.
//! Očisti sva polja. Do svakog praznog polja se može stići, ivica sobe je
//! zid, a robot na početku gleda nagore.
//!
//! LeetCode daje klasu `Robot`, a za ovaj zadatak nema Rust oblik. Zato je
//! ovde trait `Robot`, koji svako rešenje navodi samo, da bi se kopiralo
//! celo. Robot za testove je `FakeRobot`: zna sobu i broji naredbe.

pub mod back_and_restore;
pub mod fewer_turns;
pub mod shortest_return;

/// Soba: 1 je prazno polje, 0 je prepreka.
pub type Room = Vec<Vec<i32>>;

/// Robot u poznatoj sobi. Rešenja do ovih polja ne mogu da dođu.
#[derive(Clone)]
pub struct FakeRobot {
    room: Room,
    at: (usize, usize),
    /// 0 gore, 1 desno, 2 dole, 3 levo.
    facing: usize,
    /// Koraci koji su uspeli.
    pub steps: usize,
    /// Pokušaji koraka u prepreku.
    pub bumps: usize,
    pub turns: usize,
    cleaned: Vec<Vec<bool>>,
}

impl FakeRobot {
    pub fn new(room: &[Vec<i32>], at: (usize, usize)) -> Self {
        assert_eq!(room[at.0][at.1], 1, "robot stoji na prepreci");
        FakeRobot {
            room: room.to_vec(),
            at,
            facing: 0,
            steps: 0,
            bumps: 0,
            turns: 0,
            cleaned: vec![vec![false; room[0].len()]; room.len()],
        }
    }

    fn advance(&mut self) -> bool {
        let (r, c) = self.at;
        let next = match self.facing {
            0 => (r.wrapping_sub(1), c),
            1 => (r, c + 1),
            2 => (r + 1, c),
            _ => (r, c.wrapping_sub(1)),
        };
        let free = self.room.get(next.0).and_then(|row| row.get(next.1)) == Some(&1);
        if free {
            self.at = next;
            self.steps += 1;
        } else {
            self.bumps += 1;
        }
        free
    }

    fn turn(&mut self, quarter: usize) {
        self.facing = (self.facing + quarter) % 4;
        self.turns += 1;
    }

    fn sweep(&mut self) {
        self.cleaned[self.at.0][self.at.1] = true;
    }

    pub fn cleaned(&self) -> usize {
        self.cleaned.iter().flatten().filter(|&&done| done).count()
    }

    /// Pokreti i okreti zajedno; čišćenje je u svakom rešenju isto.
    pub fn commands(&self) -> usize {
        self.steps + self.bumps + self.turns
    }
}

/// Svako rešenje ima svoj, isti trait, pa ga robot ispunjava triput.
macro_rules! fake_is_robot {
    ($($module:ident),*) => {$(
        impl $module::Robot for FakeRobot {
            fn r#move(&mut self) -> bool {
                self.advance()
            }
            fn turn_left(&mut self) {
                self.turn(3);
            }
            fn turn_right(&mut self) {
                self.turn(1);
            }
            fn clean(&mut self) {
                self.sweep();
            }
        }
    )*};
}
fake_is_robot!(back_and_restore, fewer_turns, shortest_return);

pub type Solver = fn(&mut FakeRobot);

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 3] = [
    ("back_and_restore", |r| {
        back_and_restore::Solution::clean_room(r)
    }),
    ("fewer_turns", |r| fewer_turns::Solution::clean_room(r)),
    ("shortest_return", |r| {
        shortest_return::Solution::clean_room(r)
    }),
];

/// Sve do čega se sa `start` ne stiže postaje prepreka, kako zadatak traži.
pub fn keep_reachable(room: &mut Room, start: (usize, usize)) {
    let (rows, cols) = (room.len(), room[0].len());
    let mut seen = vec![vec![false; cols]; rows];
    seen[start.0][start.1] = true;
    let mut stack = vec![start];
    while let Some((r, c)) = stack.pop() {
        let around = [
            (r.wrapping_sub(1), c),
            (r + 1, c),
            (r, c.wrapping_sub(1)),
            (r, c + 1),
        ];
        for (y, x) in around {
            if y < rows && x < cols && room[y][x] == 1 && !seen[y][x] {
                seen[y][x] = true;
                stack.push((y, x));
            }
        }
    }
    for (row, seen) in room.iter_mut().zip(&seen) {
        for (cell, &seen) in row.iter_mut().zip(seen) {
            *cell = i32::from(seen);
        }
    }
}

/// Uzan hodnik koji vijuga kroz celu sobu, bez ijednog raskršća.
pub fn snake(rows: usize, cols: usize) -> Room {
    let turn = |r: usize| if r % 4 == 1 { cols - 1 } else { 0 };
    let cell = |r: usize, c: usize| i32::from(r.is_multiple_of(2) || c == turn(r));
    (0..rows)
        .map(|r| (0..cols).map(|c| cell(r, c)).collect())
        .collect()
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::collections::HashSet;

    fn parse(rows: &str) -> (Room, (usize, usize)) {
        let rows: Vec<&[u8]> = rows.split(' ').map(str::as_bytes).collect();
        let mut start = (0, 0);
        for (r, row) in rows.iter().enumerate() {
            if let Some(c) = row.iter().position(|&cell| cell == b'S') {
                start = (r, c);
            }
        }
        let free = |row: &&[u8]| row.iter().map(|&cell| i32::from(cell != b'#')).collect();
        (rows.iter().map(free).collect(), start)
    }

    /// Strane praznih polja iza kojih je prepreka, i broj samih prepreka
    /// koje dodiruju bar jedno prazno polje. Ivica je i sama prepreka.
    fn borders(room: &[Vec<i32>]) -> (usize, usize) {
        let get = |r: i32, c: i32| {
            let row = usize::try_from(r).ok().and_then(|r| room.get(r));
            row.and_then(|row| usize::try_from(c).ok().and_then(|c| row.get(c)))
        };
        let (mut sides, mut walls) = (0, HashSet::new());
        for (r, row) in (0..).zip(room) {
            for (c, _) in (0..).zip(row).filter(|(_, cell)| **cell == 1) {
                for next in [(r - 1, c), (r + 1, c), (r, c - 1), (r, c + 1)] {
                    if get(next.0, next.1) != Some(&1) {
                        sides += 1;
                        walls.insert(next);
                    }
                }
            }
        }
        (sides, walls.len())
    }

    /// Pušta sva rešenja i proverava sve što stranica tvrdi o naredbama.
    fn check(room: &[Vec<i32>], start: (usize, usize)) -> [FakeRobot; 3] {
        let cells = room.iter().flatten().filter(|&&cell| cell == 1).count();
        let (sides, walls) = borders(room);
        let robots = SOLUTIONS.map(|(name, clean)| {
            let mut robot = FakeRobot::new(room, start);
            clean(&mut robot);
            assert_eq!(robot.cleaned(), cells, "{name}: {room:?} {start:?}");
            robot
        });
        let [first, second, third] = &robots;
        // Povratak: isto polje i isti smer, i tačan broj naredbi.
        assert_eq!((first.at, first.facing), (start, 0));
        assert_eq!(first.steps, 2 * (cells - 1));
        assert_eq!(first.bumps, sides);
        assert_eq!(first.turns, 8 * cells - 4);
        // Bez povratka smera: isti koraci, a svaka prepreka samo jednom.
        assert_eq!(second.at, start);
        assert_eq!(second.steps, 2 * (cells - 1));
        assert_eq!(second.bumps, walls);
        assert!(second.turns <= 4 * cells);
        // Najkraći povratak nikad nema više naredbi. Manje od p - 1 koraka
        // i po jednog pokušaja za svaku prepreku nema nijedno rešenje.
        assert!(second.commands() <= first.commands());
        assert!(third.commands() <= second.commands());
        assert!(third.steps >= cells - 1);
        assert_eq!(third.bumps, walls);
        robots
    }

    #[test]
    fn leetcode_example() {
        let room = "11111011 11111011 10111111 00010000 11111111";
        let room: Room = room
            .split(' ')
            .map(|row| row.bytes().map(|cell| i32::from(cell == b'1')).collect())
            .collect();
        check(&room, (1, 3));
    }

    #[test]
    fn edges() {
        check(&[vec![1]], (0, 0));
        check(&[vec![1, 1]], (0, 1));
        check(&[vec![1], vec![1], vec![1]], (1, 0));
        check(&[vec![0, 1, 0], vec![1, 1, 1], vec![0, 1, 0]], (1, 1));
        // Prsten: poslednje polje je tik do polaznog.
        check(&[vec![1, 1, 1], vec![1, 0, 1], vec![1, 1, 1]], (2, 1));
    }

    /// Prvi primer sa stranice; iste brojeve ima i animacija.
    #[test]
    fn page_example() {
        let (room, start) = parse("#..S #... .... ##..");
        let count = |r: &FakeRobot| (r.steps, r.bumps, r.turns);
        let counts = check(&room, start).each_ref().map(count);
        assert_eq!(counts, [(22, 16, 92), (22, 14, 27), (15, 14, 20)]);
    }

    #[test]
    fn random() {
        let mut state = 0x9E37_79B9_7F4A_7C15_u64;
        let mut below = |limit: usize| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            ((state >> 20) % limit as u64) as usize
        };
        let mut shorter = 0;
        for _ in 0..4_000 {
            let (rows, cols, walls) = (1 + below(9), 1 + below(9), below(50));
            let mut room: Room = (0..rows)
                .map(|_| (0..cols).map(|_| i32::from(below(100) >= walls)).collect())
                .collect();
            let start = (below(rows), below(cols));
            room[start.0][start.1] = 1;
            keep_reachable(&mut room, start);
            let [_, second, third] = check(&room, start);
            shorter += usize::from(third.commands() < second.commands());
        }
        assert!(shorter > 2_000, "kraće samo {shorter} puta");
    }

    /// Najveća soba, prazna i kao jedan hodnik. Rekurzija prvog rešenja je
    /// tada duboka koliko i soba, pa test traži veći stack.
    #[test]
    fn largest() {
        let run = || {
            let open = vec![vec![1; 200]; 100];
            for start in [(0, 0), (99, 199), (50, 100)] {
                check(&open, start);
            }
            check(&snake(99, 200), (0, 0));
        };
        let big = std::thread::Builder::new().stack_size(256 << 20);
        big.spawn(run).unwrap().join().unwrap();
    }

    /// Obilazak uz zid: zid je stalno sa desne strane. Staje kad se ponovi
    /// isto polje sa istim smerom. Vraća broj očišćenih polja.
    fn along_the_wall(room: &[Vec<i32>], start: (usize, usize)) -> usize {
        let mut robot = FakeRobot::new(room, start);
        robot.sweep();
        // Pravo do prvog zida, pa on ostaje desno.
        while robot.advance() {
            robot.sweep();
        }
        robot.turn(3);
        let mut states = HashSet::new();
        while states.insert((robot.at, robot.facing)) {
            // Desno ako može, inače prvi slobodan smer ulevo od toga.
            robot.turn(1);
            while !robot.advance() {
                robot.turn(3);
            }
            robot.sweep();
        }
        robot.cleaned()
    }

    #[test]
    fn wall_alone_is_not_enough() {
        // Prazna soba: samo polja uz ivicu, a sredina ostane.
        for n in 3..10 {
            let open = vec![vec![1; n]; n];
            assert_eq!(along_the_wall(&open, (n - 1, 0)), 4 * n - 4);
        }
        // Hodnik širok jedno polje: tu je uz zid sve.
        let room = snake(7, 6);
        let cells = room.iter().flatten().filter(|&&cell| cell == 1).count();
        assert_eq!(along_the_wall(&room, (0, 0)), cells);
    }
}
