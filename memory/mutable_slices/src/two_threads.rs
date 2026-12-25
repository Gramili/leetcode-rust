use std::thread;

pub fn run(nums: &[i32]) -> String {
    let mut v = nums.to_vec();
    let mid = v.len() / 2;
    let (left, right) = v.split_at_mut(mid);
    // Svaka nit dobija svoj deo. Brava nije potrebna.
    thread::scope(|scope| {
        scope.spawn(move || left.sort());
        scope.spawn(move || right.sort());
    });
    format!("{v:?}")
}
