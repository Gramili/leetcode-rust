use std::sync::atomic::{AtomicU8, Ordering::Relaxed};

const SIZE: usize = 8 << 20;
static ROOM: [AtomicU8; SIZE] = [const { AtomicU8::new(0) }; SIZE];

pub fn run(n: usize) -> String {
    let before = ROOM[n].swap(1, Relaxed);
    let path = std::env::current_exe().unwrap();
    let file = std::fs::metadata(path).unwrap().len();
    // Osam miliona bajtova u memoriji. Koliko ih je u fajlu?
    let fits = file > SIZE as u64;
    format!("{before}, ROOM u fajlu: {fits}")
}
