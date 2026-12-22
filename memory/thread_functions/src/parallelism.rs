use std::num::NonZero;
use std::thread;

pub fn run(text: &str) -> String {
    // Ako sistem ne ume da odgovori, radi se u jednoj niti.
    let cores = thread::available_parallelism().map_or(1, NonZero::get);
    // Više niti nego posla nema smisla.
    let workers = cores.min(text.len());
    let fits = (1..=text.len()).contains(&workers);
    format!("{text} {fits}")
}
