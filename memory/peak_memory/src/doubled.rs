/// Broj elemenata se ne kaže unapred.
pub fn grown(n: usize) -> Vec<u32> {
    let mut v = Vec::new();
    for x in 1..=n as u32 {
        v.push(x);
    }
    v
}

/// Isti brojevi, a mesto se traži jednom.
pub fn exact(n: usize) -> Vec<u32> {
    let mut v = Vec::with_capacity(n);
    v.extend(1..=n as u32);
    v
}

pub fn run(n: usize) -> String {
    // Svaki niz nestaje na kraju svog reda.
    let first = grown(n).capacity();
    let second = exact(n).capacity();
    format!("{first}, {second}")
}
