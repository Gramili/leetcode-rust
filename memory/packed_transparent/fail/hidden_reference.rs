#[repr(C, packed)]
pub struct Row {
    pub kind: u8,
    pub amount: u32,
}

pub fn run(nums: &[u32]) -> String {
    let row = Row {
        kind: 1,
        amount: nums[0],
    };
    let kind = row.kind.to_string();
    // Nigde ne piše `&`, a pogled ipak nastaje.
    let text = row.amount.to_string();
    format!("{kind} {text}")
}
