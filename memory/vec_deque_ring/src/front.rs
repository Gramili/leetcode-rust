use std::collections::VecDeque;

pub fn run(k: i32) -> String {
    let mut q = VecDeque::with_capacity(4);
    q.push_back(5);
    for x in 1..=k {
        // Hitni idu ispred svih.
        q.push_front(10 * x);
    }
    // Greška: uzet je samo prvi od dva dela.
    let part: i32 = q.as_slices().0.iter().sum();
    let all: i32 = q.iter().sum();
    format!("{part} {all}")
}
