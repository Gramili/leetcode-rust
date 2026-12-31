use std::rc::Rc;

pub fn run(nums: &[i32]) -> String {
    let a = Rc::new(nums.to_vec());
    let b = Rc::clone(&a);
    // Svako preda svoj Rc, i niko ne zna da li je poslednji.
    let first = Rc::into_inner(a);
    let last = Rc::into_inner(b);
    format!("{first:?} {last:?}")
}
