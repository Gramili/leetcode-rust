use std::mem::size_of_val;

// Polja ostaju ovim redom, kao u jeziku C.
#[repr(C)]
pub struct Item {
    pub on: bool,
    pub id: u64,
    pub lv: u8,
}

pub fn run(n: usize) -> usize {
    let one = Item {
        on: true,
        id: 7,
        lv: 2,
    };
    let size = size_of_val(&one);
    size * n
}
