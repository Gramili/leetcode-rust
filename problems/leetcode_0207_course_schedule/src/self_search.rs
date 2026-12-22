//! Od svakog predmeta traži sebe: predmet je u krugu tačno onda kad se,
//! idući strelicama, od njega stiže nazad do njega.
//! Vreme O(n · (n + e)); memorija O(n + e).

pub fn can_finish(num_courses: i32, prerequisites: Vec<Vec<i32>>) -> bool {
    let n = num_courses as usize;
    // Par [a, b] znači: b ide pre a. Strelica je zato od b ka a.
    let mut unlocks: Vec<Vec<usize>> = vec![Vec::new(); n];
    for pair in &prerequisites {
        unlocks[pair[1] as usize].push(pair[0] as usize);
    }

    // seen[a] == origin: predmet a je već viđen u pretrazi od origin.
    // Tako niz ne mora da se briše pre svake nove pretrage.
    let mut seen = vec![usize::MAX; n];
    let mut stack = Vec::new();
    for origin in 0..n {
        stack.push(origin);
        while let Some(b) = stack.pop() {
            for &a in &unlocks[b] {
                // Povratak na polazni predmet: on čeka samog sebe.
                if a == origin {
                    return false;
                }
                if seen[a] != origin {
                    seen[a] = origin;
                    stack.push(a);
                }
            }
        }
    }
    true
}
