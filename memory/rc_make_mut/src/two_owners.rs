use std::rc::Rc;

pub fn run(nums: &[i32]) -> String {
    let mut a = Rc::new(nums.to_vec());
    let b = Rc::clone(&a);
    // Vlasnika je dva, pa a prvo dobije svoju kopiju.
    Rc::make_mut(&mut a)[0] += 1;
    // Sada je a jedini vlasnik kopije.
    Rc::make_mut(&mut a).reverse();
    format!("{a:?} {b:?}")
}
