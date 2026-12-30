//! Svako polje pamti u kojim smerovima je kuglica već prešla preko njega;
//! drugo kotrljanje istim putem se prekida. Vreme i memorija O(m · n).

pub fn has_path(maze: Vec<Vec<i32>>, start: Vec<i32>, destination: Vec<i32>) -> bool {
    // Bitovi 0 do 3 su smerovi u kojima je preko polja već prešla.
    const WALL: u8 = 1 << 4;
    const STOPPED: u8 = 1 << 5;
    // Tabela u jednom nizu, uokvirena zidom; po polju jedan bajt.
    let width = maze[0].len() + 1;
    let mut marks = vec![WALL; (maze.len() + 2) * width];
    for (r, row) in maze.iter().enumerate() {
        for (c, &cell) in row.iter().enumerate() {
            marks[(r + 1) * width + c + 1] = if cell == 1 { WALL } else { 0 };
        }
    }
    let place = |p: &[i32]| (p[0] as usize + 1) * width + p[1] as usize + 1;
    let (start, goal) = (place(&start), place(&destination));
    let steps = [-(width as isize), 1, width as isize, -1];
    marks[start] = STOPPED;
    let mut stack = vec![start];
    while let Some(from) = stack.pop() {
        for (way, step) in steps.into_iter().enumerate() {
            let mut at = from;
            // Dalje se ide dok polje nema oznaku ovog smera.
            while marks[at] & (1 << way) == 0 {
                marks[at] |= 1 << way;
                let next = at.wrapping_add_signed(step);
                if marks[next] & WALL != 0 {
                    // Zid: ovde se staje. Cilj se proverava samo tu.
                    if at == goal {
                        return true;
                    }
                    if marks[at] & STOPPED == 0 {
                        marks[at] |= STOPPED;
                        stack.push(at);
                    }
                    break;
                }
                at = next;
            }
        }
    }
    false
}
