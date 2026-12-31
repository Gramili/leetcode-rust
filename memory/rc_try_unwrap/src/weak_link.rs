use std::rc::Rc;

pub fn run(nums: &[i32]) -> String {
    let mut a = Rc::new(nums.to_vec());
    let w = Rc::downgrade(&a);
    let refused = Rc::get_mut(&mut a).is_none();
    // Ovde se broje samo jaki vlasnici.
    let Ok(own) = Rc::try_unwrap(a) else {
        return String::from("ima još vlasnika");
    };
    let lost = w.upgrade().is_none();
    format!("{own:?} {refused} {lost}")
}
