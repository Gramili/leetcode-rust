use std::fs::File;
use std::hint::black_box;
use std::io::{Read, Seek, SeekFrom};

const PAGE: usize = 4096;
/// Toliko brojeva od po 4 bajta staje na stranicu.
const EACH: usize = PAGE / 4;
/// Toliko celih stranica ima u bloku: 256 KiB.
const PAGES: usize = 64;

/// Koliko od tih stranica ima svoje mesto u RAM-u. Samo Linux.
pub fn in_ram(block: *const u32) -> usize {
    let first = block.addr().div_ceil(PAGE) as u64;
    let mut map = File::open("/proc/self/pagemap").expect("Linux");
    let mut entries = vec![0; 8 * PAGES];
    map.seek(SeekFrom::Start(8 * first)).expect("mesto");
    map.read_exact(&mut entries).expect("čitanje");
    entries.chunks(8).filter(|e| e[7] >= 128).count()
}

pub fn run(n: usize) -> String {
    let size = (PAGES + 1) * EACH;
    // Nule sistem ionako daje, pa ih niko ne upisuje.
    let mut zeros = vec![0u32; size];
    // Jedinice mora da upiše program, u svaku stranicu.
    let ones = vec![1u32; size];
    let full = in_ram(black_box(&ones).as_ptr());
    let skip = zeros.as_ptr().align_offset(PAGE);
    for i in 0..n {
        zeros[skip + i * EACH] = 7;
    }
    let used = in_ram(black_box(&zeros).as_ptr());
    format!("{used} {full}")
}
