use std::collections::VecDeque;

fn total(part: &[i32]) -> i32 {
    part.iter().sum()
}

pub fn run(k: i32) -> i32 {
    let mut q = VecDeque::with_capacity(4);
    q.extend([1, 2, 3, 4]);
    for x in 5..5 + k {
        q.pop_front();
        q.push_back(x);
    }
    // Kod Vec-a ovaj zapis daje isečak svih elemenata.
    total(&q[..])
}
