use std::collections::HashMap;

pub fn run(n: usize) -> String {
    let mut seen = HashMap::new();
    // insert vraća staru vrednost: None znači da ključa nije bilo.
    let first = seen.insert(n, ()).is_none();
    let again = seen.insert(n, ()).is_none();
    let pair = size_of::<(usize, ())>();
    format!("{first} {again} {pair}")
}
