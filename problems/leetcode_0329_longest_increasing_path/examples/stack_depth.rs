//! Koliko stack-a traži rekurzija sa pamćenjem na najgoroj tabeli, zmiji
//! 200 x 200. Prvi argument je veličina stack-a u kilobajtima:
//! `cargo run --release -p leetcode_0329_longest_increasing_path --example stack_depth 2048`
//!
//! Ispiše 40000 ako stane, a inače se program sruši. Rust novoj niti daje
//! 2.048 KB.

use leetcode_0329_longest_increasing_path::{memo, snake};

fn main() {
    let size = std::env::args().nth(1).and_then(|text| text.parse().ok());
    let bytes = size.unwrap_or(2_048_usize) << 10;
    let thread = std::thread::Builder::new().stack_size(bytes);
    let work = || memo::longest_increasing_path(snake(200, 200));
    println!("{}", thread.spawn(work).unwrap().join().unwrap());
}
