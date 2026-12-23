use std::rc::Rc;

pub fn run(text: &str) -> String {
    let word: Rc<str> = Rc::from(text);
    let list = [word.clone(), word.clone(), word];
    let same_place = list[0].as_ptr() == list[1].as_ptr();
    let owners = Rc::strong_count(&list[0]);
    format!("{owners} {same_place}")
}
