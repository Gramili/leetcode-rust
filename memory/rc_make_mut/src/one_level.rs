use std::rc::Rc;

pub fn run(nums: &[i32]) -> String {
    let row: Rc<[i32]> = Rc::from(nums);
    let mut a = Rc::new([row, Rc::from([7, 8])]);
    let old = Rc::clone(&a);
    // Kopira se tabela, dakle dva Rc-a, a ne i redovi.
    let rows = Rc::make_mut(&mut a);
    Rc::make_mut(&mut rows[0])[0] += 1;
    let shared = Rc::ptr_eq(&a[1], &old[1]);
    format!("{} {} {shared}", a[0][0], old[0][0])
}
