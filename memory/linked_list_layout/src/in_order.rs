use std::collections::LinkedList;

/// Zbir liste koja je punjena redom.
pub fn run(values: &[i32]) -> i32 {
    let mut list = LinkedList::new();
    for &x in values {
        // Jedan nov čvor, dakle jedan nov blok na heap-u.
        list.push_back(x);
    }
    let mut sum = 0;
    for x in &list {
        // Gde je sledeći, zna tek čvor koji je upravo pročitan.
        sum += x;
    }
    sum
}
