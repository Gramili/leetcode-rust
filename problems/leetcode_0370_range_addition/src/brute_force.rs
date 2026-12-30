//! Doslovno: svaka naredba prođe ceo svoj opseg i doda na svako mesto.
//! Vreme O(k · n), memorija O(1) pored niza koji se vraća.

pub fn get_modified_array(length: i32, updates: Vec<Vec<i32>>) -> Vec<i32> {
    let mut values = vec![0; length as usize];
    for update in &updates {
        // naredba je [od, do, koliko], a oba kraja pripadaju opsegu
        let (from, to) = (update[0] as usize, update[1] as usize);
        for value in &mut values[from..=to] {
            *value += update[2];
        }
    }
    values
}
