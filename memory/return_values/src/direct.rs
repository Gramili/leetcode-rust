pub struct Board {
    pub cells: [u32; 64],
}

pub fn run(n: u32) -> u32 {
    let board = make(n);
    board.cells[0] + board.cells[63]
}

// Bez ove oznake bi telo moglo da se ugradi u run, pa poziva ne bi ni bilo.
#[inline(never)]
fn make(n: u32) -> Board {
    let mut cells = [0; 64];
    cells[0] = n;
    cells[63] = 2 * n;
    Board { cells }
}
