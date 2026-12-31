// Dva polja na istom mestu: oba počinju od bajta 0.
#[repr(C)]
pub union Cell {
    pub num: u32,
    pub byte: u8,
}

pub fn run(n: u8) -> String {
    let mut cell = Cell { num: 1000 };
    let size = size_of_val(&cell);
    // Upis je bezbedan: samo prepiše jedan bajt.
    cell.byte = n;
    // SAFETY: sva četiri bajta su upisana, a svaki u32 je ispravan.
    let num = unsafe { cell.num };
    format!("{size} {num}")
}
