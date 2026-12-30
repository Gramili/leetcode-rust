//! Za svako polje i smer se unapred izračuna gde kuglica staje. Priprema
//! O(m · n), a posle nje svako pitanje najviše O(m · n), bez kotrljanja.

pub struct Stops {
    width: usize,
    // Za svako polje četiri mesta zaustavljanja: gore, levo, desno, dole.
    stops: Vec<[u32; 4]>,
}

impl Stops {
    pub fn new(maze: &[Vec<i32>]) -> Self {
        let width = maze[0].len() + 1;
        // Okvir od nula; nula je polje okvira, dakle „tu je zid“.
        let mut stops = vec![[0; 4]; (maze.len() + 2) * width];
        // Odozgo nadole: gornji i levi sused su već gotovi.
        for (r, row) in maze.iter().enumerate() {
            for (c, _) in row.iter().enumerate().filter(|(_, cell)| **cell == 0) {
                let at = (r + 1) * width + c + 1;
                // Ako je sused zid, staje se ovde. Inače tamo gde i on.
                let stop = |near: u32| if near == 0 { at as u32 } else { near };
                let (up, left) = (stop(stops[at - width][0]), stop(stops[at - 1][1]));
                stops[at][0] = up;
                stops[at][1] = left;
            }
        }
        // Odozdo nagore isto to za desno i dole.
        for (r, row) in maze.iter().enumerate().rev() {
            for (c, _) in row.iter().enumerate().rev().filter(|(_, cell)| **cell == 0) {
                let at = (r + 1) * width + c + 1;
                let stop = |near: u32| if near == 0 { at as u32 } else { near };
                let (right, down) = (stop(stops[at + 1][2]), stop(stops[at + width][3]));
                stops[at][2] = right;
                stops[at][3] = down;
            }
        }
        Stops { width, stops }
    }

    /// Jedno pitanje nad pripremljenom tabelom.
    pub fn has_path(&self, start: &[i32], destination: &[i32]) -> bool {
        let place = |p: &[i32]| (p[0] as usize + 1) * self.width + p[1] as usize + 1;
        let (start, goal) = (place(start), place(destination) as u32);
        let mut seen = vec![false; self.stops.len()];
        seen[start] = true;
        let mut stack = vec![start];
        while let Some(from) = stack.pop() {
            // Kotrljanje je jedno čitanje, ma koliko dugačko bilo.
            for at in self.stops[from] {
                if at == goal {
                    return true;
                }
                if !seen[at as usize] {
                    seen[at as usize] = true;
                    stack.push(at as usize);
                }
            }
        }
        false
    }
}

pub struct Solution;

impl Solution {
    pub fn has_path(maze: Vec<Vec<i32>>, start: Vec<i32>, destination: Vec<i32>) -> bool {
        Stops::new(&maze).has_path(&start, &destination)
    }
}
