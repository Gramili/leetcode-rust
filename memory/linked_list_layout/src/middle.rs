use std::collections::LinkedList;

/// Nula u sredinu liste, bez pomeranja ijednog člana.
pub fn run(values: &[i32]) -> String {
    let mut list = LinkedList::new();
    // Po jedan blok za svaki član, kao u prvom programu.
    list.extend(values);
    // Do mesta reza se dolazi hodanjem, od bližeg kraja.
    let mut rest = list.split_off(values.len() / 2);
    list.push_back(0);
    // Spajanje samo prevezuje: ništa se ne prepisuje.
    list.append(&mut rest);
    format!("{list:?}")
}
