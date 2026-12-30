//! Pretraga u dubinu koja za svako mesto pamti najbolji par (dužina,
//! zapis) i vraća se na njega kad nađe bolji. Najgori slučaj nije dobar.

pub fn find_shortest_way(maze: Vec<Vec<i32>>, ball: Vec<i32>, hole: Vec<i32>) -> String {
    // Tabela u jednom nizu, uokvirena zidom.
    let width = maze[0].len() + 1;
    let mut wall = vec![true; (maze.len() + 2) * width];
    for (r, row) in maze.iter().enumerate() {
        for (c, &cell) in row.iter().enumerate() {
            wall[(r + 1) * width + c + 1] = cell == 1;
        }
    }
    let place = |p: &[i32]| (p[0] as usize + 1) * width + p[1] as usize + 1;
    let (ball, hole) = (place(&ball), place(&hole));
    let down = width as isize;
    // Obrnuta abeceda: sa steka tada prvo silazi d, pa l, r i u.
    let ways = [(-down, 'u'), (1, 'r'), (-1, 'l'), (down, 'd')];
    let mut best: Vec<Option<(u32, String)>> = vec![None; wall.len()];
    let mut stack = vec![(ball, (0, String::new()))];
    while let Some((from, pair)) = stack.pop() {
        // Prvo dužina, pa zapis: tako se porede i parovi u Rustu.
        if best[from].as_ref().is_some_and(|old| *old <= pair) {
            continue;
        }
        // Iz rupe se ne ide dalje.
        if from != hole {
            for (step, letter) in ways {
                let (mut at, mut length) = (from, pair.0);
                while at != hole && !wall[at.wrapping_add_signed(step)] {
                    at = at.wrapping_add_signed(step);
                    length += 1;
                }
                // Guranje u zid ne pomera kuglicu, pa nije potez.
                if at == from || best[at].as_ref().is_some_and(|old| old.0 < length) {
                    continue;
                }
                let mut path = pair.1.clone();
                path.push(letter);
                stack.push((at, (length, path)));
            }
        }
        best[from] = Some(pair);
    }
    match best[hole].take() {
        Some((_, path)) => path,
        None => "impossible".to_string(),
    }
}
