pub struct Board {
    pub cells: [u32; 64],
}

pub fn run(n: u32) -> u32 {
    let board = make(n);
    board.cells[0] + board.cells[63]
}

#[inline(never)]
fn make(n: u32) -> Board {
    // Tabla stiže iz drugog poziva, pa se ovde samo dopuni.
    let mut half = start(n);
    half.cells[63] = 5;
    half
}

#[inline(never)]
fn start(n: u32) -> Board {
    let mut cells = [0; 64];
    cells[0] = n;
    Board { cells }
}
