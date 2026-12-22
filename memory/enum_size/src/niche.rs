use std::mem::size_of_val;

pub fn run(n: u64) -> usize {
    // bool koristi samo 0 i 1, a u bajt staje 256 vrednosti.
    let three = [Some(false), Some(n > 0), None];
    size_of_val(&three)
}
