use std::mem::{size_of, size_of_val};

pub fn weigh<T>(item: &T) -> usize {
    size_of::<&T>() + size_of_val(item)
}

pub fn run(n: usize) -> usize {
    let price: u64 = 500;
    let thin = weigh(&price);
    let word: &str = &"prevodilac"[..n];
    let wide = weigh(word);
    thin + wide
}
