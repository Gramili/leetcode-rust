use std::collections::VecDeque;

pub fn run(k: i32) -> String {
    let mut q = VecDeque::with_capacity(4);
    q.extend([1, 2, 3, 4]);
    for x in 5..5 + k {
        // Najstariji izlazi, a novi staje na njegovo mesto.
        q.pop_front();
        q.push_back(x);
    }
    // Od dva dela jedan, u istom bloku.
    let all = q.make_contiguous();
    all.sort_by(|a, b| b.cmp(a));
    format!("{q:?}")
}
