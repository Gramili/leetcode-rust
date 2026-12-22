use std::mem::size_of_val;

// Bez repr: redosled u memoriji bira prevodilac.
#[derive(Clone, Copy)]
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
    let all = vec![one; n];
    size_of_val(&all[..])
}
