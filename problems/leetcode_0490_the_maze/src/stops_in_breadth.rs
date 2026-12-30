//! Pretraga u širinu po mestima zaustavljanja: prvo sva do kojih se stiže
//! jednim kotrljanjem. Vreme O(m · n · (m + n)), memorija O(m · n).

pub fn has_path(maze: Vec<Vec<i32>>, start: Vec<i32>, destination: Vec<i32>) -> bool {
    // Tabela u jednom nizu, uokvirena zidom.
    let width = maze[0].len() + 1;
    let mut wall = vec![true; (maze.len() + 2) * width];
    for (r, row) in maze.iter().enumerate() {
        for (c, &cell) in row.iter().enumerate() {
            wall[(r + 1) * width + c + 1] = cell == 1;
        }
    }
    let place = |p: &[i32]| (p[0] as usize + 1) * width + p[1] as usize + 1;
    let (start, goal) = (place(&start), place(&destination));
    let mut seen = vec![false; wall.len()];
    seen[start] = true;
    // Red se ne prazni: head ide napred, a iza njega ostaju obrađena.
    let mut queue = vec![start];
    let mut head = 0;
    while let Some(&from) = queue.get(head) {
        head += 1;
        for step in [-(width as isize), 1, width as isize, -1] {
            let mut at = from;
            while !wall[at.wrapping_add_signed(step)] {
                at = at.wrapping_add_signed(step);
            }
            // Prvi dolazak je i najmanji broj kotrljanja.
            if at == goal {
                return true;
            }
            if !seen[at] {
                seen[at] = true;
                queue.push(at);
            }
        }
    }
    false
}
