use std::rc::Rc;

pub fn run(nums: &[i32]) -> String {
    let mut a = Rc::new(nums.to_vec());
    let before = Rc::as_ptr(&a);
    let edit: &mut Vec<i32> = Rc::make_mut(&mut a);
    edit[0] += 1;
    // Ista adresa: ništa nije kopirano.
    let same = Rc::as_ptr(&a) == before;
    format!("{a:?} {same}")
}
