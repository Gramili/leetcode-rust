use std::mem;

pub fn run(n: usize) -> usize {
    let mut v: Vec<usize> = (1..=n).collect();
    // Blok odlazi sa brojevima, a u v ostaje prazan niz.
    let done = mem::take(&mut v);
    let left = v.capacity();
    // Sledeći krug zato opet traži memoriju.
    v.push(7);
    done.len() + left
}
