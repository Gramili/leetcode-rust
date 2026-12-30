//! Koliko stack-a traži rekurzivni uspon od obale na zaravni 200 x 200.
//! Prvi argument je veličina stack-a u kilobajtima:
//! `cargo run --release -p leetcode_0417_pacific_atlantic_water_flow --example stack_depth 2048`
//!
//! Ispiše broj polja i najveću dubinu ako stane, a inače se program sruši.
//! Rust novoj niti daje 2.048 KB.

const N: usize = 200;

fn climb(height: &[Vec<i32>], seen: &mut [Vec<bool>], r: usize, c: usize) -> usize {
    seen[r][c] = true;
    let mut deepest = 0;
    for (y, x) in [
        (r.wrapping_sub(1), c),
        (r + 1, c),
        (r, c.wrapping_sub(1)),
        (r, c + 1),
    ] {
        if y < N && x < N && !seen[y][x] && height[y][x] >= height[r][c] {
            deepest = deepest.max(climb(height, seen, y, x));
        }
    }
    deepest + 1
}

fn main() {
    let size = std::env::args().nth(1).and_then(|text| text.parse().ok());
    let bytes = size.unwrap_or(2_048_usize) << 10;
    let work = || {
        let mut seen = vec![vec![false; N]; N];
        let deepest = climb(&vec![vec![5; N]; N], &mut seen, 0, 0);
        (seen.concat().iter().filter(|&&s| s).count(), deepest)
    };
    let thread = std::thread::Builder::new().stack_size(bytes);
    println!("{:?}", thread.spawn(work).unwrap().join().unwrap());
}
