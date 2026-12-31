use std::rc::Rc;

pub fn run(nums: &[i32]) -> String {
    let mut a = Rc::new(nums.to_vec());
    let w = Rc::downgrade(&a);
    let before = a.as_ptr();
    Rc::make_mut(&mut a)[0] += 1;
    // Vec je preseljen, a brojevi iza njega nisu.
    let same_items = a.as_ptr() == before;
    let lost = w.upgrade().is_none();
    format!("{same_items} {lost}")
}
