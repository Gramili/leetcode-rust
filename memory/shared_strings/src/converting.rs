use std::rc::Rc;

pub fn run(text: &str) -> String {
    let s = String::from(text);
    let before = s.as_ptr();
    // Brojači moraju da stoje ispred slova, pa treba nov blok.
    let r: Rc<str> = Rc::from(s);
    let same_place = r.as_ptr() == before;
    format!("{r} {same_place}")
}
