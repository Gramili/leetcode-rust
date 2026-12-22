use std::mem::size_of_val;

pub fn run(nums: [i32; 4]) -> String {
    let mut v = Vec::with_capacity(6);
    v.extend(nums);
    let before = size_of_val(&v);
    // Prazna mesta se vraćaju, a polje cap nestaje.
    let b = v.into_boxed_slice();
    let after = size_of_val(&b);
    format!("{before} {after}")
}
