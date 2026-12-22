use std::mem::size_of_val;

// Isto pravilo, a najveće polje je premešteno na početak.
#[repr(C)]
pub struct Item {
    pub id: u64,
    pub on: bool,
    pub lv: u8,
}

pub fn run(n: usize) -> usize {
    let one = Item {
        id: 7,
        on: true,
        lv: 2,
    };
    let size = size_of_val(&one);
    size * n
}
