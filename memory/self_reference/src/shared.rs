use std::ops::Range;
use std::rc::Rc;

struct Word {
    text: Rc<str>,
    at: Range<usize>,
}

pub fn run(text: &str) -> String {
    let owner: Rc<str> = Rc::from(text);
    let end = owner.find(' ').unwrap_or(owner.len());
    // Reč drži i vlasnika i opseg, pa joj niko drugi ne treba.
    let part = Word {
        text: Rc::clone(&owner),
        at: 0..end,
    };
    drop(owner);
    format!("{}!", &part.text[part.at])
}
