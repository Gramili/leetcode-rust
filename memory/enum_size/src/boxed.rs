use std::mem::size_of_val;

pub fn run(n: u64) -> usize {
    // Box nikad nije na adresi nula, pa nula znači None.
    let pair = [Some(Box::new(n)), None];
    size_of_val(&pair)
}
