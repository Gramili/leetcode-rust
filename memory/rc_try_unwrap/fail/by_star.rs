use std::rc::Rc;

pub fn run(nums: &[i32]) -> String {
    let a = Rc::new(nums.to_vec());
    let b = Rc::clone(&a);
    // Iz Box-a bi ovo prošlo, jer je njemu vlasnik uvek jedan.
    let own = *a;
    format!("{own:?} {b:?}")
}
