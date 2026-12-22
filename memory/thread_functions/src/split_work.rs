use std::num::NonZero;
use std::thread;

fn count(part: &[u8]) -> usize {
    part.iter().filter(|c| **c == b'a').count()
}

pub fn run(text: &str) -> usize {
    let s = String::from(text);
    let cores = thread::available_parallelism().map_or(1, NonZero::get);
    // Najviše dve niti, da slika ostane pregledna.
    let size = s.len().div_ceil(cores.min(2));
    thread::scope(|scope| {
        let parts = s.as_bytes().chunks(size);
        // Prvo se pokrenu sve niti, pa se tek onda čeka.
        let all: Vec<_> = parts.map(|p| scope.spawn(|| count(p))).collect();
        all.into_iter().map(|one| one.join().unwrap()).sum()
    })
}
