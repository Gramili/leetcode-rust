use std::rc::Rc;

pub fn run(nums: &[i32]) -> String {
    let mut a = Rc::new(nums.to_vec());
    let b = Rc::clone(&a);
    let refused = Rc::get_mut(&mut a).is_none();
    drop(b);
    // Isto pitanje, a brojač je sada 1.
    if let Some(edit) = Rc::get_mut(&mut a) {
        edit[0] += 1;
    }
    format!("{a:?} {refused}")
}
