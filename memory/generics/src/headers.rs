use std::mem::size_of;

// Koliko bajtova od početka bloka stoji poslednji element.
// Veličina elementa ne piše u zaglavlju, nego je zna ova verzija.
fn last_at<T>(v: &[T]) -> usize {
    (v.len() - 1) * size_of::<T>()
}

pub fn run(n: usize) -> usize {
    let small = vec![7u8; n];
    let large = vec![7u64; n];
    let a = last_at(&small);
    let b = last_at(&large);
    a + b
}
