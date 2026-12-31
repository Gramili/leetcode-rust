pub struct Board {
    pub cells: [u32; 64],
}

pub fn run(n: u32) -> u32 {
    let board = better(n);
    board.cells[0]
}

#[inline(never)]
fn better(n: u32) -> Box<Board> {
    let a = make(3 * n % 10);
    let b = make(7 * n % 10);
    // Ista odluka, ali izlazi samo adresa.
    if a.cells[0] >= b.cells[0] { a } else { b }
}

#[inline(never)]
fn make(first: u32) -> Box<Board> {
    let mut cells = [0; 64];
    cells[0] = first;
    Box::new(Board { cells })
}
