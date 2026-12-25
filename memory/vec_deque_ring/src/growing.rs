use std::collections::VecDeque;

pub fn run(k: i32) -> String {
    let mut q = VecDeque::with_capacity(4);
    q.extend([1, 2, 3, 4]);
    for x in 5..5 + k {
        q.pop_front();
        q.push_back(x);
    }
    // Sva četiri mesta su zauzeta, a stiže još jedan.
    q.push_back(9);
    let (first, second) = q.as_slices();
    format!("{first:?} {second:?}")
}
