//! Pretraga u dubinu po mestima zaustavljanja; svako kotrljanje se
//! odigra polje po polje. Vreme O(m · n · (m + n)), memorija O(m · n).

pub fn has_path(maze: Vec<Vec<i32>>, start: Vec<i32>, destination: Vec<i32>) -> bool {
    // Tabela u jednom nizu, uokvirena zidom. Kolona ispred reda služi i
    // kao desna ivica reda iznad.
    let width = maze[0].len() + 1;
    let mut wall = vec![true; (maze.len() + 2) * width];
    for (r, row) in maze.iter().enumerate() {
        for (c, &cell) in row.iter().enumerate() {
            wall[(r + 1) * width + c + 1] = cell == 1;
        }
    }
    let place = |p: &[i32]| (p[0] as usize + 1) * width + p[1] as usize + 1;
    let (start, goal) = (place(&start), place(&destination));
    // Polja na kojima je kuglica već stajala.
    let mut seen = vec![false; wall.len()];
    seen[start] = true;
    let mut stack = vec![start];
    while let Some(from) = stack.pop() {
        for step in [-(width as isize), 1, width as isize, -1] {
            let mut at = from;
            // Kotrlja se dok je sledeće polje slobodno.
            while !wall[at.wrapping_add_signed(step)] {
                at = at.wrapping_add_signed(step);
            }
            // Cilj se proverava tek ovde: usput se ne može stati.
            if at == goal {
                return true;
            }
            if !seen[at] {
                seen[at] = true;
                stack.push(at);
            }
        }
    }
    false
}
