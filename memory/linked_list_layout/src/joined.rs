use std::collections::LinkedList;

/// Prvo parni, pa neparni. Red unutar grupe ostaje isti.
pub fn run(values: &[i32]) -> String {
    let mut even = LinkedList::new();
    let mut odd = LinkedList::new();
    for &x in values {
        // Obe liste rastu naizmenično, kako brojevi stižu.
        let list = if x % 2 == 0 { &mut even } else { &mut odd };
        list.push_back(x);
    }
    // Koliko god da ih je, prevezuje se samo jedan spoj.
    even.append(&mut odd);
    format!("{even:?}, odd: {}", odd.len())
}
