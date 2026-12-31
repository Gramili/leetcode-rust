#[repr(transparent)]
pub struct Cents {
    pub amount: u32,
    pub kind: u8,
}

pub fn run(nums: &[u32]) -> String {
    let own = nums.to_vec();
    let one = Cents {
        amount: own[0],
        kind: 1,
    };
    format!("{} {}", one.amount, one.kind)
}
