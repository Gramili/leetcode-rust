use std::rc::Rc;

pub fn run(nums: &[i32]) -> String {
    let a = Rc::new(nums.to_vec());
    let before = a.as_ptr();
    let Ok(mut own) = Rc::try_unwrap(a) else {
        return String::from("ima još vlasnika");
    };
    // Običan Vec: menja se bez ikakve provere.
    own.reverse();
    let same = own.as_ptr() == before;
    format!("{own:?} {same}")
}
