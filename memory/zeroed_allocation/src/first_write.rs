use std::fs::File;
use std::io::Read;

const PAGE: usize = 4096;
/// Toliko brojeva od po 4 bajta staje na stranicu.
const EACH: usize = PAGE / 4;
/// 64 cele stranice, i jedna više jer blok ne počinje na granici.
const SIZE: usize = 65 * EACH;

/// Koliko puta je ova nit do sada čekala stranicu. Samo Linux.
fn faults() -> usize {
    let mut text = [0; 512];
    let mut file = File::open("/proc/thread-self/stat").expect("Linux");
    let len = file.read(&mut text).expect("čitanje");
    let text = String::from_utf8_lossy(&text[..len]);
    // Iza imena programa, koje je u zagradi, to je osmi podatak.
    let rest = text.rsplit(')').next().unwrap_or_default();
    let field = rest.split_whitespace().nth(7).expect("minflt");
    field.parse().expect("broj")
}

/// Upiše po jedan broj u n stranica, i vrati koliko se čekalo.
fn write(pages: &mut [u32], n: usize, value: u32) -> usize {
    let before = faults();
    for page in pages.chunks_mut(EACH).take(n) {
        page[0] = value;
    }
    faults() - before
}

pub fn run(n: usize) -> String {
    let mut table = vec![0u32; SIZE];
    let skip = table.as_ptr().align_offset(PAGE);
    let first = write(&mut table[skip..], n, 1);
    let second = write(&mut table[skip..], n, 2);
    format!("{first} {second}")
}
