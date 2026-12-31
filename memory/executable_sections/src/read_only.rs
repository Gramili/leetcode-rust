use std::hint::black_box;

const SIZE: usize = 8 << 20;
static ROOM: [u8; SIZE] = [0; SIZE];

pub fn run(n: usize) -> String {
    // Bez black_box bi -O upisao 0, i ROOM ne bi ni postojao.
    let value = black_box(&ROOM)[n];
    let path = std::env::current_exe().unwrap();
    let file = std::fs::metadata(path).unwrap().len();
    let fits = file > SIZE as u64;
    format!("{value}, ROOM u fajlu: {fits}")
}
