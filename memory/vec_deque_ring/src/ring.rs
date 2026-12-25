use std::collections::VecDeque;

pub fn run(k: i32) -> String {
    let mut q = VecDeque::with_capacity(4);
    q.extend([1, 2, 3, 4]);
    for _ in 0..k {
        // Pomeri se samo početak. Brojevi ostaju gde jesu.
        q.pop_front();
    }
    for x in 5..5 + k {
        q.push_back(x);
    }
    let (first, second) = q.as_slices();
    format!("{first:?} {second:?}")
}
