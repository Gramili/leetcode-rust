use std::mem::{size_of, size_of_val};

/// Koliko ima sam pokazivač, i koliko ono na šta pokazuje.
pub fn weigh<T: ?Sized>(item: &T) -> usize {
    size_of::<&T>() + size_of_val(item)
}

pub fn run(n: usize) -> usize {
    let price: u64 = 500;
    // T je ovde u64, tip poznate veličine.
    let thin = weigh(&price);
    let word: &str = &"prevodilac"[..n];
    // T je ovde str, a ne &str.
    let wide = weigh(word);
    thin + wide
}
