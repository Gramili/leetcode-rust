use std::rc::Rc;

pub fn run(nums: &[i32]) -> String {
    let a = Rc::new(nums.to_vec());
    let b = Rc::clone(&a);
    let Err(back) = Rc::try_unwrap(a) else {
        return String::from("bio je jedini");
    };
    // U grešci je isti Rc, pa brojač nije ni promenjen.
    let held = Rc::strong_count(&back);
    drop(b);
    let Ok(own) = Rc::try_unwrap(back) else {
        return String::from("ima još vlasnika");
    };
    format!("{own:?} {held}")
}
