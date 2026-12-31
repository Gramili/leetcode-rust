use std::rc::Rc;

pub fn run(nums: &[i32]) -> String {
    let mut a = Rc::new(nums.to_vec());
    let edit = Rc::make_mut(&mut a);
    // Brojač je proveren red iznad, a ovde bi porastao.
    let b = Rc::clone(&a);
    edit[0] += 1;
    format!("{a:?} {b:?}")
}
