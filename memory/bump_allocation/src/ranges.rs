use std::ops::Range;

pub fn run(n: usize) -> String {
    let mut all = String::with_capacity(8);
    let a = add(&mut all, 'a', 3);
    let b = add(&mut all, 'b', n);
    let c = add(&mut all, 'c', 4);
    // Brojevi važe i posle seobe u veći blok.
    format!("{}{}{}", &all[c], &all[b], &all[a])
}

/// Dopiše deo na kraj i vrati gde je, a ne pogled na njega.
pub fn add(all: &mut String, name: char, size: usize) -> Range<usize> {
    let at = all.len();
    all.extend(std::iter::repeat_n(name, size));
    at..all.len()
}
