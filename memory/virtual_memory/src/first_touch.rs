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
    // Po 8 bajtova za svaku stranicu programa, redom.
    map.seek(SeekFrom::Start(8 * first)).expect("mesto");
    map.read_exact(&mut entries).expect("čitanje");
    // Najviši bit zapisa kaže da je stranica u RAM-u.
    entries.chunks(8).filter(|e| e[7] >= 128).count()
}

pub fn run(n: usize) -> String {
    // Jedna stranica više, jer blok ne počinje na granici.
    let size = (PAGES + 1) * EACH;
    let mut block: Vec<u32> = Vec::with_capacity(size);
    let before = in_ram(block.as_ptr());
    let skip = block.as_ptr().align_offset(PAGE);
    let free = block.spare_capacity_mut();
    for i in 0..n {
        free[skip + i * EACH].write(7);
    }
    let after = in_ram(black_box(&block).as_ptr());
    format!("{before} {after}")
}
