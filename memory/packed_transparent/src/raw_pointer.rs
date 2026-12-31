#[repr(C, packed)]
pub struct Row {
    pub kind: u8,
    pub amount: u32,
}

pub fn run(nums: &[u32]) -> String {
    let mut row = Row {
        kind: 1,
        amount: nums[0],
    };
    // Adresa polja, ali bez pogleda na njega.
    let at = &raw mut row.amount;
    // SAFETY: `row` živi, a ove dve funkcije ne traže poravnanje.
    let old = unsafe { at.read_unaligned() };
    unsafe { at.write_unaligned(old + 1) };
    let now = row.amount;
    format!("{old} {now}")
}
