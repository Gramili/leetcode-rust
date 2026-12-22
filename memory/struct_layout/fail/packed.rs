// Bez praznih bajtova: polja su zbijena jedno uz drugo.
#[repr(C, packed)]
pub struct Item {
    pub on: bool,
    pub id: u64,
    pub lv: u8,
}

pub fn run(n: usize) -> usize {
    let one = Item { on: true, id: 7, lv: 2 };
    let look = &one.id;
    n * (*look as usize)
}
